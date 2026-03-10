import { useEffect, useMemo, useState } from "react";
import { Header } from "./components/Header";
import { NotificationCard } from "./components/NotificationCard";
import { ParentControls } from "./components/ParentControls";
import { ReminderSettings } from "./components/ReminderSettings";
import { ProfileSwitcher } from "./components/ProfileSwitcher";
import { ShowCard } from "./components/ShowCard";
import { CATEGORIES, CHILD_PROFILES, SHOWS } from "./data/shows";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { fetchArdProgramSchedule } from "./lib/ardProgram";
import {
  clearScheduledNotifications,
  getNotificationAccess,
  openExactAlarmSettings,
  requestNotificationAccess,
  syncScheduledNotifications,
  type NotificationAccess,
} from "./lib/localNotifications";
import { buildTimedSchedule, refreshScheduleTiming } from "./lib/schedule";
import type {
  AppView,
  ParentSettings,
  ProfileKey,
  ReminderLeadMinutes,
  ScheduledShow,
  Show,
  TodayApprovalPlan,
  WatchProgress,
} from "./types";

const STORAGE_KEYS = {
  favorites: "glotze:favorites",
  profile: "glotze:profile",
  view: "glotze:view",
  dismissed: "glotze:dismissed",
  remindersEnabled: "glotze:reminders-enabled",
  reminderLeadMinutes: "glotze:reminder-lead-minutes",
  parentSettings: "glotze:parent-settings",
  watchProgress: "glotze:watch-progress",
  todayPlan: "glotze:today-plan",
};

const defaultFavorites = [1, 20, 40];
const defaultParentSettings: ParentSettings = {
  pin: "1234",
  dailyLimitMinutes: 45,
  quietHoursEnabled: true,
  quietStart: "19:30",
  quietEnd: "06:30",
  onlyApprovedToday: false,
};

const getTodayKey = () => new Date().toLocaleDateString("en-CA");
const parseTimeToMinutes = (value: string) => {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
};
const isQuietTimeNow = (enabled: boolean, start: string, end: string) => {
  if (!enabled) return false;
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const startMinutes = parseTimeToMinutes(start);
  const endMinutes = parseTimeToMinutes(end);

  if (startMinutes === endMinutes) return false;
  if (startMinutes < endMinutes) {
    return currentMinutes >= startMinutes && currentMinutes < endMinutes;
  }
  return currentMinutes >= startMinutes || currentMinutes < endMinutes;
};

const isAppView = (value: string): value is AppView => ["home", "shows", "schedule"].includes(value);
const isProfileKey = (value: string): value is ProfileKey => ["mini", "kids", "family"].includes(value);

