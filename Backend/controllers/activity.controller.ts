
// controllers/activity.controller.ts

import { Request, Response } from "express";
import * as activityService from "../services/activity.service.js";
import { AppError } from "../utils/AppError.js";
import { ok } from "../utils/response.js";

export const getActivity = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.auth?.userId;

    if (!userId) {
      throw new AppError("Not authenticated", 401, "NO_TOKEN");
    }

    const requestedPage = Number(req.query.page);
    const requestedLimit = Number(req.query.limit);

    const page =
      Number.isInteger(requestedPage) && requestedPage > 0
        ? requestedPage
        : 1;

    const limit =
      Number.isInteger(requestedLimit) && requestedLimit > 0
        ? Math.min(requestedLimit, 50)
        : 20;

    const result = await activityService.getUserActivity(
      userId,
      page,
      limit
    );

    ok(res, result, "Activity retrieved successfully");
  } catch (error: unknown) {
    if (error instanceof AppError) throw error;

    throw new AppError("Failed to fetch activity", 500, "ACTIVITY_ERROR");
  }
};
