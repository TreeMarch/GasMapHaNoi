const { pool } = require("../config/db.js");

async function getAllStations() {
  const result = await pool.query("SELECT * FROM gasstations ORDER BY id ASC");
  return result.rows;
}

async function getStationById(id) {
  const result = await pool.query(
    `SELECT id, name, address,station_latitude,station_longitude ,brand, open_hours, phone, status,
            ST_AsText(geom) AS location
     FROM gasstations
     WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

async function createStation(stationData) {
  const {
    name,address,phone,brand,status,open_hours,station_longitude,station_latitude,} = stationData;

  const result = await pool.query(
    `
    INSERT INTO gasstations
    (name, address, phone, brand, status, open_hours, station_longitude, station_latitude, geom)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, ST_SetSRID(ST_MakePoint($7, $8), 4326))
    RETURNING id;
    `,
    [name, address, phone, brand, status, open_hours, station_longitude, station_latitude]
  );
  return result.rows[0].id;
}


  // Ghi dữ liệu vào bảng trung gian station_fueltypes
  async function insertStationFuelTypes(stationId, fuelData) {
    const query = `
      INSERT INTO station_fueltypes (station_id, fueltype_id, is_available, price)
      VALUES ($1, $2, $3, $4)
    `;

    for (const fuel of fuelData) {
      await pool.query(query, [
        stationId,
        fuel.fueltype_id,
        fuel.is_available,
        fuel.price,
      ]);
    }
}

  // Ghi dữ liệu vào bảng trung gian station_service
  async function insertStationServices(stationId, serviceIds) {
    const query = `
      INSERT INTO station_service (station_id, service_id, is_active)
      VALUES ($1, $2, true)
    `;

    for (const serviceId of serviceIds) {
      await pool.query(query, [stationId, serviceId]);
    }
}

async function deleteStationFuelTypes(stationId) {
  await pool.query(`DELETE FROM station_fueltypes WHERE station_id = $1`, [stationId]);
}

async function deleteStationServices(stationId) {
  await pool.query(`DELETE FROM station_service WHERE station_id = $1`, [stationId]);
}


async function updateStation(stationId, stationData) {
  const {name,address,phone,brand,status,open_hours,station_longitude,station_latitude,} = stationData;

  const query = `
    UPDATE gasstations
    SET
      name = $1,
      address = $2,
      phone = $3,
      brand = $4,
      status = $5,
      open_hours = $6,
      station_longitude = $7,
      station_latitude = $8,
      geom = ST_SetSRID(ST_MakePoint($7, $8), 4326)
    WHERE id = $9
    RETURNING *;
  `;

  const result = await pool.query(query, [name,address,phone,brand,status,open_hours,station_longitude,station_latitude,stationId,]);

  return result.rows[0];
}



async function deleteStation(id) {
  try {
    const result = await pool.query(
      "DELETE FROM gasstations WHERE id = $1 RETURNING *",
      [id]
    );
    return result.rows[0];
  } catch (error) {
    console.error("Lỗi khi xóa trạm:", error);
    throw error;
  }
}

// =============
// 📊 Hàm đếm số lượng theo trạng thái
async function getStationStats() {
  const result = await pool.query(`
    SELECT 
      COUNT(*) AS total,
      COUNT(*) FILTER (WHERE status = 'active') AS active,
      COUNT(*) FILTER (WHERE status = 'inactive') AS inactive,
      COUNT(*) FILTER (WHERE status = 'closed') AS closed,
      COUNT(*) FILTER (WHERE status = 'maintenance') AS maintenance
    FROM gasstations;
  `);
  return result.rows[0];
}

async function countStations() {
  try {
    const result = await pool.query("SELECT COUNT(*) AS total FROM gasstations");
    return parseInt(result.rows[0].total, 10);
  } catch (error) {
    console.error("Lỗi khi đếm số lượng trạm:", error);
    throw error;
  }
}

module.exports = {
  getAllStations,
  getStationById,
  createStation,
  updateStation,
  deleteStation,
  getStationStats,
  countStations,
  insertStationFuelTypes,
  insertStationServices,
  deleteStationFuelTypes,
  deleteStationServices,
};
