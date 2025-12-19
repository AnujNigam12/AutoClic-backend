import AddUser from "../models/AddUser.js";
import AddRole from "../models/AddRole.js";

// Add User
export const addUser = async (req, res) => {
  try {
    const { name, email, phone, role, status, address } = req.body;

    if (!name || !email || !phone || !role || !status || !address) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const exists = await AddUser.findOne({ email });
    if (exists) {
      return res.status(409).json({ message: "User already exists" });
    }

    const user = await AddUser.create({
      name,
      email,
      phone,
      role,
      status,
      address
    });

    res.status(201).json({
      success: true,
      message: "User added successfully",
      data: user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Users
export const getUsers = async (req, res) => {
  try {
    const users = await AddUser.find().sort({ createdAt: -1 }); // latest first

    res.status(200).json({
      success: true,
      total: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Role
export const createRole = async (req, res) => {
  try {
    const { name, description, permissions } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Role name is required" });
    }

    const exists = await AddRole.findOne({ name });

    if (exists) {
      return res.status(409).json({ message: "Role already exists" });
    }

    const role = await AddRole.create({
      name,
      description,
      permissions
    });

    res.status(201).json({
      success: true,
      message: "Role created successfully",
      data: role
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Roles
export const getRoles = async (req, res) => {
  try {
    const roles = await AddRole.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: roles.length,
      data: roles
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Role by Id
export const getRoleById = async (req, res) => {
  try {
    const role = await AddRole.findById(req.params.id);

    if (!role) return res.status(404).json({ message: "Role not found" });

    res.status(200).json({ success: true, data: role });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};