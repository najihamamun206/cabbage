const mongoose = require('mongoose')
const Cart = require('../models/cartModel')
const Product = require('../models/productModel')
const { calculateCartTotal } = require('../utils/calculateCartTotal')

const addToCart = async (req, res) => {
  const { productId } = req.body
  const quantity = Number(req.body.quantity ?? 1)

  if (!mongoose.isValidObjectId(productId)) {
    return res.status(400).json({ success: false, message: 'A valid product id is required' })
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ success: false, message: 'Quantity must be a whole number greater than 0' })
  }

  const product = await Product.findOne({ _id: productId, status: 'approved' })
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' })

  const cartItem = await Cart.findOne({ owner: req.user._id, product: productId })
  const wantedQuantity = (cartItem ? cartItem.quantity : 0) + quantity
  if (wantedQuantity > product.stock) {
    return res.status(400).json({ success: false, message: 'Insufficient product stock', availableStock: product.stock })
  }

  if (cartItem) {
    const updatedItem = await Cart.findOneAndUpdate(
      { _id: cartItem._id, quantity: { $lte: product.stock - quantity } },
      { $inc: { quantity } },
      { new: true },
    )
    if (!updatedItem) {
      return res.status(400).json({ success: false, message: 'Insufficient product stock', availableStock: product.stock })
    }
    return res.status(200).json({ success: true, message: 'Cart quantity updated', data: updatedItem })
  }

  try {
    const newItem = await Cart.create({ quantity, owner: req.user._id, product: productId })
    return res.status(201).json({ success: true, message: 'Product added to cart', data: newItem })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Cart item changed concurrently; retry the request' })
    }
    throw error
  }
}

const changeCartQuantity = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.cartId)) {
    return res.status(400).json({ success: false, message: 'Invalid cart item id' })
  }
  const { type } = req.body
  if (!['inc', 'dec'].includes(type)) {
    return res.status(400).json({ success: false, message: 'Invalid type, use inc or dec' })
  }

  const cartItem = await Cart.findById(req.params.cartId).populate('product')
  if (!cartItem) return res.status(404).json({ success: false, message: 'Cart item not found' })
  if (String(cartItem.owner) !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: 'This cart item is not yours' })
  }
  if (type === 'dec') {
    if (cartItem.quantity === 1) {
      await Cart.deleteOne({ _id: cartItem._id, owner: req.user._id, quantity: 1 })
      return res.status(200).json({ success: true, message: 'Item removed from cart' })
    }
    const updatedItem = await Cart.findOneAndUpdate(
      { _id: cartItem._id, owner: req.user._id, quantity: { $gt: 1 } },
      { $inc: { quantity: -1 } },
      { new: true },
    )
    if (!updatedItem) return res.status(404).json({ success: false, message: 'Cart item not found' })
    return res.status(200).json({ success: true, message: 'Cart quantity updated', data: updatedItem })
  }
  if (!cartItem.product || cartItem.quantity + 1 > cartItem.product.stock) {
    return res.status(400).json({
      success: false,
      message: 'Insufficient product stock',
      availableStock: cartItem.product?.stock || 0,
    })
  }

  const updatedItem = await Cart.findOneAndUpdate(
    { _id: cartItem._id, owner: req.user._id, quantity: { $lt: cartItem.product.stock } },
    { $inc: { quantity: 1 } },
    { new: true },
  )
  if (!updatedItem) {
    return res.status(400).json({
      success: false,
      message: 'Insufficient product stock',
      availableStock: cartItem.product.stock,
    })
  }
  return res.status(200).json({ success: true, message: 'Cart quantity updated', data: updatedItem })
}

const getCart = async (req, res) => {
  const cartItems = await Cart.find({ owner: req.user._id }).populate('product')
  const validItems = cartItems.filter((item) => item.product)
  const total = calculateCartTotal(validItems)
  return res.status(200).json({
    success: true,
    message: `Total ${cartItems.length} cart items found`,
    total,
    data: cartItems,
  })
}

module.exports = { addToCart, changeCartQuantity, getCart }
