import type { Visibility } from "@/db/schema";

export type Relation = "owner" | "approved" | "pending" | "blocked" | "none";

export const canView = (v: Visibility, r: Relation) =>
  r === "owner" || v === "public" || v === "unlisted" || (v === "followers" && r === "approved");

export const followRequestStatus = (v: Visibility, r: Relation) =>
  r !== "none" || v === "private" ? null : v === "followers" ? "pending" : "approved";

export const hasPublicFeed = (v: Visibility) => v === "public" || v === "unlisted";
