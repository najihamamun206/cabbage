const mongoose = require('mongoose')
const Product = require('../models/productModel')
const Wishlist = require('../models/wishlistModel')

const addToWishlist = async (req, res) => {
  const { productId } = req.body
  if (!mongoose.isValidObjectId(productId)) {
    return res.status(400).json({ success: false, message: 'A valid product id is required' })
  }

  const product = await Product.findOne({ _id: productId, status: 'approved' })
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' })

  try {
    const item = await Wishlist.create({ owner: req.user._id, product: productId })
    return res.status(201).json({ success: true, message: 'Product added to wishlist', data: item })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Product is already in wishlist' })
    }
    throw error
  }
}

const removeFromWishlist = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.wishlistId)) {
    return res.status(400).json({ success: false, message: 'Invalid wishlist item id' })
  }

  const item = await Wishlist.findOneAndDelete({ _id: req.params.wishlistId, owner: req.user._id })
  if (!item) return res.status(404).json({ success: false, message: 'Wishlist item not found' })
  return res.json({ success: true, message: 'Product removed from wishlist' })
}

const getWishlist = async (req, res) => {
  const items = await Wishlist.find({ owner: req.user._id }).populate('product')
  const validItems = items.filter((item) => item.product)
  return res.json({
    success: true,
    message: `${validItems.length} wishlist items found`,
    data: validItems,
  })
}

module.exports = { addToWishlist, removeFromWishlist, getWishlist }
