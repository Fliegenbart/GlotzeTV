import { useState, useEffect } from "react";

const SHOWS = [
  // --- Vorschul-Hits (ab 3) ---
  { id: 1, name: "PAW Patrol", emoji: "🐾", channel: "Super RTL", color: "#E63946", category: "Vorschule" },
  { id: 2, name: "Peppa Wutz", emoji: "🐷", channel: "Super RTL", color: "#F4A0C0", category: "Vorschule" },
  { id: 3, name: "Bluey", emoji: "🐶", channel: "Disney Ch.", color: "#4895EF", category: "Vorschule" },
  { id: 4, name: "Caillou", emoji: "👦", channel: "Super RTL", color: "#F9C74F", category: "Vorschule" },
  { id: 5, name: "Hey Duggee", emoji: "🦡", channel: "KiKA", color: "#8338EC", category: "Vorschule" },
  { id: 6, name: "KiKANiNCHEN", emoji: "🐰", channel: "KiKA", color: "#00B4D8", category: "Vorschule" },
  { id: 7, name: "Die Sendung mit dem Elefanten", emoji: "🐘", channel: "KiKA", color: "#457B9D", category: "Vorschule" },
  { id: 8, name: "Super Wings", emoji: "✈️", channel: "Super RTL", color: "#E76F51", category: "Vorschule" },
  { id: 9, name: "Bob der Baumeister", emoji: "👷", channel: "Super RTL", color: "#F4A261", category: "Vorschule" },
  { id: 10, name: "Gabby's Dollhouse", emoji: "🏠", channel: "Super RTL", color: "#FF69B4", category: "Vorschule" },
  { id: 11, name: "Dora", emoji: "🗺️", channel: "Super RTL", color: "#FF6B9D", category: "Vorschule" },
  { id: 12, name: "Cocomelon", emoji: "🍉", channel: "Super RTL", color: "#7CB518", category: "Vorschule" },
  { id: 13, name: "BABY born", emoji: "👶", channel: "Super RTL", color: "#FFB3C6", category: "Vorschule" },
  { id: 14, name: "Kleine Prinzessin", emoji: "👑", channel: "KiKA", color: "#FFD700", category: "Vorschule" },

  // --- Abenteuer & Action (ab 6) ---
  { id: 20, name: "Grizzy und die Lemminge", emoji: "🐻", channel: "KiKA", color: "#FF6B35", category: "Abenteuer" },
  { id: 21, name: "Ninjago", emoji: "⚔️", channel: "Super RTL", color: "#1B4332", category: "Abenteuer" },
  { id: 22, name: "Miraculous", emoji: "🐞", channel: "Disney Ch.", color: "#C1121F", category: "Abenteuer" },
  { id: 23, name: "Pokémon", emoji: "⚡", channel: "Super RTL", color: "#FFCB05", category: "Abenteuer" },
  { id: 24, name: "Dragons", emoji: "🐉", channel: "Super RTL", color: "#2D6A4F", category: "Abenteuer" },
  { id: 25, name: "Angelo!", emoji: "😎", channel: "Super RTL", color: "#FF5733", category: "Abenteuer" },
  { id: 26, name: "SpongeBob", emoji: "🧽", channel: "Nick", color: "#FFD60A", category: "Abenteuer" },
  { id: 27, name: "Alvin und die Chipmunks", emoji: "🐿️", channel: "Super RTL", color: "#E63946", category: "Abenteuer" },
  { id: 28, name: "100% Wolf", emoji: "🐺", channel: "Super RTL", color: "#4A4E69", category: "Abenteuer" },
  { id: 29, name: "Spirit", emoji: "🐴", channel: "Super RTL", color: "#BC6C25", category: "Abenteuer" },
  { id: 30, name: "Die Nektons", emoji: "🌊", channel: "Super RTL", color: "#0077B6", category: "Abenteuer" },
  { id: 31, name: "Idefix", emoji: "🐕", channel: "Super RTL", color: "#606C38", category: "Abenteuer" },
  { id: 32, name: "Teen Titans Go!", emoji: "💥", channel: "Super RTL", color: "#3A0CA3", category: "Abenteuer" },
  { id: 33, name: "Die Schlümpfe", emoji: "💙", channel: "KiKA", color: "#4361EE", category: "Abenteuer" },
  { id: 34, name: "Benjamin Blümchen", emoji: "🐘", channel: "Super RTL", color: "#52B788", category: "Abenteuer" },
  { id: 35, name: "Weasy Family", emoji: "🦆", channel: "Super RTL", color: "#84A98C", category: "Abenteuer" },
  { id: 36, name: "Nova One", emoji: "🚀", channel: "Super RTL", color: "#7209B7", category: "Abenteuer" },
  { id: 37, name: "Sally Bollywood", emoji: "🔎", channel: "Super RTL", color: "#F72585", category: "Abenteuer" },

  // --- Wissen & Lernen ---
  { id: 40, name: "Die Sendung mit der Maus", emoji: "🐭", channel: "ARD", color: "#FF8C00", category: "Wissen" },
  { id: 41, name: "Checker Tobi", emoji: "🔍", channel: "KiKA", color: "#457B9D", category: "Wissen" },
  { id: 42, name: "Löwenzahn", emoji: "🌻", channel: "KiKA", color: "#588157", category: "Wissen" },
  { id: 43, name: "Woozle Goozle", emoji: "🧪", channel: "Super RTL", color: "#9B5DE5", category: "Wissen" },
  { id: 44, name: "PUR+", emoji: "🧠", channel: "KiKA", color: "#48BFE3", category: "Wissen" },
  { id: 45, name: "logo! Nachrichten", emoji: "📰", channel: "KiKA", color: "#2A9D8F", category: "Wissen" },
  { id: 46, name: "Wissen macht Ah!", emoji: "💡", channel: "KiKA", color: "#E9C46A", category: "Wissen" },
  { id: 47, name: "Team Timster", emoji: "📱", channel: "KiKA", color: "#264653", category: "Wissen" },

  // --- Klassiker & Dauerbrenner ---
  { id: 50, name: "Shaun das Schaf", emoji: "🐑", channel: "KiKA", color: "#7CB518", category: "Klassiker" },
  { id: 51, name: "Bibi & Tina", emoji: "🐴", channel: "KiKA", color: "#9B5DE5", category: "Klassiker" },
  { id: 52, name: "Feuerwehrmann Sam", emoji: "🚒", channel: "KiKA", color: "#D62828", category: "Klassiker" },
  { id: 53, name: "Bibi Blocksberg", emoji: "🧹", channel: "KiKA", color: "#F72585", category: "Klassiker" },
  { id: 54, name: "Die Pfefferkörner", emoji: "🌶️", channel: "KiKA", color: "#E63946", category: "Klassiker" },
  { id: 55, name: "Weihnachtsmann & Co. KG", emoji: "🎅", channel: "Super RTL", color: "#C1121F", category: "Klassiker" },
  { id: 56, name: "Pumuckl", emoji: "👹", channel: "KiKA", color: "#FF6B35", category: "Klassiker" },
  { id: 57, name: "Bernd das Brot", emoji: "🍞", channel: "KiKA", color: "#BC6C25", category: "Klassiker" },
  { id: 58, name: "Mr. Bean (Zeichentrick)", emoji: "😂", channel: "Super RTL", color: "#606C38", category: "Klassiker" },
  { id: 59, name: "Dr. Brumm", emoji: "🐻", channel: "KiKA", color: "#8B5E3C", category: "Klassiker" },

  // --- Serien & Spielfilm (ab 8) ---
  { id: 60, name: "Die WGs", emoji: "🏡", channel: "KiKA", color: "#06D6A0", category: "Serien" },
  { id: 61, name: "KiKA LIVE", emoji: "🎬", channel: "KiKA", color: "#EF476F", category: "Serien" },
  { id: 62, name: "Schau in meine Welt!", emoji: "🌍", channel: "KiKA", color: "#118AB2", category: "Serien" },
  { id: 63, name: "Das geheime Stockwerk", emoji: "🗝️", channel: "KiKA", color: "#073B4C", category: "Serien" },
  { id: 64, name: "Ninja Warrior Kids", emoji: "🏋️", channel: "Super RTL", color: "#F77F00", category: "Serien" },
  { id: 65, name: "Barbie", emoji: "💖", channel: "Super RTL", color: "#FF69B4", category: "Serien" },
  { id: 66, name: "SAÏD & ANNA", emoji: "🤝", channel: "KiKA", color: "#2EC4B6", category: "Serien" },
];

