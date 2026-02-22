const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const schema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true, minlength: 2 },
  email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:  { type: String, required: true, minlength: 6, select: false },
  favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
  role:      { type: String, enum: ["user", "admin"], default: "user" },
}, { timestamps: true });

schema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
schema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model("User", schema);
