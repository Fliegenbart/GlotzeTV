import type { ChildProfile, ProfileKey } from "../types";

type ProfileSwitcherProps = {
  profiles: ChildProfile[];
  activeProfile: ProfileKey;
  onProfileChange: (profile: ProfileKey) => void;
};

export const ProfileSwitcher = ({
  profiles,
  activeProfile,
  onProfileChange,
}: ProfileSwitcherProps) => (
  <section className="panel">
    <div className="panel-heading">
      <div>
        <p className="section-kicker">Altersprofil</p>
        <h2>Nur passende Inhalte zeigen</h2>
      </div>
      <p className="panel-note">Das ist der erste wichtige Schritt fuer eine echte Kinder-App.</p>
    </div>

    <div className="profile-grid">
      {profiles.map((profile) => (
        <button
          key={profile.key}
          type="button"
          className={profile.key === activeProfile ? "profile-card active" : "profile-card"}
          onClick={() => onProfileChange(profile.key)}
        >
          <strong>{profile.label}</strong>
          <span>{profile.sublabel}</span>
        </button>
      ))}
    </div>
  </section>
);
