const Coupon = require('../models/couponModel')

const createCoupon = async (req, res) => {
  const { code, discountType, discountValue, minPurchase = 0 } = req.body
  if (typeof code !== 'string' || !code.trim() || discountValue === undefined) {
    return res.status(400).json({ success: false, message: 'code, discountType and discountValue are required' })
  }
  if (!['percent', 'fixed'].includes(discountType)) {
    return res.status(400).json({ success: false, message: 'discountType must be percent or fixed' })
  }
  if (!Number.isFinite(discountValue) || discountValue <= 0 || (discountType === 'percent' && discountValue > 100)) {
    return res.status(400).json({ success: false, message: 'Invalid discountValue' })
  }
  if (!Number.isFinite(minPurchase) || minPurchase < 0) {
    return res.status(400).json({ success: false, message: 'Invalid minPurchase' })
  }

  const couponCode = code.trim().toUpperCase()
  if (await Coupon.exists({ code: couponCode })) {
    return res.status(409).json({ success: false, message: 'Coupon already exists' })
  }

  const coupon = await Coupon.create({
    code: couponCode,
    discountType,
    discountValue,
    minPurchase,
    owner: req.user._id,
  })
  return res.status(201).json({ success: true, message: 'Coupon created', data: coupon })
}

module.exports = { createCoupon }
