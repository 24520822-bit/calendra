import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { LoadingState } from "@/components/common/DirectoryState";
import AppLayout from "@/layouts/AppLayout";
import NotFoundPage from "@/pages/NotFoundPage";
import SchedulingPage from "@/pages/SchedulingPage";
import RequireAuth from "@/routes/RequireAuth";

const LoginPage = lazy(() => import("@/pages/LoginPage"));
const CustomersPage = lazy(() => import("@/pages/CustomersPage"));
const CustomerDetailsPage = lazy(() => import("@/pages/CustomerDetailsPage"));
const StaffPage = lazy(() => import("@/pages/StaffPage"));

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingState label="Loading page…" />}>
      <Routes>
        <Route path="/" element={<Navigate to="/calendar" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route
              path="/calendar"
              element={<SchedulingPage title="Calendar" />}
            />
            <Route
              path="/appointments"
              element={<SchedulingPage title="Appointments" />}
            />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/customers/:id" element={<CustomerDetailsPage />} />
            <Route path="/staff" element={<StaffPage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
