import { useEffect, useState } from "react";
import api from "../services/api";

export default function UserDashboard() {
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const [events, setEvents] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  const fetchEvents = async () => {
    const res = await api.get("/events/personal");
    setEvents(res.data);
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 🔴 IMPORTANT: clear old AI output FIRST
    setWarnings([]);
    setSuggestions([]);

    try {
      const res = await api.post("/events/personal", {
        title,
        start,
        end,
      });

      setWarnings(res.data.warnings || []);
      setSuggestions(res.data.suggestions || []);

      setTitle("");
      setStart("");
      setEnd("");

      fetchEvents();
    } catch (err) {
      alert("Failed to create event");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* CREATE EVENT CARD */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Create Personal Event</h2>

          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-3">
            <input
              type="text"
              placeholder="Event title"
              className="border rounded px-3 py-2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <input
              type="datetime-local"
              className="border rounded px-3 py-2"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              required
            />

            <input
              type="datetime-local"
              className="border rounded px-3 py-2"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              required
            />

            <button
              type="submit"
              className="md:col-span-3 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
            >
              Create Event
            </button>
          </form>
        </div>

        {/* WARNINGS */}
        {warnings.length > 0 && (
          <div className="bg-red-50 border border-red-300 rounded p-4">
            <h3 className="font-semibold text-red-700 mb-2">⚠ Warnings</h3>
            <ul className="list-disc list-inside text-red-600">
              {warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {/* SUGGESTIONS */}
        {suggestions.length > 0 && (
          <div className="bg-green-50 border border-green-300 rounded p-4">
            <h3 className="font-semibold text-green-700 mb-2">💡 Suggestions</h3>
            <ul className="list-disc list-inside text-green-600">
              {suggestions.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        )}

        {/* EVENT LIST */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">My Personal Events</h2>

          {events.length === 0 ? (
            <p className="text-gray-500">No events yet.</p>
          ) : (
            <ul className="space-y-3">
              {events.map((e) => (
                <li key={e._id} className="border rounded p-3">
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
    </div>
  );
}
