import * as React from "react";
import { cn } from "@/lib/utils";

export interface Column<T> { key: string; header: string; cell: (row: T) => React.ReactNode; className?: string; hideOnCard?: boolean }

/** Tabela em telas médias+ e cartões empilhados no celular. */
export function DataTable<T>({ rows, columns, rowKey }: { rows: T[]; columns: Column<T>[]; rowKey: (r: T) => string }) {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-muted">
              {columns.map((c) => <th key={c.key} className={cn("whitespace-nowrap px-5 py-3 font-medium", c.className)}>{c.header}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={rowKey(r)} className="transition-colors hover:bg-neutral-50/70">
                {columns.map((c) => <td key={c.key} className={cn("px-5 py-3.5 align-middle", c.className)}>{c.cell(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="divide-y divide-line md:hidden">
        {rows.map((r) => (
          <li key={rowKey(r)} className="space-y-2 px-4 py-4">
            {columns.filter((c) => !c.hideOnCard).map((c, i) => (
              <div key={c.key} className={cn("flex items-center justify-between gap-3 text-sm", i === 0 && "font-medium")}>
                {i > 0 && <span className="text-xs text-muted">{c.header}</span>}
                <div className={cn(i === 0 ? "w-full" : "text-right")}>{c.cell(r)}</div>
              </div>
            ))}
          </li>
        ))}
      </ul>
    </>
  );
}
