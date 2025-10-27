const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const { isAdmin } = require("../middleware/authMiddleware");

// Tất cả route trong /admin phải qua middleware isAdmin
// router.use(isAdmin);

// Trang dashboard
// router.get("/", adminController.renderDashboard);

// Quản lý trạm xăng
router.get("/stations", adminController.listStations);
router.get("/stations/detail/:id",adminController.showStationDetail)
router.get("/stations/create",adminController.showCreateForm)
router.post("/stations/create",adminController.createStation)
router.get("/stations/edit/:id",adminController.showEditForm) 
router.put("/stations/edit/:id",adminController.updateStation)
router.delete("/stations/:id", adminController.deleteStation);
// ================================================================

// Quản lý loại nhiên liệu
router.get("/fuel-types", adminController.listFuelType);
router.get("/fuel-types/detail/:fueltype_id",adminController.showFuelTypeDetail);
router.get("/fuel-types/create",adminController.formCreateFuelType)
router.post("/fuel-types/create",adminController.createFuelType)
router.get("/fuel-types/edit/:fueltype_id",adminController.formUpdateFuelType)
router.put("/fuel-types/edit/:fueltype_id",adminController.updateFuelType)
router.delete("/fuel-types/:fueltype_id",adminController.deleteFuelType)
// ================================================================

// Quản lý dịch vụ
router.get("/services",adminController.listService);
router.get("/services/detail/:service_id",adminController.showServiceDetail);
router.get("/services/create",adminController.formCreateService);
router.post("/services/create",adminController.createService);
router.get("/services/edit/:service_id",adminController.formUpdateService);
router.put("/services/edit/:service_id",adminController.updateService);
router.delete("/services/:service_id",adminController.deleteService);
// ================================================================

// Trang danh sách người dùng
router.get("/users", adminController.listUsers);
// Xem chi tiết
router.get("/users/:id", adminController.viewUser);
// Form chỉnh sửa
router.get("/users/:id/edit", adminController.editUserForm);
// Cập nhật
router.put("/users/:id", adminController.updateUser);
router.delete("/users/:id", adminController.deleteUser);
///Xăng Minh Đức



module.exports = router;
