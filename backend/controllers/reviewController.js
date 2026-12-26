const mongoose = require('mongoose')
const Product = require('../models/productModel')
const Review = require('../models/reviewModel')

const rateProduct = async (req, res) => {
  const { productId, rating, comment } = req.body
  if (!mongoose.isValidObjectId(productId) || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: 'A valid product id and rating from 1 to 5 are required' })
  }
  if (comment !== undefined && (typeof comment !== 'string' || comment.trim().length > 1000)) {
    return res.status(400).json({ success: false, message: 'Comment must be a string with at most 1000 characters' })
  }

  const product = await Product.findOne({ _id: productId, status: 'approved' })
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' })

  const review = await Review.findOneAndUpdate(
    { user: req.user._id, product: product._id },
    { $set: { rating, ...(comment !== undefined ? { comment: comment.trim() } : {}) } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  )
  const [summary] = await Review.aggregate([
    { $match: { product: product._id } },
    { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ])
  return res.status(200).json({
    success: true,
    data: { review, averageRating: summary.average, ratingCount: summary.count },
  })
}

const deleteReview = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.productId)) {
    return res.status(400).json({ success: false, message: 'Invalid product id' })
  }
  const review = await Review.findOneAndDelete({ user: req.user._id, product: req.params.productId })
  if (!review) return res.status(404).json({ success: false, message: 'Review not found' })
  return res.json({ success: true, message: 'Review deleted successfully' })
}

const getReviews = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.productId)) {
    return res.status(400).json({ success: false, message: 'Invalid product id' })
  }
  const reviews = await Review.find({ product: req.params.productId })
    .populate('user', 'username')
    .sort({ createdAt: -1 })
  return res.json({ success: true, data: reviews })
}

module.exports = { rateProduct, deleteReview, getReviews }
