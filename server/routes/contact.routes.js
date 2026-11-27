import express from "express";
import contactCtrl from "../controllers/contact.controller.js";
import authCtrl from "../controllers/auth.controller.js";
const router = express.Router();
const signed = authCtrl.requireSignin;
const admin = authCtrl.requireAdmin;

router.route("/")
  .get(signed, contactCtrl.list)
  .post(signed, admin, contactCtrl.create)
  .delete(signed, admin, contactCtrl.removeAll);
router.route("/:id")
  .get(signed, contactCtrl.read)
  .put(signed, admin, contactCtrl.update)
  .delete(signed, admin, contactCtrl.remove);
export default router;
