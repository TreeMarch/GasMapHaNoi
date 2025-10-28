const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");

const authController = {
  // Hiển thị form đăng nhập
  async showLoginForm(req, res) {
    try {
      res.render("auth/login", { title: "Đăng nhập" });
    } catch (error) {
      console.error("Lỗi hiển thị form đăng nhập:", error);
      res.status(500).send("Lỗi máy chủ");
    }
  },

  // Hiển thị form đăng ký
  async showRegisterForm(req, res) {
    try {
      res.render("auth/register", { title: "Đăng ký tài khoản" });
    } catch (error) {
      console.error("Lỗi hiển thị form đăng ký:", error);
      res.status(500).send("Lỗi máy chủ");
    }
  },

  // Xử lý đăng ký
  async registerUser(req, res) {
    try {
      const { username, email, password, confirmPassword } = req.body;

      // Kiểm tra dữ liệu đầu vào
      if (!username || !email || !password || !confirmPassword) {
        req.flash("error", "Vui lòng nhập đầy đủ thông tin!");
        return res.redirect("/register");
      }

      if (password !== confirmPassword) {
        req.flash("error", "Mật khẩu nhập lại không khớp!");
        return res.redirect("/register");
      }

      // Kiểm tra email đã tồn tại
      const existingUser = await userModel.getUserByEmail(email);
      if (existingUser) {
        req.flash("error", "Email đã được sử dụng!");
        return res.redirect("/register");
      }

      // Mã hóa mật khẩu
      const hashedPassword = await bcrypt.hash(password, 10);

      // Tạo user mới
      await userModel.createUser(username, email, hashedPassword, "user");

      req.flash("success", "Đăng ký thành công! Vui lòng đăng nhập.");
      return res.redirect("/login");
    } catch (error) {
      console.error("Lỗi đăng ký:", error);
      req.flash("error", "Đăng ký thất bại, vui lòng thử lại!");
      return res.redirect("/register");
    }
  },

  // Xử lý đăng nhập
  async loginUser(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        req.flash("error", "Vui lòng nhập đầy đủ thông tin!");
        return res.redirect("/login");
      }

      // Tìm user theo email
      const user = await userModel.getUserByEmail(email);
      if (!user) {
        req.flash("error", "Email không tồn tại!");
        return res.redirect("/login");
      }

      // Kiểm tra mật khẩu
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        req.flash("error", "Mật khẩu không đúng!");
        return res.redirect("/login");
      }

      // Lưu thông tin vào session
      req.session.user = {
        id: user.user_id,
        username: user.username,
        email: user.email,
        role: user.role,
      };

      req.flash("success", `Chào mừng ${user.username}!`);

      // Điều hướng theo quyền
      if (user.role === "admin") {
        return res.redirect("/admin/stations");
      } else {
        return res.redirect("/map");
      }
    } catch (error) {
      console.error("Lỗi đăng nhập:", error);
      req.flash("error", "Đăng nhập thất bại!");
      return res.redirect("/login");
    }
  },

  // Xử lý đăng xuất
  async logoutUser(req, res) {
    try {
      req.session.destroy((err) => {
        if (err) {
          console.error("Lỗi khi đăng xuất:", err);
          req.flash("error", "Không thể đăng xuất!");
          return res.redirect("/");
        }

        res.clearCookie("connect.sid");
        req.flash("success", "Đăng xuất thành công!");
        return res.redirect("/login");
      });
    } catch (error) {
      console.error("Lỗi đăng xuất:", error);
      res.status(500).send("Lỗi máy chủ khi đăng xuất");
    }
  },
};

module.exports = authController;
