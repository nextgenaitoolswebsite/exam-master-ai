import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { LoadError } from "@/components/LoadError";
import type { Notification } from "@/types";

export default function Notifications() {
  const [rows, setRows] = useState<Notification[] | null>(null);
  const [error, setError] = useState("");
  async function load() {
    setError("");
    try {
      const response = await api.getNotifications({ limit: 50 });
      setRows(response.data.filter(() => true));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Please try again.");
    }
  }
  useEffect(() => { void load(); }, []);
  if (error) return <LoadError title="Could not load notifications" message={error} retry={load} />;
  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 pb-28 pt-6">
      <h1 className="text-2xl font-bold">Notifications</h1>
      {!rows ? <p role="status">Loading…</p> : rows.length === 0 ? <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">No notifications yet.</p> :
        <ul className="space-y-3">{rows.map((row) => <li key={row.id} className="rounded-2xl border bg-card p-4"><><h2 className="font-semibold">{row.title}</h2><p className="text-sm text-muted-foreground">{row.message}</p></></li>)}</ul>}
    </main>
  );
}
