import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
} from "@tanstack/react-table";
import { useState, useMemo } from "react";
import { ExternalLink, ChevronUp, ChevronDown } from "lucide-react";
import { clsx } from "clsx";

const qualityColors = {
  High: "bg-green-100 text-green-700",
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-red-100 text-red-700",
  Unknown: "bg-gray-100 text-gray-600",
};

const LeadsTable = ({ leads = [], loading }) => {
  const [sorting, setSorting] = useState([]);

  const columns = useMemo(
    () => [
      {
        accessorKey: "businessName",
        header: "Business",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-gray-900 text-sm">{row.original.businessName || "—"}</p>
            <p className="text-xs text-gray-400">{row.original.businessCategory || ""}</p>
          </div>
        ),
      },
      {
        accessorKey: "phone",
        header: "Phone",
        cell: ({ getValue }) => <span className="text-sm text-gray-600">{getValue() || "—"}</span>,
      },
      {
        accessorKey: "address",
        header: "Address",
        cell: ({ getValue }) => (
          <span className="text-sm text-gray-600 max-w-xs truncate block">{getValue() || "—"}</span>
        ),
      },
      {
        accessorKey: "website",
        header: "Website",
        cell: ({ getValue }) =>
          getValue() ? (
            <a
              href={getValue()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-primary-600 hover:underline text-sm"
            >
              Visit <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <span className="text-gray-400 text-sm">—</span>
          ),
      },
      {
        accessorKey: "leadScore",
        header: "Score",
        cell: ({ getValue }) => (
          <div className="flex items-center gap-2">
            <div className="w-16 bg-gray-100 rounded-full h-1.5">
              <div
                className="bg-primary-500 h-1.5 rounded-full"
                style={{ width: `${getValue() || 0}%` }}
              />
            </div>
            <span className="text-sm font-medium text-gray-700">{getValue() || 0}</span>
          </div>
        ),
      },
      {
        accessorKey: "leadQuality",
        header: "Quality",
        cell: ({ getValue }) => (
          <span
            className={clsx(
              "px-2 py-0.5 rounded-full text-xs font-medium",
              qualityColors[getValue()] || qualityColors.Unknown
            )}
          >
            {getValue() || "Unknown"}
          </span>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data: leads,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (loading) {
    return (
      <div className="card p-8 text-center text-gray-400 text-sm">Loading leads...</div>
    );
  }

  if (!leads.length) {
    return (
      <div className="card p-8 text-center text-gray-400 text-sm">
        No leads found. Start a scraping job to generate leads.
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer select-none"
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getIsSorted() === "asc" ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : header.column.getIsSorted() === "desc" ? (
                        <ChevronDown className="w-3 h-3" />
                      ) : null}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-gray-100">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeadsTable;
