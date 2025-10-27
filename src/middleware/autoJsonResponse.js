function autoJsonResponse(req, res, next) {
  // Gắn thêm thuộc tính để các controller dễ kiểm tra
  req.wantsJson =
    req.xhr ||
    req.query.json === "true" ||
    req.headers.accept?.includes("application/json");

  /**
   * Tạo method helper res.auto()
   */
  res.auto = function (view, data = {}) {
    if (req.wantsJson) {
      // Nếu request yêu cầu JSON
      return res.json({
        success: true,
        ...data, // data có thể chứa fields: message, data, stats,...
      });
    }
    // Ngược lại: render view (EJS/Pug/Handlebars,...)
    return res.render(view, data);
  };

  next();
}

module.exports = autoJsonResponse;