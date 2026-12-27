const express = require("express");
const pollenController = require("../controllers/pollenController");

const router = express.Router();

router.get("/:id", pollenController.getPollen);

module.exports = router;
