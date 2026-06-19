const express = require("express");

const {
  signup,
  login,
  profile,
  logout,
} = require("../controllers/auth.controller");

const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/profile", authMiddleware, profile);
router.post("/logout", logout);

module.exports = router;
