import express from "express";
import cookieParser from "cookie-parser";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/auth.routes.js";
import contactRoutes from "./routes/contact.routes.js";
import educationRoutes from "./routes/education.routes.js";
import projectRoutes from "./routes/project.routes.js";
import userRoutes from "./routes/user.routes.js";
const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/qualifications", educationRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/users", userRoutes);
app.use("/api", (req, res) => res.status(404).json({ error: "API route not found" }));
const dist = fileURLToPath(new URL("../client/dist/", import.meta.url));
const index = fileURLToPath(new URL("../client/dist/index.html", import.meta.url));
if (existsSync(index)) {
  app.use(express.static(dist));
  app.get(/.*/, (req, res) => res.sendFile(index));
} else {
  app.get("/", (req, res) => res.json({ message: "Welcome to My Portfolio application." }));
}
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.name === "UnauthorizedError") return res.status(401).json({ error: "Invalid or missing authentication token" });
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
  if (err.status === 413) return res.status(413).json({ error: "Request too large" });
  console.error(err);
  res.status(500).json({ error: "Server error" });
});
export default app;
