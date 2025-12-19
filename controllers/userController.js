import bcrypt from "bcryptjs";
import User from "../models/User.js";
import jwt from 'jsonwebtoken';
import generateOTP from '../utils/generateOTP.js';
import { sendEmail, forgetPassword } from '../utils/sendgrid.js';
import dotenv from 'dotenv';
dotenv.config();

// JWT token generator
function generateToken(user) {
  return jwt.sign(
    {
      id: user._id,
      tokenVersion: user.tokenVersion
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// Register Controller
export const registerUser = async (req, res) => {
  try {
    const {
      companyName,
      regNumber,
      vatId,
      firstName,
      lastName,
      email,
      password,
      role
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }
    
    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 6 * 60 * 1000); // expires in 6 mins

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save User
    const newUser = new User({
      companyName,
      regNumber,
      vatId,
      firstName,
      lastName,
      email,
      password: hashedPassword,
      otp,
      otpExpiresAt,
      role
    });

    await newUser.save();

    if (email) {
      try {
        await sendEmail(email, otp);
      } catch (err) {
        console.error("SendGrid error:", err.response?.body || err);
        return res.status(500).json({ message: "Failed to send OTP email" });
      }
      return res.status(200).json({ message: 'OTP sent to email', email, otp });
    }

    res.status(201).json({ success: true, message: "User registered successfully", newUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

// ✅ Verify OTP after Signup
// export const verifyOTP = async (req, res) => {
//   try {
//     let { email, phone, otp } = req.body; // Added phone
//     email = email ? email.trim() : undefined;
//     phone = phone ? phone.trim() : undefined;

//     // Find user by email or phone
//     const user = email
//       ? await User.findOne({ email })
//       : await User.findOne({ phone });

//     if (!user) return res.status(400).json({ message: 'User not found' });

//     const now = new Date();
//     const otpExpiry = new Date(user.otpExpiresAt);

//     // 🔒 Validate OTP
//     if (!user.otp || user.otp !== otp) {
//       return res.status(400).json({ message: "Invalid OTP" });
//     }

//     if (now > otpExpiry) {
//       return res.status(400).json({ message: "OTP expired" });
//     }

//     // ✅ Auto-set user as verified
//     user.otp = undefined;
//     user.otpExpiresAt = undefined;
//     user.isVerified = true; // 👈 Mark user verified
//     await user.save();

//     // 🔑 Generate JWT
//     const freshUser = await User.findById(user._id);
//     const token = generateToken(freshUser);

//     // Track device activity for security
//     await trackDeviceActivity(req, user._id, 'Current Device')

//     return res.status(200).json({
//       success: true,
//       message: "OTP verified successfully",
//       token,
//     });
//   } catch (err) {
//     console.error('Error in verifyOTP:', err);
//     return res.status(500).json({ message: 'Server error during OTP verification' });
//   }
// };

// LOGIN CONTROLLER
export const loginUser = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Validate fields
    if (!email || !password || !role) {
      return res.status(400).json({ message: "Email and Password are required" });
    }

    // Find user by email
    const user = await User.findOne({ email, role });
    if (!user) {
      return res.status(404).json({ message: "No account found with this email" });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password" });
    }
    
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiresAt = new Date(Date.now() + 6 * 60 * 1000);
    await user.save();

    if (email) {
      try {
        await sendEmail(email, otp);
      } catch (err) {
        console.error("SendGrid error:", err.response?.body || err);
        return res.status(500).json({ message: "Failed to send OTP email" });
      }
      return res.status(200).json({ message: 'OTP sent to email', email, otp });
    }

    res.status(200).json({
      message: "Login successful",
      user
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// ✅ Verify OTP for Login
export const verifyLoginOTP = async (req, res) => {
  try {
    let { email, otp } = req.body;
    email = email ? email.trim() : undefined;

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: "Email and OTP are required." });
    }

    let user;
    if (email) {
      user = await User.findOne({ email });
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const now = new Date();
    const otpExpiry = new Date(user.otpExpiresAt);

    // 🔒 Validate OTP
    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (now > otpExpiry) {
      return res.status(400).json({ message: "OTP expired" });
    }

    await user.save();

    // 🔑 Generate JWT
    const freshUser = await User.findById(user._id);
    const token = generateToken(freshUser);

    if (email) {
      console.log(` OTP verified successfully for ${email}.`);
    }

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully.',
      token,
      user
    });
  } catch (err) {
    console.error(' Server error during OTP verification:', err);
    return res.status(500).json({ success: false, message: 'Server error during OTP verification.' });
  }
};

// 🔁 Resend OTP
export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;
    console.log(`Email : ${email}`)

    if (!email || !email.trim()) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email: email.trim() });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const now = Date.now();
    const cooldownPeriod = 30 * 1000; // 30 sec

    if (user.lastOtpSentAt && now - user.lastOtpSentAt < cooldownPeriod) {
      const secondsLeft = Math.ceil((cooldownPeriod - (now - user.lastOtpSentAt)) / 1000);
      return res.status(429).json({
        message: `Please wait ${secondsLeft} seconds before requesting a new OTP.`,
      });
    }

    // Generate new OTP
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiresAt = new Date(now + 5 * 60 * 1000); // 5 minutes
    user.lastOtpSentAt = now;

    await user.save();

    // Send Email (Uncomment when ready)
    try {
      await sendEmail(email, otp);
    } catch (err) {
      console.error("SendGrid error:", err.response?.body || err);
      return res.status(500).json({ message: "Failed to send OTP email" });
    }

    return res.status(200).json({
      message: "OTP resent successfully",
      email,
      otp, // remove in production
    });

  } catch (err) {
    console.error("Error in resendOTP:", err);
    return res.status(500).json({ message: "Server error during resend OTP" });
  }
};

