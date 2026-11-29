import { Route, Routes } from "react-router-dom";

import WelcomePage from "@/pages/WelcomePage";
import NotFoundPage from "@/pages/NotFoundPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<WelcomePage />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
