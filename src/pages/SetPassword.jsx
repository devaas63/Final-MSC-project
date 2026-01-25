import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function SetPassword() {
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const userId = location.state?.userId;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      alert("Invalid request");
      return;
    }

    try {
      await api.post("/auth/set-password", {
        userId,
        password,
      });

      alert("Password set successfully. Please login.");
      navigate("/");
    } catch (err) {
      alert("Failed to set password");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white shadow rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6">
          Set Password
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            placeholder="New password"
            className="w-full border rounded px-4 py-2 focus:ring-2 focus:ring-blue-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
          >
            Set Password
          </button>
        </form>
      </div>
    </div>
  );
}
