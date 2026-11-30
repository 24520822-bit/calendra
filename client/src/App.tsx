import AppRoutes from "@/routes/AppRoutes";
import AuthProvider from "@/contexts/AuthProvider";
import { Toaster } from "@/components/ui/sonner";

import "./App.css";

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <Toaster position="bottom-right" />
    </AuthProvider>
  );
}
