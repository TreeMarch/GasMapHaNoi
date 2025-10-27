const app = require("./src/app");
const { connectDb } = require("./src/config/db");

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  await connectDb();

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
};

startServer();
