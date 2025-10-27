const { pool } = require("../config/db.js");

async function getAllStation(){
    const result = await pool.query("SELECT * FROM gasstations");
    return result.rows;
}

async function searchStations({ brand, fueltype_name }) {
  let query = `
    SELECT DISTINCT 
      gs.id AS station_id,
      gs.name AS station_name,
      gs.address,
      gs.station_latitude,
      gs.station_longitude,
      gs.brand,
      gs.status,
      gs.open_hours,
      ST_AsText(gs.geom) AS location
    FROM gasstations gs
    JOIN station_fueltypes sf ON gs.id = sf.station_id
    JOIN fueltypes ft ON sf.fueltype_id = ft.fueltype_id
    WHERE 1=1
  `;

  const values = [];

  if (brand) {
    values.push(brand);
    query += ` AND gs.brand = $${values.length}`;
  }

  if (fueltype_name) {
    values.push(fueltype_name);
    query += ` AND ft.fueltype_name = $${values.length}`;
  }

  query += " ORDER BY gs.name ASC;";

  const result = await pool.query(query, values);
  return result.rows; 
}


async function filterStations({ lat, lng, radius, brand, fuel_name }) {
  let query = `
    SELECT DISTINCT 
      gs.id AS station_id,
      gs.name AS station_name,
      gs.address AS station_address,
      gs.station_latitude,
      gs.station_longitude,
      gs.brand,
      gs.status,
      gs.open_hours,
      f.fueltype_name AS fuel_name,
      sf.price AS fuel_price,
      gs.phone AS contact_number,
      ST_AsText(gs.geom) AS location
    FROM gasstations gs
    JOIN station_fueltypes sf ON gs.id = sf.station_id
    JOIN fueltypes f ON sf.fueltype_id = f.fueltype_id
    WHERE 1=1
  `;

  const values = [];

  // 🔹 Lọc theo thương hiệu (nếu có)
  if (brand) {
    values.push(brand);
    query += ` AND gs.brand = $${values.length}`;
  }

  // 🔹 Lọc theo loại nhiên liệu (nếu có)
  if (fuel_name) {
    values.push(fuel_name);
    query += ` AND f.fueltype_name = $${values.length}`;
  }

  // 🔹 Lọc theo bán kính (ST_DWithin)
  values.push(lng, lat, radius * 1000); // đổi km sang m
  query += `
    AND ST_DWithin(
      gs.geom::geography,
      ST_SetSRID(ST_MakePoint($${values.length - 2}, $${values.length - 1}), 4326)::geography,
      $${values.length}
    )
  `;

  query += " ORDER BY gs.name ASC;";

  const result = await pool.query(query, values);
  return result.rows;
}



async function getStationByIdWithDetail(stationId){
    const result = await pool.query(
      `SELECT 
        gs.id AS station_id,
        gs.name AS station_name,
        gs.address,
        gs.station_latitude,
        gs.station_longitude,
        gs.phone,
        gs.brand,
        gs.status,
        gs.open_hours,
        ST_AsText(gs.geom) AS location,

        -- Dịch vụ
        COALESCE(
            JSON_AGG(
            DISTINCT JSONB_BUILD_OBJECT(
                'service_id', s.service_id,
                'service_name', s.service_name,
                'is_active', ss.is_active
            )
            ) FILTER (WHERE s.service_id IS NOT NULL),
            '[]'
        ) AS services,

        -- Nhiên liệu
        COALESCE(
            JSON_AGG(
            DISTINCT JSONB_BUILD_OBJECT(
                'fueltype_id', ft.fueltype_id,
                'fueltype_name', ft.fueltype_name,
                'price', sf.price,
                'is_available', sf.is_available
            )
            ) FILTER (WHERE ft.fueltype_id IS NOT NULL),
            '[]'
        ) AS fuels

        FROM gasstations gs
        LEFT JOIN station_service ss ON gs.id = ss.station_id
        LEFT JOIN services s ON ss.service_id = s.service_id
        LEFT JOIN station_fueltypes sf ON gs.id = sf.station_id
        LEFT JOIN fueltypes ft ON sf.fueltype_id = ft.fueltype_id
        WHERE gs.id = $1
        GROUP BY gs.id
        LIMIT 1;
      `,
      [stationId]
    );

    return result.rows[0];
}

async function getNearestStation({ lat, lng }) {
  const query = `
    SELECT 
      gs.id AS station_id,
      gs.name AS station_name,
      gs.address,
      gs.station_latitude,
      gs.station_longitude,
      gs.brand,
      gs.status,
      gs.open_hours,
      ST_AsText(gs.geom) AS location,
      ROUND(
        ST_Distance(
          gs.geom::geography,
          ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
        )
      ) AS distance_meters
    FROM gasstations gs
    WHERE gs.geom IS NOT NULL
    ORDER BY gs.geom <-> ST_SetSRID(ST_MakePoint($1, $2), 4326)
    LIMIT 1;
  `;

  const result = await pool.query(query, [lng, lat]);
  return result.rows[0]; 
}

module.exports = {
    getAllStation,
    getStationByIdWithDetail,
    getNearestStation,
    searchStations,
    filterStations
}