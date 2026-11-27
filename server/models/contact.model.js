import mongoose from "mongoose";

const ContactSchema = new mongoose.Schema({
  firstname: {
    type: String,
    trim: true,
    maxlength: 300,
    required: true
  },
  lastname: {
    type: String,
    trim: true,
    maxlength: 300,
    required: true
  },
  email: {
    type: String,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email"],
    trim: true,
    maxlength: 300,
    required: true
  },
  contactNumber: { type: String, trim: true, maxlength: 500 },
  message: { type: String, trim: true, maxlength: 5000 },
  ownerAccount: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
});

export default mongoose.model("Contact", ContactSchema, "contacts");
