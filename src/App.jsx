// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./layout/Layout";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import Match from "./pages/Match";
import CoverLetter from "./pages/CoverLetter";
import Tracker from "./pages/Tracker";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/login"  element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
      <Route path="/upload" element={<ProtectedRoute><Layout><Upload /></Layout></ProtectedRoute>} />
      <Route path="/match" element={<ProtectedRoute><Layout><Match /></Layout></ProtectedRoute>} />
      <Route path="/cover-letter" element={<ProtectedRoute><Layout><CoverLetter /></Layout></ProtectedRoute>} />
      <Route path="/tracker" element={<ProtectedRoute><Layout><Tracker /></Layout></ProtectedRoute>} />

      {/* Admin only */}
      <Route path="/admin" element={<ProtectedRoute adminOnly={true}><Layout><Admin /></Layout></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