// Forget Password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });

    if (!user)
      return res.status(404).json({ message: "User not found with this email" });

    // 🔑 Generate JWT
    const freshUser = await User.findById(user._id);
    const token = generateToken(freshUser);

    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    // Send Email (Uncomment when ready)
    try {
      await forgetPassword(email, resetLink);
    } catch (err) {
      console.error("SendGrid error:", err.response?.body || err);
      return res.status(500).json({ message: "Failed to send OTP email" });
    }

    res.json({
      message: "Reset password link sent to your email",
      resetLink,
    });

  } catch (error) {
    res.status(500).json({ message: "Error sending email", error });
  }
};

// Reset Password
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    if (!newPassword)
      return res.status(400).json({ message: "New password required" });

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Hash new password
    const hashed = await bcrypt.hash(newPassword, 10);

    user.password = hashed;
    await user.save();

    res.json({ success: true, message: "Password reset successful", user });

  } catch (error) {
    res.status(500).json({ message: "Invalid or expired token", error });
  }
};

// Upload Media
export const uploadMedia = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // 🟣 User ID sent from frontend or decoded from token
    const { userId } = req.params;
    const { type } = req.body;
    if (!userId) {
      return res.status(400).json({ message: "User ID required" });
    }

    // Construct file URL
    const fileUrl = {
      // filename: req.file.filename,
      url: `/uploads/${req.file.filename}`
    };

    // 🟣 Option 1: Store file in user's profile
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (type === 'Media') {
      user.media = user.media || [];
      user.media.push(fileUrl);
      await user.save();
    }
    if (type === 'Story') {
      user.story = user.story || [];
      user.story.push(fileUrl);
      await user.save();
    }

    return res.status(200).json({
      message: "Files uploaded successfully",
      files: [fileUrl],
      userId,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({ message: "Server error during upload" });
  }
};

// Endpoint to get list of uploaded files
export const getuploadMedia = async (req, res) => {
  try {
    const { userId } = req.params; // get from route param /media/:userId
    const user = await User.findById(userId);

    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({
      message: "User media fetched successfully",
      files: user.media || [],
    });
  } catch (error) {
    console.error("Fetch media error:", error);
    res.status(500).json({ message: "Server error fetching media" });
  }
};