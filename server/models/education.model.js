import mongoose from "mongoose";

const EducationSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
    maxlength: 300,
    required: true
  },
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
  completion: {
    type: Date
  },
  description: {
    type: String, maxlength: 5000
  },
  school: { type: String, trim: true, maxlength: 500 },
  displayYear: { type: String, trim: true, maxlength: 500 },
  tags: { type: String, trim: true, maxlength: 500 }
});

export default mongoose.model("Education", EducationSchema, "educations");
