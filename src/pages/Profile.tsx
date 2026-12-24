import { useState, type FormEvent } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useWorkspace } from "@/components/WorkspaceGate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export default function Profile() {
  const { user, logout } = useAuth();
  const { data } = useWorkspace();
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    if (!name) return;
    setBusy(true);
    try {
      const result = await authClient.updateUser({ name });
      setFeedback(result.error?.message || (result.error ? "Could not save profile." : "Profile saved."));
    } catch {
      setFeedback("Could not save profile. Try again.");
    } finally { setBusy(false); }
  }

  return (
    <main className="mx-auto max-w-xl space-y-5 px-4 pb-28 pt-6">
      <header><h1 className="text-2xl font-bold">Profile</h1><p className="text-sm text-muted-foreground">Manage your account and device preferences.</p></header>
      <section className="rounded-3xl border bg-card p-5">
        <h2 className="font-semibold">{data?.organization?.name}</h2>
        <p className="text-sm capitalize text-muted-foreground">{data?.organization?.role.replace(/_/g, " ")}</p>
        <p className="mb-4 mt-2 text-sm text-muted-foreground">{user?.email}</p>
        <form onSubmit={submit} className="space-y-3">
          <label htmlFor="profile-name" className="text-sm font-medium">Full name</label>
          <Input id="profile-name" name="name" defaultValue={user?.name} maxLength={160} required className="rounded-xl" />
          <Button type="submit" disabled={busy} className="rounded-xl bg-blue-700 text-white hover:bg-blue-800">{busy ? "Saving…" : "Save profile"}</Button>
        </form>
        {feedback && <p role="status" className="mt-3 text-sm">{feedback}</p>}
      </section>
      <section className="space-y-4 rounded-3xl border bg-card p-5">
        <h2 className="font-semibold">Preferences</h2>
        <label className="block text-sm">Language<select className="mt-1 block w-full rounded-xl border bg-background p-2.5" value={language} onChange={(event) => setLanguage(event.target.value === "bn" ? "bn" : "en")}><option value="en">English</option><option value="bn">বাংলা</option></select></label>
        <label className="block text-sm">Theme<select className="mt-1 block w-full rounded-xl border bg-background p-2.5" value={theme} onChange={(event) => setTheme(event.target.value as typeof theme)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
      </section>
      <Button variant="outline" className="w-full rounded-xl" onClick={() => logout().catch((failure: Error) => setFeedback(failure.message))}>Sign out</Button>
    </main>
  );
}
