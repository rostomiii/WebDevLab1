
import mongoose from "mongoose";
import crypto from "crypto";

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    required: "Name is required"
  },

  email: {
    type: String,
    trim: true,
    unique: true,
    match: [/.+@.+\..+/, "Please fill a valid email address"],
    required: "Email is required"
  },

  created: {
    type: Date,
    default: Date.now
  },

  updated: {
    type: Date,
    default: Date.now
  },

  hashed_password: {
    type: String,
    required: "Password is required",
    select: false
  },

  salt: {
    type: String,
    select: false
  },

  // NEW: User role
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user"
  }
});

// Virtual password field
UserSchema.virtual("password")
  .set(function (password) {
    this._password = password;
    this.salt = this.makeSalt();
    this.hashed_password = this.encryptPassword(password);
  })
  .get(function () {
    return this._password;
  });

// Password validation
UserSchema.path("hashed_password").validate(function () {
  if (this._password && this._password.length < 6) {
    this.invalidate(
      "password",
      "Password must be at least 6 characters."
    );
  }

  if (this.isNew && !this._password) {
    this.invalidate("password", "Password is required");
  }

  return true;
});

// User methods
UserSchema.methods = {
  authenticate: function (plainText) {
    const hash = this.encryptPassword(plainText);

    if (!hash || !this.hashed_password) {
      return false;
    }

    const a = Buffer.from(hash, "hex");
    const b = Buffer.from(this.hashed_password, "hex");

    return a.length === b.length &&
      crypto.timingSafeEqual(a, b);
  },

  encryptPassword: function (password) {
    if (!password || !this.salt) {
      return "";
    }

    return crypto.scryptSync(
      password,
      this.salt,
      64
    ).toString("hex");
  },

  makeSalt: function () {
    return crypto.randomBytes(16).toString("hex");
  }
};

export default mongoose.model("User", UserSchema, "users");
