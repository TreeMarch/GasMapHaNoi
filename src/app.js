const path = require("path");
const express = require("express");
const flash = require("connect-flash");
const session = require("express-session");
const methodOverride = require("method-override");
const bodyParser = require("body-parser");

const routes = require("./routes"); // Import index.js trong folder routes
const { getStatusClass } = require("./helpers/statusHelper"); // Helper custom (nếu có)

const app = express();

// ==============================
// 🧩 Middleware cấu hình cơ bản
// ==============================

// Cho phép parse JSON và form
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.urlencoded({ extended: true }));

// ==============================
// 📦 Static files (CSS, JS, ảnh, Tailwind build,...)
// ==============================
app.use(express.static(path.join(__dirname, "../public")));

// ==============================
// 🧱 View Engine: EJS
// ==============================
app.set("views", path.join(__dirname, "./views"));
app.set("view engine", "ejs");

// ==============================
// 🔐 Session & Flash message
// ==============================
app.use(
  session({
    secret: "cmdDante", // Đổi thành biến môi trường trong file .env sau này
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }, // Đặt true nếu dùng HTTPS
  })
);

app.use(flash());

// ==============================
// 🔄 Method Override cho PUT/DELETE
// ==============================
app.use(methodOverride("_method"));

// ==============================
// 💬 Middleware dùng cho view (Flash & Helpers)
// ==============================
app.use((req, res, next) => {
  res.locals.successMessage = req.flash("success");
  res.locals.errorMessage = req.flash("error");
  res.locals.user = req.session.user || null; // nếu bạn có đăng nhập
  res.locals.getStatusClass = getStatusClass; // helper để hiển thị màu trạng thái
  next();
});

// ==============================
// 🚦 Sử dụng route tổng (routes/index.js)
// ==============================
app.use("/", routes);

// ==============================
// 🚀 Xuất module
// ==============================
module.exports = app;
