const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

// Trang chủ người dùng
router.get("/map", userController.showMap);

// API TRẠM XĂNG
router.get("/api/stations", userController.getStations);
// Tra cứu trạm xăng
router.get("/api/stations/search", userController.searchStations);
// Lọc theo phạm vi
router.get("/api/filter", userController.filterStations);
// Xem chi tiết trạm
router.get("/api/stations/:id", userController.getStationDetail);
// Trạm xăng gần nhất
router.get("/api/nearest", userController.getNearestStation);


module.exports = router;
