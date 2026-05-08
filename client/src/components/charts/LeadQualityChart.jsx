import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = { High: "#22c55e", Medium: "#f59e0b", Low: "#ef4444", Unknown: "#94a3b8" };

const LeadQualityChart = ({ data }) => {
  const chartData = [
    { name: "High", value: data?.highQuality || 0 },
    { name: "Medium", value: data?.mediumQuality || 0 },
    { name: "Low", value: data?.lowQuality || 0 },
  ].filter((d) => d.value > 0);

  if (!chartData.length) {
    return (
      <div className="card p-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Lead Quality Distribution</h3>
        <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
          No data yet
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Lead Quality Distribution</h3>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={chartData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={COLORS[entry.name]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default LeadQualityChart;
