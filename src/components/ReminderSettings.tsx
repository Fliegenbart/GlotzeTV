import type { NotificationAccess } from "../lib/localNotifications";
import type { ReminderLeadMinutes } from "../types";

type ReminderSettingsProps = {
  access: NotificationAccess | null;
  enabled: boolean;
  leadMinutes: ReminderLeadMinutes;
  pendingCount: number;
  syncing: boolean;
  error: string | null;
  onRequestAccess: () => void;
  onToggleEnabled: (enabled: boolean) => void;
  onLeadMinutesChange: (minutes: ReminderLeadMinutes) => void;
  onRefresh: () => void;
  onOpenExactSettings: () => void;
};

const leadOptions: ReminderLeadMinutes[] = [5, 10, 15];

const describeStatus = (access: NotificationAccess | null) => {
  if (!access) return "Pruefe Benachrichtigungsstatus ...";
  if (!access.supported) return "Im Browser werden nur In-App-Hinweise gezeigt.";
  if (access.display === "granted") return "System-Benachrichtigungen sind erlaubt.";
  if (access.display === "prompt" || access.display === "prompt-with-rationale") {
    return "Benachrichtigungen muessen noch erlaubt werden.";
  }
  return "Benachrichtigungen sind aktuell blockiert.";
};

export const ReminderSettings = ({
  access,
  enabled,
  leadMinutes,
  pendingCount,
  syncing,
  error,
  onRequestAccess,
  onToggleEnabled,
  onLeadMinutesChange,
  onRefresh,
  onOpenExactSettings,
}: ReminderSettingsProps) => (
  <section className="panel">
    <div className="panel-heading">
      <div>
        <p className="section-kicker">Handy-Erinnerungen</p>
        <h2>Echte lokale Benachrichtigungen</h2>
      </div>
      <p className="panel-note">{describeStatus(access)}</p>
    </div>

    <div className="reminder-grid">
      <div className="reminder-card">
        <strong>Status</strong>
        <p>{access?.supported ? `Plattform: ${access.platform}` : "Nur Web-Vorschau"}</p>
        <p>{enabled ? `${pendingCount} Erinnerungen fuer die naechsten 24 Stunden geplant.` : "Automatische Erinnerungen sind aus."}</p>
      </div>

      <div className="reminder-card">
        <strong>Vorwarnzeit</strong>
        <div className="pill-row">
          {leadOptions.map((option) => (
            <button
              key={option}
              type="button"
              className={leadMinutes === option ? "pill active" : "pill"}
              onClick={() => onLeadMinutesChange(option)}
              disabled={!access?.supported || access.display !== "granted"}
            >
              {option} Min
            </button>
          ))}
        </div>
      </div>
    </div>

    <div className="reminder-actions">
      {access?.supported && access.display !== "granted" ? (
        <button type="button" className="action-button primary" onClick={onRequestAccess}>
          Benachrichtigungen erlauben
        </button>
      ) : null}

      {access?.supported && access.display === "granted" ? (
        <>
          <button
            type="button"
            className={enabled ? "action-button muted" : "action-button primary"}
            onClick={() => onToggleEnabled(!enabled)}
          >
            {enabled ? "Erinnerungen pausieren" : "Erinnerungen aktivieren"}
          </button>
          <button type="button" className="action-button secondary" onClick={onRefresh} disabled={syncing}>
            {syncing ? "Synchronisiere ..." : "Jetzt neu planen"}
          </button>
        </>
      ) : null}

      {access?.platform === "android" && access.display === "granted" && access.exactAlarms !== "granted" ? (
        <button type="button" className="action-button secondary" onClick={onOpenExactSettings}>
          Exakte Zeiten erlauben
        </button>
      ) : null}
    </div>

    {error ? <p className="inline-error">{error}</p> : null}
    {access?.platform === "android" && access.exactAlarms && access.exactAlarms !== "granted" ? (
      <p className="helper-copy">
        Android kann Erinnerungen ohne exakte Alarm-Freigabe verschieben. Fuer minutengenaue Hinweise ist die zusaetzliche Freigabe sinnvoll.
      </p>
    ) : null}
  </section>
);
