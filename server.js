import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { connectDB } from './config/db.js';
import userRoutes from "./routes/userRoutes.js";
import usroRoutes from "./routes/addUsRo.js";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.json());

// ✅ CORS Configuration
app.use(cors({
  origin: ["http://104.43.90.174:5001", "http://localhost:3000"],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

// MongoDB Connection
connectDB();

// Routes
app.use("/api/user", userRoutes);
app.use("/api/addUser", usroRoutes);
app.use("/api/addRole", usroRoutes);

// Server Start
const PORT = process.env.PORT || 3004;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