const CATEGORIES = [
  { key: "Vorschule", label: "🧸 Vorschul-Hits", sub: "ab 3 Jahren" },
  { key: "Abenteuer", label: "⚡ Abenteuer & Action", sub: "ab 6 Jahren" },
  { key: "Wissen", label: "🔬 Wissen & Lernen", sub: "Lehrreich & spannend" },
  { key: "Klassiker", label: "⭐ Klassiker", sub: "Dauerbrenner" },
  { key: "Serien", label: "🎭 Serien & Shows", sub: "ab 8 Jahren" },
];

const generateSchedule = () => {
  const now = new Date();
  const schedule = [];
  const timeSlots = [
    { h: 6, m: 30 }, { h: 6, m: 55 }, { h: 7, m: 20 }, { h: 7, m: 45 },
    { h: 8, m: 10 }, { h: 8, m: 35 }, { h: 9, m: 0 }, { h: 9, m: 25 },
    { h: 10, m: 0 }, { h: 10, m: 30 }, { h: 11, m: 0 }, { h: 11, m: 30 },
    { h: 13, m: 0 }, { h: 13, m: 25 }, { h: 13, m: 50 }, { h: 14, m: 15 },
    { h: 14, m: 45 }, { h: 15, m: 10 }, { h: 15, m: 35 }, { h: 16, m: 0 },
    { h: 16, m: 25 }, { h: 16, m: 50 }, { h: 17, m: 15 }, { h: 17, m: 40 },
    { h: 18, m: 5 }, { h: 18, m: 30 }, { h: 18, m: 50 }, { h: 19, m: 15 },
  ];

  // Pseudo-random but stable per day (no reshuffling on re-render)
  const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  const seededShuffle = (arr, daySeed) => {
    const copy = [...arr];
    let s = daySeed;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 16807 + 11) % 2147483647;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  for (let dayOffset = 0; dayOffset < 3; dayOffset++) {
    const shuffled = seededShuffle(SHOWS, seed + dayOffset);
    timeSlots.forEach((slot, i) => {
      const show = shuffled[i % shuffled.length];
      const airDate = new Date(now);
      airDate.setDate(airDate.getDate() + dayOffset);
      airDate.setHours(slot.h, slot.m, 0, 0);
      schedule.push({
        ...show,
        airDate,
        dayOffset,
        timeStr: airDate.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }),
        dateStr: dayOffset === 0 ? "Heute" : dayOffset === 1 ? "Morgen" : airDate.toLocaleDateString("de-DE", { weekday: "long" }),
      });
    });
  }
  return schedule.sort((a, b) => a.airDate - b.airDate);
};

