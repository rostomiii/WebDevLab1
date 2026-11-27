import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

const envPath = fileURLToPath(
  new URL("../.env", import.meta.url)
);

dotenv.config({ path: envPath });

const config = {
  env: process.env.NODE_ENV || "development",
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET,
  mongoUri: process.env.MONGODB_URI
};

if (!config.jwtSecret) {
  throw new Error("JWT_SECRET is missing from .env");
}

if (!config.mongoUri) {
  throw new Error("MONGODB_URI is missing from .env");
}

export default config;