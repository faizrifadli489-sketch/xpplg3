import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listEvents } from "@/lib/class.functions";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState, ErrorState } from "@/components/state-notice";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarDays, Clock3 } from "lucide-react";
import { formatEventDate, formatTime } from "@/lib/time";

export const Route = createFileRoute("/tugas")({
  head: () => ({ meta: [{ title: "Tugas | X PPLG 3" }, { name: "description", content: "Daftar tugas dan deadline kelas X PPLG 3." }] }),
  component: TugasPage,
});

function TugasPage() {
  const fetchEvents = useServerFn(listEvents);
  const query = useQuery({ queryKey: ["events"], queryFn: () => fetchEvents() });
  const tasks = (query.data ?? []).filter((event) => event.category === "tugas");

  return (
    <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <p className="mb-3 font-mono text-sm text-muted-foreground">// deadline dan materi</p>
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Pusat Tugas</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">Daftar tugas kelas, mata pelajaran, keterangan, dan deadline yang perlu diingat.</p>
      {query.isLoading ? (
        <div role="status" aria-label="Memuat tugas" className="mt-8 space-y-3"><Skeleton className="h-28 rounded-lg" /><Skeleton className="h-28 rounded-lg" /></div>
      ) : query.isError ? (
        <ErrorState className="mt-8" title="Tugas belum bisa dimuat" retrying={query.isFetching} onRetry={() => void query.refetch()} />
      ) : tasks.length === 0 ? (
        <EmptyState className="mt-8" title="Belum ada tugas">Tugas baru yang dimasukkan sekretaris atau admin akan muncul di sini.</EmptyState>
      ) : (
        <div className="mt-8 space-y-3">
          {tasks.map((task) => (
            <Card key={task.id} className="shadow-none">
              <CardContent className="py-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="font-display text-lg font-semibold">{task.title}</h2>
                  <span className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">{formatEventDate(task)}</span>
                </div>
                {task.description && <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{task.description}</p>}
                <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> Deadline</span>
                  {task.event_time && <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" /> {formatTime(task.event_time)}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
