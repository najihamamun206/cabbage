const mongoose = require('mongoose')

const wishlistSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    product: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Product' },
  },
  { timestamps: true },
)

wishlistSchema.index({ owner: 1, product: 1 }, { unique: true })

module.exports = mongoose.model('Wishlist', wishlistSchema)
