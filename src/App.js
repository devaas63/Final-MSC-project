import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import SetPassword from "./pages/SetPassword";
import AdminInstitutional from "./pages/AdminInstitutional";
import UserDashboard from "./pages/UserDashboard";

export default function App() {
  return (

 
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/set-password" element={<SetPassword />} />

        {/* ADMIN */}
        <Route path="/admin/institutional" element={<AdminInstitutional />} />

        {/* USER */}
        <Route path="/user" element={<UserDashboard />} />
      </Routes>
    </BrowserRouter>


  );
}
