function isAuthenticated(req, res, next) {
  if (req.session.user) return next();
  req.flash("error", "Vui lòng đăng nhập!");
  return res.redirect("/login");
}

function isAdmin(req, res, next) {
  if (req.session.user && req.session.user.role === "admin") {
    return next();
  }
  req.flash("error", "Bạn không có quyền truy cập khu vực này!");
  return res.redirect("/map");
}

module.exports = { isAuthenticated, isAdmin };
