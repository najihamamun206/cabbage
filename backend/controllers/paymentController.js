const axios = require('axios')
const crypto = require('node:crypto')
const mongoose = require('mongoose')
const Cart = require('../models/cartModel')
const Coupon = require('../models/couponModel')
const Order = require('../models/orderModel')
const Product = require('../models/productModel')
const aamarpay = require('../config/aamarpayConfig')
const { calculateCartTotal, getUnitPrice } = require('../utils/calculateCartTotal')

const requiredConfig = ['storeId', 'signatureKey', 'paymentUrl', 'verifyUrl', 'successUrl', 'failUrl', 'cancelUrl']

const paymentConfigIsReady = () => requiredConfig.every((key) => typeof aamarpay[key] === 'string' && aamarpay[key].trim())

const paymentCustomer = (body) => ({
  cus_name: typeof body.cus_name === 'string' ? body.cus_name.trim() : '',
  cus_email: typeof body.cus_email === 'string' ? body.cus_email.trim() : '',
  cus_add1: typeof body.cus_add1 === 'string' ? body.cus_add1.trim() : '',
  cus_add2: typeof body.cus_add2 === 'string' ? body.cus_add2.trim() : '',
  cus_city: typeof body.cus_city === 'string' ? body.cus_city.trim() : '',
  cus_state: typeof body.cus_state === 'string' ? body.cus_state.trim() : '',
  cus_postcode: typeof body.cus_postcode === 'string' ? body.cus_postcode.trim() : '',
  cus_phone: typeof body.cus_phone === 'string' ? body.cus_phone.trim() : '',
})

const newTransactionId = () => `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`

const sendToAamarpay = (tranId, amount, desc, customer) => axios.post(aamarpay.paymentUrl, {
  store_id: aamarpay.storeId,
  tran_id: tranId,
  success_url: aamarpay.successUrl,
  fail_url: aamarpay.failUrl,
  cancel_url: aamarpay.cancelUrl,
  amount,
  currency: aamarpay.currency,
  signature_key: aamarpay.signatureKey,
  desc,
  ...customer,
  cus_country: aamarpay.country,
  type: 'json',
}, {
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

const getVerifiedPayment = (tranId) => {
  const verifyUrl = new URL(aamarpay.verifyUrl)
  verifyUrl.searchParams.set('request_id', tranId)
  verifyUrl.searchParams.set('store_id', aamarpay.storeId)
  verifyUrl.searchParams.set('signature_key', aamarpay.signatureKey)
  verifyUrl.searchParams.set('type', 'json')
  return axios.get(verifyUrl.toString(), { timeout: 15000 })
}

const paymentController = async (req, res) => {
  if (!paymentConfigIsReady()) {
    return res.status(503).json({ success: false, message: 'Payment provider is not configured' })
  }

  const customer = paymentCustomer(req.body)
  if (!customer.cus_name || !customer.cus_email || !customer.cus_phone) {
    return res.status(400).json({ success: false, message: 'cus_name, cus_email and cus_phone are required' })
  }

  const cartItems = await Cart.find({ owner: req.user._id }).populate('product')
  if (!cartItems.length) return res.status(400).json({ success: false, message: 'Cart is empty' })
  for (const item of cartItems) {
    if (!item.product || item.product.status !== 'approved' || item.quantity > item.product.stock) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient product stock or product is unavailable',
        product: item.product?.title,
      })
    }
  }

  let total = calculateCartTotal(cartItems)
  let couponCode
  if (req.body.coupon) {
    couponCode = String(req.body.coupon).trim().toUpperCase()
    const coupon = await Coupon.findOne({ code: couponCode })
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' })
    if (coupon.redeemedBy.some((userId) => String(userId) === String(req.user._id))) {
      return res.status(400).json({ success: false, message: 'Coupon already used' })
    }
    if (total < coupon.minPurchase) {
      return res.status(400).json({ success: false, message: `Minimum purchase is ${coupon.minPurchase}` })
    }
    const discount = coupon.discountType === 'percent'
      ? total * coupon.discountValue / 100
      : coupon.discountValue
    total = Math.max(total - discount, 0)
  }

  total = Number(total.toFixed(2))
  if (total <= 0) return res.status(400).json({ success: false, message: 'Payment total must be greater than zero' })

  const tranId = newTransactionId()
  const order = await Order.create({
    tranId,
    owner: req.user._id,
    amount: total,
    coupon: couponCode,
    desc: typeof req.body.desc === 'string' ? req.body.desc.trim() : 'E-commerce order',
    customer,
    products: cartItems.map((item) => ({
      product: item.product._id,
      title: item.product.title,
      unitPrice: getUnitPrice(item.product),
      quantity: item.quantity,
    })),
  })

  try {
    const response = await sendToAamarpay(tranId, total, order.desc, customer)
    return res.status(200).json({ success: true, message: 'Payment initialized', tranId, data: response.data })
  } catch (error) {
    order.status = 'FAILED'
    await order.save()
    console.error('aamarPay initialization failed:', error.response?.status || error.code || error.message)
    return res.status(502).json({ success: false, message: 'Payment initialization failed' })
  }
}

