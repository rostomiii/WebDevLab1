import express from "express";
import userCtrl from "../controllers/user.controller.js";
import authCtrl from "../controllers/auth.controller.js";
const router = express.Router();
const signed = authCtrl.requireSignin;
const admin = authCtrl.requireAdmin;
router.route("/")
  .post(userCtrl.create)
  .get(signed, admin, userCtrl.list)
  .delete(signed, admin, userCtrl.removeAll);
router.route("/:id")
  .get(signed, authCtrl.hasAuthorization, userCtrl.read)
  .put(signed, admin, userCtrl.update)
  .delete(signed, admin, userCtrl.remove);
export default router;
