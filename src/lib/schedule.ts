import { SHOWS } from "../data/shows";
import type { ScheduledShow, Show } from "../types";

const TIME_SLOTS = [
  { h: 6, m: 30 },
  { h: 6, m: 55 },
  { h: 7, m: 20 },
  { h: 7, m: 45 },
  { h: 8, m: 10 },
  { h: 8, m: 35 },
  { h: 9, m: 0 },
  { h: 9, m: 25 },
  { h: 10, m: 0 },
  { h: 10, m: 30 },
  { h: 11, m: 0 },
  { h: 11, m: 30 },
  { h: 13, m: 0 },
  { h: 13, m: 25 },
  { h: 13, m: 50 },
  { h: 14, m: 15 },
  { h: 14, m: 45 },
  { h: 15, m: 10 },
  { h: 15, m: 35 },
  { h: 16, m: 0 },
  { h: 16, m: 25 },
  { h: 16, m: 50 },
  { h: 17, m: 15 },
  { h: 17, m: 40 },
  { h: 18, m: 5 },
  { h: 18, m: 30 },
  { h: 18, m: 50 },
  { h: 19, m: 15 },
];

const seededShuffle = (shows: Show[], daySeed: number) => {
  const copy = [...shows];
  let seed = daySeed;
  for (let index = copy.length - 1; index > 0; index -= 1) {
    seed = (seed * 16807 + 11) % 2147483647;
    const swapIndex = seed % (index + 1);
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
};

const buildBaseSchedule = () => {
  const now = new Date();
  const items: Omit<ScheduledShow, "diffMin" | "upcoming" | "soon" | "live">[] = [];
  const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();

  for (let dayOffset = 0; dayOffset < 3; dayOffset += 1) {
    const shuffled = seededShuffle(SHOWS, seed + dayOffset);

    TIME_SLOTS.forEach((slot, index) => {
      const show = shuffled[index % shuffled.length];
      const airDate = new Date(now);
      airDate.setDate(airDate.getDate() + dayOffset);
      airDate.setHours(slot.h, slot.m, 0, 0);

      items.push({
        ...show,
        airDate,
        dayOffset,
        timeStr: airDate.toLocaleTimeString("de-DE", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        dateStr:
          dayOffset === 0
            ? "Heute"
            : dayOffset === 1
              ? "Morgen"
              : airDate.toLocaleDateString("de-DE", { weekday: "long" }),
        slotKey: `${show.id}-${airDate.toISOString()}`,
      });
    });
  }

  return items.sort((left, right) => left.airDate.getTime() - right.airDate.getTime());
};

export const buildTimedSchedule = () => {
  return refreshScheduleTiming(buildBaseSchedule());
};

export const refreshScheduleTiming = <T extends Pick<ScheduledShow, "airDate"> & Record<string, unknown>>(
  schedule: T[],
) => {
  const now = new Date();

  return schedule.map((item) => {
    const diffMin = Math.round((item.airDate.getTime() - now.getTime()) / 60000);
    return {
      ...item,
      diffMin,
      upcoming: diffMin > 0 && diffMin <= 120,
      soon: diffMin > 0 && diffMin <= 30,
      live: diffMin >= -25 && diffMin <= 0,
    };
  });
};
