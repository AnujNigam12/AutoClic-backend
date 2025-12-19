import express from "express";
import {
    addUser,
    getUsers,
    createRole,
    getRoles,
    getRoleById
} from "../controllers/addUsRo.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Add User
router.post("/add-user", protect, addUser);
router.get('/get-user', protect, getUsers)

// Add Role
router.post("/create", protect, createRole);
router.get("/all", protect, getRoles);
router.get("/:id", getRoleById);

export default router;
