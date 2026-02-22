const express = require("express");
const Product = require("../models/Product");
const { protect } = require("../middleware/auth");
const router = express.Router();

// GET /products  search + filter + paginate + sort
router.get("/", async (req, res, next) => {
  try {
    const page     = Math.max(1, +req.query.page  || 1);
    const limit    = Math.min(50, +req.query.limit || 10);
    const search   = req.query.search?.trim();
    const category = req.query.category;
    const sortBy   = req.query.sortBy || "createdAt";
    const sortDir  = req.query.sortOrder === "asc" ? 1 : -1;

    const filter = {};
    if (search)   filter.$text = { $search: search };
    if (category) filter.category = category;
    if (req.query.minPrice) filter.price = { ...filter.price, $gte: +req.query.minPrice };
    if (req.query.maxPrice) filter.price = { ...filter.price, $lte: +req.query.maxPrice };

    const sort = search ? { score: { $meta: "textScore" }, [sortBy]: sortDir } : { [sortBy]: sortDir };
    const [data, total] = await Promise.all([
      Product.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);
    const totalPages = Math.ceil(total / limit);
    res.json({ success: true, data, pagination: { currentPage: page, totalPages, totalCount: total, limit, hasNextPage: page < totalPages, hasPrevPage: page > 1 } });
  } catch (e) { next(e); }
});

// GET /products/:id
router.get("/:id", async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id).lean();
    if (!p) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, data: p });
  } catch (e) { next(e); }
});

// POST  PUT  DELETE — protected
router.post("/", protect, async (req, res, next) => {
  try {
    const p = await Product.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: p });
  } catch (e) { next(e); }
});

router.put("/:id", protect, async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ success: false, message: "Not found" });
    if (p.createdBy?.toString() !== req.user._id.toString() && req.user.role !== "admin")
      return res.status(403).json({ success: false, message: "Forbidden" });
    res.json({ success: true, data: await Product.findByIdAndUpdate(req.params.id, req.body, { new: true }) });
  } catch (e) { next(e); }
});

router.delete("/:id", protect, async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ success: false, message: "Not found" });
    if (p.createdBy?.toString() !== req.user._id.toString() && req.user.role !== "admin")
      return res.status(403).json({ success: false, message: "Forbidden" });
    await p.deleteOne();
    res.json({ success: true, message: "Deleted" });
  } catch (e) { next(e); }
});

module.exports = router;
