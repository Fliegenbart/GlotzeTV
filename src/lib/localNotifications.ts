import { Capacitor, type PermissionState } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import type { ScheduledShow } from "../types";

const REMINDER_CHANNEL_ID = "show-reminders";
const ACTION_TYPE_ID = "show-reminder";
const APP_SOURCE = "glotze-tv";
const DAY_IN_MS = 24 * 60 * 60 * 1000;

export type NotificationAccess = {
  supported: boolean;
  platform: string;
  display: PermissionState;
  exactAlarms?: PermissionState;
};

type SyncNotificationsResult = {
  scheduledCount: number;
};

const isAndroid = () => Capacitor.getPlatform() === "android";

const hashStringToId = (value: string) => {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }
  return Math.abs(hash || 1);
};

const toNotificationId = (slotKey: string, leadMinutes: number) =>
  hashStringToId(`${slotKey}:${leadMinutes}`);

const ensureNotificationSetup = async () => {
  await LocalNotifications.registerActionTypes({
    types: [
      {
        id: ACTION_TYPE_ID,
        actions: [
          {
            id: "open",
            title: "Ansehen",
            foreground: true,
          },
        ],
      },
    ],
  });

  if (isAndroid()) {
    await LocalNotifications.createChannel({
      id: REMINDER_CHANNEL_ID,
      name: "Sendungserinnerungen",
      description: "Erinnert an bald startende Lieblingssendungen.",
      importance: 4,
      visibility: 1,
    });
  }
};

export const getNotificationAccess = async (): Promise<NotificationAccess> => {
  if (!Capacitor.isNativePlatform()) {
    return {
      supported: false,
      platform: Capacitor.getPlatform(),
      display: "denied",
    };
  }

  const permission = await LocalNotifications.checkPermissions();
  let exactAlarms: PermissionState | undefined;

  if (isAndroid()) {
    try {
      const exactSetting = await LocalNotifications.checkExactNotificationSetting();
      exactAlarms = exactSetting.exact_alarm;
    } catch {
      exactAlarms = undefined;
    }
  }

  return {
    supported: true,
    platform: Capacitor.getPlatform(),
    display: permission.display,
    exactAlarms,
  };
};

export const requestNotificationAccess = async (): Promise<NotificationAccess> => {
  if (!Capacitor.isNativePlatform()) {
    return getNotificationAccess();
  }

  const permission = await LocalNotifications.requestPermissions();
  if (permission.display === "granted") {
    await ensureNotificationSetup();
  }

  return getNotificationAccess();
};

export const openExactAlarmSettings = async () => {
  if (!isAndroid()) {
    return;
  }

  await LocalNotifications.changeExactNotificationSetting();
};

export const clearScheduledNotifications = async () => {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  const pending = await LocalNotifications.getPending();
  const ownNotifications = pending.notifications
    .filter((notification) => notification.extra?.source === APP_SOURCE)
    .map((notification) => ({ id: notification.id }));

  if (ownNotifications.length > 0) {
    await LocalNotifications.cancel({ notifications: ownNotifications });
  }

  const delivered = await LocalNotifications.getDeliveredNotifications();
  const ownDelivered = delivered.notifications.filter(
    (notification) => notification.extra?.source === APP_SOURCE,
  );

  if (ownDelivered.length > 0) {
    await LocalNotifications.removeDeliveredNotifications({ notifications: ownDelivered });
  }
};

export const syncScheduledNotifications = async (
  schedule: ScheduledShow[],
  leadMinutes: number,
): Promise<SyncNotificationsResult> => {
  if (!Capacitor.isNativePlatform()) {
    return { scheduledCount: 0 };
  }

  const permission = await LocalNotifications.checkPermissions();
  if (permission.display !== "granted") {
    return { scheduledCount: 0 };
  }

  await ensureNotificationSetup();
  await clearScheduledNotifications();

  const now = Date.now();
  const notifications = schedule
    .filter((item) => item.airDate.getTime() > now)
    .filter((item) => item.airDate.getTime() - now <= DAY_IN_MS)
    .map((item) => {
      const remindAt = new Date(item.airDate.getTime() - leadMinutes * 60 * 1000);
      return {
        title: `Bald startet ${item.name}`,
        body: `${item.timeStr} auf ${item.channel}`,
        largeBody: `${item.name} startet um ${item.timeStr} auf ${item.channel}.`,
        id: toNotificationId(item.slotKey, leadMinutes),
        schedule: {
          at: remindAt,
          allowWhileIdle: true,
        },
        actionTypeId: ACTION_TYPE_ID,
        channelId: REMINDER_CHANNEL_ID,
        group: "glotze-tv-reminders",
        extra: {
          source: APP_SOURCE,
          slotKey: item.slotKey,
          showId: item.id,
        },
      };
    })
    .filter((notification) => {
      const at = notification.schedule?.at;
      return at instanceof Date && at.getTime() > now + 60 * 1000;
    });

  if (notifications.length === 0) {
    return { scheduledCount: 0 };
  }

  await LocalNotifications.schedule({ notifications });
  return { scheduledCount: notifications.length };
};
