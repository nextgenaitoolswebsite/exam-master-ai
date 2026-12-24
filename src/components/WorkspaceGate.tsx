import { type FormEvent, type ReactNode, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Building2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoadError } from "@/components/LoadError";

export function useWorkspace() {
  const { user } = useAuth();
  return useQuery({ queryKey: ["workspace", user?.id], queryFn: () => api.getWorkspace(), enabled: !!user, retry: false });
}

export function WorkspaceGate({ children }: { children: ReactNode }) {
  const query = useWorkspace();
  const { logout } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") ?? "");
    setPending(true);
    setError("");
    try {
      await api.createWorkspace(name);
      await query.refetch();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not create workspace");
    } finally {
      setPending(false);
    }
  }

  if (query.isPending) return <p role="status" className="p-6 text-center text-muted-foreground">Opening your workspace…</p>;
  if (query.error) return <LoadError title="Could not open workspace" message={query.error.message} retry={() => void query.refetch()} />;
  if (query.data?.organization) return children;
  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <div className="w-full max-w-md rounded-[1.75rem] border bg-card p-6 shadow-xl">
        <span className="inline-grid size-12 place-items-center rounded-2xl bg-blue-600/10 text-blue-700 dark:text-blue-300"><Building2 className="size-6" /></span>
        <h1 className="mt-4 text-2xl font-bold">Create your organization</h1>
        <p className="mt-2 text-sm text-muted-foreground">Exams and student records belong to this workspace.</p>
        <form className="mt-5 space-y-3" onSubmit={create}>
          <label htmlFor="org-name" className="text-sm font-semibold">Organization name</label>
          <Input id="org-name" name="name" className="h-11 rounded-xl" maxLength={160} required />
          <Button type="submit" disabled={pending} className="w-full rounded-xl bg-blue-700 text-white hover:bg-blue-800">{pending ? "Creating…" : "Create organization"}</Button>
        </form>
        {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
        <Button className="mt-3 w-full rounded-xl" variant="outline" onClick={() => logout().catch((failure: Error) => setError(failure.message))}>Sign out</Button>
      </div>
    </main>
  );
}
