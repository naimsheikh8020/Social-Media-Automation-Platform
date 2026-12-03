// src/lib/oauthChannel.ts
export const oauthChannel =
  typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("oauth")
    : null;