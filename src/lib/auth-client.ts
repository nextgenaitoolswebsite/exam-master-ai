import { createAuthClient } from "@neondatabase/auth";
import { BetterAuthReactAdapter } from "@neondatabase/auth/react/adapters";

const origin = typeof window === "undefined" ? "http://localhost" : window.location.origin;
export const authClient = createAuthClient(`${origin}/api/auth`, { adapter: BetterAuthReactAdapter() });

type SessionState = {
  data: { user: { id: string; name: string; email: string; emailVerified: boolean; image?: string } } | null;
  isPending: boolean;
  error?: { message?: string } | null;
};

export const useAuthSession = () => (authClient.useSession as unknown as () => SessionState)();
