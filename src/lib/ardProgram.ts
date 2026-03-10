import type { ScheduledShow, Show } from "../types";
import { refreshScheduleTiming } from "./schedule";

const ARD_PROGRAM_API_BASE = "https://programm-api.ard.de/nownext/api/channel";

const REAL_CHANNELS = {
  KiKA: {
    id: "Y3JpZDovL2tpa2EuZGUvTGl2ZXN0cmVhbS1LaUth",
    emoji: "🐘",
    color: "#00B4D8",
    category: "Vorschule" as const,
    minAge: 3,
  },
  ARD: {
    id: "Y3JpZDovL2Rhc2Vyc3RlLmRlL2xpdmUvY2xpcC9hYmNhMDdhMy0zNDc2LTQ4NTEtYjE2Mi1mZGU4ZjY0NmQ0YzQ",
    emoji: "📡",
    color: "#FF8C00",
    category: "Wissen" as const,
    minAge: 6,
  },
};

type ArdChannelResponse = {
  name: string;
  mediathekName: string;
  events: {
    title: {
      short: string;
      long?: string;
      subTitle?: string;
    };
    startDate: string;
    endDate: string;
  }[];
};

export type RealProgramResult = {
  schedule: ScheduledShow[];
  liveShows: Show[];
  supportedChannels: string[];
  fetchedAt: string;
};

const normalizeText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .toLowerCase();

const toSeriesTitle = (value: string) =>
  value
    .split("|")[0]
    .replace(/\s+\(\d+\/\d+\)$/u, "")
    .replace(/\s+\(\d+\)$/u, "")
    .trim();

const hashStringToId = (value: string) => {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }
  return Math.abs(hash || 1);
};

const findCatalogShow = (
  seriesTitle: string,
  channelName: keyof typeof REAL_CHANNELS,
  shows: Show[],
) => {
  const normalizedSeriesTitle = normalizeText(seriesTitle);

  return shows.find((show) => {
    if (show.channel !== channelName) {
      return false;
    }

    const candidates = [show.name, ...(show.aliases ?? [])];
    return candidates.some((candidate) => {
      const normalizedCandidate = normalizeText(candidate);
      return (
        normalizedCandidate === normalizedSeriesTitle ||
        normalizedSeriesTitle.includes(normalizedCandidate) ||
        normalizedCandidate.includes(normalizedSeriesTitle)
      );
    });
  });
};

const createLiveShow = (seriesTitle: string, channelName: keyof typeof REAL_CHANNELS): Show => {
  const config = REAL_CHANNELS[channelName];
  return {
    id: 100000 + hashStringToId(`${channelName}:${seriesTitle}`),
    name: seriesTitle,
    emoji: config.emoji,
    channel: channelName,
    color: config.color,
    category: config.category,
    minAge: config.minAge,
    source: "live",
  };
};

const toDayOffset = (date: Date) => {
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startOfEventDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((startOfEventDay.getTime() - startOfToday.getTime()) / 86400000);
};

const toDateLabel = (date: Date, dayOffset: number) => {
  if (dayOffset === 0) return "Heute";
  if (dayOffset === 1) return "Morgen";
  return date.toLocaleDateString("de-DE", { weekday: "long" });
};

const fetchChannelSchedule = async (channelName: keyof typeof REAL_CHANNELS) => {
  const config = REAL_CHANNELS[channelName];
  const url = `${ARD_PROGRAM_API_BASE}?channel=${encodeURIComponent(config.id)}&pastHours=0&futureEvents=80`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`ARD Program API error for ${channelName}: ${response.status}`);
  }

  return (await response.json()) as ArdChannelResponse;
};

export const fetchArdProgramSchedule = async (catalogShows: Show[]): Promise<RealProgramResult> => {
  const supportedChannels = Object.keys(REAL_CHANNELS) as (keyof typeof REAL_CHANNELS)[];
  const channelSchedules = await Promise.all(
    supportedChannels.map(async (channelName) => ({
      channelName,
      response: await fetchChannelSchedule(channelName),
    })),
  );

  const liveShowsById = new Map<number, Show>();
  const schedule: ScheduledShow[] = [];

  channelSchedules.forEach(({ channelName, response }) => {
    response.events.forEach((event) => {
      const seriesTitle = toSeriesTitle(event.title.short || event.title.long || response.name);
      const matchedShow = findCatalogShow(seriesTitle, channelName, catalogShows);
      const show = matchedShow ?? createLiveShow(seriesTitle, channelName);
      const airDate = new Date(event.startDate);
      const dayOffset = toDayOffset(airDate);

      liveShowsById.set(show.id, show);
      schedule.push({
        ...show,
        airDate,
        dayOffset,
        timeStr: airDate.toLocaleTimeString("de-DE", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        dateStr: toDateLabel(airDate, dayOffset),
        slotKey: `${show.id}-${airDate.toISOString()}`,
        diffMin: 0,
        upcoming: false,
        soon: false,
        live: false,
        dataSource: "ard-api",
      });
    });
  });

  return {
    schedule: refreshScheduleTiming(schedule),
    liveShows: Array.from(liveShowsById.values()).sort((left, right) =>
      left.name.localeCompare(right.name, "de-DE"),
    ),
    supportedChannels,
    fetchedAt: new Date().toISOString(),
  };
};
