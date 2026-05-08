import { Parser } from "json2csv";
import ExcelJS from "exceljs";
import Lead from "../models/Lead.js";
import ApiError from "../utils/ApiError.js";

const EXPORT_FIELDS = [
  "businessName",
  "website",
  "phone",
  "address",
  "rating",
  "businessCategory",
  "services",
  "leadScore",
  "leadQuality",
  "summary",
];

// Fetch leads and format for export
const getLeadsForExport = async (userId, jobId) => {
  const query = { userId };
  if (jobId) query.jobId = jobId;

  const leads = await Lead.find(query).lean();
  if (!leads.length) throw new ApiError(404, "No leads found to export");

  return leads.map((l) => ({
    ...l,
    services: Array.isArray(l.services) ? l.services.join(", ") : "",
  }));
};

export const exportCSV = async (userId, jobId) => {
  const leads = await getLeadsForExport(userId, jobId);
  const parser = new Parser({ fields: EXPORT_FIELDS });
  return parser.parse(leads);
};

export const exportExcel = async (userId, jobId) => {
  const leads = await getLeadsForExport(userId, jobId);
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Leads");

  sheet.columns = EXPORT_FIELDS.map((f) => ({
    header: f.replace(/([A-Z])/g, " $1").trim(),
    key: f,
    width: 25,
  }));

  // Style header row
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF6366F1" },
  };
  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };

  leads.forEach((lead) => sheet.addRow(lead));

  return workbook;
};
