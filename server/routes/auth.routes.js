import express from "express";
import authCtrl from "../controllers/auth.controller.js";

const router = express.Router();

// Sign in
router.post("/signin", authCtrl.signin);

// Sign out
router.get("/signout", authCtrl.signout);
router.post("/signout", authCtrl.signout); // Compatibility with Assignment 2
router.get("/me", authCtrl.requireSignin, authCtrl.me);

// Test protected route
router.get("/protected", authCtrl.requireSignin, (req, res) => {
  res.json({
    message: "You have accessed a protected route",
    userId: req.auth._id
  });
});

export default router;
