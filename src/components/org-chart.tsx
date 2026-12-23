import { useMemo } from "react";
import { buildOrgTree, type OrgNode } from "@/lib/org-tree";

export type OrgPerson = {
  id: string;
  title: string;
  student_name: string;
  photo_url: string | null;
  parent_id: string | null;
  order_index: number;
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "?";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

function Avatar({ person, size }: { person: OrgPerson; size: "lg" | "sm" }) {
  const box = size === "lg" ? "h-14 w-14 text-sm" : "h-11 w-11 text-xs";
  return (
    <div
      className={`flex ${box} shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 font-mono font-medium text-primary`}
    >
      {person.photo_url ? (
        <img src={person.photo_url} alt={person.student_name} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true">{initials(person.student_name)}</span>
      )}
    </div>
  );
}

// Layar lebar: bagan pohon dengan garis penghubung (gaya di styles.css: .org-chart)
function ChartBranch({ nodes }: { nodes: OrgNode<OrgPerson>[] }) {
  return (
    <ul>
      {nodes.map((node) => (
        <li key={node.id}>
          <div className="surface-hover flex w-44 flex-col items-center rounded-xl border border-border bg-card px-3.5 py-4 text-center">
            <div className="rounded-full ring-2 ring-primary/20">
              <Avatar person={node} size="lg" />
            </div>
            <p className="mt-2.5 text-sm font-medium leading-tight text-foreground">{node.student_name}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{node.title}</p>
          </div>
          {node.children.length > 0 && <ChartBranch nodes={node.children} />}
        </li>
      ))}
    </ul>
  );
}

// Layar kecil: pohon vertikal dengan indentasi supaya tidak perlu geser ke samping
function ListBranch({ nodes, nested = false }: { nodes: OrgNode<OrgPerson>[]; nested?: boolean }) {
  return (
    <ul className={nested ? "ml-5 mt-3 space-y-3 border-l-2 border-border pl-4" : "space-y-3"}>
      {nodes.map((node) => (
        <li key={node.id}>
          <div className="surface-hover flex items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-3">
            <Avatar person={node} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{node.student_name}</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{node.title}</p>
            </div>
          </div>
          {node.children.length > 0 && <ListBranch nodes={node.children} nested />}
        </li>
      ))}
    </ul>
  );
}

export function OrgChart({ positions }: { positions: OrgPerson[] }) {
  const roots = useMemo(() => buildOrgTree(positions), [positions]);

  return (
    <>
      <div className="hidden overflow-x-auto pb-4 md:block">
        <div className="org-chart mx-auto w-max">
          <ChartBranch nodes={roots} />
        </div>
      </div>
      <div className="md:hidden">
        <ListBranch nodes={roots} />
      </div>
    </>
  );
}
