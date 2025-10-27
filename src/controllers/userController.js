const { data } = require("autoprefixer");
const mapModel = require("../models/mapModel")

const userController = {
   // Route hiển thị giao diện bản đồ
  async showMap(req, res) {
    try {
      res.render("user/map"); 
    } catch (error) {
      console.error("Lỗi khi hiển thị bản đồ:", error);
      res.status(500).send("Không thể hiển thị bản đồ.");
    }
  },

  async getStations(req, res) {
    try {
      const stations = await mapModel.getAllStation();
      res.json(stations);
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu trạm:", error);
      res.status(500).json({ error: "Không thể tải danh sách trạm" });
    }
  },

  async getStationDetail(req, res) {
    try {
      const { id } = req.params;
      const station = await mapModel.getStationByIdWithDetail(id);

      if (!station) {
        return res.status(404).json({success: false,message: "Không tìm thấy trạm xăng.",});
      }

      res.json({success: true,data: station,});
    } catch (error) {
      console.error("Lỗi khi lấy chi tiết trạm:", error);
      res.status(500).json({success: false,message: "Không thể lấy chi tiết trạm xăng.",});
    }
  },

  async getNearestStation(req, res) {
    try {
      const { lat, lng } = req.query;

      if (!lat || !lng) {
        return res.status(400).json({ message: "Thiếu tọa độ người dùng" });
      }

      const station = await mapModel.getNearestStation({
        lat: parseFloat(lat),
        lng: parseFloat(lng),
      });

      if (!station) {
        return res.status(404).json({ message: "Không tìm thấy trạm nào" });
      }

      res.json(station);
    } catch (error) {
      console.error("Lỗi khi tìm trạm gần nhất:", error);
      res.status(500).json({ message: "Lỗi server khi tìm trạm gần nhất" });
    }
  },
  
  async searchStations(req, res) {
    try {
      const { brand, fueltype_name } = req.query;
      const stations = await mapModel.searchStations({ brand, fueltype_name });
      res.json(stations); // Chỉ controller được quyền gửi phản hồi HTTP
    } catch (error) {
      console.error("Lỗi khi tìm kiếm trạm:", error);
      res.status(500).json({ message: "Lỗi server khi tìm kiếm trạm" });
    }
  },

  async filterStations(req, res) {
    try {
      const {lat,lng,radius,brand,fueltype_name,
      } = req.query;

      if (!lat || !lng || !radius) {
        return res.status(400).json({ message: "Thiếu thông tin tọa độ hoặc bán kính" });
      }

      const stations = await mapModel.filterStations({
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        radius: parseFloat(radius),
        brand,
        fueltype_name,
      });

      res.json(stations);
    } catch (error) {
      console.error("❌ Lỗi khi lọc trạm:", error);
      res.status(500).json({ message: "Lỗi server khi lọc trạm" });
    }
  },
}



module.exports = userController;
