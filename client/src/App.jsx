import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Medicines from "./pages/Medicines";
import AddMedicine from "./pages/AddMedicine";
import EditMedicine from "./pages/EditMedicine";
import ExpiryTracking from "./pages/ExpiryTracking";
import Profile from "./pages/Profile";
import MedicineDetails from "./pages/MedicineDetails";
import Reminders from "./pages/Reminders";
import AddReminder from "./pages/AddReminder";
import EditReminder from "./pages/EditReminder";
import MedicineScanner from "./pages/MedicineScanner";

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/medicines" element={<Medicines />} />

          <Route path="/medicines/add" element={<AddMedicine />} />

          <Route path="/medicines/:id/edit" element={<EditMedicine />} />

          <Route path="/expiry" element={<ExpiryTracking />} />

          <Route path="/reminders" element={<Reminders />} />
          <Route path="/reminders/add" element={<AddReminder />} />
          <Route path="/reminders/:id/edit" element={<EditReminder />} />

          <Route path="/profile" element={<Profile />} />

          <Route path="/medicines/:id" element={<MedicineDetails />} />

          <Route path="/scan-medicine" element={<MedicineScanner />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<h1>404 - Page Not Found</h1>} />
    </Routes>
  );
}

export default App;
