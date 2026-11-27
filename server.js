import dns from "node:dns";
import config from "./config/config.js";
import app from "./server/express.js";
import mongoose from "mongoose";

// Google DNS
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Connect to MongoDB before starting Express
mongoose
  .connect(config.mongoUri)
  .then(() => {
    console.log("Connected to the database!");

    app.listen(config.port, () => {
      console.info(
        "Server started on port %s.",
        config.port
      );
    });
  })
  .catch((err) => {
    console.error(
      "MongoDB connection failed:",
      err.message
    );
    process.exit(1);
  });

mongoose.connection.on("error", (err) => {
  console.error("MongoDB error:", err.message);
});
