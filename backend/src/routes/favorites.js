const express = require("express");
const User    = require("../models/User");
const Product = require("../models/Product");
const { protect } = require("../middleware/auth");
const router = express.Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate("favorites");
    res.json({ success: true, data: user.favorites, count: user.favorites.length });
  } catch (e) { next(e); }
});

router.post("/:id", async (req, res, next) => {
  try {
    if (!await Product.findById(req.params.id))
      return res.status(404).json({ success: false, message: "Product not found" });
    const user = await User.findByIdAndUpdate(req.user._id, { $addToSet: { favorites: req.params.id } }, { new: true });
    res.json({ success: true, message: "Added", count: user.favorites.length });
  } catch (e) { next(e); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { $pull: { favorites: req.params.id } }, { new: true });
    res.json({ success: true, message: "Removed", count: user.favorites.length });
  } catch (e) { next(e); }
});

module.exports = router;
