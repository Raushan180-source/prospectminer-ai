import scrapeQueue from "../queues/scrape.queue.js";
import Job from "../models/Job.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const startScrape = asyncHandler(async (req, res) => {
  const { searchQuery, maxResults = 20 } = req.body;

  if (!searchQuery?.trim()) throw new ApiError(400, "Search query is required");
  if (maxResults > 50) throw new ApiError(400, "Maximum 50 results per job");

  // Create job record in DB first
  const job = await Job.create({
    userId: req.user._id,
    searchQuery: searchQuery.trim(),
    status: "pending",
  });

  // Add to BullMQ queue
  await scrapeQueue.add(
    "scrape",
    {
      userId: req.user._id.toString(),
      jobId: job._id.toString(),
      searchQuery: searchQuery.trim(),
      maxResults: Number(maxResults),
    },
    { jobId: job._id.toString() }
  );

  res.status(202).json(new ApiResponse(202, { job }, "Scraping job queued successfully"));
});

export const getJobStatus = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.jobId, userId: req.user._id });
  if (!job) throw new ApiError(404, "Job not found");

  res.json(new ApiResponse(200, { job }));
});

export const getJobHistory = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  res.json(new ApiResponse(200, { jobs }));
});
