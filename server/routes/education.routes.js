import express from "express";
import educationCtrl from "../controllers/education.controller.js";
import authCtrl from "../controllers/auth.controller.js";
const router = express.Router();
const signed = authCtrl.requireSignin;
const admin = authCtrl.requireAdmin;
router.get("/public", educationCtrl.publicList);
router.route("/")
  .get(signed, educationCtrl.list)
  .post(signed, admin, educationCtrl.create)
  .delete(signed, admin, educationCtrl.removeAll);
router.route("/:id")
  .get(signed, educationCtrl.read)
  .put(signed, admin, educationCtrl.update)
  .delete(signed, admin, educationCtrl.remove);
export default router;
