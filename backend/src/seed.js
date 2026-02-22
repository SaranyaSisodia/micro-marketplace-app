require("dotenv").config();
const mongoose = require("mongoose");
const User     = require("./models/User");
const Product  = require("./models/Product");

// ─────────────────────────────────────────────────────────────
// Each image is a base64-encoded SVG stored directly in the DB.
// This means images work even with no internet — forever.
// ─────────────────────────────────────────────────────────────
function makeImg(emoji, label, bg) {
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">`,
    `<defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">`,
    `<stop offset="0%" stop-color="${bg}"/>`,
    `<stop offset="100%" stop-color="${bg}BB"/>`,
    `</linearGradient></defs>`,
    `<rect width="400" height="300" fill="url(#g)"/>`,
    `<rect x="40" y="30" width="320" height="240" rx="20" fill="white" fill-opacity="0.06"/>`,
    `<text x="200" y="148" font-size="90" text-anchor="middle" dominant-baseline="middle">${emoji}</text>`,
    `<rect x="0" y="228" width="400" height="72" fill="rgba(0,0,0,0.38)"/>`,
    `<text x="200" y="270" font-size="19" font-weight="bold" font-family="Georgia,serif" fill="white" text-anchor="middle">${label}</text>`,
    `</svg>`,
  ].join("");
  return "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
}

const products = [
  { title: "Sony WH-1000XM5 Wireless Headphones",        price: 349.99, category: "Electronics",  stock: 50,  rating: 4.8, image: makeImg("🎧","Headphones","#1A1F36"),  description: "Industry-leading noise canceling with Dual Noise Sensor technology. 30-hour battery life with quick charging. Best-in-class call quality." },
  { title: "Nike Air Max 270 Running Shoes",              price: 129.99, category: "Sports",       stock: 120, rating: 4.5, image: makeImg("👟","Nike Shoes","#C2410C"),   description: "Visible Air cushioning under every step. Lightweight mesh upper. Rubber waffle outsole for durability on any surface." },
  { title: "The Pragmatic Programmer (20th Anniversary)", price: 49.99,  category: "Books",        stock: 200, rating: 4.9, image: makeImg("📚","Dev Book","#2D6A4F"),     description: "The classic book that changed software development. Practical advice on personal responsibility, career development, and writing good code." },
  { title: "MacBook Pro 14-inch M3 Pro",                  price: 1999.99,category: "Electronics",  stock: 30,  rating: 4.9, image: makeImg("💻","MacBook Pro","#2D3352"),  description: "Apple M3 Pro chip, 18GB unified memory, 512GB SSD. 14-inch Liquid Retina XDR display. Up to 18 hours of battery life." },
  { title: "Levi's 501 Original Jeans",                   price: 59.99,  category: "Clothing",     stock: 300, rating: 4.3, image: makeImg("👖","Denim Jeans","#374151"),  description: "The original and most iconic jean. Straight fit with button fly. The template for every jean that came after it." },
  { title: "Instant Pot Duo 7-in-1 Pressure Cooker",      price: 89.99,  category: "Home & Garden",stock: 75,  rating: 4.7, image: makeImg("🍲","Instant Pot","#9A3412"),  description: "Pressure cooker, slow cooker, rice cooker, yogurt maker, steamer, sauté pan, and food warmer in one device." },
  { title: "LEGO Creator Deep Sea Creatures",             price: 39.99,  category: "Toys",         stock: 150, rating: 4.6, image: makeImg("🦈","LEGO Set","#1D4ED8"),      description: "Build a shark, squid, or angler fish from 230 pieces. Features posable jaws, fins, and tentacles. For ages 7+." },
  { title: "The Ordinary Niacinamide 10% + Zinc 1%",      price: 9.99,   category: "Beauty",       stock: 500, rating: 4.4, image: makeImg("🧴","Skincare","#7E22CE"),      description: "High-strength vitamin and mineral blemish formula. Visibly reduces pores, blemishes, and skin texture." },
  { title: "Organic Arabica Coffee Beans 1kg",            price: 24.99,  category: "Food",         stock: 400, rating: 4.7, image: makeImg("☕","Coffee","#713F12"),         description: "Single-origin Ethiopian Arabica. Medium roast with notes of blueberry, jasmine, and dark chocolate. Freshly roasted." },
  { title: "Yoga Mat Premium Non-Slip 6mm",               price: 34.99,  category: "Sports",       stock: 180, rating: 4.5, image: makeImg("🧘","Yoga Mat","#065F46"),       description: "6mm TPE non-slip mat with carrying strap. Eco-friendly material, joint-supportive cushioning. Ideal for yoga and pilates." },
];

const users = [
  { name: "Admin User", email: "admin@marketplace.com", password: "admin123", role: "admin" },
  { name: "Test User",  email: "user@marketplace.com",  password: "user1234", role: "user"  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/micro-marketplace");
    console.log("✅ MongoDB connected");
    await User.deleteMany({});
    await Product.deleteMany({});
    const createdUsers    = await User.create(users);
    const admin           = createdUsers.find((u) => u.role === "admin");
    const createdProducts = await Product.create(products.map((p) => ({ ...p, createdBy: admin._id })));
    await User.findByIdAndUpdate(createdUsers.find((u) => u.role === "user")._id, {
      favorites: createdProducts.slice(0, 3).map((p) => p._id),
    });
    console.log(`✅ ${createdUsers.length} users  |  ${createdProducts.length} products`);
    console.log("\n  🔑 Admin : admin@marketplace.com / admin123");
    console.log("  🔑 User  : user@marketplace.com  / user1234\n");
    process.exit(0);
  } catch (e) { console.error("❌", e.message); process.exit(1); }
}
seed();
