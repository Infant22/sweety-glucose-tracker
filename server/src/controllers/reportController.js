import {
  VALID_REPORT_PERIODS,
  getReportForUser,
} from "../services/reportService.js";

export async function getReportHandler(req, res, next) {
  try {
    const { period, date } = req.query;

    if (typeof period !== "string" || !VALID_REPORT_PERIODS.includes(period)) {
      return res.status(400).json({
        error: `Period must be one of: ${VALID_REPORT_PERIODS.join(", ")}.`,
      });
    }

    if (date !== undefined && typeof date !== "string") {
      return res.status(400).json({
        error: "Date must be a valid date in YYYY-MM-DD format.",
      });
    }

    const { error, report } = await getReportForUser({
      userId: req.user.userId,
      period,
      dateParam: date,
    });

    if (error) {
      return res.status(400).json({ error });
    }

    return res.status(200).json(report);
  } catch (error) {
    return next(error);
  }
}

