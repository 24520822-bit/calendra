import { Navigate, Outlet, useLocation } from "react-router-dom";

import { ErrorState, LoadingState } from "@/components/common/DirectoryState";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth.context";

export default function RequireAuth() {
  const auth = useAuth();
  const { pathname, search, hash } = useLocation();

  if (auth.restoring) return <LoadingState label="Checking your session…" />;
  if (auth.restoreFailed) {
    return (
      <main className="mx-auto mt-12 max-w-md rounded-xl border bg-white p-4 text-center">
        <ErrorState
          message="Your session could not be verified. Check your connection."
          retry={auth.retrySession}
        />
        <Button variant="ghost" type="button" onClick={auth.signOut}>
          Sign out
        </Button>
      </main>
    );
  }
  if (!auth.user)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: pathname + search + hash }}
      />
    );
  return <Outlet />;
}
