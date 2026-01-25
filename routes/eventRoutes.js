const express = require("express");
const router = express.Router();

const Event = require("../models/Event");
const auth = require("../middleware/auth");

const analyzeInstitutionalEvent =
  require("../services/eventAnalysis/institutionalAnalysis");

const analyzePersonalEvent =
  require("../services/eventAnalysis/personalAnalysis");

/* =========================
   GET: Institutional events
   Admin + User (read-only)
========================= */
router.get("/institutional", auth(["admin", "user"]), async (req, res) => {
  try {
    const events = await Event.find({ type: "Institutional" }).sort({ start: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch institutional events" });
  }
});

/* =========================
   GET: Personal events
   User only
========================= */
router.get("/personal", auth(["user"]), async (req, res) => {
  try {
    const events = await Event.find({
      type: "Personal",
      userId: req.user.userId,
    }).sort({ start: 1 });

    res.json(events);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch personal events" });
  }
});

/* =========================
   POST: Institutional event
   Admin only (WITH WARNINGS + SUGGESTIONS)
========================= */
router.post("/institutional", auth(["admin"]), async (req, res) => {
  try {
    const { title, start, end } = req.body;

    if (!title || !start || !end) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    /**
     * IMPORTANT:
     * datetime-local comes WITHOUT timezone
     * Force local parsing by appending seconds
     */
    const startDate = new Date(start + ":00");
    const endDate = new Date(end + ":00");

    if (isNaN(startDate) || isNaN(endDate)) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    // 1️⃣ Run institutional analysis FIRST
    const analysis = await analyzeInstitutionalEvent(startDate, endDate);

    // 2️⃣ Save event regardless of warnings
    const event = new Event({
      title,
      start: startDate,
      end: endDate,
      type: "Institutional",
    });

    await event.save();

    res.status(201).json({
      event,
      warnings: analysis.warnings,
      suggestions: analysis.suggestions,
    });
  } catch (err) {
    console.error("CREATE INSTITUTIONAL EVENT ERROR:", err);
    res.status(500).json({
      message: "Failed to create institutional event",
    });
  }
});

/* =========================
   POST: Personal event
   User only (WITH WARNINGS)
========================= */
router.post("/personal", auth(["user"]), async (req, res) => {
  try {
    const { title, start, end } = req.body;
    const userId = req.user.userId;

    if (!title || !start || !end) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // 1️⃣ Run personal analysis FIRST (raw strings expected)
    const analysis = await analyzePersonalEvent(start, end, userId);

    // 2️⃣ Save event AFTER analysis
    const event = new Event({
      title,
      start: new Date(start),
      end: new Date(end),
      type: "Personal",
      userId,
    });

    await event.save();

    res.status(201).json({
      event,
      warnings: analysis.warnings,
      suggestions: analysis.suggestions,
    });
  } catch (err) {
    console.error("CREATE PERSONAL EVENT ERROR:", err);
    res.status(500).json({ message: "Failed to create personal event" });
  }
});

/* =========================
   PUT: Update personal event
   Owner only
========================= */
router.put("/personal/:id", auth(["user"]), async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      userId: req.user.userId,
      type: "Personal",
    });

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    Object.assign(event, req.body);
    await event.save();

    res.json(event);
  } catch (err) {
    res.status(500).json({ message: "Failed to update event" });
  }
});

/* =========================
   DELETE: Personal event
   Owner only
========================= */
router.delete("/personal/:id", auth(["user"]), async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
      type: "Personal",
    });

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete event" });
  }
});

module.exports = router;
