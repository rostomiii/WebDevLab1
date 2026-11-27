import Project from "../models/project.model.js";
import createCrudController from "./crud.controller.js";

const projectCtrl = createCrudController(Project, [
  "title",
  "firstname",
  "lastname",
  "email",
  "completion",
  "description",
  "projectRole", "outcome", "image", "tags"
]);

export default projectCtrl;
