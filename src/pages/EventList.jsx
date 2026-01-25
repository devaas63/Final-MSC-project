import { useEffect, useState } from "react";
import {
  getInstitutionalEvents,
  getPersonalEvents,
} from "../services/api";
import axios from "axios";

const USER_ID = "64f1a9c2e4b0a9c1a9c2e4b0"; // must match DB

// Convert UTC → local datetime-local format
const toLocalDateTimeInput = (dateString) => {
  const date = new Date(dateString);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date - offset).toISOString().slice(0, 16);
};

function EventList() {
  const [institutionalEvents, setInstitutionalEvents] = useState([]);
  const [personalEvents, setPersonalEvents] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);

  const fetchEvents = async () => {
    try {
      const inst = await getInstitutionalEvents();
      const personal = await getPersonalEvents(USER_ID);

      setInstitutionalEvents(inst);
      setPersonalEvents(personal);
    } catch (err) {
      console.error("Failed to fetch events", err);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Start editing
  const handleEdit = (event) => {
    setEditingEvent({ ...event });
  };

  // Update event
  const handleUpdate = async () => {
    try {
      await axios.put(
        `http://localhost:5000/api/events/${editingEvent._id}`,
        {
          title: editingEvent.title,
          start: editingEvent.start,
          end: editingEvent.end,
          userId: USER_ID,
        }
      );

      setEditingEvent(null);
      fetchEvents();
    } catch (err) {
      alert("Failed to update personal event");
    }
  };

  // Delete event
  const handleDelete = async (eventId) => {
    const confirm = window.confirm(
      "Are you sure you want to delete this personal event?"
    );

    if (!confirm) return;

    try {
      await axios.delete(
        `http://localhost:5000/api/events/${eventId}/${USER_ID}`
      );

      fetchEvents();
    } catch (err) {
      alert("Failed to delete personal event");
    }
  };

  return (
    <div>
      {/* Institutional */}
      <h2>Institutional Events (Read Only)</h2>
      {institutionalEvents.length === 0 ? (
        <p>No institutional events</p>
      ) : (
        <ul>
          {institutionalEvents.map((e) => (
            <li key={e._id}>
              <strong>{e.title}</strong>
              <br />
              {new Date(e.start).toLocaleString()} –{" "}
              {new Date(e.end).toLocaleString()}
            </li>
          ))}
        </ul>
      )}

      <hr />

      {/* Personal */}
      <h2>My Personal Events</h2>
      {personalEvents.length === 0 ? (
        <p>No personal events</p>
      ) : (
        <ul>
          {personalEvents.map((e) => (
            <li key={e._id}>
              <strong>{e.title}</strong>
              <br />
              {new Date(e.start).toLocaleString()} –{" "}
              {new Date(e.end).toLocaleString()}
              <br />
              <button onClick={() => handleEdit(e)}>Edit</button>{" "}
              <button onClick={() => handleDelete(e._id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}

      {/* Edit form */}
      {editingEvent && (
        <div style={{ marginTop: "20px" }}>
          <h3>Edit Personal Event</h3>

          <input
            value={editingEvent.title}
            onChange={(e) =>
              setEditingEvent({ ...editingEvent, title: e.target.value })
            }
          />
          <br /><br />

          <input
            type="datetime-local"
            value={toLocalDateTimeInput(editingEvent.start)}
            onChange={(e) =>
              setEditingEvent({ ...editingEvent, start: e.target.value })
            }
          />
          <br /><br />

          <input
            type="datetime-local"
            value={toLocalDateTimeInput(editingEvent.end)}
            onChange={(e) =>
              setEditingEvent({ ...editingEvent, end: e.target.value })
            }
          />
          <br /><br />

          <button onClick={handleUpdate}>Update</button>
          <button onClick={() => setEditingEvent(null)}>Cancel</button>
        </div>
      )}
    </div>
  );
}

export default EventList;
