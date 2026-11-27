import Education from "../models/education.model.js";
import createCrudController from "./crud.controller.js";

const educationCtrl = createCrudController(Education, [
  "title",
  "firstname",
  "lastname",
  "email",
  "completion",
  "description",
  "school", "displayYear", "tags"
]);

export default educationCtrl;
