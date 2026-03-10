import type { Show } from "../types";

type ShowCardProps = {
  show: Show;
  favorite: boolean;
  onToggle: (id: number) => void;
};

export const ShowCard = ({ show, favorite, onToggle }: ShowCardProps) => (
  <button
    type="button"
    className={favorite ? "show-card favorite" : "show-card"}
    onClick={() => onToggle(show.id)}
    style={{ "--accent": show.color } as React.CSSProperties}
  >
    <span className="show-emoji">{show.emoji}</span>
    <strong>{show.name}</strong>
    <span>{show.channel}</span>
    <small>ab {show.minAge}</small>
    {favorite ? <span className="show-pin">Favorit</span> : null}
  </button>
);
