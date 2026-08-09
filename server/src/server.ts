import app from "./app";
import { PORT } from "./config/constants";

const server = app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`🚀 IndustriaLink Express server is running...`);
  console.log(`🔌 Listening on port: ${PORT}`);
  console.log(`🌐 Base API URL: http://localhost:${PORT}/api`);
  console.log(`===============================================`);
});

process.on("unhandledRejection", (err: any) => {
  console.error("Unhandled Rejection:", err);
  server.close(() => process.exit(1));
});
