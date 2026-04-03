const express = require("express");
const router = express.Router();
const { evaluateSpeaking } = require("../controllers/speakingController");

// Public — no auth needed, students use this directly
router.post("/evaluate", evaluateSpeaking);

module.exports = router;