// Zeitabhängige Werte separat berechnen (für Live-Updates)
const enrichWithTiming = (schedule) => {
  const now = new Date();
  return schedule.map(item => {
    const diffMs = item.airDate - now;
    const diffMin = Math.round(diffMs / 60000);
    return {
      ...item,
      diffMin,
      upcoming: diffMin > 0 && diffMin <= 120,
      soon: diffMin > 0 && diffMin <= 30,
      live: diffMin >= -25 && diffMin <= 0,
    };
  });
};

const Notification = ({ item, onDismiss }) => (
  <div style={{
    background: "linear-gradient(135deg, #fff 0%, #fef9ef 100%)",
    border: `2px solid ${item.color}`,
    borderRadius: 16,
    padding: "14px 18px",
    marginBottom: 10,
    display: "flex",
    alignItems: "center",
    gap: 14,
    animation: "slideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
    boxShadow: `0 4px 20px ${item.color}33`,
    position: "relative",
    overflow: "hidden",
  }}>
    <div style={{
      position: "absolute", top: 0, left: 0, bottom: 0, width: 5,
      background: item.color,
    }} />
    <span style={{ fontSize: 32 }}>{item.emoji}</span>
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: "'Fredoka', sans-serif", fontWeight: 600, fontSize: 15, color: "#1a1a2e" }}>
        {item.name}
      </div>
      <div style={{ fontSize: 13, color: "#666", marginTop: 2 }}>
        {item.live ? (
          <span style={{ color: item.color, fontWeight: 700 }}>● JETZT LIVE auf {item.channel}!</span>
        ) : item.soon ? (
          <span style={{ color: "#e76f51", fontWeight: 600 }}>In {item.diffMin} Min. auf {item.channel}</span>
        ) : (
          <span>{item.dateStr}, {item.timeStr} auf {item.channel}</span>
        )}
      </div>
    </div>
    <button onClick={() => onDismiss(item)} style={{
      background: "none", border: "none", fontSize: 18, cursor: "pointer",
      color: "#aaa", padding: 4,
    }}>✕</button>
  </div>
);

