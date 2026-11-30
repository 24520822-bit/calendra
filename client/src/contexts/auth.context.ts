import { createContext, useContext } from "react";
import type { AuthUser } from "@/models/auth.model";

interface AuthContextValue {
  user: AuthUser | undefined;
  restoring: boolean;
  restoreFailed: boolean;
  retrySession: () => void;
  signIn: (name: string) => Promise<void>;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error("AuthProvider is required");
  }
  return auth;
}
