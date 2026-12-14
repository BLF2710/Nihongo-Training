import { getEnglishPractice, getLearningOverview } from "../services/learning-statistics.service";
import * as statisticsService from "../services/statistics.service";
import { parseCourse } from "../services/srs.service";
import { action } from "../utils/action";
import { getUserId } from "../utils/request-user";

export const getStatistics = action(async (req, res) => {
  return res.json(await statisticsService.getStatistics(getUserId(req)));
}, { label: "Error in getStatistics:", message: "Server error" });

/** `?course=english` for the English course; without it, the Japanese course (as before courses were split). */
export const getStatisticsOverview = action(async (req, res) => res.json(await getLearningOverview(getUserId(req), parseCourse(req.query.course) ?? "japanese")),
  { label: "getStatisticsOverview", message: "Could not load your statistics." });

export const getEnglishPracticeStatistics = action(async (req, res) => res.json(await getEnglishPractice(getUserId(req))),
  { label: "getEnglishPracticeStatistics", message: "Could not load your English practice." });
