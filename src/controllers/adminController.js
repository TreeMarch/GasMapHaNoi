const userModel = require("../models/userModel");
const stationModel = require("../models/gasstationModel");
const fuelTypeModel = require("../models/fuelTypeModel");
const serviceModel = require("../models/serviceModel")

const adminController = {
  //all user
  async listUsers(req, res) {
    const users = await userModel.getAllUsers();
    res.render("admin/users", { title: "Danh sách người dùng", users });
  },
  //an user
  async viewUser(req, res) {
    const { id } = req.params;
    const user = await userModel.getUserById(id);
    if (!user) {
      req.flash("error", "Không tìm thấy người dùng!");
      return res.redirect("/admin/users");
    }
    res.render("admin/userDetail", { title: "Chi tiết người dùng", user });
  },
  // edit user form
  async editUserForm(req, res) {
    const { id } = req.params;
    const user = await userModel.getUserById(id);
    if (!user) {
      req.flash("error", "Không tìm thấy người dùng!");
      return res.redirect("/admin/users");
    }
    res.render("admin/userEdit", { title: "Chỉnh sửa người dùng", user });
  },
  //edit user logic
  async updateUser(req, res) {
    const { id } = req.params;
    const { username, email, role } = req.body;
    await userModel.updateUser(id, username, email, role);
    req.flash("success", "Cập nhật thành công!");
    res.redirect("/admin/users");
  },
  // delete user
  async deleteUser(req, res) {
    const { id } = req.params;
    await userModel.deleteUser(id);
    req.flash("success", "Xóa người dùng thành công!");
    res.redirect("/admin/users");
  },

  // =========================================
  async listStations(req, res) {
    try {
      const stations = await stationModel.getAllStations();
      const stats = await stationModel.getStationStats();
      res.render("admin/stations", {
        title: "Danh sách trạm xăng",
        stations,
        stats,
      });
    } catch (error) {
      console.error("Lỗi khi lấy danh sách trạm:", error);
      req.flash("error", "Không thể tải danh sách trạm xăng.");
      res.redirect("/admin/stations");
    }
  },

  async showCreateForm(req, res) {
  try {
    const [services, fuelTypes] = await Promise.all([
      serviceModel.getAllServices(),
      fuelTypeModel.getAllFuelTypes()
    ]);
    
    res.render("admin/create-station", { 
      services,
      fuelTypes 
    });
  } catch (error) {
    console.error(error);
    req.flash("error", "Lỗi khi hiển thị trang thêm trạm xăng");
    res.redirect("/admin/stations");
    }
  },

  async createStation(req, res) {
  try {
    const {
      name,
      address,
      phone,
      brand,
      status,
      open_hours,
      station_longitude,
      station_latitude,
    } = req.body;

    // 1️⃣ Tạo trạm xăng
    const stationId = await stationModel.createStation({
      name,
      address,
      phone,
      brand,
      status: status || "active",
      open_hours: open_hours || "06:00 - 22:00",
      station_longitude: parseFloat(station_longitude),
      station_latitude: parseFloat(station_latitude),
    });

    console.log("✅ Trạm mới tạo có ID:", stationId);

    // 2️⃣ Loại nhiên liệu
    const fuelData = [];
    const fuelTypes = Object.keys(req.body)
      .filter(key => key.startsWith("fuel_price_"))
      .map(key => key.replace("fuel_price_", ""));

    for (const fueltypeId of fuelTypes) {
      const price = req.body[`fuel_price_${fueltypeId}`];
      const availability = req.body[`fuel_is_available_${fueltypeId}`];
      const isSelected = req.body.fuel_types?.includes(fueltypeId);

      if (isSelected) {
        fuelData.push({
          fueltype_id: Number(fueltypeId),
          price: parseFloat(price) || 0,
          is_available: availability === "true" || availability === true,
        });
      }
    }

    if (fuelData.length > 0) {
      await stationModel.insertStationFuelTypes(stationId, fuelData);
      console.log("✅ Đã thêm fuel types cho trạm");
    }

    // 3️⃣ Dịch vụ
    let serviceIds = [];
    if (req.body.services) {
      serviceIds = Array.isArray(req.body.services)
        ? req.body.services.map(id => Number(id))
        : [Number(req.body.services)];
    }

    if (serviceIds.length > 0) {
      await stationModel.insertStationServices(stationId, serviceIds);
      console.log("✅ Đã thêm services cho trạm");
    }

    req.flash("success", "Thêm trạm xăng thành công!");
    res.redirect("/admin/stations");
  } catch (error) {
    console.error("❌ Lỗi khi thêm trạm xăng:", error);
    req.flash("error", "Không thể thêm trạm xăng, vui lòng thử lại!");
    res.redirect("/admin/stations/create");
    }
  },

  async showEditForm(req,res){
    try{
    const id = req.params.id;

      // Lấy thông tin trạm, danh sách dịch vụ và loại nhiên liệu
    const station = await stationModel.getStationById(id);
    const services = await serviceModel.getAllServices();
    const fuelTypes = await fuelTypeModel.getAllFuelTypes();

    const stationServices = await serviceModel.getServicesByStationId(id);
    const stationFuelTypes = await fuelTypeModel.getFuelTypesByStationId(id);
    
    if (!station) {
      req.flash("error", "Không tìm thấy trạm xăng!");
      return res.redirect("/admin/stations");
    }

    res.render("admin/station-edit", {
      title: "Chỉnh sửa trạm xăng",
      station,
      services,
      fuelTypes,
      stationServices,
      stationFuelTypes,
    });

    }catch(error){
      console.error(" Lỗi khi tải trang chỉnh sửa trạm:", error);
      req.flash("error", "Không thể tải thông tin trạm xăng!");
      res.redirect("/admin/stations");
    }
  },

  async updateStation(req, res) {
  try {
    const id = req.params.id;

    const {name,address,phone,brand,status,open_hours,station_longitude,station_latitude,} = req.body;

    // 1️⃣ Cập nhật bảng gasstations
    const updatedStation = await stationModel.updateStation(id, {
      name,
      address,
      phone,
      brand,
      status,
      open_hours,
      station_longitude: parseFloat(station_longitude),
      station_latitude: parseFloat(station_latitude),
    });

    console.log(" Đã cập nhật trạm:", updatedStation.station_id);

    // 2️⃣ Xóa dữ liệu cũ trong 2 bảng trung gian
    await stationModel.deleteStationFuelTypes(id);
    await stationModel.deleteStationServices(id);

    // 3️⃣ Ghi lại fueltypes mới
    const fuelData = [];
    const fuelTypes = Object.keys(req.body)
      .filter(key => key.startsWith("fuel_price_"))
      .map(key => key.replace("fuel_price_", ""));

    for (const fueltypeId of fuelTypes) {
      const price = req.body[`fuel_price_${fueltypeId}`];
      const availability = req.body[`fuel_is_available_${fueltypeId}`];
      const isSelected = req.body.fuel_types?.includes(fueltypeId);

      if (isSelected) {
        fuelData.push({
          fueltype_id: Number(fueltypeId),
          price: parseFloat(price) || 0,
          is_available: availability === "true" || availability === true,
        });
      }
    }

    if (fuelData.length > 0) {
      await stationModel.insertStationFuelTypes(id, fuelData);
      console.log(" Đã cập nhật fuel types cho trạm");
    }

    // 4️⃣ Ghi lại services mới
    let serviceIds = [];
    if (req.body.services) {
      serviceIds = Array.isArray(req.body.services)
        ? req.body.services.map(s => Number(s))
        : [Number(req.body.services)];
    }

    if (serviceIds.length > 0) {
      await stationModel.insertStationServices(id, serviceIds);
      console.log(" Đã cập nhật services cho trạm");
    }

    req.flash("success", "Cập nhật trạm xăng thành công!");
    res.redirect("/admin/stations");
  } catch (error) {
    console.error(" Lỗi khi cập nhật trạm xăng:", error);
    req.flash("error", "Không thể cập nhật trạm xăng, vui lòng thử lại!");
    res.redirect(`/admin/stations/edit/${req.params.id}`);
    }
  },

  async showStationDetail(req, res) {
  try {
    const id = req.params.id;

    const [station, stationServices, stationFuelTypes] = await Promise.all([
      stationModel.getStationById(id),
      serviceModel.getServicesByStationId(id),
      fuelTypeModel.getFuelTypesByStationId(id)
    ]);

    if (!station) {
      req.flash("error", "Không tìm thấy trạm xăng");
      return res.redirect("/admin/stations");
    }

    res.render("admin/station-detail", {
      title: "Chi tiết trạm xăng",
      station,
      stationServices,
      stationFuelTypes
    });
  } catch (error) {
    console.error("Lỗi khi hiển thị chi tiết trạm xăng:", error);
    req.flash("error", "Lỗi khi hiển thị chi tiết trạm xăng");
    res.redirect("/admin/stations");
    }
  },

  async deleteStation(req, res) {
    try {
      const { id } = req.params;
      const deletedStation = await stationModel.deleteStation(id);

      if (!deletedStation) {
        req.flash("error", "Không tìm thấy trạm để xóa!");
        return res.redirect("/admin/stations");
      }

      const remaining = await stationModel.countStations();

      req.flash(
        "success",
        `Đã xóa trạm xăng: ${deletedStation.name}. Còn lại ${remaining} trạm.`
      );

      res.redirect("/admin/stations");
    } catch (error) {
      console.error("Lỗi khi xóa trạm:", error);
      req.flash("error", "Không thể xóa trạm xăng. Vui lòng thử lại!");
      res.redirect("/admin/stations");
    }
  },
  // =========================================

  // Hiển thị danh sách dịch vụ
  async listService(req,res){
    try {
      const services = await serviceModel.getAllServices();
      res.render("admin/services/index",{title: "Danh sách dịch vụ",services})
    } catch (error) {
    console.error(error);
    res.status(500).send("Lỗi server khi lấy danh sách dịch vụ");
    }
  },

  async showServiceDetail(req,res){
    try {
    const id = req.params.service_id;
    const service = await serviceModel.getServiceById(id);

    if (!service) {
      req.flash("error", "Không tìm thấy dịch vụ");
      return res.redirect("/admin/services");
    }

    res.render("admin/services/detail", { service });
  } catch (error) {
    console.error(error);
    req.flash("error", "Lỗi khi hiển thị chi tiết dịch vụ");
    res.redirect("/admin/services");
    }
  },

  async formCreateService(req,res){
    try {
    res.render("admin/services/create");
  } catch (error) {
    console.error(error);
    res.status(500).send("Lỗi server khi hiển thị form thêm dịch vụ");
    }
  },

  async createService(req,res){
  try {
    const { service_name, description } = req.body;

    const serviceData = {
      service_name,
      description
    };

    await serviceModel.createService(serviceData);
    req.flash("success", "Dịch vụ đã được tạo thành công!");
    res.redirect("/admin/services");
  } catch (error) {
    console.error(error);
    req.flash("error", "Lỗi khi tạo dịch vụ mới");
    res.redirect("/admin/services/create"); 
    }
  },

  async formUpdateService(req,res){
    try {
    const id = req.params.service_id;
    const service = await serviceModel.getServiceById(id);

    if (!service) {
      req.flash("error", "Không tìm thấy dịch vụ");
      return res.redirect("/admin/services");
    }

    res.render("admin/services/edit", { service });
  } catch (error) {
    console.error("Error showing update form:", error);
    req.flash("error", "Lỗi khi hiển thị form sửa dịch vụ");
    res.redirect("/admin/services");
    }
  },

  async updateService(req,res){
    try {
    const id = req.params.service_id;
    const { service_name, description} = req.body;

    const serviceData = {
      service_name,
      description,
    };

    const updatedService = await serviceModel.updateService(id, serviceData);

    if (!updatedService) {
      req.flash("error", "Không tìm thấy dịch vụ để cập nhật");
      return res.redirect("/admin/services");
    }

    req.flash("success", "Dịch vụ đã được cập nhật thành công!");
    res.redirect("/admin/services");
  } catch (error) {
    console.error(error);
    req.flash("error", "Lỗi khi cập nhật dịch vụ");
    res.redirect(`/admin/services/edit/${req.params.service_id}`);
    }
  },

  async deleteService(req,res){
    try {
    const id = req.params.service_id;
    const deletedService = await serviceModel.deleteService(id);

    if (!deletedService) {
      req.flash("error", "Không tìm thấy dịch vụ để xóa");
      return res.redirect("/admin/services");
    }

    req.flash("success", "Dịch vụ đã được xóa thành công!");
    res.redirect("/admin/services");
  } catch (error) {
    console.error(error);
    req.flash("error", "Lỗi khi xóa dịch vụ");
    res.redirect("/admin/services");
    }
  },
  // =========================================

  async listFuelType(req,res){
    try {
    const fuelTypes = await fuelTypeModel.getAllFuelTypes();
    res.render("admin/fuel-types/index", {title: "Danh sách nhiên liệu" ,fuelTypes });
  } catch (error) {
    console.error(error);
    res.status(500).send("Lỗi server khi lấy danh sách loại nhiên liệu");
    }
  },

  async showFuelTypeDetail(req,res){
    try {
    const id = req.params.fueltype_id;
    const fuelType = await fuelTypeModel.getFuelTypeById(id);

    if (!fuelType) {
      req.flash("error", "Không tìm thấy loại nhiên liệu");
      return res.redirect("/admin/fuel-types");
    }

    res.render("admin/fuel-types/detail", { fuelType });
  } catch (error) {
    console.error(error);
    req.flash("error", "Lỗi khi hiển thị chi tiết loại nhiên liệu");
    res.redirect("/admin/fuel-types");
    }
  },

  async formCreateFuelType(req,res){
    try {
    res.render("admin/fuel-types/create");
  } catch (error) {
    console.error(error);
    res.status(500).send("Lỗi server khi hiển thị form thêm loại nhiên liệu");
    }
  },

  async createFuelType(req,res){
    try {
    const { fueltype_name, description } = req.body;

    const fuelTypeData = {
      fueltype_name,
      description,
    };

    await fuelTypeModel.createFuelType(fuelTypeData);
    req.flash("success", "Loại nhiên liệu đã được tạo thành công!");
    res.redirect("/admin/fuel-types");
  } catch (error) {
    console.error(error);
    req.flash("error", "Lỗi khi tạo loại nhiên liệu mới");
    res.redirect("/admin/fuel-types/create");
    }
  },

  async deleteFuelType(req,res){
    try {
    const id = req.params.fueltype_id;
    const deletedFuelType = await fuelTypeModel.deleteFuelType(id);

    if (!deletedFuelType) {
      req.flash("error", "Không tìm thấy loại nhiên liệu để xóa");
      return res.redirect("/admin/fuel-types");
    }

    req.flash("success", "Loại nhiên liệu đã được xóa thành công!");
    res.redirect("/admin/fuel-types");
  } catch (error) {
    console.error(error);
    req.flash("error", "Lỗi khi xóa loại nhiên liệu");
    res.redirect("/admin/fuel-types");
    }
  },

  async formUpdateFuelType(req,res){
    try {
    const id = req.params.fueltype_id;
    const fuelType = await fuelTypeModel.getFuelTypeById(id);

    if (!fuelType) {
      req.flash("error", "Không tìm thấy loại nhiên liệu");
      return res.redirect("/admin/fuel-types");
    }

    res.render("admin/fuel-types/edit", { fuelType });
  } catch (error) {
    console.error("Error showing update form:", error);
    req.flash("error", "Lỗi khi hiển thị form sửa loại nhiên liệu");
    res.redirect("/admin/fuel-types");
    }
  },

  async updateFuelType(req,res){
    try {
    const id = req.params.fueltype_id;
    const { fueltype_name, description } = req.body;

    const fuelTypeData = {
      fueltype_name,
      description,
      
    };

    const updatedFuelType = await fuelTypeModel.updateFuelType(id, fuelTypeData);

    if (!updatedFuelType) {
      req.flash("error", "Không tìm thấy loại nhiên liệu để cập nhật");
      return res.redirect("/admin/fuel-types");
    }

    req.flash("success", "Loại nhiên liệu đã được cập nhật thành công!");
    res.redirect("/admin/fuel-types");
  } catch (error) {
    console.error(error);
    req.flash("error", "Lỗi khi cập nhật loại nhiên liệu");
    res.redirect(`/admin/fuel-types/edit/${req.params.fueltype_id}`);
    }
  },

};

  



module.exports = adminController;
