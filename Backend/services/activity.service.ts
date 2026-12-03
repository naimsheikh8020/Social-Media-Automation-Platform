
// services/activity.service.ts

import { Generation } from "../models/Generation.js";
import { Post } from "../models/Post.js";
import { Account } from "../models/Account.js";

interface ActivityItem {
  type: "generation" | "post" | "account";
  id: string;
  title: string;
  description: string;
  status: string;
  date: Date;
}

export const getUserActivity = async (
  userId: string,
  page = 1,
  limit = 20
) => {
  const skip = (page - 1) * limit;

  // Fetch enough records from each collection to build the global page.
  const fetchLimit = skip + limit;

  const [
    generations,
    posts,
    accounts,
    generationCount,
    postCount,
    accountCount,
  ] = await Promise.all([
    Generation.find({ user: userId })
      .sort({ createdAt: -1, _id: -1 })
      .limit(fetchLimit)
      .lean(),

    Post.find({ user: userId })
      .sort({ createdAt: -1, _id: -1 })
      .limit(fetchLimit)
      .lean(),

    Account.find({ user: userId })
      .sort({ createdAt: -1, _id: -1 })
      .limit(fetchLimit)
      .lean(),

    Generation.countDocuments({ user: userId }),
    Post.countDocuments({ user: userId }),
    Account.countDocuments({ user: userId }),
  ]);

  const generationActivities: ActivityItem[] = generations.map((item) => ({
    type: "generation",
    id: String(item._id),
    title: "Generated AI Post",
    description: item.prompt.substring(0, 50) + "...",
    status: item.status,
    date: item.createdAt,
  }));

  const postActivities: ActivityItem[] = posts.map((item) => ({
    type: "post",
    id: String(item._id),
    title: `Post to ${item.platforms.map((p) => p.platform).join(", ")}`,
    description: item.content.substring(0, 50) + "...",
    status: item.status,
    date: item.createdAt,
  }));

  const accountActivities: ActivityItem[] = accounts.map((item) => ({
    type: "account",
    id: String(item._id),
    title: `Connected ${item.platform}`,
    description: `Account: @${item.handle}`,
    status: item.status,
    date: item.createdAt,
  }));

  const total = generationCount + postCount + accountCount;
  const totalPages = Math.ceil(total / limit);

  const activities = [
    ...generationActivities,
    ...postActivities,
    ...accountActivities,
  ]
    .sort((a, b) => {
      const dateDifference =
        new Date(b.date).getTime() - new Date(a.date).getTime();

      // Stable tie-breaker when two activities have the same timestamp.
      return dateDifference || b.id.localeCompare(a.id);
    })
    .slice(skip, skip + limit);

  return {
    activities,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};
