const express = require("express");
const authController = require("../controllers/authController");
const { passwordLimiter, registerLimiter, refreshLimiter } = require("../middlewares/rateLimiter");

const router = express.Router();

router.post("/register", registerLimiter, authController.handleRegister);
router.post("/login", passwordLimiter, authController.handleLogin);
router.post("/refresh", refreshLimiter, authController.handleRefresh);
router.post("/logout", authController.handleLogout);

module.exports = router;