export default function TVReminder() {
  const [favorites, setFavorites] = useState(new Set([20, 1]));
  const [schedule, setSchedule] = useState([]);
  const [view, setView] = useState("home");
  const [dismissed, setDismissed] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState(null);

  useEffect(() => {
    const base = generateSchedule();
    setSchedule(enrichWithTiming(base));
    // Live-Update: Zeitangaben alle 30 Sekunden neu berechnen
    const interval = setInterval(() => {
      setSchedule(enrichWithTiming(base));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const toggleFavorite = (id) => {
    setFavorites(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const mySchedule = schedule.filter(s => favorites.has(s.id) && !dismissed.has(`${s.id}-${s.timeStr}-${s.dayOffset}`));
  const notifications = mySchedule.filter(s => s.upcoming || s.live);
  // "Heute noch im Programm" zeigt nur Items die NICHT schon als Alarm angezeigt werden
  const notificationIds = new Set(notifications.map(n => `${n.id}-${n.timeStr}-${n.dayOffset}`));
  const upcomingToday = mySchedule.filter(s => s.dayOffset === 0 && s.diffMin > 0 && !notificationIds.has(`${s.id}-${s.timeStr}-${s.dayOffset}`));
  const tomorrow = mySchedule.filter(s => s.dayOffset === 1);

  const filteredShows = SHOWS.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.channel.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = activeCategory ? s.category === activeCategory : true;
    return matchesSearch && matchesCat;
  });

  const dismissNotification = (item) => {
    setDismissed(prev => new Set(prev).add(`${item.id}-${item.timeStr}-${item.dayOffset}`));
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #0f0c29 0%, #302b63 40%, #24243e 100%)",
      fontFamily: "'Nunito', sans-serif",
      color: "#fff",
      position: "relative",
      overflow: "hidden",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@400;600;700&display=swap" rel="stylesheet" />

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-20px) scale(0.95); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.15); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 12px rgba(255,200,50,0.2); }
          50% { box-shadow: 0 0 24px rgba(255,200,50,0.5); }
        }
        @keyframes starFloat {
          0% { transform: translateY(0) rotate(0deg); opacity: 0.3; }
          50% { opacity: 0.7; }
          100% { transform: translateY(-100vh) rotate(360deg); opacity: 0; }
        }
        .show-card:hover { transform: translateY(-3px) scale(1.02); }
        .show-card { transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1); }
        .nav-btn { transition: all 0.2s ease; }
        .nav-btn:hover { transform: scale(1.05); }
        .cat-pill { transition: all 0.2s ease; }
        .cat-pill:hover { transform: scale(1.04); }
      `}</style>

      {[...Array(10)].map((_, i) => (
        <div key={i} style={{
          position: "fixed",
          left: `${(i * 10) % 100}%`,
          bottom: "-20px",
          fontSize: [12, 10, 16, 11, 14][i % 5],
          animation: `starFloat ${9 + (i * 2.5)}s linear infinite`,
          animationDelay: `${i * 1.5}s`,
          opacity: 0.25,
          pointerEvents: "none",
          zIndex: 0,
        }}>✦</div>
      ))}

      {/* Header */}
      <div style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "linear-gradient(180deg, rgba(15,12,41,0.98) 0%, rgba(15,12,41,0.92) 80%, rgba(15,12,41,0) 100%)",
        paddingBottom: 20,
      }}>
        <div style={{
          padding: "20px 20px 0",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <div style={{
              fontFamily: "'Fredoka', sans-serif",
              fontSize: 28, fontWeight: 700,
              background: "linear-gradient(135deg, #FFD60A, #FF6B35, #E63946)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              letterSpacing: -0.5,
            }}>
              📺 GlotzeAlarm
            </div>
            <div style={{ fontSize: 12, color: "#8888aa", marginTop: 2 }}>
              {SHOWS.length} Sendungen · {favorites.size} Favoriten
            </div>
          </div>
          {notifications.length > 0 && (
            <div style={{
              background: "#E63946",
              color: "#fff",
              borderRadius: 20,
              padding: "6px 14px",
              fontSize: 13,
              fontWeight: 700,
              animation: "pulse 2s infinite",
              fontFamily: "'Fredoka', sans-serif",
            }}>
              {notifications.length} 🔔
            </div>
          )}
        </div>

        <div style={{
          display: "flex", gap: 8, padding: "14px 20px 0",
        }}>
          {[
            { key: "home", label: "🏠 Übersicht" },
            { key: "shows", label: `📋 Sendungen (${SHOWS.length})` },
            { key: "schedule", label: "📅 Programm" },
          ].map(tab => (
            <button
              key={tab.key}
              className="nav-btn"
              onClick={() => setView(tab.key)}
              style={{
                flex: 1,
                padding: "10px 6px",
                borderRadius: 12,
                border: view === tab.key ? "2px solid #FFD60A" : "2px solid rgba(255,255,255,0.1)",
                background: view === tab.key ? "rgba(255,214,10,0.15)" : "rgba(255,255,255,0.05)",
                color: view === tab.key ? "#FFD60A" : "#8888aa",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "'Fredoka', sans-serif",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: "0 20px 100px", position: "relative", zIndex: 1 }}>

        {/* HOME VIEW */}
        {view === "home" && (
          <div>
            {notifications.length > 0 && (
              <div style={{ marginBottom: 28 }}>
                <h3 style={{
                  fontFamily: "'Fredoka', sans-serif",
                  fontSize: 16, fontWeight: 600, marginBottom: 12,
                  color: "#FFD60A",
                }}>🔔 Aktuelle Alarme</h3>
                {notifications.map((item, i) => (
                  <Notification key={`${item.id}-${item.timeStr}-${i}`} item={item} onDismiss={dismissNotification} />
                ))}
              </div>
            )}

            <div style={{ marginBottom: 28 }}>
              <h3 style={{
                fontFamily: "'Fredoka', sans-serif",
                fontSize: 16, fontWeight: 600, marginBottom: 12,
                color: "#fff",
              }}>⭐ Eure Favoriten ({favorites.size})</h3>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {SHOWS.filter(s => favorites.has(s.id)).map(show => (
                  <div key={show.id} style={{
                    background: `linear-gradient(135deg, ${show.color}33, ${show.color}11)`,
                    border: `1.5px solid ${show.color}66`,
                    borderRadius: 14,
                    padding: "10px 16px",
                    display: "flex", alignItems: "center", gap: 8,
                    animation: "float 4s ease-in-out infinite",
                    animationDelay: `${show.id * 0.15}s`,
                  }}>
                    <span style={{ fontSize: 22 }}>{show.emoji}</span>
                    <div>
                      <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 13, fontWeight: 600 }}>{show.name}</div>
                      <div style={{ fontSize: 11, color: "#aaa" }}>{show.channel}</div>
                    </div>
                  </div>
                ))}
                {favorites.size === 0 && (
                  <div style={{
                    color: "#666", fontSize: 14, padding: 20,
                    textAlign: "center", width: "100%",
                  }}>
                    Noch keine Favoriten gewählt.<br />
                    <button onClick={() => setView("shows")} style={{
                      marginTop: 10, background: "#FFD60A", color: "#1a1a2e",
                      border: "none", borderRadius: 10, padding: "10px 20px",
                      fontFamily: "'Fredoka', sans-serif", fontWeight: 600,
                      fontSize: 14, cursor: "pointer",
                    }}>Sendungen auswählen →</button>
                  </div>
                )}
              </div>
            </div>

            {upcomingToday.length > 0 && (
              <div style={{ marginBottom: 28 }}>
                <h3 style={{
                  fontFamily: "'Fredoka', sans-serif",
                  fontSize: 16, fontWeight: 600, marginBottom: 12,
                  color: "#fff",
                }}>📺 Heute noch im Programm</h3>
                {upcomingToday.map((item, i) => (
                  <div key={`${item.id}-${item.timeStr}-${i}`} style={{
                    display: "flex", alignItems: "center", gap: 14,
                    padding: "12px 16px", marginBottom: 6,
                    background: "rgba(255,255,255,0.04)",
                    borderRadius: 12,
                    borderLeft: `4px solid ${item.color}`,
                  }}>
                    <span style={{ fontSize: 24 }}>{item.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 14, fontWeight: 600 }}>{item.name}</div>
                      <div style={{ fontSize: 12, color: "#888" }}>{item.channel}</div>
                    </div>
                    <div style={{
                      fontFamily: "'Fredoka', sans-serif",
                      fontSize: 15, fontWeight: 700,
                      color: item.diffMin <= 60 ? "#FFD60A" : "#aaa",
                    }}>
                      {item.timeStr}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tomorrow.length > 0 && (
              <div>
                <h3 style={{
                  fontFamily: "'Fredoka', sans-serif",
                  fontSize: 16, fontWeight: 600, marginBottom: 12,
                  color: "#888",
                }}>🌙 Morgen</h3>
                {tomorrow.slice(0, 5).map((item, i) => (
                  <div key={`${item.id}-${item.timeStr}-${i}`} style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "10px 14px", marginBottom: 4,
                    background: "rgba(255,255,255,0.02)",
                    borderRadius: 10,
                    opacity: 0.7,
                  }}>
                    <span style={{ fontSize: 20 }}>{item.emoji}</span>
                    <div style={{ flex: 1, fontSize: 13, fontFamily: "'Fredoka', sans-serif" }}>{item.name}</div>
                    <div style={{ fontSize: 13, color: "#666" }}>{item.timeStr}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SHOWS VIEW */}
        {view === "shows" && (
          <div>
            <div style={{ marginBottom: 12 }}>
              <input
                type="text"
                placeholder="🔍 Sendung suchen..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 18px",
                  borderRadius: 14,
                  border: "2px solid rgba(255,255,255,0.1)",
                  background: "rgba(255,255,255,0.06)",
                  color: "#fff",
                  fontSize: 15,
                  fontFamily: "'Nunito', sans-serif",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* Category pills */}
            <div style={{
              display: "flex", gap: 6, marginBottom: 16,
              overflowX: "auto", paddingBottom: 4,
              WebkitOverflowScrolling: "touch",
            }}>
              <button
                className="cat-pill"
                onClick={() => setActiveCategory(null)}
                style={{
                  padding: "7px 14px",
                  borderRadius: 20,
                  border: !activeCategory ? "2px solid #FFD60A" : "1.5px solid rgba(255,255,255,0.12)",
                  background: !activeCategory ? "rgba(255,214,10,0.15)" : "rgba(255,255,255,0.04)",
                  color: !activeCategory ? "#FFD60A" : "#888",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "'Fredoka', sans-serif",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >Alle ({SHOWS.length})</button>
              {CATEGORIES.map(cat => {
                const count = SHOWS.filter(s => s.category === cat.key).length;
                return (
                  <button
                    key={cat.key}
                    className="cat-pill"
                    onClick={() => setActiveCategory(activeCategory === cat.key ? null : cat.key)}
                    style={{
                      padding: "7px 14px",
                      borderRadius: 20,
                      border: activeCategory === cat.key ? "2px solid #FFD60A" : "1.5px solid rgba(255,255,255,0.12)",
                      background: activeCategory === cat.key ? "rgba(255,214,10,0.15)" : "rgba(255,255,255,0.04)",
                      color: activeCategory === cat.key ? "#FFD60A" : "#888",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                      fontFamily: "'Fredoka', sans-serif",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >{cat.label.split(" ").slice(0, 2).join(" ")} ({count})</button>
                );
              })}
            </div>

            {/* Grouped display */}
            {(activeCategory ? CATEGORIES.filter(c => c.key === activeCategory) : CATEGORIES).map(cat => {
              const catShows = filteredShows.filter(s => s.category === cat.key);
              if (catShows.length === 0) return null;
              return (
                <div key={cat.key} style={{ marginBottom: 24 }}>
                  <div style={{ marginBottom: 10 }}>
                    <div style={{
                      fontFamily: "'Fredoka', sans-serif",
                      fontSize: 15, fontWeight: 700, color: "#fff",
                    }}>{cat.label}</div>
                    <div style={{ fontSize: 11, color: "#666" }}>{cat.sub}</div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                    {catShows.map(show => {
                      const isFav = favorites.has(show.id);
                      return (
                        <div
                          key={show.id}
                          className="show-card"
                          onClick={() => toggleFavorite(show.id)}
                          style={{
                            background: isFav
                              ? `linear-gradient(135deg, ${show.color}44, ${show.color}22)`
                              : "rgba(255,255,255,0.04)",
                            border: isFav
                              ? `2px solid ${show.color}`
                              : "1.5px solid rgba(255,255,255,0.08)",
                            borderRadius: 14,
                            padding: "12px 8px",
                            cursor: "pointer",
                            textAlign: "center",
                            position: "relative",
                            ...(isFav ? { animation: "glow 3s infinite" } : {}),
                          }}
                        >
                          {isFav && (
                            <div style={{
                              position: "absolute", top: 5, right: 6,
                              fontSize: 12,
                            }}>🔔</div>
                          )}
                          <div style={{
                            fontSize: 28,
                            marginBottom: 4,
                            filter: isFav ? "none" : "grayscale(0.3)",
                          }}>{show.emoji}</div>
                          <div style={{
                            fontFamily: "'Fredoka', sans-serif",
                            fontSize: 11,
                            fontWeight: isFav ? 700 : 500,
                            color: isFav ? "#fff" : "#aaa",
                            lineHeight: 1.2,
                          }}>{show.name}</div>
                          <div style={{
                            fontSize: 9,
                            color: isFav ? show.color : "#555",
                            marginTop: 3,
                            fontWeight: 600,
                          }}>{show.channel}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* SCHEDULE VIEW */}
        {view === "schedule" && (
          <div>
            {["Heute", "Morgen"].map(day => {
              const dayItems = mySchedule.filter(s => s.dateStr === day);
              if (dayItems.length === 0) return null;
              return (
                <div key={day} style={{ marginBottom: 28 }}>
                  <h3 style={{
                    fontFamily: "'Fredoka', sans-serif",
                    fontSize: 18, fontWeight: 700, marginBottom: 14,
                    color: day === "Heute" ? "#FFD60A" : "#888",
                  }}>{day === "Heute" ? "📺 Heute" : "🌙 Morgen"}</h3>
                  <div style={{
                    position: "relative",
                    paddingLeft: 24,
                    borderLeft: "2px solid rgba(255,255,255,0.08)",
                  }}>
                    {dayItems.map((item, i) => (
                      <div key={`${item.id}-${item.timeStr}-${i}`} style={{
                        display: "flex", alignItems: "center", gap: 14,
                        padding: "12px 16px", marginBottom: 8,
                        background: item.live
                          ? `linear-gradient(135deg, ${item.color}33, ${item.color}11)`
                          : item.soon
                          ? "rgba(255,214,10,0.08)"
                          : "rgba(255,255,255,0.03)",
                        borderRadius: 14,
                        border: item.live ? `2px solid ${item.color}` : "1px solid rgba(255,255,255,0.06)",
                        position: "relative",
                      }}>
                        <div style={{
                          position: "absolute", left: -33, top: "50%", transform: "translateY(-50%)",
                          width: 12, height: 12, borderRadius: "50%",
                          background: item.live ? item.color : item.soon ? "#FFD60A" : "rgba(255,255,255,0.15)",
                          border: "2px solid #24243e",
                          ...(item.live ? { animation: "pulse 1.5s infinite" } : {}),
                        }} />
                        <div style={{
                          fontFamily: "'Fredoka', sans-serif",
                          fontSize: 14, fontWeight: 700,
                          color: item.live ? item.color : item.soon ? "#FFD60A" : "#666",
                          minWidth: 50,
                        }}>{item.timeStr}</div>
                        <span style={{ fontSize: 24 }}>{item.emoji}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{
                            fontFamily: "'Fredoka', sans-serif",
                            fontSize: 14, fontWeight: 600,
                            color: item.live ? "#fff" : item.diffMin < 0 ? "#555" : "#ddd",
                          }}>{item.name}</div>
                          <div style={{ fontSize: 11, color: "#777" }}>
                            {item.channel}
                            {item.live && <span style={{ color: item.color, fontWeight: 700 }}> ● LIVE</span>}
                            {item.soon && <span style={{ color: "#FFD60A" }}> — gleich!</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {mySchedule.length === 0 && (
              <div style={{ textAlign: "center", padding: 40, color: "#666" }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📺</div>
                <div style={{ fontFamily: "'Fredoka', sans-serif", fontSize: 16 }}>
                  Wähle erst Sendungen aus!
                </div>
                <button onClick={() => setView("shows")} style={{
                  marginTop: 14, background: "#FFD60A", color: "#1a1a2e",
                  border: "none", borderRadius: 12, padding: "12px 24px",
                  fontFamily: "'Fredoka', sans-serif", fontWeight: 600,
                  fontSize: 15, cursor: "pointer",
                }}>Sendungen wählen →</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
