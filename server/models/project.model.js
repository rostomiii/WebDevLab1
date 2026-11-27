import mongoose from "mongoose";

const ProjectSchema = new mongoose.Schema({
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
  projectRole: { type: String, trim: true, maxlength: 5000 },
  outcome: { type: String, trim: true, maxlength: 5000 },
  image: { type: String, trim: true, maxlength: 500 },
  tags: { type: String, trim: true, maxlength: 500 }
});

export default mongoose.model("Project", ProjectSchema, "projects");
