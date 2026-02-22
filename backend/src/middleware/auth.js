const jwt  = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    const h = req.headers.authorization;
    if (!h?.startsWith("Bearer "))
      return res.status(401).json({ success: false, message: "Not authenticated" });
    const { userId } = jwt.verify(h.split(" ")[1], process.env.JWT_SECRET);
    req.user = await User.findById(userId);
    if (!req.user) return res.status(401).json({ success: false, message: "User not found" });
    next();
  } catch {
    res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};

const sign = (id) => require("jsonwebtoken").sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: "7d" });

module.exports = { protect, sign };
