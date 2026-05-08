import { useState, useEffect } from "react";
import { Clock, CheckCircle, XCircle, Loader2 } from "lucide-react";
import api from "../api/axios.js";
import toast from "react-hot-toast";
import { clsx } from "clsx";

const statusConfig = {
  pending: { icon: Clock, color: "text-yellow-500", bg: "bg-yellow-50", label: "Pending" },
  active: { icon: Loader2, color: "text-blue-500", bg: "bg-blue-50", label: "Running" },
  completed: { icon: CheckCircle, color: "text-green-500", bg: "bg-green-50", label: "Completed" },
  failed: { icon: XCircle, color: "text-red-500", bg: "bg-red-50", label: "Failed" },
};

const History = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/scrape/history")
      .then((res) => setJobs(res.data.data.jobs))
      .catch(() => toast.error("Failed to load history"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Search History</h1>
        <p className="text-gray-500 text-sm mt-1">Your recent scraping jobs</p>
      </div>

      {!jobs.length ? (
        <div className="card p-12 text-center text-gray-400">
          No scraping jobs yet. Start one from the Dashboard.
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => {
            const config = statusConfig[job.status] || statusConfig.pending;
            const Icon = config.icon;
            return (
              <div key={job._id} className="card p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className={clsx("w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0", config.bg)}>
                    <Icon className={clsx("w-5 h-5", config.color, job.status === "active" && "animate-spin")} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 truncate">"{job.searchQuery}"</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(job.createdAt).toLocaleDateString("en-US", {
                        month: "short", day: "numeric", year: "numeric",
                        hour: "2-digit", minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6 flex-shrink-0">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-semibold text-gray-900">{job.totalLeads}</p>
                    <p className="text-xs text-gray-400">leads</p>
                  </div>
                  <span className={clsx("px-2.5 py-1 rounded-full text-xs font-medium", config.bg, config.color)}>
                    {config.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default History;
