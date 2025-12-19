import express from "express";
import { registerUser, loginUser, verifyLoginOTP, resendOTP, uploadMedia, getuploadMedia, forgotPassword,resetPassword } from "../controllers/userController.js";
import { upload } from '../utils/upload.js'
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Register Supplier
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post('/verify', verifyLoginOTP)
router.post('/resend', resendOTP)
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

router.post('/upload/:userId', upload.single('file'), uploadMedia);
router.get('/media/:userId', protect, getuploadMedia);

export default router;
