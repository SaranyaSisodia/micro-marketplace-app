const express = require("express");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const { sign, protect } = require("../middleware/auth");
const router = express.Router();

const validate = (req, res) => {
  const e = validationResult(req);
  if (!e.isEmpty()) { res.status(422).json({ success: false, message: e.array()[0].msg }); return false; }
  return true;
};

// Register
router.post("/register", [
  body("name").trim().isLength({ min: 2 }).withMessage("Name min 2 chars"),
  body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
  body("password").isLength({ min: 6 }).withMessage("Password min 6 chars")
                  .matches(/\d/).withMessage("Password must contain a number"),
], async (req, res, next) => {
  try {
    if (!validate(req, res)) return;
    const { name, email, password } = req.body;
    if (await User.findOne({ email }))
      return res.status(409).json({ success: false, message: "Email already registered" });
    const user = await User.create({ name, email, password });
    res.status(201).json({ success: true, token: sign(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { next(e); }
});

// Login
router.post("/login", [
  body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
  body("password").notEmpty().withMessage("Password required"),
], async (req, res, next) => {
  try {
    if (!validate(req, res)) return;
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    res.json({ success: true, token: sign(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role, favorites: user.favorites } });
  } catch (e) { next(e); }
});

// Me
router.get("/me", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate("favorites");
    res.json({ success: true, user: { id: user._id, name: user.name, email: user.email, role: user.role, favorites: user.favorites } });
  } catch (e) { next(e); }
});

module.exports = router;