export default function App() {
  const [favorites, setFavorites] = useLocalStorage<number[]>(STORAGE_KEYS.favorites, defaultFavorites);
  const [profileKey, setProfileKey] = useLocalStorage<ProfileKey>(STORAGE_KEYS.profile, "kids");
  const [savedView, setSavedView] = useLocalStorage<AppView>(STORAGE_KEYS.view, "home");
  const [dismissed, setDismissed] = useLocalStorage<string[]>(STORAGE_KEYS.dismissed, []);
  const [remindersEnabled, setRemindersEnabled] = useLocalStorage<boolean>(
    STORAGE_KEYS.remindersEnabled,
    false,
  );
  const [reminderLeadMinutes, setReminderLeadMinutes] = useLocalStorage<ReminderLeadMinutes>(
    STORAGE_KEYS.reminderLeadMinutes,
    10,
  );
  const [parentSettings, setParentSettings] = useLocalStorage<ParentSettings>(
    STORAGE_KEYS.parentSettings,
    defaultParentSettings,
  );
  const [watchProgress, setWatchProgress] = useLocalStorage<WatchProgress>(STORAGE_KEYS.watchProgress, {
    date: getTodayKey(),
    minutes: 0,
  });
  const [todayPlan, setTodayPlan] = useLocalStorage<TodayApprovalPlan>(STORAGE_KEYS.todayPlan, {
    date: getTodayKey(),
    showIds: [],
  });
  const [schedule, setSchedule] = useState<ScheduledShow[]>(() => buildTimedSchedule());
  const [liveShows, setLiveShows] = useState<Show[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [notificationAccess, setNotificationAccess] = useState<NotificationAccess | null>(null);
  const [scheduledReminderCount, setScheduledReminderCount] = useState(0);
  const [syncingReminders, setSyncingReminders] = useState(false);
  const [notificationError, setNotificationError] = useState<string | null>(null);
  const [programStatus, setProgramStatus] = useState<{
    mode: "demo" | "ard-api";
    fetchedAt: string | null;
    supportedChannels: string[];
    error: string | null;
  }>({
    mode: "demo",
    fetchedAt: null,
    supportedChannels: [],
    error: null,
  });
  const [parentLocked, setParentLocked] = useState(true);
  const [parentUnlockError, setParentUnlockError] = useState<string | null>(null);

  const allShows = useMemo(() => {
    const seen = new Set<number>();
    return [...SHOWS, ...liveShows].filter((show) => {
      if (seen.has(show.id)) return false;
      seen.add(show.id);
      return true;
    });
  }, [liveShows]);
  const activeProfile = CHILD_PROFILES.find((profile) => profile.key === profileKey) ?? CHILD_PROFILES[1];
  const activeView = isAppView(savedView) ? savedView : "home";
  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);
  const dismissedSet = useMemo(() => new Set(dismissed), [dismissed]);
  const todayKey = getTodayKey();

  useEffect(() => {
    if (watchProgress.date !== todayKey) {
      setWatchProgress({ date: todayKey, minutes: 0 });
    }
  }, [setWatchProgress, todayKey, watchProgress.date]);

  useEffect(() => {
    if (todayPlan.date !== todayKey) {
      setTodayPlan({ date: todayKey, showIds: [] });
    }
  }, [setTodayPlan, todayKey, todayPlan.date]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSchedule((current) => refreshScheduleTiming(current));
    }, 30000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadRealProgram = async () => {
      try {
        const result = await fetchArdProgramSchedule(SHOWS);
        if (!cancelled) {
          setSchedule(result.schedule);
          setLiveShows(result.liveShows);
          setProgramStatus({
            mode: "ard-api",
            fetchedAt: result.fetchedAt,
            supportedChannels: result.supportedChannels,
            error: null,
          });
        }
      } catch {
        if (!cancelled) {
          setProgramStatus((current) => ({
            ...current,
            error: "Offizielle Echtzeit-Daten konnten gerade nicht geladen werden. Demo-Fahrplan bleibt aktiv.",
          }));
        }
      }
    };

    void loadRealProgram();
    const refresh = window.setInterval(() => {
      void loadRealProgram();
    }, 15 * 60 * 1000);

    return () => {
      cancelled = true;
      window.clearInterval(refresh);
    };
  }, []);

  useEffect(() => {
    if (!isProfileKey(profileKey)) {
      setProfileKey("kids");
    }
  }, [profileKey, setProfileKey]);

  const allowedShows = useMemo(
    () => allShows.filter((show) => show.minAge <= activeProfile.maxAge),
    [activeProfile.maxAge, allShows],
  );

  const filteredShows = useMemo(() => {
    return allowedShows.filter((show) => {
      const matchesSearch =
        show.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        show.channel.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory ? show.category === activeCategory : true;
      return matchesSearch && matchesCategory;
    });
  }, [activeCategory, allowedShows, searchTerm]);

  const approvedTodaySet = useMemo(
    () => new Set(todayPlan.date === todayKey ? todayPlan.showIds : []),
    [todayKey, todayPlan.date, todayPlan.showIds],
  );
  const quietTimeActive = isQuietTimeNow(
    parentSettings.quietHoursEnabled,
    parentSettings.quietStart,
    parentSettings.quietEnd,
  );
  const dailyLimitReached = watchProgress.minutes >= parentSettings.dailyLimitMinutes;

  const personalizedSchedule = useMemo(() => {
    return schedule.filter((item) => {
      const baseMatch =
        item.minAge <= activeProfile.maxAge &&
        favoriteSet.has(item.id) &&
        !dismissedSet.has(item.slotKey);

      if (!baseMatch) return false;
      if (item.dayOffset !== 0) return true;
      if (quietTimeActive || dailyLimitReached) return false;
      if (parentSettings.onlyApprovedToday && !approvedTodaySet.has(item.id)) return false;
      return true;
    });
  }, [
    activeProfile.maxAge,
    approvedTodaySet,
    dailyLimitReached,
    dismissedSet,
    favoriteSet,
    parentSettings.onlyApprovedToday,
    quietTimeActive,
    schedule,
  ]);

  const notifications = personalizedSchedule.filter((item) => item.upcoming || item.live);
  const notificationsSet = new Set(notifications.map((item) => item.slotKey));
  const upcomingToday = personalizedSchedule.filter(
    (item) => item.dayOffset === 0 && item.diffMin > 0 && !notificationsSet.has(item.slotKey),
  );
  const tomorrow = personalizedSchedule.filter((item) => item.dayOffset === 1);
  const approvedFavorites = useMemo(
    () => allowedShows.filter((show) => favoriteSet.has(show.id)),
    [allowedShows, favoriteSet],
  );
  const todayRestrictionReason = dailyLimitReached
    ? "Das Tageslimit ist erreicht."
    : quietTimeActive
      ? "Gerade ist Ruhezeit aktiv."
      : parentSettings.onlyApprovedToday && approvedTodaySet.size === 0
        ? "Heute ist noch keine Sendung freigegeben."
        : null;
  const notificationSyncKey = useMemo(
    () => personalizedSchedule.map((item) => item.slotKey).sort().join("|"),
    [personalizedSchedule],
  );

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const access = await getNotificationAccess();
        if (!cancelled) {
          setNotificationAccess(access);
        }
      } catch {
        if (!cancelled) {
          setNotificationError("Der Benachrichtigungsstatus konnte nicht gelesen werden.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!notificationAccess?.supported || notificationAccess.display !== "granted") {
      setScheduledReminderCount(0);
      return;
    }

    let cancelled = false;

    void (async () => {
      setNotificationError(null);

      if (!remindersEnabled) {
        await clearScheduledNotifications();
        if (!cancelled) {
          setScheduledReminderCount(0);
        }
        return;
      }

      setSyncingReminders(true);
      try {
        const result = await syncScheduledNotifications(personalizedSchedule, reminderLeadMinutes);
        if (!cancelled) {
          setScheduledReminderCount(result.scheduledCount);
          setNotificationAccess(await getNotificationAccess());
        }
      } catch {
        if (!cancelled) {
          setNotificationError("Die Erinnerungen konnten nicht geplant werden.");
        }
      } finally {
        if (!cancelled) {
          setSyncingReminders(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    notificationAccess?.display,
    notificationAccess?.supported,
    notificationSyncKey,
    personalizedSchedule,
    reminderLeadMinutes,
    remindersEnabled,
  ]);

  const toggleFavorite = (showId: number) => {
    setFavorites((current) =>
      current.includes(showId) ? current.filter((id) => id !== showId) : [...current, showId],
    );
  };

  const handleDismiss = (slotKey: string) => {
    setDismissed((current) => (current.includes(slotKey) ? current : [...current, slotKey]));
  };

  const handleRequestNotificationAccess = async () => {
    setNotificationError(null);
    try {
      const access = await requestNotificationAccess();
      setNotificationAccess(access);
      if (access.display === "granted") {
        setRemindersEnabled(true);
      }
    } catch {
      setNotificationError("Die Systemfreigabe fuer Erinnerungen konnte nicht angefragt werden.");
    }
  };

  const handleRefreshReminders = async () => {
    if (!notificationAccess?.supported || notificationAccess.display !== "granted") {
      return;
    }

    setSyncingReminders(true);
    setNotificationError(null);
    try {
      const result = await syncScheduledNotifications(personalizedSchedule, reminderLeadMinutes);
      setScheduledReminderCount(result.scheduledCount);
      setNotificationAccess(await getNotificationAccess());
    } catch {
      setNotificationError("Die Erinnerungen konnten nicht aktualisiert werden.");
    } finally {
      setSyncingReminders(false);
    }
  };

  const handleReminderToggle = async (enabled: boolean) => {
    setRemindersEnabled(enabled);
    if (!enabled) {
      await clearScheduledNotifications();
      setScheduledReminderCount(0);
    }
  };

  const handleUnlockParent = (pin: string) => {
    if (pin === parentSettings.pin) {
      setParentLocked(false);
      setParentUnlockError(null);
      return;
    }
    setParentUnlockError("Der PIN stimmt nicht.");
  };

  const handleSaveParentPin = (pin: string) => {
    const sanitized = pin.replace(/\D/g, "");
    if (sanitized.length < 4) {
      setParentUnlockError("Bitte mindestens vier Ziffern fuer den PIN verwenden.");
      return;
    }
    setParentSettings({ ...parentSettings, pin: sanitized });
    setParentUnlockError(null);
  };

  const handleAddWatchMinutes = (minutes: number) => {
    setWatchProgress((current) => ({
      date: todayKey,
      minutes: current.date === todayKey ? current.minutes + minutes : minutes,
    }));
  };

  const handleResetWatchMinutes = () => {
    setWatchProgress({ date: todayKey, minutes: 0 });
  };

  const handleToggleApprovedShow = (showId: number) => {
    setTodayPlan((current) => {
      const activeIds = current.date === todayKey ? current.showIds : [];
      return {
        date: todayKey,
        showIds: activeIds.includes(showId)
          ? activeIds.filter((id) => id !== showId)
          : [...activeIds, showId],
      };
    });
  };

  return (
    <div className="app-shell">
      <div className="aurora aurora-a" />
      <div className="aurora aurora-b" />

      <main className="app-frame">
        <Header
          activeView={activeView}
          favoritesCount={favoriteSet.size}
          notificationCount={notifications.length}
          showsCount={allowedShows.length}
          activeProfile={activeProfile}
          onViewChange={setSavedView}
        />

        <ProfileSwitcher
          profiles={CHILD_PROFILES}
          activeProfile={profileKey}
          onProfileChange={setProfileKey}
        />

        <section className="panel info-strip">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">Programmdaten</p>
              <h2>
                {programStatus.mode === "ard-api"
                  ? "Echte Daten sind aktiv"
                  : "Demo-Fahrplan als Fallback"}
              </h2>
            </div>
            <p className="panel-note">
              {programStatus.mode === "ard-api"
                ? `Offizielle ARD/KiKA-Daten fuer ${programStatus.supportedChannels.join(" und ")}`
                : "Falls die API nicht erreichbar ist, bleibt die App benutzbar."}
            </p>
          </div>
          <p>
            {programStatus.mode === "ard-api"
              ? "KiKA und Das Erste werden jetzt ueber offizielle Programmdaten geladen. Fuer Super RTL, Disney Channel und Nick gibt es in der App aktuell noch keine offene offizielle Quelle."
              : "Der echte Datenmodus konnte nicht geladen werden. Deshalb zeigt die App vorerst weiterhin den Demo-Fahrplan."}
          </p>
          {programStatus.fetchedAt ? (
            <p className="helper-copy">
              Letzte Aktualisierung:{" "}
              {new Date(programStatus.fetchedAt).toLocaleTimeString("de-DE", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          ) : null}
          {programStatus.error ? <p className="inline-error">{programStatus.error}</p> : null}
        </section>

        {activeView === "home" ? (
          <div className="content-stack">
            <ParentControls
              locked={parentLocked}
              unlockError={parentUnlockError}
              settings={parentSettings}
              watchProgress={watchProgress}
              todayPlan={todayPlan}
              favoriteShows={approvedFavorites}
              quietTimeActive={quietTimeActive}
              limitReached={dailyLimitReached}
              onUnlock={handleUnlockParent}
              onLock={() => setParentLocked(true)}
              onSavePin={handleSaveParentPin}
              onUpdateSettings={setParentSettings}
              onAddWatchMinutes={handleAddWatchMinutes}
              onResetWatchMinutes={handleResetWatchMinutes}
              onToggleApprovedShow={handleToggleApprovedShow}
              onClearApprovedShows={() => setTodayPlan({ date: todayKey, showIds: [] })}
            />

            <ReminderSettings
              access={notificationAccess}
              enabled={remindersEnabled}
              leadMinutes={reminderLeadMinutes}
              pendingCount={scheduledReminderCount}
              syncing={syncingReminders}
              error={notificationError}
              onRequestAccess={handleRequestNotificationAccess}
              onToggleEnabled={handleReminderToggle}
              onLeadMinutesChange={setReminderLeadMinutes}
              onRefresh={handleRefreshReminders}
              onOpenExactSettings={() => {
                void openExactAlarmSettings();
              }}
            />

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <p className="section-kicker">Jetzt wichtig</p>
                  <h2>Aktuelle Erinnerungen</h2>
                </div>
                <p className="panel-note">
                  Diese Karten zeigen dir den gleichen Verlauf wie die nativen Erinnerungen.
                </p>
              </div>
              <div className="notification-list">
                {notifications.length > 0 ? (
                  notifications.map((item) => (
                    <NotificationCard key={item.slotKey} item={item} onDismiss={handleDismiss} />
                  ))
                ) : (
                  <div className="empty-state">
                    <strong>Gerade ist alles ruhig.</strong>
                    <p>Waehl auf dem Sendungen-Tab ein paar Favoriten aus, dann tauchen hier die naechsten Hinweise auf.</p>
                  </div>
                )}
              </div>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <p className="section-kicker">Heute</p>
                  <h2>Was heute noch passt</h2>
                </div>
              </div>
              <div className="agenda-list">
                {todayRestrictionReason ? (
                  <div className="empty-state compact">
                    <strong>Heute ist gerade pausiert.</strong>
                    <p>{todayRestrictionReason}</p>
                  </div>
                ) : null}
                {upcomingToday.slice(0, 6).map((item) => (
                  <article key={item.slotKey} className="agenda-item">
                    <span className="agenda-time">{item.timeStr}</span>
                    <span className="agenda-emoji">{item.emoji}</span>
                    <div>
                      <strong>{item.name}</strong>
                      <p>
                        {item.channel} · ab {item.minAge}
                      </p>
                    </div>
                  </article>
                ))}
                {upcomingToday.length === 0 && !todayRestrictionReason ? (
                  <div className="empty-state compact">
                    <strong>Keine weiteren Favoriten mehr fuer heute.</strong>
                    <p>Das ist schon ziemlich nah an einem entspannten Familien-Dashboard.</p>
                  </div>
                ) : null}
              </div>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <p className="section-kicker">Morgen</p>
                  <h2>Kurzer Blick nach vorn</h2>
                </div>
              </div>
              <div className="agenda-list">
                {tomorrow.slice(0, 5).map((item) => (
                  <article key={item.slotKey} className="agenda-item soft">
                    <span className="agenda-time">{item.timeStr}</span>
                    <span className="agenda-emoji">{item.emoji}</span>
                    <div>
                      <strong>{item.name}</strong>
                      <p>{item.channel}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        ) : null}

        {activeView === "shows" ? (
          <div className="content-stack">
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <p className="section-kicker">Kuratiert</p>
                  <h2>Favoriten gemeinsam auswaehlen</h2>
                </div>
                <p className="panel-note">
                  {programStatus.mode === "ard-api"
                    ? "Live-Titel aus KiKA und Das Erste werden automatisch ergaenzt."
                    : "Noch ohne Echtzeit-Erweiterung."}
                </p>
              </div>

              <label className="search-wrap">
                <span>Suche nach Titel oder Sender</span>
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Bluey, KiKA, Super RTL ..."
                />
              </label>

              <div className="pill-row" aria-label="Kategorien">
                <button
                  type="button"
                  className={activeCategory === null ? "pill active" : "pill"}
                  onClick={() => setActiveCategory(null)}
                >
                  Alle
                </button>
                {CATEGORIES.map((category) => (
                  <button
                    key={category.key}
                    type="button"
                    className={activeCategory === category.key ? "pill active" : "pill"}
                    onClick={() =>
                      setActiveCategory((current) => (current === category.key ? null : category.key))
                    }
                  >
                    {category.label}
                  </button>
                ))}
              </div>
            </section>

            {(activeCategory
              ? CATEGORIES.filter((category) => category.key === activeCategory)
              : CATEGORIES
            ).map((category) => {
              const categoryShows = filteredShows.filter((show) => show.category === category.key);
              if (categoryShows.length === 0) {
                return null;
              }

              return (
                <section key={category.key} className="panel">
                  <div className="panel-heading">
                    <div>
                      <p className="section-kicker">{category.sub}</p>
                      <h2>{category.label}</h2>
                    </div>
                    <p className="panel-note">{categoryShows.length} passende Titel</p>
                  </div>

                  <div className="shows-grid">
                    {categoryShows.map((show) => (
                      <ShowCard
                        key={show.id}
                        show={show}
                        favorite={favoriteSet.has(show.id)}
                        onToggle={toggleFavorite}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : null}

        {activeView === "schedule" ? (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="section-kicker">Planbar</p>
                <h2>Persoenliches Programm</h2>
              </div>
              <p className="panel-note">Nur Favoriten aus dem aktiven Profil werden hier angezeigt.</p>
            </div>

            {favoriteSet.size === 0 ? (
              <div className="empty-state">
                <strong>Es sind noch keine Favoriten angepinnt.</strong>
                <p>Im Sendungen-Tab koennt ihr gemeinsam auswaehlen, was fuer dein Kind wirklich relevant ist.</p>
              </div>
            ) : (
              <div className="timeline">
                {["Heute", "Morgen"].map((day) => {
                  const dayItems = personalizedSchedule.filter((item) => item.dateStr === day);
                  if (dayItems.length === 0) {
                    return null;
                  }

                  return (
                    <section key={day} className="timeline-section">
                      <h3>{day}</h3>
                      {dayItems.map((item) => (
                        <article
                          key={item.slotKey}
                          className={item.live ? "timeline-item live" : item.soon ? "timeline-item soon" : "timeline-item"}
                          style={{ "--accent": item.color } as React.CSSProperties}
                        >
                          <div className="timeline-clock">{item.timeStr}</div>
                          <div className="timeline-dot" />
                          <div className="timeline-copy">
                            <strong>
                              {item.emoji} {item.name}
                            </strong>
                            <p>
                              {item.channel} · ab {item.minAge}
                            </p>
                          </div>
                        </article>
                      ))}
                    </section>
                  );
                })}
              </div>
            )}
          </section>
        ) : null}
      </main>
    </div>
  );
}
