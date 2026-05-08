import { useState, useEffect, useCallback } from "react";
import { Download, Search, Filter } from "lucide-react";
import api from "../api/axios.js";
import toast from "react-hot-toast";
import LeadsTable from "../components/tables/LeadsTable.jsx";

const QUALITY_OPTIONS = ["", "High", "Medium", "Low"];

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [quality, setQuality] = useState("");
  const [page, setPage] = useState(1);
  const limit = 50;

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit });
      if (search) params.set("search", search);
      if (quality) params.set("quality", quality);

      const res = await api.get(`/leads?${params}`);
      setLeads(res.data.data.leads);
      setTotal(res.data.data.total);
    } catch {
      toast.error("Failed to load leads");
    } finally {
      setLoading(false);
    }
  }, [search, quality, page]);

  useEffect(() => {
    const timer = setTimeout(fetchLeads, 300); // Debounce search
    return () => clearTimeout(timer);
  }, [fetchLeads]);

  const handleExport = async (format) => {
    try {
      const res = await api.get(`/leads/export/${format}`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `leads.${format === "csv" ? "csv" : "xlsx"}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch {
      toast.error("Export failed");
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
          <p className="text-gray-500 text-sm mt-1">{total} total leads</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => handleExport("csv")} className="btn-secondary">
            <Download className="w-4 h-4" /> CSV
          </button>
          <button onClick={() => handleExport("excel")} className="btn-secondary">
            <Download className="w-4 h-4" /> Excel
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, address, category..."
            className="input pl-9"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select
            value={quality}
            onChange={(e) => { setQuality(e.target.value); setPage(1); }}
            className="input pl-9 w-full sm:w-40"
          >
            <option value="">All Quality</option>
            {QUALITY_OPTIONS.filter(Boolean).map((q) => (
              <option key={q} value={q}>{q}</option>
            ))}
          </select>
        </div>
      </div>

      <LeadsTable leads={leads} loading={loading} />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-secondary"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-secondary"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leads;
