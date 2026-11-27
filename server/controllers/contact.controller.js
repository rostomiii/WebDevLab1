import Contact from "../models/contact.model.js";
import createCrudController from "./crud.controller.js";

const contactCtrl = createCrudController(Contact, [
  "firstname",
  "lastname",
  "email",
  "contactNumber", "message", "ownerAccount"
], { privateContact: true });

export default contactCtrl;
