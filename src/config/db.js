const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
  port: process.env.DB_PORT,
});

const connectDb = async () => {
  try {
    const client = await pool.connect();
    console.log("✅ Liên kết cơ sở dữ liệu thành công");
    client.release(); // trả connection về pool
  } catch (error) {
    console.error("❌ Lỗi liên kết cơ sở dữ liệu:", error.message);
    process.exit(1); // dừng server nếu không kết nối được DB
  }
};

module.exports = { pool, connectDb };
