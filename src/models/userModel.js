const { pool } = require("../config/db.js");

async function getAllUsers() {
  try {
    const result = await pool.query(
      `SELECT user_id, username, email, role, created_at
       FROM users
       ORDER BY created_at DESC`
    );
    return result.rows;
  } catch (err) {
    console.error("Lỗi truy vấn người dùng:", err);
    throw err;
  }
}

async function getUserById(id) {
  const data = await pool.query(
    `SELECT user_id, username, email, role, created_at FROM users WHERE user_id = $1`,
    [id]
  );

  return data.rows[0];
}

// Cập nhật thông tin người dùng
async function updateUser(id, username, email, role) {
  await pool.query(
    `UPDATE users SET username = $1, email = $2, role = $3 WHERE user_id = $4`,
    [username, email, role, id]
  );
}

// Xóa người dùng
async function deleteUser(id) {
  await pool.query(`DELETE FROM users WHERE user_id = $1`, [id]);
}
module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
