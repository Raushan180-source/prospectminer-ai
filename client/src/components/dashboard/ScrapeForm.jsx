import { useState } from "react";
import { Search, Loader2 } from "lucide-react";
import api from "../../api/axios.js";
import toast from "react-hot-toast";

const ScrapeForm = ({ onJobStarted }) => {
  const [query, setQuery] = useState("");
  const [maxResults, setMaxResults] = useState(20);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return toast.error("Please enter a search query");

    setLoading(true);
    try {
      const res = await api.post("/scrape/start", {
        searchQuery: query.trim(),
        maxResults: Number(maxResults),
      });
      toast.success("Scraping job started!");
      onJobStarted?.(res.data.data.job);
      setQuery("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to start scraping");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Find New Leads</h2>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='e.g. "Dentists in Chicago"'
            className="input pl-9"
            disabled={loading}
          />
        </div>
        <select
          value={maxResults}
          onChange={(e) => setMaxResults(e.target.value)}
          className="input w-full sm:w-36"
          disabled={loading}
        >
          {[10, 20, 30, 50].map((n) => (
            <option key={n} value={n}>{n} results</option>
          ))}
        </select>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          {loading ? "Starting..." : "Scrape Leads"}
        </button>
      </form>
    </div>
  );
};

export default ScrapeForm;
