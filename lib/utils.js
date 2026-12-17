import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Generate a random 5-character uppercase alphanumeric join code.
 */
export function generateJoinCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid confusion
  let code = "";
  for (let i = 0; i < 5; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Returns true if the current time is past the episode lock time.
 */
export function isEpisodeLocked(lockTime) {
  return new Date() >= new Date(lockTime);
}

/**
 * Format a date to a readable string in EST.
 */
export function formatEST(date) {
  return new Date(date).toLocaleString("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Return the next Wednesday at 8pm EST as a Date object.
 * Used when creating episodes without explicit lock_time.
 */
export function nextWednesday8pmEST() {
  const now = new Date();
  const day = now.getDay(); // 0 Sun, 1 Mon … 3 Wed
  const daysUntilWed = ((3 - day + 7) % 7) || 7;
  const wed = new Date(now);
  wed.setDate(now.getDate() + daysUntilWed);
  // Set to 8pm EST = UTC 01:00 next day if DST, 00:00 if EST
  wed.setUTCHours(1, 0, 0, 0); // 8pm EST = 01:00 UTC (approx, works for ET)
  return wed;
}

export const SCORING_METHOD_LABEL = "Full Season";

export const SCORING_METHOD_DESCRIPTION =
  "Every episode, points you put on surviving players are multiplied by the boot order of whoever just got voted out — early boots earn little, but the top 5 are worth a fortune.";

/**
 * Full Season scoring multipliers by finishing position.
 *
 * The table is keyed for a 24-player season: index = 25 - finishPlace.
 *   1st place → 100×  ← user-specified
 *   2nd place →  75×  ← user-specified
 *   3rd place →  50×  ← user-specified
 *   4th place →  46×
 *   5th place →  42×  ← top 5 begins
 *   ...
 *   24th place → 1×
 *
 * Index 0 is unused. For a season with a different cast size, use
 * multiplierForPlacement() so the winner is always 100×, 2nd 75×, etc.
 */
export const FULL_SEASON_MULTIPLIERS = [
  0,   // [0]  unused
  1,   // [1]  24th place finish (1st eliminated in a 24-player season)
  2,   // [2]  23rd place
  3,   // [3]  22nd place
  4,   // [4]  21st place
  5,   // [5]  20th place
  6,   // [6]  19th place
  8,   // [7]  18th place
  10,  // [8]  17th place
  12,  // [9]  16th place
  14,  // [10] 15th place
  17,  // [11] 14th place
  20,  // [12] 13th place
  23,  // [13] 12th place
  26,  // [14] 11th place
  29,  // [15] 10th place
  32,  // [16] 9th place
  34,  // [17] 8th place
  36,  // [18] 7th place
  38,  // [19] 6th place
  42,  // [20] 5th place  ← top 5 begins
  46,  // [21] 4th place
  50,  // [22] 3rd place  ← user-specified
  75,  // [23] 2nd place  ← user-specified
  100, // [24] 1st place (winner) ← user-specified
];

/**
 * Multiplier for a DB `placement` (boot order: 1 = first eliminated,
 * playerCount = winner) in a season with `playerCount` players.
 *
 * The table above is keyed by finishing position for 24 players, so the
 * index shifts by (24 - playerCount): in a 21-player season the winner
 * (placement 21) maps to index 24 → 100×, 2nd (20) → 75×, 3rd (19) → 50×.
 */
export function multiplierForPlacement(placement, playerCount) {
  if (placement == null) return 0;
  const idx = placement + (24 - playerCount);
  const clamped = Math.max(1, Math.min(FULL_SEASON_MULTIPLIERS.length - 1, idx));
  return FULL_SEASON_MULTIPLIERS[clamped] ?? 0;
}
