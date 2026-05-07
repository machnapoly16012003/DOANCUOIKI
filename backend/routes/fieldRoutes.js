const express = require("express");
const router = express.Router();
const fieldController = require("../controllers/fieldController");

router.get("/time-slots", fieldController.getAllTimeSlots);
router.get("/available-slots", fieldController.getAvailableSlots);
router.get("/:id", fieldController.getFieldById);
router.get("/", fieldController.getAllFields);
router.post("/", fieldController.createField);
router.put("/:id", fieldController.updateField);
router.delete("/:id", fieldController.deleteField);

module.exports = router;
