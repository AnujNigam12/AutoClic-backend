import mongoose from "mongoose";

const permissionSchema = new mongoose.Schema({
  group: { type: String, required: true },
  permission: { type: [String], default: [], required: true }
});

const addRoleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: "" },
    permissions: [permissionSchema]
  },
  { timestamps: true }
);

const AddRole = mongoose.model("AddRole", addRoleSchema);
export default AddRole;