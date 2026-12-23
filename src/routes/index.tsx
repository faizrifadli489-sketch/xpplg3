import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Users, BookOpen, Network, Code2, ClipboardList, ArrowRight, FolderOpen, FileCode2, Megaphone } from "lucide-react";
import { TodayPanel } from "@/components/class-widgets";
import { Reveal } from "@/components/reveal";
import { TypewriterHeading } from "@/components/typewriter-heading";
import { listHeroTaglines } from "@/lib/hero-taglines.functions";
import { getAnnouncement } from "@/lib/announcement.functions";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Beranda | X PPLG 3" },
      { name: "description", content: "Website resmi kelas X PPLG 3 SMKN 1 Leuwimunding. Lihat jadwal, profil kelas, daftar siswa, blog, dan struktur organisasi." },
      { property: "og:title", content: "Beranda | X PPLG 3" },
      { property: "og:description", content: "Website resmi kelas X PPLG 3 SMKN 1 Leuwimunding. Lihat jadwal, profil kelas, daftar siswa, blog, dan struktur organisasi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  // Kalimat judul hero diambil dari database supaya bisa diatur admin (fallback ke daftar kosong -> "Kelas X PPLG 3").
  loader: async () => {
    try {
      return await listHeroTaglines();
    } catch {
      return [];
    }
  },
  component: HomePage,
});

// Seluruh halaman publik sebagai "file": dipakai panel explorer (desktop) dan tab yang bisa digeser (HP).
const routeFiles = [
  { to: "/profil", file: "profil.tsx" },
  { to: "/jadwal", file: "jadwal.tsx" },
  { to: "/tugas", file: "tugas.tsx" },
  { to: "/siswa", file: "siswa.tsx" },
  { to: "/acak", file: "acak.tsx" },
  { to: "/blog", file: "blog.tsx" },
  { to: "/organisasi", file: "organisasi.tsx" },
  { to: "/portofolio", file: "portofolio.tsx" },
] as const;

const sections = [
  {
    to: "/portofolio",
    icon: Code2,
    title: "Portofolio",
    description: "Proyek software dan gim buatan siswa kelas X PPLG 3.",
  },
  {
    to: "/siswa",
    icon: Users,
    title: "Daftar Siswa",
    description: "Kenali anggota kelas X PPLG 3 dan biodata singkatnya.",
  },
  {
    to: "/blog",
    icon: BookOpen,
    title: "Blog Kelas",
    description: "Pengumuman, dokumentasi kegiatan, dan hasil karya kami.",
  },
  {
    to: "/tugas",
    icon: ClipboardList,
    title: "Pusat Tugas",
    description: "Lihat deadline dan keterangan tugas kelas.",
  },
  {
    to: "/organisasi",
    icon: Network,
    title: "Struktur Organisasi",
    description: "Susunan pengurus kelas dan pembagian tugasnya.",
  },
] as const;

function HomePage() {
  const taglines = Route.useLoaderData().map((t) => t.text);
  const fetchAnnouncement = useServerFn(getAnnouncement);
  const announcement = useQuery({ queryKey: ["announcement"], queryFn: () => fetchAnnouncement() });

  return (
    <>
      {/* Hero ringkas supaya jadwal hari ini sudah terlihat di layar pertama. */}
      <section className="relative overflow-hidden border-b border-hero-line bg-hero text-hero-foreground">
        <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="flex flex-col items-start gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-14">
            <Reveal className="w-full max-w-xl">
              <p className="mb-4 font-mono text-sm text-hero-muted">// SMKN 1 Leuwimunding</p>
              <TypewriterHeading
                phrases={taglines}
                className="font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl"
              />
              <p className="mt-5 max-w-md text-base leading-relaxed text-hero-muted sm:text-lg">
                Pengembangan Perangkat Lunak dan Gim. Belajar menulis kode, merancang gim, dan
                membangun proyek nyata bersama satu kelas.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  asChild
                  size="lg"
                  className="bg-spark text-spark-foreground hover:bg-spark/90 focus-visible:ring-offset-hero"
                >
                  <Link to="/siswa">
                    Lihat Daftar Siswa <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-hero-foreground/40 bg-transparent text-hero-foreground hover:bg-hero-foreground/10 hover:text-hero-foreground focus-visible:ring-offset-hero"
                >
                  <Link to="/blog">Baca Blog</Link>
                </Button>
              </div>

              {/* HP: semua halaman sebagai tab file yang bisa digeser (panel di kanan hanya ada di desktop) */}
              <nav
                aria-label="Semua halaman"
                className="scrollbar-none -mx-4 mt-10 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:hidden"
              >
                {routeFiles.map((route) => (
                  <Link
                    key={route.to}
                    to={route.to}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-hero-line bg-hero-panel px-3 py-2 font-mono text-sm text-hero-foreground transition-colors hover:bg-hero-foreground/10"
                  >
                    <FileCode2 className="h-3.5 w-3.5 text-hero-muted" aria-hidden="true" />
                    {route.file}
                  </Link>
                ))}
              </nav>
            </Reveal>

            <Reveal
              delay={150}
              className="hidden w-80 shrink-0 overflow-hidden rounded-lg border border-hero-line bg-hero-panel lg:block"
            >
              <div className="flex items-center justify-between border-b border-hero-line px-4 py-2.5">
                <span className="inline-flex items-center gap-2 font-mono text-xs text-hero-muted">
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  src/routes
                </span>
                <span className="font-mono text-[11px] text-hero-muted">{routeFiles.length} file</span>
              </div>
              <ul className="space-y-0.5 p-2">
                {routeFiles.map((route) => (
                  <li key={route.to}>
                    <Link
                      to={route.to}
                      className="group flex items-center justify-between rounded-md px-2.5 py-2 font-mono text-sm text-hero-foreground transition-colors hover:bg-hero-foreground/10"
                    >
                      <span className="inline-flex items-center gap-2">
                        <FileCode2 className="h-3.5 w-3.5 text-hero-muted transition-colors group-hover:text-hero-foreground" aria-hidden="true" />
                        {route.file}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {announcement.data && (
        <section className="mx-auto max-w-4xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
          <div className="flex items-start gap-3.5 rounded-lg border border-border border-l-4 border-l-spark bg-card px-4 py-4 sm:px-5">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-md bg-spark/12 text-foreground">
              <Megaphone className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-xs text-muted-foreground">// pengumuman</p>
              <h2 className="mt-0.5 font-display text-base font-semibold text-foreground">{announcement.data.title}</h2>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {announcement.data.message}
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-4xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <Reveal>
          <TodayPanel />
        </Reveal>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <p className="mb-4 font-mono text-sm text-muted-foreground">// jelajahi</p>
        <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {sections.map((section, index) => (
            <Reveal key={section.to} delay={index * 70}>
              <Link
                to={section.to}
                className="group flex items-center gap-4 px-4 py-4 transition-colors hover:bg-muted/50 sm:gap-5 sm:px-6 sm:py-5"
              >
                <span className="hidden w-6 shrink-0 font-mono text-xs text-muted-foreground sm:inline-block" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <section.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-base font-semibold sm:text-lg">{section.title}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">{section.description}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-primary" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
