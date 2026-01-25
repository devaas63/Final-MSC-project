const Event = require("../../models/Event");

// ==============================
// Date helpers
// ==============================
function dayStart(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function dayEnd(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

// ==============================
// Working hours check
// ==============================
function isOutsideWorkingHours(start, end) {
  return start.getHours() < 9 || end.getHours() > 17;
}

// ==============================
// DATE-ONLY overlap check
// ==============================
async function hasOverlapByDay(start) {
  return Event.findOne({
    type: "Institutional",
    start: { $lte: dayEnd(start) },
    end: { $gte: dayStart(start) },
  });
}

// ==============================
// Suggest alternative DAY
// ==============================
async function suggestAlternativeDay(start) {
  for (let i = 1; i <= 7; i++) {
    const candidate = new Date(start);
    candidate.setDate(candidate.getDate() + i);

    const overlap = await hasOverlapByDay(candidate);
    if (!overlap) {
      return candidate.toDateString();
    }
  }
  return null;
}

// ==============================
// Main analyzer
// ==============================
async function analyzeInstitutionalEvent(start, end) {
  const warnings = [];
  const suggestions = [];

  if (isOutsideWorkingHours(start, end)) {
    warnings.push(
      "Event is outside official working hours (09:00–17:00)."
    );
  }

  const overlap = await hasOverlapByDay(start);
  if (overlap) {
    warnings.push(
      "This event overlaps with another institutional event."
    );

    const alt = await suggestAlternativeDay(start);
    if (alt) {
      suggestions.push(`Suggested alternative day: ${alt}`);
    }
  }

  return { warnings, suggestions };
}

module.exports = analyzeInstitutionalEvent;
