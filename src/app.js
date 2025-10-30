const path = require("path");
const express = require("express");
const flash = require("connect-flash");
const session = require("express-session");
const methodOverride = require("method-override");
const bodyParser = require("body-parser");
const routes = require("./routes"); // Import index.js trong folder routes

const { getStatusClass } = require("./helpers/statusHelper"); 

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
    secret: "cmdDante",
    resave: false,
    saveUninitialized: true,
    cookie: {
      httpOnly: true,          // chỉ server đọc được, tránh XSS
      secure: false,           // nếu chạy HTTP local thì phải để false (nếu HTTPS thì true)
      sameSite: "lax",         // cookie gửi lại khi reload trang
      maxAge: 1000 * 60 * 60,  // 1 tiếng
    },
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
