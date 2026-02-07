import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

import { AuthLayout } from "../layouts/AuthLayout";
import { MainLayout } from "../layouts/MainLayout";
import { ProtectedRoute } from "./ProtectedRoute";

import { LoginPage } from "../features/auth/LoginPage";
import { RegisterPage } from "../features/auth/RegisterPage";
import { ProfilePage } from "../features/auth/ProfilePage";

import { DashboardPage } from "../features/dashboard/DashboardPage";
import { InHouseOrdersPage } from "../features/inHouseOrders/InHouseOrdersPage";
import { ShoppingListPage } from "../features/shopping/ShoppingListPage";
import { DailyMenuPage } from "../features/dailyMenu/DailyMenuPage";
import { FinancePage } from "../features/finance/FinancePage";
import { DeliveriesPage } from "../features/deliveries/DeliveriesPage";
import { EmployeeTrackerPage } from "../features/staff/EmployeeTrackerPage";

export function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public / auth routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Protected routes */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />

        {/* In-house orders — everyone except driver */}
        <Route
          path="/in-house-orders"
          element={
            <ProtectedRoute allowedRoles={["OWNER", "MANAGER", "WORKER"]}>
              <InHouseOrdersPage />
            </ProtectedRoute>
          }
        />

        {/* Owner + Manager only */}
        <Route
          path="/shopping"
          element={
            <ProtectedRoute allowedRoles={["OWNER", "MANAGER"]}>
              <ShoppingListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/daily-menu"
          element={
            <ProtectedRoute allowedRoles={["OWNER", "MANAGER"]}>
              <DailyMenuPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/finance"
          element={
            <ProtectedRoute allowedRoles={["OWNER", "MANAGER"]}>
              <FinancePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/deliveries"
          element={
            <ProtectedRoute allowedRoles={["OWNER", "MANAGER", "DRIVER"]}>
              <DeliveriesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee-tracker"
          element={
            <ProtectedRoute allowedRoles={["OWNER", "MANAGER"]}>
              <EmployeeTrackerPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
