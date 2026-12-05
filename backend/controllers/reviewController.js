const mongoose = require('mongoose')
const Product = require('../models/productModel')
const Review = require('../models/reviewModel')

const rateProduct = async (req, res) => {
  const { productId, rating } = req.body
  if (!mongoose.isValidObjectId(productId) || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: 'A valid product id and rating from 1 to 5 are required' })
  }

  const product = await Product.findOne({ _id: productId, status: 'approved' })
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' })

  const review = await Review.findOneAndUpdate(
    { user: req.user._id, product: product._id },
    { $set: { rating } },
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

module.exports = { rateProduct }
