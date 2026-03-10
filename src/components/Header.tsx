import type { AppView, ChildProfile } from "../types";

type HeaderProps = {
  activeView: AppView;
  favoritesCount: number;
  notificationCount: number;
  showsCount: number;
  activeProfile: ChildProfile;
  onViewChange: (view: AppView) => void;
};

const tabs: { key: AppView; label: string }[] = [
  { key: "home", label: "Start" },
  { key: "shows", label: "Sendungen" },
  { key: "schedule", label: "Programm" },
];

export const Header = ({
  activeView,
  favoritesCount,
  notificationCount,
  showsCount,
  activeProfile,
  onViewChange,
}: HeaderProps) => (
  <header className="app-header">
    <div className="hero-row">
      <div>
        <p className="eyebrow">Kinderfreundlicher TV-Begleiter</p>
        <h1>GlotzeTV</h1>
        <p className="hero-copy">
          {showsCount} passende Sendungen, {favoritesCount} Favoriten, Profil {activeProfile.label}
        </p>
      </div>
      {notificationCount > 0 ? <div className="badge-alert">{notificationCount} live</div> : null}
    </div>

    <nav className="top-nav" aria-label="Hauptnavigation">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={tab.key === activeView ? "nav-button active" : "nav-button"}
          onClick={() => onViewChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  </header>
);
