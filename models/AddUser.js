import mongoose from "mongoose";

const addUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    role: { type: String, enum: ["Customer", "Vendor", "Staff"], required: true },
    status: { type: String, enum: ["Active", "Inactive", "Suspended"], required: true },

    // Address
    address: { type: String, required: true }
  },
  { timestamps: true }
);

const AddUser = mongoose.model("AddUser", addUserSchema);
export default AddUser;