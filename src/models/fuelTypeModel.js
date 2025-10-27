const { pool } = require("../config/db.js");

async function getAllFuelTypes() {
  const result = await pool.query("SELECT * FROM fueltypes ORDER BY fueltype_id ASC");
  return result.rows;
}

async function getFuelTypeById(fueltype_id) {
  const result = await pool.query(
    `SELECT * FROM fueltypes WHERE fueltype_id = $1`,
    [fueltype_id]
  );
  return result.rows[0];
}

async function createFuelType(fuelTypeData) {
  const { fueltype_name, description } = fuelTypeData;
  const result = await pool.query(
    "INSERT INTO fueltypes (fueltype_name, description) VALUES ($1, $2) RETURNING *",
    [fueltype_name, description]
  );
  return result.rows[0];
}

async function updateFuelType(fueltype_id, fuelTypeData) {
  const { fueltype_name, description } = fuelTypeData;
  const result = await pool.query(
    "UPDATE fueltypes SET fueltype_name = $1, description = $2  WHERE fueltype_id = $3 RETURNING *",
    [fueltype_name, description, fueltype_id]
  );
  return result.rows[0];
}

async function deleteFuelType(fueltype_id) {
  const result = await pool.query("DELETE FROM fueltypes WHERE fueltype_id = $1 RETURNING *", [fueltype_id]);
  return result.rows[0];
}

// Lấy danh sách fuel type của một trạm xăng
async function getFuelTypesByStationId(stationId) {
  const result = await pool.query(
    `SELECT ft.*, sf.price, sf.is_available
     FROM fueltypes ft
     JOIN station_fueltypes sf ON ft.fueltype_id = sf.fueltype_id
     WHERE sf.station_id = $1
     ORDER BY ft.fueltype_name ASC`,
    [stationId]
  );
  return result.rows;
}

module.exports = {
  getAllFuelTypes,
  getFuelTypeById,
  createFuelType,
  updateFuelType,
  deleteFuelType,
  getFuelTypesByStationId
};
