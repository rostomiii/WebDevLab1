import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { expressjwt } from "express-jwt";
import config from "../../config/config.js";

// SIGN IN
const signin = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    // Validate email and password
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password || password.length > 256
    ) {
      return res.status(400).json({
        error: "Email and password are required"
      });
    }

    // Find user in MongoDB
    const user = await User.findOne({
      email: email.trim()
    }).select("+hashed_password +salt");

    // Authenticate user
    if (!user || !user.authenticate(password)) {
      return res.status(401).json({
        error: "Email and password don't match."
      });
    }

    // Generate JWT token valid for 1 hour
    const token = jwt.sign(
      { _id: user._id.toString() },
      config.jwtSecret,
      {
        expiresIn: "1h",
        algorithm: "HS256"
      }
    );

    // Store token in a cookie
    res.cookie("t", token, {
      httpOnly: true,
      secure: config.env === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
      path: "/"
    });

    // Return token and user information
    return res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "user"
      }
    });

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Could not sign in"
    });
  }
};

// SIGN OUT
const signout = (req, res) => {
  res.clearCookie("t", {
    httpOnly: true,
    secure: config.env === "production",
    sameSite: "lax",
    path: "/"
  });

  return res.status(200).json({
    message: "signed out"
  });
};

// VERIFY JWT (Bearer token, not a cookie, for API authorization)
const verifyToken = expressjwt({
  secret: config.jwtSecret,
  algorithms: ["HS256"],
  requestProperty: "auth"
});

// Check the database on every protected request: deleted accounts and role changes take effect immediately.
const loadAccount = async (req, res, next) => {
  try {
    const user = await User.findById(req.auth._id);
    if (!user) return res.status(401).json({ error: "Account no longer exists" });
    req.account = user;
    next();
  } catch (err) {
    if (err.name === "CastError") return res.status(401).json({ error: "Invalid account" });
    next(err);
  }
};
const requireSignin = [verifyToken, loadAccount];
const requireAdmin = (req, res, next) => {
  if (req.account?.role !== "admin") return res.status(403).json({ error: "Administrator access required" });
  next();
};
const hasAuthorization = (req, res, next) => {
  if (req.account?.role === "admin" || req.account?._id.toString() === req.params.id.toLowerCase()) return next();
  return res.status(403).json({ error: "User is not authorized" });
};
const me = (req, res) => {
  const { _id, name, email, role } = req.account;
  res.json({ _id, name, email, role: role || "user" });
};
export default { signin, signout, requireSignin, requireAdmin, hasAuthorization, me };
