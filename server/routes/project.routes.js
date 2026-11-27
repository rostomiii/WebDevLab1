import express from "express";
import projectCtrl from "../controllers/project.controller.js";
import authCtrl from "../controllers/auth.controller.js";
const router = express.Router();
const signed = authCtrl.requireSignin;
const admin = authCtrl.requireAdmin;
router.get("/public", projectCtrl.publicList);
router.route("/")
  .get(signed, projectCtrl.list)
  .post(signed, admin, projectCtrl.create)
  .delete(signed, admin, projectCtrl.removeAll);
router.route("/:id")
  .get(signed, projectCtrl.read)
  .put(signed, admin, projectCtrl.update)
  .delete(signed, admin, projectCtrl.remove);
export default router;
