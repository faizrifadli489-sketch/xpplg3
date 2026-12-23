import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listEvents } from "@/lib/class.functions";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState, ErrorState } from "@/components/state-notice";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal } from "@/components/reveal";
import { ArrowRight, CalendarDays, CheckCircle2, Clock3 } from "lucide-react";
import {
  eventEndMs,
  eventStartMs,
  formatEventDate,
  formatTime,
  getCountdown,
  useNow,
  type CountdownInfo,
} from "@/lib/time";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tugas")({
  head: () => ({
    meta: [
      { title: "Tugas | X PPLG 3" },
      { name: "description", content: "Daftar tugas dan deadline kelas X PPLG 3." },
      { property: "og:title", content: "Tugas | X PPLG 3" },
      { property: "og:description", content: "Daftar tugas dan deadline kelas X PPLG 3." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TugasPage,
});

type FilterMode = "all" | "active" | "past";

const TONE_BADGE: Record<CountdownInfo["tone"], string> = {
  now: "bg-primary text-primary-foreground",
  urgent: "bg-destructive/10 text-destructive",
  soon: "bg-accent text-accent-foreground",
  later: "bg-muted text-muted-foreground",
};

const TONE_RAIL: Record<CountdownInfo["tone"], string> = {
  now: "border-l-primary",
  urgent: "border-l-destructive",
  soon: "border-l-primary/50",
  later: "border-l-border",
};

function TugasPage() {
  const fetchEvents = useServerFn(listEvents);
  const query = useQuery({ queryKey: ["events"], queryFn: () => fetchEvents() });
  const now = useNow();
  const [filter, setFilter] = useState<FilterMode>("all");

  const allTasks = (query.data ?? [])
    .filter((event) => event.category === "tugas")
    .sort((a, b) => eventStartMs(a) - eventStartMs(b));

  const activeTasks = now === null ? allTasks : allTasks.filter((t) => now < eventEndMs(t));
  const pastTasks = now === null ? [] : allTasks.filter((t) => now >= eventEndMs(t)).reverse();

  const shownTasks = filter === "active" ? activeTasks : filter === "past" ? pastTasks : [...activeTasks, ...pastTasks];

  const filters: { id: FilterMode; label: string; count: number }[] = [
    { id: "all", label: "Semua", count: allTasks.length },
    { id: "active", label: "Aktif", count: activeTasks.length },
    { id: "past", label: "Selesai", count: pastTasks.length },
  ];

  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="mb-3 font-mono text-sm text-muted-foreground">// deadline dan materi</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Pusat Tugas</h1>
          <p className="mt-3 text-muted-foreground">
            Daftar tugas kelas, keterangan, dan deadline yang perlu diingat.
          </p>
        </div>
        <Link
          to="/jadwal"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          Lihat jadwal <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Reveal>

      {allTasks.length > 0 && (
        <div role="group" aria-label="Filter status tugas" className="mt-8 flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-md border px-3.5 text-sm font-medium transition-colors md:h-9",
                filter === item.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <span>{item.label}</span>
              <span
                className={cn(
                  "font-mono text-xs",
                  filter === item.id ? "text-primary-foreground/85" : "text-muted-foreground",
                )}
              >
                {item.count}
              </span>
            </button>
          ))}
        </div>
      )}

      {query.isLoading ? (
        <div role="status" aria-label="Memuat tugas" className="mt-8 space-y-3">
          <Skeleton className="h-28 rounded-lg" />
          <Skeleton className="h-28 rounded-lg" />
        </div>
      ) : query.isError ? (
        <ErrorState
          className="mt-8"
          title="Tugas belum bisa dimuat"
          retrying={query.isFetching}
          onRetry={() => void query.refetch()}
        />
      ) : allTasks.length === 0 ? (
        <EmptyState className="mt-8" title="Belum ada tugas">
          Tugas baru yang dimasukkan sekretaris atau admin akan muncul di sini.
        </EmptyState>
      ) : shownTasks.length === 0 ? (
        <EmptyState className="mt-8" title={filter === "active" ? "Tidak ada tugas aktif" : "Belum ada tugas yang selesai"}>
          {filter === "active"
            ? "Semua deadline saat ini sudah lewat. Cek tab Semua untuk melihat riwayat tugas."
            : "Tugas yang sudah melewati tanggal deadline akan pindah ke sini."}
        </EmptyState>
      ) : (
        <div className="mt-8 space-y-3">
          {shownTasks.map((task) => {
            const isPast = now !== null && now >= eventEndMs(task);
            const countdown = !isPast && now !== null ? getCountdown(task, now) : null;
            return (
              <Card
                key={task.id}
                className={cn(
                  "surface-hover overflow-hidden border-l-4 shadow-none",
                  isPast ? "border-l-border opacity-75" : countdown ? TONE_RAIL[countdown.tone] : "border-l-primary/50",
                )}
              >
                <CardContent className="py-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h2 className="font-display text-lg font-semibold leading-snug">{task.title}</h2>
                    {isPast ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Lewat deadline
                      </span>
                    ) : countdown ? (
                      <span className={cn("shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold", TONE_BADGE[countdown.tone])}>
                        {countdown.label}
                      </span>
                    ) : null}
                  </div>
                  {task.description && (
                    <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                      {task.description}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border/60 pt-3 font-mono text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatEventDate(task)}
                    </span>
                    {task.event_time && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatTime(task.event_time)} WIB
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
