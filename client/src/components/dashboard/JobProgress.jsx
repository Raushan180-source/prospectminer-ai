import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { clsx } from "clsx";

const JobProgress = ({ job, progress }) => {
  if (!job) return null;

  const isComplete = job.status === "completed" || progress?.percentage === 100;
  const isFailed = job.status === "failed";

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {isFailed ? (
            <XCircle className="w-5 h-5 text-red-500" />
          ) : isComplete ? (
            <CheckCircle className="w-5 h-5 text-green-500" />
          ) : (
            <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
          )}
          <span className="font-medium text-gray-900">
            {isFailed ? "Job Failed" : isComplete ? "Job Complete!" : "Scraping in Progress"}
          </span>
        </div>
        <span className="text-sm text-gray-500">
          {progress?.processed ?? 0}/{progress?.total ?? job.totalLeads ?? "?"} leads
        </span>
      </div>

      <div className="w-full bg-gray-100 rounded-full h-2">
        <div
          className={clsx(
            "h-2 rounded-full transition-all duration-300",
            isFailed ? "bg-red-500" : "bg-primary-500"
          )}
          style={{ width: `${progress?.percentage ?? 0}%` }}
        />
      </div>

      {progress?.message && (
        <p className="text-xs text-gray-500 mt-2">{progress.message}</p>
      )}
    </div>
  );
};

export default JobProgress;
