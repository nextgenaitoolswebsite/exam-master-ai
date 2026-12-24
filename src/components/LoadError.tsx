import { AlertCircle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LoadError({ title, message, retry }: { title: string; message: string; retry: () => void }) {
  return (
    <section role="alert" className="mx-auto mt-8 max-w-md rounded-2xl border bg-card p-6 shadow-sm">
      <AlertCircle className="mb-3 size-6 text-destructive" />
      <h1 className="text-lg font-semibold">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      <Button variant="outline" className="mt-4 rounded-xl" onClick={retry}><RotateCw className="mr-2 size-4" />Try again</Button>
    </section>
  );
}
