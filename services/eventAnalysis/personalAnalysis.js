const Event = require("../../models/Event");

/**
 * Extract YYYY-MM-DD from datetime-local string
 */
function extractDateOnly(dateTimeString) {
  return dateTimeString.split("T")[0];
}

/**
 * Check if user already has ANY event on the same calendar day
 */
async function hasSameDayEvent(userId, start) {
  const dateOnly = extractDateOnly(start);

  const dayStart = new Date(`${dateOnly}T00:00:00`);
  const dayEnd = new Date(`${dateOnly}T23:59:59`);

  return Event.findOne({
    type: "Personal",
    userId,
    start: { $gte: dayStart, $lte: dayEnd },
  });
}

async function analyzePersonalEvent(start, end, userId) {
  // ✅ GUARD MUST BE HERE (inside function)
  if (typeof start !== "string") {
    throw new Error("start must be a datetime-local string");
  }

  const warnings = [];
  const suggestions = [];

  const sameDayEvent = await hasSameDayEvent(userId, start);

  if (sameDayEvent) {
    warnings.push("You already have a personal event on this day.");

    // suggest next free day
    for (let i = 1; i <= 5; i++) {
      const candidate = new Date(start);
      candidate.setDate(candidate.getDate() + i);

      const exists = await hasSameDayEvent(
        userId,
        candidate.toISOString().split("T")[0] + "T00:00"
      );

      if (!exists) {
        suggestions.push(
          `Suggested alternative day: ${candidate.toDateString()}`
        );
        break;
      }
    }
  }

  return { warnings, suggestions };
}

module.exports = analyzePersonalEvent;
