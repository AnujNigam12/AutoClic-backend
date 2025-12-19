import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema({
  filename: String,
  url: String,
  uploadedAt: { type: Date, default: Date.now },
});

const userSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true },
    regNumber: { type: String, required: true },
    vatId: { type: String, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['Supplier', 'Buyer'], default: 'Buyer' },

    // Address
    streetAddress: { type: String },
    city: { type: String },
    postal: { type: String },
    country: { type: String },

    // File upload URL
    documentUrl: [mediaSchema],
    
  otp: { type: String },
  
  otpExpiresAt: {
    type: Date,
  required: false,
  },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
