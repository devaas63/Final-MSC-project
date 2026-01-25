import { useState } from "react";
import { addEvent } from "../services/api";

export default function AddEvent() {
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [warnings, setWarnings] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  const handleAdd = async () => {
    try {
      const res = await addEvent({
        title,
        start,
        end,
        type: "Personal",
      });

      setWarnings(res.data.warnings || []);
      setSuggestions(res.data.suggestions || []);
    } catch (err) {
      alert(err.response?.data?.message || "Not allowed");
    }
  };

  return (
    <div>
      <h2>Add Personal Event</h2>

      <input placeholder="Title" onChange={(e) => setTitle(e.target.value)} />
      <input type="datetime-local" onChange={(e) => setStart(e.target.value)} />
      <input type="datetime-local" onChange={(e) => setEnd(e.target.value)} />

      <button onClick={handleAdd}>Add Event</button>

      {warnings.length > 0 && (
        <>
          <h4>Warnings</h4>
          <ul>{warnings.map((w, i) => <li key={i}>{w}</li>)}</ul>
        </>
      )}

      {suggestions.length > 0 && (
        <>
          <h4>Suggestions</h4>
          <ul>{suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </>
      )}
    </div>
  );
}
