import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/query-keys";
import { AuthContext } from "@/contexts/auth.context";
import { getCurrentUser, login } from "@/services/auth.service";
import {
  getSessionToken,
  onSessionExpired,
  setSessionToken,
} from "@/utils/session";

export default function AuthProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const [hasSession, setHasSession] = useState(() =>
    Boolean(getSessionToken()),
  );

  const signOut = useCallback(() => {
    setSessionToken(null);
    setHasSession(false);
    client.clear();
  }, [client]);

  useEffect(() => onSessionExpired(signOut), [signOut]);

  const session = useQuery({
    queryKey: QUERY_KEYS.me,
    queryFn: ({ signal }) => getCurrentUser(signal),
    enabled: hasSession,
    retry: false,
  });

  async function signIn(name: string) {
    const { user, token } = await login(name);
    setSessionToken(token);
    client.setQueryData(QUERY_KEYS.me, user);
    setHasSession(true);
  }

  return (
    <AuthContext.Provider
      value={{
        user: hasSession ? session.data : undefined,
        restoring: hasSession && session.isPending,
        restoreFailed: hasSession && session.isError && !session.data,
        retrySession: () => {
          void session.refetch();
        },
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
