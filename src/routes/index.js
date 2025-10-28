const express = require("express");
const router = express.Router();

const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const adminRoutes = require("./adminRoutes");

// 👉 Khi vào trang gốc "/", tự động chuyển sang /map
router.get("/", (req, res) => {
  return res.redirect("/map");
});
// Route cho đăng nhập / đăng ký / đăng xuất
router.use("/", authRoutes);
// Route cho người dùng (public)
router.use("/", userRoutes);
// Route cho admin (bắt buộc đăng nhập & role admin)
router.use("/admin", adminRoutes);

module.exports = router;
