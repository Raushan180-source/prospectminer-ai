import { useState, useEffect, useCallback } from "react";
import { Users, TrendingUp, Star, BarChart2 } from "lucide-react";
import api from "../api/axios.js";
import toast from "react-hot-toast";
import StatsCard from "../components/dashboard/StatsCard.jsx";
import ScrapeForm from "../components/dashboard/ScrapeForm.jsx";
import JobProgress from "../components/dashboard/JobProgress.jsx";
import LeadsTable from "../components/tables/LeadsTable.jsx";
import CategoryChart from "../components/charts/CategoryChart.jsx";
import LeadQualityChart from "../components/charts/LeadQualityChart.jsx";
import useSocket from "../hooks/useSocket.js";

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [leads, setLeads] = useState([]);
  const [activeJob, setActiveJob] = useState(null);
  const [progress, setProgress] = useState(null);
  const [leadsLoading, setLeadsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [analyticsRes, leadsRes] = await Promise.all([
        api.get("/leads/analytics"),
        api.get("/leads?limit=10"),
      ]);
      setAnalytics(analyticsRes.data.data);
      setLeads(leadsRes.data.data.leads);
    } catch {
      // Silently fail — user sees empty state
    } finally {
      setLeadsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Real-time socket handlers
  useSocket({
    "scrape:progress": (data) => {
      if (data.jobId === activeJob?._id) setProgress(data);
    },
    "scrape:complete": (data) => {
      if (data.jobId === activeJob?._id) {
        toast.success(data.message);
        setProgress({ percentage: 100, processed: data.totalLeads, total: data.totalLeads });
        fetchData(); // Refresh analytics and leads
      }
    },
    "scrape:failed": (data) => {
      if (data.jobId === activeJob?._id) {
        toast.error(`Job failed: ${data.error}`);
      }
    },
    "lead:new": (lead) => {
      // Prepend new lead to table in real-time
      setLeads((prev) => [lead, ...prev].slice(0, 10));
    },
  });

  const handleJobStarted = (job) => {
    setActiveJob(job);
    setProgress({ percentage: 0, processed: 0, total: job.maxResults || 20 });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">AI-powered lead generation at your fingertips</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Leads" value={analytics?.totalLeads} icon={Users} color="primary" />
        <StatsCard title="High Quality" value={analytics?.highQuality} icon={Star} color="green" />
        <StatsCard title="Medium Quality" value={analytics?.mediumQuality} icon={TrendingUp} color="yellow" />
        <StatsCard title="Low Quality" value={analytics?.lowQuality} icon={BarChart2} color="red" />
      </div>

      {/* Scrape Form */}
      <ScrapeForm onJobStarted={handleJobStarted} />

      {/* Job Progress */}
      {activeJob && <JobProgress job={activeJob} progress={progress} />}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LeadQualityChart data={analytics} />
        <CategoryChart data={analytics?.topCategories || []} />
      </div>

      {/* Recent Leads */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Recent Leads</h2>
        <LeadsTable leads={leads} loading={leadsLoading} />
      </div>
    </div>
  );
};

export default Dashboard;
