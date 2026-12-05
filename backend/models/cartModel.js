const mongoose = require('mongoose')

const cartSchema = new mongoose.Schema(
  {
    quantity: { type: Number, required: true, min: 1 },
    owner: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    product: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Product' },
  },
  { timestamps: true },
)

cartSchema.index({ owner: 1, product: 1 }, { unique: true })

module.exports = mongoose.model('Cart', cartSchema)
