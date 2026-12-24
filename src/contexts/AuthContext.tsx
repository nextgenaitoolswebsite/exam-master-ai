import { authClient, useAuthSession } from "@/lib/auth-client";

export function useAuth() {
  const session = useAuthSession();
  const user = session.data?.user ?? null;
  return {
    user,
    isAuthenticated: !!user,
    isLoading: session.isPending,
    error: session.error,
    async logout() {
      const result = await authClient.signOut({});
      if (result.error) throw new Error(result.error.message || "Could not sign out");
    },
  };
}
