import type { ScheduledShow } from "../types";

type NotificationCardProps = {
  item: ScheduledShow;
  onDismiss: (slotKey: string) => void;
};

export const NotificationCard = ({ item, onDismiss }: NotificationCardProps) => (
  <article className="notification-card" style={{ "--accent": item.color } as React.CSSProperties}>
    <div className="notification-emoji">{item.emoji}</div>
    <div className="notification-copy">
      <strong>{item.name}</strong>
      <p>
        {item.live
          ? `Laeuft gerade auf ${item.channel}`
          : item.soon
            ? `Startet in ${item.diffMin} Minuten auf ${item.channel}`
            : `${item.dateStr}, ${item.timeStr} auf ${item.channel}`}
      </p>
    </div>
    <button type="button" className="ghost-button" onClick={() => onDismiss(item.slotKey)} aria-label={`${item.name} ausblenden`}>
      Schliessen
    </button>
  </article>
);
