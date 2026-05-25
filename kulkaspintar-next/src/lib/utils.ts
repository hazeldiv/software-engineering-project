import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateExpirationStatus(
  addedAt: Date,
  expiresAt?: Date | null
): {
  label: string;
  class: string;
  daysText: string;
} {
  const now = new Date();
  let expiryDate: Date;

  if (expiresAt) {
    expiryDate = new Date(expiresAt);
  } else {
    // Estimate 7 days shelf life from addition time
    expiryDate = new Date(addedAt.getTime() + 7 * 24 * 60 * 60 * 1000);
  }

  const diffTime = expiryDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) {
    return { label: "Expired", class: "tag-expired", daysText: "Expired" };
  } else if (diffDays <= 2) {
    return { label: "Use Soon", class: "tag-warning", daysText: `Expires in ${diffDays}d` };
  } else {
    return { label: "Fresh", class: "tag-fresh", daysText: `${diffDays} days left` };
  }
}

export function generateRoomId(): string {
  return Math.random().toString(36).substring(2, 8).toLowerCase();
}
