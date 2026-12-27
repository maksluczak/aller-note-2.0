const express = require("express");
const userController = require("../controllers/userController");
const verifyJWT = require("../middlewares/verifyJWT");
const { passwordLimiter } = require("../middlewares/rateLimiter");

const router = express.Router();
router.use(verifyJWT);

router.get("/me", userController.getMe);
router.patch("/me", userController.updateMe);
router.put("/me/password", passwordLimiter, userController.updatePassword);
router.delete("/me", passwordLimiter, userController.deleteMe);

module.exports = router;
