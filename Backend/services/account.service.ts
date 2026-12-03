// services/account.service.ts
import mongoose from "mongoose";
import { Account } from "../models/Account.js";
import * as zernioService from "./zernio.service.js";
import User from "../models/User.js";

// ─────────────────────────────────────────────────────────────
// 1. Get all accounts for a specific user (syncs from Zernio)
// ─────────────────────────────────────────────────────────────
export const getUserAccounts = async (userId: string) => {
  // 1. Fetch user to get their Zernio profile ID
  const user = await User.findById(userId);
  if (!user) return [];

  // 2. Get or create their Zernio profile
  const profileId = await zernioService.getOrCreateZernioProfile(
    userId,
    user.zernioProfileId,
  );

  // 3. Sync from Zernio → upserts into local Account collection → returns them
  return await zernioService.syncZernioAccounts(userId, profileId);
};

// ─────────────────────────────────────────────────────────────
// 2. Find a specific account (used for deleting)
// ─────────────────────────────────────────────────────────────
export const findUserAccount = async (accountId: string, userId: string) => {
  return await Account.findOne({
    _id: new mongoose.Types.ObjectId(accountId),
    user: new mongoose.Types.ObjectId(userId),
  });
};

// ─────────────────────────────────────────────────────────────
// 3. Mark an account as disconnected (Soft Delete)
// ─────────────────────────────────────────────────────────────
export const markAccountDisconnected = async (account: any) => {
  account.status = "disconnected";
  await account.save();
  return account;
};