const { pool } = require("../config/db.js");

async function getAllServices() {
  const result = await pool.query("SELECT * FROM services ORDER BY service_id ASC");
  return result.rows;
}

async function getServiceById(service_id) {
  const result = await pool.query("SELECT * FROM services WHERE service_id = $1", [service_id]);
  return result.rows[0];
}

async function createService(serviceData) {
  const { service_name, description} = serviceData;
  const result = await pool.query(
    "INSERT INTO services (service_name, description) VALUES ($1, $2) RETURNING *",
    [service_name, description]
  );
  return result.rows[0];
}

async function updateService(service_id, serviceData) {
  const { service_name, description} = serviceData;
  const result = await pool.query(
    "UPDATE services SET service_name = $1, description = $2 WHERE service_id = $3 RETURNING *",
    [service_name, description, service_id]
  );
  return result.rows[0];
}

async function deleteService(service_id) {
  const result = await pool.query("DELETE FROM services WHERE service_id = $1 RETURNING *", [service_id]);
  return result.rows[0];
}

// Lấy danh sách service của một trạm xăng
async function getServicesByStationId(stationId) {
  const result = await pool.query(
    `SELECT s.*, ss.is_active
     FROM services s
     JOIN station_service ss ON s.service_id = ss.service_id
     WHERE ss.station_id = $1
     ORDER BY s.service_name ASC`,
    [stationId]
  );
  return result.rows;
}

module.exports = {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  getServicesByStationId
}