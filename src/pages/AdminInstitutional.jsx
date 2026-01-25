import { useEffect, useState } from "react";
import api from "../services/api";

export default function AdminInstitutional() {
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const [events, setEvents] = useState([]);

  const [warnings, setWarnings] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [successMsg, setSuccessMsg] = useState("");

  // =========================
  // Fetch institutional events
  // =========================
  const fetchEvents = async () => {
    try {
      const res = await api.get("/events/institutional");
      setEvents(res.data);
    } catch (err) {
      console.error("Failed to fetch institutional events", err);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // =========================
  // Create event
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    // reset UI feedback
    setSuccessMsg("");
    setWarnings([]);
    setSuggestions([]);

    try {
      const res = await api.post("/events/institutional", {
        title,
        start,
        end,
      });

      setSuccessMsg("Institutional event created successfully");
      setWarnings(res.data.warnings || []);
      setSuggestions(res.data.suggestions || []);

      setTitle("");
      setStart("");
      setEnd("");

      fetchEvents(); // refresh list
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Admin – Institutional Event</h1>

      {/* SUCCESS */}
      {successMsg && (
        <div className="rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-green-800">
          ✅ {successMsg}
        </div>
      )}

      {/* WARNINGS */}
      {warnings.length > 0 && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-700">
          <h3 className="font-semibold mb-2">⚠ Warnings</h3>
          <ul className="list-disc list-inside space-y-1">
            {warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* SUGGESTIONS */}
      {suggestions.length > 0 && (
        <div className="rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-green-800">
          <h3 className="font-semibold mb-2">💡 Suggestions</h3>
          <ul className="list-disc list-inside space-y-1">
            {suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border bg-white p-6 space-y-4 shadow"
      >
        <h2 className="text-lg font-semibold">Create Institutional Event</h2>

        <input
          type="text"
          placeholder="Event title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full rounded border px-3 py-2"
        />

        <input
          type="datetime-local"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          required
          className="w-full rounded border px-3 py-2"
        />

        <input
          type="datetime-local"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          required
          className="w-full rounded border px-3 py-2"
        />

        <button
          type="submit"
          className="w-full rounded bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700"
        >
          Create Event
        </button>
      </form>

      {/* EVENT LIST */}
      <div className="rounded-xl border bg-white p-6 shadow">
        <h2 className="text-lg font-semibold mb-4">
          Institutional Events
        </h2>

        {events.length === 0 ? (
          <p className="text-gray-500">No institutional events yet.</p>
        ) : (
          <ul className="space-y-3">
            {events.map((e) => (
              <li
                key={e._id}
                className="rounded border px-4 py-3"
              >
                <div className="font-semibold">{e.title}</div>
                <div className="text-sm text-gray-600">
                  {new Date(e.start).toLocaleString()} →{" "}
                  {new Date(e.end).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
