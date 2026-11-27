import mongoose from "mongoose";
import User from "../models/user.model.js";

// Return user information without password data
const safeUser = (user) => {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role || "user",
    created: user.created,
    updated: user.updated
  };
};

// CREATE USER
const create = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !email.trim() || typeof password !== "string" || password.length < 6 || password.length > 256) {
      return res.status(400).json({
        error: "Name, valid email and password (6–256 characters) are required"
      });
    }

    const user = new User({
      name,
      email,
      password,
      role: "user" // Default role
    });

    await user.save();

    res.status(201).json(safeUser(user));

  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: "Email already exists"
      });
    }

    if (err.name === "ValidationError") {
      return res.status(400).json({
        error: err.message
      });
    }

    console.error(err);
    res.status(500).json({
      error: "Server error"
    });
  }
};

// READ ALL USERS
const list = async (req, res) => {
  try {
    const users = await User.find();

    res.json(users.map(safeUser));

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server error"
    });
  }
};

// READ USER BY ID
const read = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: "Invalid user ID"
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: "User not found"
      });
    }

    res.json(safeUser(user));

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server error"
    });
  }
};

// UPDATE USER BY ID
const update = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: "Invalid user ID"
      });
    }

    const { name, email, password } = req.body || {};
    if ((name !== undefined && (typeof name !== "string" || !name.trim())) || (email !== undefined && (typeof email !== "string" || !email.trim()))) return res.status(400).json({ error: "Invalid name or email" });

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: "User not found"
      });
    }

    if (name !== undefined) {
      user.name = name;
    }

    if (email !== undefined) {
      user.email = email;
    }

    if (password !== undefined) {
      if (typeof password !== "string" ||
          password.length < 6 || password.length > 256) {
        return res.status(400).json({
          error: "Password must be 6–256 characters"
        });
      }

      user.password = password;
    }

    user.updated = new Date();

    await user.save();

    res.json(safeUser(user));

  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: "Email already exists"
      });
    }

    if (err.name === "ValidationError") {
      return res.status(400).json({
        error: err.message
      });
    }

    console.error(err);
    res.status(500).json({
      error: "Server error"
    });
  }
};

// DELETE USER BY ID
const remove = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: "Invalid user ID"
      });
    }

    if (req.account?._id.toString() === req.params.id.toLowerCase()) return res.status(400).json({ error: "Cannot delete the account you are signed in with" });
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: "User not found"
      });
    }

    res.json({
      message: "User deleted successfully"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server error"
    });
  }
};

// DELETE ALL USERS
const removeAll = async (req, res) => {
  try {
    const result = await User.deleteMany({ _id: { $ne: req.account._id } });

    res.json({
      message: "Other users deleted successfully",
      deletedCount: result.deletedCount
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Server error"
    });
  }

};

// Find user by ID and attach to request
const userByID = async (req, res, next, id) => {
  try {
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        error: "User not found"
      });
    }

    req.profile = user;
    next();

  } catch (err) {
    return res.status(400).json({
      error: "Invalid user ID"
    });
  }
};


export default {
  create,
  list,
  read,
  update,
  remove,
  removeAll,
  userByID
};
