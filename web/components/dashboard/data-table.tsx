import type { ReactNode } from "react"

export type DataTableColumn<T> = {
  header: string
  cell: (row: T) => ReactNode
  className?: string
}

/**
 * Real semantic table on desktop; stacked definition-list cards on mobile so
 * admin data remains readable at 360px without tiny type or clipped columns.
 */
export function DataTable<T>({
  caption,
  columns,
  rows,
  getRowKey,
  empty,
}: {
  caption: string
  columns: DataTableColumn<T>[]
  rows: T[]
  getRowKey: (row: T) => string
  empty: ReactNode
}) {
  if (rows.length === 0) {
    return <>{empty}</>
  }

  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead className="bg-secondary/70">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.header}
                    scope="col"
                    className={`border-b border-border px-4 py-3 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase ${column.className ?? ""}`}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr key={getRowKey(row)} className="align-top hover:bg-secondary/30">
                  {columns.map((column) => (
                    <td
                      key={column.header}
                      className={`px-4 py-3 text-sm text-foreground ${column.className ?? ""}`}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ul className="space-y-3 md:hidden">
        {rows.map((row) => (
          <li key={getRowKey(row)} className="rounded-xl border border-border bg-card p-4">
            <dl className="space-y-2.5">
              {columns.map((column) => (
                <div key={column.header} className="flex flex-col gap-0.5">
                  <dt className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                    {column.header}
                  </dt>
                  <dd className="text-sm break-words text-foreground">{column.cell(row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  )
}
