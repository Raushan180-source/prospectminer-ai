import Lead from "../models/Lead.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { exportCSV, exportExcel } from "../services/export.service.js";

export const getLeads = asyncHandler(async (req, res) => {
  const { jobId, quality, search, page = 1, limit = 50 } = req.query;

  const query = { userId: req.user._id };
  if (jobId) query.jobId = jobId;
  if (quality) query.leadQuality = quality;
  if (search) {
    query.$or = [
      { businessName: { $regex: search, $options: "i" } },
      { address: { $regex: search, $options: "i" } },
      { businessCategory: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [leads, total] = await Promise.all([
    Lead.find(query).sort({ leadScore: -1 }).skip(skip).limit(Number(limit)).lean(),
    Lead.countDocuments(query),
  ]);

  res.json(new ApiResponse(200, { leads, total, page: Number(page), limit: Number(limit) }));
});

export const getAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [totalLeads, qualityCounts, topCategories] = await Promise.all([
    Lead.countDocuments({ userId }),
    Lead.aggregate([
      { $match: { userId } },
      { $group: { _id: "$leadQuality", count: { $sum: 1 } } },
    ]),
    Lead.aggregate([
      { $match: { userId, businessCategory: { $ne: "" } } },
      { $group: { _id: "$businessCategory", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
  ]);

  const qualityMap = { High: 0, Medium: 0, Low: 0, Unknown: 0 };
  qualityCounts.forEach(({ _id, count }) => {
    if (_id in qualityMap) qualityMap[_id] = count;
  });

  res.json(
    new ApiResponse(200, {
      totalLeads,
      highQuality: qualityMap.High,
      mediumQuality: qualityMap.Medium,
      lowQuality: qualityMap.Low,
      topCategories: topCategories.map((c) => ({ name: c._id, count: c.count })),
    })
  );
});

export const downloadCSV = asyncHandler(async (req, res) => {
  const csv = await exportCSV(req.user._id, req.query.jobId);
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=leads.csv");
  res.send(csv);
});

export const downloadExcel = asyncHandler(async (req, res) => {
  const workbook = await exportExcel(req.user._id, req.query.jobId);
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", "attachment; filename=leads.xlsx");
  await workbook.xlsx.write(res);
  res.end();
});