const paymentVerify = async (req, res) => {
  if (!paymentConfigIsReady()) {
    return res.status(503).json({ success: false, message: 'Payment provider is not configured' })
  }
  const order = await Order.findOne({ tranId: req.params.id, owner: req.user._id })
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' })
  if (order.status === 'PAID') {
    return res.status(200).json({ success: true, message: 'Order already paid', data: order })
  }

  try {
    const response = await getVerifiedPayment(order.tranId)
    const paymentStatus = response.data.pay_status
    if (paymentStatus === 'Successful') {
      order.status = 'PAID'
      await order.save()
      await Cart.deleteMany({ owner: req.user._id })
      if (order.coupon) {
        await Coupon.updateOne({ code: order.coupon }, { $addToSet: { redeemedBy: req.user._id } })
      }
    } else if (paymentStatus === 'Failed') {
      order.status = 'FAILED'
      await order.save()
    } else if (['Cancelled', 'Canceled'].includes(paymentStatus)) {
      order.status = 'CANCELLED'
      await order.save()
    }
    return res.status(200).json({ success: true, message: `Order status: ${order.status}`, data: order })
  } catch (error) {
    console.error('aamarPay verification failed:', error.response?.status || error.code || error.message)
    return res.status(502).json({ success: false, message: 'Payment verification failed' })
  }
}

const retryPayment = async (req, res) => {
  if (!paymentConfigIsReady()) {
    return res.status(503).json({ success: false, message: 'Payment provider is not configured' })
  }
  if (!mongoose.isValidObjectId(req.body.orderId)) {
    return res.status(400).json({ success: false, message: 'A valid order id is required' })
  }

  const order = await Order.findOne({ _id: req.body.orderId, owner: req.user._id })
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' })
  if (!['FAILED', 'CANCELLED'].includes(order.status)) {
    return res.status(400).json({ success: false, message: 'Only failed or cancelled orders can be retried' })
  }

  for (const item of order.products) {
    const product = await Product.findById(item.product)
    if (!product || product.status !== 'approved' || item.quantity > product.stock) {
      return res.status(400).json({ success: false, message: 'Insufficient product stock', product: item.title })
    }
  }

  const customer = { ...order.customer.toObject(), ...paymentCustomer(req.body) }
  for (const key of Object.keys(customer)) {
    if (!customer[key]) customer[key] = order.customer[key]
  }
  if (!customer.cus_name || !customer.cus_email || !customer.cus_phone) {
    return res.status(400).json({ success: false, message: 'cus_name, cus_email and cus_phone are required' })
  }

  const tranId = newTransactionId()
  try {
    const response = await sendToAamarpay(tranId, order.amount, order.desc, customer)
    order.tranId = tranId
    order.customer = customer
    order.status = 'PENDING'
    await order.save()
    return res.status(200).json({ success: true, message: 'Payment initialized again', tranId, data: response.data })
  } catch (error) {
    console.error('aamarPay retry initialization failed:', error.response?.status || error.code || error.message)
    return res.status(502).json({ success: false, message: 'Payment initialization failed' })
  }
}

const reOrder = async (req, res) => {
  if (!mongoose.isValidObjectId(req.body.orderId)) {
    return res.status(400).json({ success: false, message: 'A valid order id is required' })
  }
  const order = await Order.findOne({ _id: req.body.orderId, owner: req.user._id })
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' })

  const added = []
  const skipped = []
  for (const item of order.products) {
    const product = await Product.findOne({ _id: item.product, status: 'approved' })
    if (!product) {
      skipped.push({ title: item.title, reason: 'Product not found or unavailable' })
      continue
    }
    const cartItem = await Cart.findOne({ owner: req.user._id, product: item.product })
    const wantedQuantity = (cartItem ? cartItem.quantity : 0) + item.quantity
    if (wantedQuantity > product.stock) {
      skipped.push({ title: item.title, reason: 'Insufficient product stock', availableStock: product.stock })
      continue
    }
    if (cartItem) {
      cartItem.quantity = wantedQuantity
      await cartItem.save()
    } else {
      await Cart.create({ owner: req.user._id, product: item.product, quantity: item.quantity })
    }
    added.push(item.title)
  }
  return res.status(200).json({
    success: true,
    message: `${added.length} product added to cart, ${skipped.length} skipped`,
    added,
    skipped,
  })
}

module.exports = { paymentController, paymentVerify, retryPayment, reOrder }
