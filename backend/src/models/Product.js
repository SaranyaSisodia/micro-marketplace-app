const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  price:       { type: Number, required: true, min: 0 },
  description: { type: String, required: true, trim: true },
  image:       { type: String, required: true },
  category: {
    type: String, required: true,
    enum: ["Electronics","Clothing","Books","Home & Garden","Sports","Toys","Beauty","Food","Other"],
  },
  stock:     { type: Number, default: 0, min: 0 },
  rating:    { type: Number, default: 0, min: 0, max: 5 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

schema.index({ title: "text", description: "text", category: "text" },
             { weights: { title: 3, category: 2, description: 1 } });

module.exports = mongoose.model("Product", schema);
