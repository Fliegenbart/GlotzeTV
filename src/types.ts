export type CategoryKey = "Vorschule" | "Abenteuer" | "Wissen" | "Klassiker" | "Serien";

export type AppView = "home" | "shows" | "schedule";

export type ProfileKey = "mini" | "kids" | "family";

export type Show = {
  id: number;
  name: string;
  emoji: string;
  channel: string;
  color: string;
  category: CategoryKey;
  minAge: number;
  aliases?: string[];
  source?: "catalog" | "live";
};

export type Category = {
  key: CategoryKey;
  label: string;
  sub: string;
};

export type ChildProfile = {
  key: ProfileKey;
  label: string;
  sublabel: string;
  maxAge: number;
};

export type ScheduledShow = Show & {
  airDate: Date;
  dayOffset: number;
  timeStr: string;
  dateStr: string;
  slotKey: string;
  diffMin: number;
  upcoming: boolean;
  soon: boolean;
  live: boolean;
  dataSource?: "demo" | "ard-api";
};

export type ReminderLeadMinutes = 5 | 10 | 15;

export type ParentSettings = {
  pin: string;
  dailyLimitMinutes: number;
  quietHoursEnabled: boolean;
  quietStart: string;
  quietEnd: string;
  onlyApprovedToday: boolean;
};

export type WatchProgress = {
  date: string;
  minutes: number;
};

export type TodayApprovalPlan = {
  date: string;
  showIds: number[];
};
