import { useEffect, useState } from "react";
import type { ParentSettings, Show, TodayApprovalPlan, WatchProgress } from "../types";

type ParentControlsProps = {
  locked: boolean;
  unlockError: string | null;
  settings: ParentSettings;
  watchProgress: WatchProgress;
  todayPlan: TodayApprovalPlan;
  favoriteShows: Show[];
  quietTimeActive: boolean;
  limitReached: boolean;
  onUnlock: (pin: string) => void;
  onLock: () => void;
  onSavePin: (pin: string) => void;
  onUpdateSettings: (next: ParentSettings) => void;
  onAddWatchMinutes: (minutes: number) => void;
  onResetWatchMinutes: () => void;
  onToggleApprovedShow: (showId: number) => void;
  onClearApprovedShows: () => void;
};

const limitOptions = [30, 45, 60, 90];

export const ParentControls = ({
  locked,
  unlockError,
  settings,
  watchProgress,
  todayPlan,
  favoriteShows,
  quietTimeActive,
  limitReached,
  onUnlock,
  onLock,
  onSavePin,
  onUpdateSettings,
  onAddWatchMinutes,
  onResetWatchMinutes,
  onToggleApprovedShow,
  onClearApprovedShows,
}: ParentControlsProps) => {
  const [pinInput, setPinInput] = useState("");
  const [newPin, setNewPin] = useState(settings.pin);

  useEffect(() => {
    setNewPin(settings.pin);
  }, [settings.pin]);

  const progressPercent = Math.min(
    100,
    Math.round((watchProgress.minutes / Math.max(settings.dailyLimitMinutes, 1)) * 100),
  );

  if (locked) {
    return (
      <section className="panel parent-panel">
        <div className="panel-heading">
          <div>
            <p className="section-kicker">Elternbereich</p>
            <h2>Regeln fuer heute</h2>
          </div>
          <p className="panel-note">
            Limit {settings.dailyLimitMinutes} Min · Ruhe {settings.quietStart}-{settings.quietEnd}
          </p>
        </div>

        <div className="parent-summary-grid">
          <div className="parent-summary-card">
            <strong>Tagesstand</strong>
            <p>
              {watchProgress.minutes} von {settings.dailyLimitMinutes} Minuten genutzt
            </p>
          </div>
          <div className="parent-summary-card">
            <strong>Heute freigegeben</strong>
            <p>
              {settings.onlyApprovedToday
                ? `${todayPlan.showIds.length} Sendungen aktiv`
                : "Alle Favoriten erlaubt"}
            </p>
          </div>
          <div className="parent-summary-card">
            <strong>Status</strong>
            <p>{quietTimeActive ? "Ruhezeit aktiv" : limitReached ? "Tageslimit erreicht" : "Alles im Rahmen"}</p>
          </div>
        </div>

        <form
          className="parent-lock-row"
          onSubmit={(event) => {
            event.preventDefault();
            onUnlock(pinInput);
          }}
        >
          <label className="search-wrap parent-pin-input">
            <span>PIN eingeben</span>
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              value={pinInput}
              onChange={(event) => setPinInput(event.target.value)}
              placeholder="z. B. 1234"
            />
          </label>
          <button type="submit" className="action-button primary">
            Elternbereich oeffnen
          </button>
        </form>
        {unlockError ? <p className="inline-error">{unlockError}</p> : null}
      </section>
    );
  }

  return (
    <section className="panel parent-panel unlocked">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Elternbereich</p>
          <h2>PIN, Ruhezeiten und Tageslimit</h2>
        </div>
        <button type="button" className="action-button secondary" onClick={onLock}>
          Schliessen
        </button>
      </div>

      <div className="parent-admin-grid">
        <div className="parent-admin-card">
          <strong>Tageslimit</strong>
          <div className="pill-row">
            {limitOptions.map((minutes) => (
              <button
                key={minutes}
                type="button"
                className={settings.dailyLimitMinutes === minutes ? "pill active" : "pill"}
                onClick={() => onUpdateSettings({ ...settings, dailyLimitMinutes: minutes })}
              >
                {minutes} Min
              </button>
            ))}
          </div>
        </div>

        <div className="parent-admin-card">
          <strong>Heute geschaut</strong>
          <div className="watch-progress">
            <div className="watch-progress-bar" style={{ width: `${progressPercent}%` }} />
          </div>
          <p>
            {watchProgress.minutes} / {settings.dailyLimitMinutes} Min
          </p>
          <div className="reminder-actions">
            <button type="button" className="action-button secondary" onClick={() => onAddWatchMinutes(5)}>
              +5 Min
            </button>
            <button type="button" className="action-button secondary" onClick={() => onAddWatchMinutes(15)}>
              +15 Min
            </button>
            <button type="button" className="action-button muted" onClick={onResetWatchMinutes}>
              Zuruecksetzen
            </button>
          </div>
        </div>

        <div className="parent-admin-card">
          <strong>Ruhezeiten</strong>
          <div className="switch-row">
            <button
              type="button"
              className={settings.quietHoursEnabled ? "pill active" : "pill"}
              onClick={() =>
                onUpdateSettings({ ...settings, quietHoursEnabled: !settings.quietHoursEnabled })
              }
            >
              {settings.quietHoursEnabled ? "Aktiv" : "Aus"}
            </button>
          </div>
          <div className="time-grid">
            <label className="search-wrap">
              <span>Von</span>
              <input
                type="time"
                value={settings.quietStart}
                onChange={(event) =>
                  onUpdateSettings({ ...settings, quietStart: event.target.value })
                }
              />
            </label>
            <label className="search-wrap">
              <span>Bis</span>
              <input
                type="time"
                value={settings.quietEnd}
                onChange={(event) =>
                  onUpdateSettings({ ...settings, quietEnd: event.target.value })
                }
              />
            </label>
          </div>
        </div>

        <div className="parent-admin-card">
          <strong>Nur heute freigegebene Sendungen</strong>
          <div className="switch-row">
            <button
              type="button"
              className={settings.onlyApprovedToday ? "pill active" : "pill"}
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  onlyApprovedToday: !settings.onlyApprovedToday,
                })
              }
            >
              {settings.onlyApprovedToday ? "Nur Freigaben" : "Alle Favoriten"}
            </button>
            <button type="button" className="action-button muted" onClick={onClearApprovedShows}>
              Freigaben loeschen
            </button>
          </div>
          <div className="approval-grid">
            {favoriteShows.length > 0 ? (
              favoriteShows.map((show) => {
                const approved = todayPlan.showIds.includes(show.id);
                return (
                  <button
                    key={show.id}
                    type="button"
                    className={approved ? "approval-chip active" : "approval-chip"}
                    onClick={() => onToggleApprovedShow(show.id)}
                  >
                    <span>{show.emoji}</span>
                    <strong>{show.name}</strong>
                  </button>
                );
              })
            ) : (
              <p className="helper-copy">Waehle zuerst ein paar Favoriten aus, dann kannst du sie fuer heute freigeben.</p>
            )}
          </div>
        </div>

        <div className="parent-admin-card">
          <strong>PIN aendern</strong>
          <label className="search-wrap">
            <span>Neuer PIN</span>
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              value={newPin}
              onChange={(event) => setNewPin(event.target.value)}
              placeholder="Vier Ziffern"
            />
          </label>
          <div className="reminder-actions">
            <button
              type="button"
              className="action-button primary"
              onClick={() => onSavePin(newPin)}
              disabled={newPin.trim().length < 4}
            >
              PIN speichern
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
