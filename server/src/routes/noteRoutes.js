const express = require("express");
const noteController = require("../controllers/noteController");
const verifyJWT = require("../middlewares/verifyJWT");

const router = express.Router();
router.use(verifyJWT);

router.get("/", noteController.getNoteDates);
router.get("/:date", noteController.getNoteByDate);
router.put("/:date", noteController.saveNote);
router.delete("/:date", noteController.deleteNote);

module.exports = router;
