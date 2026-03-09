import { useState, useEffect, useCallback, useRef } from "react";

// ============================================================
// CONFIGURATION — paste your keys here
// ============================================================
const CONFIG = {
  TMDB_KEY: "d087337d75a3be402a399272970ae1de",
  SUPABASE_URL: "https://fhazptrdyrogkdclcchj.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZoYXpwdHJkeXJvZ2tkY2xjY2hqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwNzA1ODIsImV4cCI6MjA4ODY0NjU4Mn0.DHiXIIUW-t9aPMTA0SX0RlSBvSTskT1fL-aaBtC7rP8",
  GEOAPIFY_KEY: "4f699c0e12304baeb7b6b4264cc5084a",
};

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMG = "https://image.tmdb.org/t/p/w500";
const TMDB_IMG_BIG = "https://image.tmdb.org/t/p/original";

// ============================================================
// SUPABASE MINI-CLIENT (no SDK needed)
// ============================================================
const sb = {
  headers: () => ({
    "Content-Type": "application/json",
    apikey: CONFIG.SUPABASE_ANON_KEY,
    Authorization: `Bearer ${CONFIG.SUPABASE_ANON_KEY}`,
  }),
  authHeaders: (token) => ({
    "Content-Type": "application/json",
    apikey: CONFIG.SUPABASE_ANON_KEY,
    Authorization: `Bearer ${token}`,
  }),
  async signUp(email, password) {
    const r = await fetch(`${CONFIG.SUPABASE_URL}/auth/v1/signup`, {
      method: "POST", headers: sb.headers(),
      body: JSON.stringify({ email, password }),
    });
    return r.json();
  },
  async signIn(email, password) {
    const r = await fetch(`${CONFIG.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST", headers: sb.headers(),
      body: JSON.stringify({ email, password }),
    });
    return r.json();
  },
  async signOut(token) {
    await fetch(`${CONFIG.SUPABASE_URL}/auth/v1/logout`, {
      method: "POST", headers: sb.authHeaders(token),
    });
  },
  async getList(token, userId) {
    const r = await fetch(
      `${CONFIG.SUPABASE_URL}/rest/v1/watchlist?user_id=eq.${userId}&select=*`,
      { headers: sb.authHeaders(token) }
    );
    return r.json();
  },
  async addMovie(token, userId, movie, status) {
    const r = await fetch(`${CONFIG.SUPABASE_URL}/rest/v1/watchlist`, {
      method: "POST",
      headers: { ...sb.authHeaders(token), Prefer: "return=representation" },
      body: JSON.stringify({
        user_id: userId,
        movie_id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        release_date: movie.release_date,
        vote_average: movie.vote_average,
        status,
      }),
    });
    return r.json();
  },
  async updateStatus(token, id, status) {
    const r = await fetch(`${CONFIG.SUPABASE_URL}/rest/v1/watchlist?id=eq.${id}`, {
      method: "PATCH",
      headers: { ...sb.authHeaders(token), Prefer: "return=representation" },
      body: JSON.stringify({ status }),
    });
    return r.json();
  },
  async removeMovie(token, id) {
    await fetch(`${CONFIG.SUPABASE_URL}/rest/v1/watchlist?id=eq.${id}`, {
      method: "DELETE", headers: sb.authHeaders(token),
    });
  },
};

// ============================================================
// STYLES
// ============================================================
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@400;500&family=Outfit:wght@300;400;500;600&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --bg: #07080d;
      --surface: #0e1018;
      --surface2: #151820;
      --border: #1e2130;
      --border2: #252838;
      --text: #e8e6f0;
      --muted: #6b6f85;
      --accent: #e8c547;
      --accent2: #c4a832;
      --red: #e85447;
      --green: #47b89e;
      --blue: #4785e8;
    }

    html, body { background: var(--bg); color: var(--text); font-family: 'Outfit', sans-serif; min-height: 100vh; }

    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: var(--bg); }
    ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 3px; }

    button { cursor: pointer; border: none; background: none; font-family: inherit; }
    input { font-family: inherit; }
    a { color: inherit; text-decoration: none; }

    .fade-in { animation: fadeIn 0.4s ease forwards; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

    .slide-up { animation: slideUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
    @keyframes slideUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }

    .stagger > * { animation: fadeIn 0.4s ease forwards; opacity: 0; }
    .stagger > *:nth-child(1) { animation-delay: 0.05s; }
    .stagger > *:nth-child(2) { animation-delay: 0.1s; }
    .stagger > *:nth-child(3) { animation-delay: 0.15s; }
    .stagger > *:nth-child(4) { animation-delay: 0.2s; }
    .stagger > *:nth-child(5) { animation-delay: 0.25s; }
    .stagger > *:nth-child(6) { animation-delay: 0.3s; }
    .stagger > *:nth-child(7) { animation-delay: 0.35s; }
    .stagger > *:nth-child(8) { animation-delay: 0.4s; }

    .grain {
      position: fixed; inset: 0; pointer-events: none; z-index: 999; opacity: 0.025;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
    }

    .nav { position: fixed; top: 0; left: 0; right: 0; z-index: 100; height: 60px; background: rgba(7,8,13,0.9); backdrop-filter: blur(16px); border-bottom: 1px solid var(--border); display: flex; align-items: center; padding: 0 24px; gap: 0; }
    .nav-logo { font-family: 'DM Serif Display', serif; font-size: 1.3rem; color: var(--accent); letter-spacing: -0.01em; margin-right: 40px; }
    .nav-logo span { color: var(--text); }
    .nav-links { display: flex; gap: 4px; flex: 1; }
    .nav-link { font-family: 'DM Mono', monospace; font-size: 11px; padding: 6px 14px; border-radius: 4px; letter-spacing: 0.08em; color: var(--muted); transition: all 0.2s; text-transform: uppercase; }
    .nav-link:hover { color: var(--text); background: var(--surface2); }
    .nav-link.active { color: var(--accent); background: rgba(232,197,71,0.08); }
    .nav-auth { display: flex; align-items: center; gap: 12px; }
    .nav-user { font-family: 'DM Mono', monospace; font-size: 11px; color: var(--muted); }

    .btn { display: inline-flex; align-items: center; gap: 8px; padding: 9px 20px; border-radius: 6px; font-size: 13px; font-weight: 500; transition: all 0.2s; letter-spacing: 0.01em; }
    .btn-primary { background: var(--accent); color: #07080d; }
    .btn-primary:hover { background: var(--accent2); transform: translateY(-1px); }
    .btn-ghost { border: 1px solid var(--border2); color: var(--muted); }
    .btn-ghost:hover { border-color: var(--text); color: var(--text); }
    .btn-danger { background: rgba(232,84,71,0.12); color: var(--red); border: 1px solid rgba(232,84,71,0.2); }
    .btn-danger:hover { background: rgba(232,84,71,0.2); }
    .btn-sm { padding: 5px 12px; font-size: 11px; }
    .btn-icon { padding: 7px; border-radius: 6px; }

    .page { padding: 80px 24px 48px; max-width: 1280px; margin: 0 auto; }
    .page-wide { padding: 60px 0 0; max-width: 100%; }

    .input { width: 100%; background: var(--surface2); border: 1px solid var(--border); border-radius: 8px; padding: 12px 16px; color: var(--text); font-size: 14px; outline: none; transition: border-color 0.2s; }
    .input:focus { border-color: var(--accent); }
    .input::placeholder { color: var(--muted); }

    .tag { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 100px; font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; }
    .tag-yellow { background: rgba(232,197,71,0.1); color: var(--accent); border: 1px solid rgba(232,197,71,0.2); }
    .tag-green { background: rgba(71,184,158,0.1); color: var(--green); border: 1px solid rgba(71,184,158,0.2); }
    .tag-red { background: rgba(232,84,71,0.1); color: var(--red); border: 1px solid rgba(232,84,71,0.2); }
    .tag-blue { background: rgba(71,133,232,0.1); color: var(--blue); border: 1px solid rgba(71,133,232,0.2); }
    .tag-muted { background: var(--surface2); color: var(--muted); border: 1px solid var(--border); }

    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(8px); z-index: 200; display: flex; align-items: center; justify-content: center; padding: 24px; animation: fadeIn 0.2s ease; }
    .modal { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; width: 100%; max-width: 440px; padding: 32px; animation: slideUp 0.3s cubic-bezier(0.16,1,0.3,1); }
    .modal-title { font-family: 'DM Serif Display', serif; font-size: 1.6rem; margin-bottom: 8px; }
    .modal-sub { color: var(--muted); font-size: 13px; margin-bottom: 28px; }

    .movie-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; transition: all 0.25s; cursor: pointer; position: relative; }
    .movie-card:hover { border-color: var(--border2); transform: translateY(-4px); box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
    .movie-card-poster { width: 100%; aspect-ratio: 2/3; object-fit: cover; display: block; background: var(--surface2); }
    .movie-card-body { padding: 14px; }
    .movie-card-title { font-weight: 600; font-size: 13px; line-height: 1.3; margin-bottom: 6px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .movie-card-meta { display: flex; align-items: center; justify-content: space-between; }
    .movie-card-year { font-family: 'DM Mono', monospace; font-size: 11px; color: var(--muted); }
    .movie-card-rating { font-family: 'DM Mono', monospace; font-size: 11px; color: var(--accent); }
    .movie-card-actions { position: absolute; top: 8px; right: 8px; display: flex; flex-direction: column; gap: 4px; opacity: 0; transition: opacity 0.2s; }
    .movie-card:hover .movie-card-actions { opacity: 1; }
    .movie-card-btn { width: 32px; height: 32px; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 14px; transition: all 0.15s; }
    .movie-card-btn.watchlist { background: rgba(232,197,71,0.9); color: #07080d; }
    .movie-card-btn.watched { background: rgba(71,184,158,0.9); color: #07080d; }
    .movie-card-btn:hover { transform: scale(1.1); }

    .movies-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 16px; }

    .search-bar { position: relative; }
    .search-bar input { padding-left: 44px; font-size: 15px; }
    .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--muted); font-size: 18px; }

    .hero-section { min-height: calc(100vh - 60px); margin-top: 60px; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; padding: 80px 48px; position: relative; overflow: hidden; }
    .hero-bg { position: absolute; inset: 0; background: radial-gradient(ellipse 60% 80% at 80% 50%, rgba(232,197,71,0.04) 0%, transparent 60%), radial-gradient(ellipse 40% 60% at 10% 20%, rgba(71,133,232,0.04) 0%, transparent 50%); }
    .hero-grid { position: absolute; inset: 0; background-image: linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px); background-size: 60px 60px; opacity: 0.3; }

    .section-label { font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: 0.3em; color: var(--muted); text-transform: uppercase; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }
    .section-label::before { content: ''; width: 20px; height: 1px; background: var(--border2); }

    .watchlist-item { display: flex; align-items: center; gap: 16px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 14px; transition: all 0.2s; }
    .watchlist-item:hover { border-color: var(--border2); }
    .watchlist-poster { width: 48px; height: 72px; object-fit: cover; border-radius: 6px; flex-shrink: 0; background: var(--surface2); }
    .watchlist-info { flex: 1; min-width: 0; }
    .watchlist-title { font-weight: 600; font-size: 14px; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .watchlist-meta { font-family: 'DM Mono', monospace; font-size: 11px; color: var(--muted); }
    .watchlist-actions { display: flex; gap: 6px; flex-shrink: 0; }

    .map-container { height: 100%; width: 100%; position: relative; }
    .map-sidebar { position: absolute; top: 20px; left: 20px; z-index: 1000; width: 320px; max-height: calc(100% - 40px); overflow-y: auto; background: rgba(14,16,24,0.98); border: 1px solid var(--border); border-radius: 14px; box-shadow: 0 8px 40px rgba(0,0,0,0.6); }
    .map-sidebar-head { padding: 20px 20px 16px; border-bottom: 1px solid var(--border); position: sticky; top: 0; background: #0e1018; border-radius: 14px 14px 0 0; z-index: 2; }
    .map-sidebar-title { font-family: 'DM Serif Display', serif; font-size: 1.25rem; margin-bottom: 12px; }
    .cinema-item { padding: 14px 20px; border-bottom: 1px solid var(--border); transition: background 0.15s; cursor: pointer; background: #0e1018; }
    .cinema-item:hover { background: var(--surface2); }
    .cinema-item:last-child { border-bottom: none; }
    .cinema-name { font-weight: 600; font-size: 13px; margin-bottom: 3px; }
    .cinema-addr { font-size: 12px; color: var(--muted); line-height: 1.4; }
    .cinema-dist { font-family: 'DM Mono', monospace; font-size: 11px; color: var(--accent); margin-top: 4px; }

    .detail-overlay { position: fixed; inset: 0; z-index: 150; display: flex; overflow: hidden; }
    .detail-backdrop { position: absolute; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(4px); }
    .detail-panel { position: relative; margin-left: auto; width: 100%; max-width: 600px; height: 100%; background: var(--surface); border-left: 1px solid var(--border); overflow-y: auto; animation: slideFromRight 0.35s cubic-bezier(0.16,1,0.3,1); }
    @keyframes slideFromRight { from { transform: translateX(60px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    .detail-hero { position: relative; height: 380px; overflow: hidden; }
    .detail-hero-img { width: 100%; height: 100%; object-fit: cover; }
    .detail-hero-grad { position: absolute; inset: 0; background: linear-gradient(to top, var(--surface) 20%, transparent 60%); }
    .detail-close { position: absolute; top: 16px; right: 16px; width: 36px; height: 36px; border-radius: 50%; background: rgba(0,0,0,0.6); color: var(--text); font-size: 18px; display: flex; align-items: center; justify-content: center; transition: background 0.2s; }
    .detail-close:hover { background: rgba(0,0,0,0.8); }
    .detail-body { padding: 0 28px 40px; margin-top: -60px; position: relative; }
    .detail-title { font-family: 'DM Serif Display', serif; font-size: 2rem; line-height: 1.15; margin-bottom: 10px; }
    .detail-tagline { color: var(--muted); font-style: italic; margin-bottom: 16px; font-size: 14px; }
    .detail-meta { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; align-items: center; }
    .detail-overview { font-size: 14px; line-height: 1.7; color: #b8b6c4; margin-bottom: 24px; }
    .detail-actions { display: flex; gap: 10px; }

    .tabs { display: flex; gap: 0; border-bottom: 1px solid var(--border); margin-bottom: 28px; }
    .tab-btn { font-family: 'DM Mono', monospace; font-size: 11px; padding: 10px 20px; color: var(--muted); border-bottom: 2px solid transparent; margin-bottom: -1px; transition: all 0.2s; letter-spacing: 0.08em; text-transform: uppercase; }
    .tab-btn.active { color: var(--accent); border-bottom-color: var(--accent); }
    .tab-btn:hover:not(.active) { color: var(--text); }

    .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px 24px; text-align: center; gap: 12px; }
    .empty-icon { font-size: 3rem; margin-bottom: 8px; opacity: 0.4; }
    .empty-title { font-family: 'DM Serif Display', serif; font-size: 1.4rem; }
    .empty-sub { color: var(--muted); font-size: 14px; max-width: 280px; line-height: 1.6; }

    .toast { position: fixed; bottom: 24px; right: 24px; z-index: 500; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 12px 18px; font-size: 13px; box-shadow: 0 8px 32px rgba(0,0,0,0.4); animation: slideUp 0.3s ease; display: flex; align-items: center; gap: 10px; }

    .skeleton { background: linear-gradient(90deg, var(--surface2) 25%, var(--border) 50%, var(--surface2) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 6px; }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

    .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 20px 24px; }
    .stat-num { font-family: 'DM Serif Display', serif; font-size: 2.5rem; color: var(--accent); line-height: 1; margin-bottom: 4px; }
    .stat-label { font-family: 'DM Mono', monospace; font-size: 10px; color: var(--muted); letter-spacing: 0.15em; text-transform: uppercase; }

    .mobile-tabs { display: none; }

    @media (max-width: 640px) {
      .hero-section { padding: 60px 24px; }
      .nav-links { display: none; }
      .nav-auth .nav-user { display: none; }
      .map-sidebar { width: calc(100% - 20px); left: 10px; top: 10px; }
      .detail-panel { max-width: 100%; }
      .page { padding-bottom: 80px; }

      .mobile-tabs {
        display: flex;
        position: fixed;
        bottom: 0; left: 0; right: 0;
        z-index: 200;
        background: rgba(7,8,13,0.97);
        backdrop-filter: blur(20px);
        border-top: 1px solid var(--border);
        height: 64px;
        padding-bottom: env(safe-area-inset-bottom);
      }
      .mobile-tab {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        cursor: pointer;
        border: none;
        background: none;
        color: var(--muted);
        font-family: 'DM Mono', monospace;
        font-size: 9px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        transition: color 0.2s;
        padding: 0;
        -webkit-tap-highlight-color: transparent;
      }
      .mobile-tab.active { color: var(--accent); }
      .mobile-tab-icon { font-size: 20px; line-height: 1; }
    }
  `}</style>
);

// ============================================================
// TOAST
// ============================================================
function Toast({ msg, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2800); return () => clearTimeout(t); }, []);
  return <div className="toast"><span>{msg}</span></div>;
}

// ============================================================
// AUTH MODAL
// ============================================================
function AuthModal({ onClose, onAuth }) {
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setLoading(true); setError("");
    const fn = mode === "signin" ? sb.signIn : sb.signUp;
    const data = await fn(email, password);
    setLoading(false);
    if (data.access_token) {
      onAuth({ token: data.access_token, user: data.user });
      onClose();
    } else {
      setError(data.error_description || data.msg || "Something went wrong");
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">{mode === "signin" ? "Welcome back" : "Create account"}</div>
        <div className="modal-sub">{mode === "signin" ? "Sign in to your CineTrack NZ account" : "Track your movies, find NZ cinemas"}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input className="input" placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
          <input className="input" placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === "Enter" && submit()} />
          {error && <div style={{ color: "var(--red)", fontSize: 13 }}>{error}</div>}
          <button className="btn btn-primary" style={{ marginTop: 4 }} onClick={submit} disabled={loading}>
            {loading ? "..." : mode === "signin" ? "Sign In" : "Create Account"}
          </button>
          <button className="btn btn-ghost" onClick={() => setMode(m => m === "signin" ? "signup" : "signin")}>
            {mode === "signin" ? "No account? Sign up" : "Have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MOVIE DETAIL PANEL
// ============================================================
function MovieDetail({ movie, auth, watchlist, onAdd, onClose }) {
  const [detail, setDetail] = useState(null);
  const existing = watchlist.find(w => w.movie_id === movie.id);

  useEffect(() => {
    fetch(`${TMDB_BASE}/movie/${movie.id}?api_key=${CONFIG.TMDB_KEY}`)
      .then(r => r.json()).then(setDetail);
  }, [movie.id]);

  const runtime = detail ? `${Math.floor(detail.runtime / 60)}h ${detail.runtime % 60}m` : "";
  const genres = detail?.genres?.map(g => g.name).join(", ");

  return (
    <div className="detail-overlay">
      <div className="detail-backdrop" onClick={onClose} />
      <div className="detail-panel">
        <div className="detail-hero">
          {(detail?.backdrop_path || movie.backdrop_path)
            ? <img className="detail-hero-img" src={`${TMDB_IMG_BIG}${detail?.backdrop_path || movie.backdrop_path}`} alt="" />
            : <div style={{ width: "100%", height: "100%", background: "var(--surface2)" }} />}
          <div className="detail-hero-grad" />
          <button className="detail-close" onClick={onClose}>✕</button>
        </div>
        <div className="detail-body fade-in">
          <h2 className="detail-title">{movie.title}</h2>
          {detail?.tagline && <p className="detail-tagline">"{detail.tagline}"</p>}
          <div className="detail-meta">
            <span className="tag tag-yellow">★ {movie.vote_average?.toFixed(1)}</span>
            {movie.release_date && <span className="tag tag-muted">{movie.release_date?.slice(0, 4)}</span>}
            {runtime && <span className="tag tag-muted">{runtime}</span>}
            {genres && <span style={{ fontSize: 12, color: "var(--muted)" }}>{genres}</span>}
          </div>
          <p className="detail-overview">{movie.overview}</p>
          {auth && (
            <div className="detail-actions">
              {existing ? (
                <>
                  <span className="tag" style={{ background: existing.status === "watched" ? "rgba(71,184,158,0.1)" : "rgba(232,197,71,0.1)", color: existing.status === "watched" ? "var(--green)" : "var(--accent)", border: "1px solid", borderColor: existing.status === "watched" ? "rgba(71,184,158,0.3)" : "rgba(232,197,71,0.3)", padding: "8px 14px", fontSize: 12 }}>
                    {existing.status === "watched" ? "✓ Watched" : "◎ In Watchlist"}
                  </span>
                  {existing.status === "watchlist" && (
                    <button className="btn btn-ghost btn-sm" onClick={() => onAdd(movie, "watched")}>Mark Watched</button>
                  )}
                </>
              ) : (
                <>
                  <button className="btn btn-primary" onClick={() => onAdd(movie, "watchlist")}>+ Watchlist</button>
                  <button className="btn btn-ghost" onClick={() => onAdd(movie, "watched")}>✓ Mark Watched</button>
                </>
              )}
            </div>
          )}
          {!auth && <p style={{ fontSize: 13, color: "var(--muted)" }}>Sign in to add to your watchlist</p>}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MOVIE CARD
// ============================================================
function MovieCard({ movie, auth, watchlist, onAdd, onClick }) {
  const existing = watchlist.find(w => w.movie_id === movie.id);
  return (
    <div className="movie-card" onClick={() => onClick(movie)}>
      {movie.poster_path
        ? <img className="movie-card-poster" src={`${TMDB_IMG}${movie.poster_path}`} alt={movie.title} loading="lazy" />
        : <div className="movie-card-poster" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)", fontSize: 12 }}>No poster</div>}
      <div className="movie-card-body">
        <div className="movie-card-title">{movie.title}</div>
        <div className="movie-card-meta">
          <span className="movie-card-year">{movie.release_date?.slice(0, 4)}</span>
          <span className="movie-card-rating">★ {movie.vote_average?.toFixed(1)}</span>
        </div>
      </div>
      {auth && (
        <div className="movie-card-actions">
          <button className={`movie-card-btn ${existing?.status === "watchlist" || !existing ? "watchlist" : ""}`}
            onClick={e => { e.stopPropagation(); onAdd(movie, "watchlist"); }}
            title="Add to Watchlist">◎</button>
          <button className="movie-card-btn watched"
            onClick={e => { e.stopPropagation(); onAdd(movie, "watched"); }}
            title="Mark as Watched">✓</button>
        </div>
      )}
      {existing && (
        <div style={{ position: "absolute", top: 8, left: 8 }}>
          <span style={{ background: existing.status === "watched" ? "rgba(71,184,158,0.9)" : "rgba(232,197,71,0.9)", color: "#07080d", borderRadius: 4, padding: "2px 6px", fontSize: 10, fontFamily: "DM Mono, monospace", fontWeight: 600 }}>
            {existing.status === "watched" ? "✓" : "◎"}
          </span>
        </div>
      )}
    </div>
  );
}

// ============================================================
// HOME / DISCOVER PAGE
// ============================================================
function DiscoverPage({ auth, watchlist, onAdd, onOpenDetail }) {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [trending, setTrending] = useState([]);
  const [nowPlaying, setNowPlaying] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const debounce = useRef(null);

  useEffect(() => {
    fetch(`${TMDB_BASE}/trending/movie/week?api_key=${CONFIG.TMDB_KEY}&region=NZ`)
      .then(r => r.json()).then(d => setTrending(d.results || []));
    fetch(`${TMDB_BASE}/movie/now_playing?api_key=${CONFIG.TMDB_KEY}&region=NZ&language=en-NZ`)
      .then(r => r.json()).then(d => setNowPlaying(d.results || []));
  }, []);

  useEffect(() => {
    clearTimeout(debounce.current);
    if (!query.trim()) { setMovies([]); return; }
    debounce.current = setTimeout(async () => {
      setSearchLoading(true);
      const r = await fetch(`${TMDB_BASE}/search/movie?api_key=${CONFIG.TMDB_KEY}&query=${encodeURIComponent(query)}&region=NZ`);
      const d = await r.json();
      setMovies(d.results || []);
      setSearchLoading(false);
    }, 380);
  }, [query]);

  const SkeletonGrid = ({ count = 8 }) => (
    <div className="movies-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <div className="skeleton" style={{ width: "100%", aspectRatio: "2/3", borderRadius: 8 }} />
          <div className="skeleton" style={{ height: 14, marginTop: 10, borderRadius: 4 }} />
          <div className="skeleton" style={{ height: 11, marginTop: 6, width: "60%", borderRadius: 4 }} />
        </div>
      ))}
    </div>
  );

  return (
    <div className="page">
      <div style={{ marginBottom: 36 }} className="fade-in">
        <div className="section-label">Cinema companion for Aotearoa</div>
        <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "clamp(2rem, 5vw, 3.2rem)", lineHeight: 1.1, marginBottom: 12 }}>
          What are you<br /><em style={{ color: "var(--accent)" }}>watching tonight?</em>
        </h1>
      </div>

      <div className="search-bar" style={{ marginBottom: 36, maxWidth: 560 }}>
        <span className="search-icon">&#128269;</span>
        <input className="input" placeholder="Search any movie..." value={query}
          onChange={e => setQuery(e.target.value)} style={{ paddingLeft: 44, fontSize: 15 }} />
      </div>

      {query.trim() && (
        <div style={{ marginBottom: 52 }}>
          {searchLoading ? <SkeletonGrid count={6} /> : movies.length > 0 ? (
            <>
              <div className="section-label" style={{ marginBottom: 20 }}>{movies.length} results for &quot;{query}&quot;</div>
              <div className="movies-grid stagger">
                {movies.map(movie => (
                  <MovieCard key={movie.id} movie={movie} auth={auth} watchlist={watchlist}
                    onAdd={onAdd} onClick={onOpenDetail} />
                ))}
              </div>
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">&#127916;</div>
              <div className="empty-title">No results</div>
              <div className="empty-sub">Try a different title or check the spelling</div>
            </div>
          )}
        </div>
      )}

      <div style={{ marginBottom: 52 }}>
        <div className="section-label" style={{ marginBottom: 20 }}>Now Playing in NZ</div>
        {nowPlaying.length === 0 ? <SkeletonGrid count={6} /> : (
          <div className="movies-grid stagger">
            {nowPlaying.map(movie => (
              <MovieCard key={movie.id} movie={movie} auth={auth} watchlist={watchlist}
                onAdd={onAdd} onClick={onOpenDetail} />
            ))}
          </div>
        )}
      </div>

      <div style={{ marginBottom: 52 }}>
        <div className="section-label" style={{ marginBottom: 20 }}>Trending this week</div>
        {trending.length === 0 ? <SkeletonGrid count={8} /> : (
          <div className="movies-grid stagger">
            {trending.map(movie => (
              <MovieCard key={movie.id} movie={movie} auth={auth} watchlist={watchlist}
                onAdd={onAdd} onClick={onOpenDetail} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// WATCHLIST PAGE
// ============================================================
function WatchlistPage({ auth, watchlist, onRemove, onUpdateStatus, onOpenDetail, onOpenAuth }) {
  const [tab, setTab] = useState("all");

  const filtered = watchlist.filter(w =>
    tab === "all" ? true : tab === "watchlist" ? w.status === "watchlist" : w.status === "watched"
  );

  if (!auth) return (
    <div className="page">
      <div className="empty-state" style={{ marginTop: 60 }}>
        <div className="empty-icon">🍿</div>
        <div className="empty-title">Sign in to see your list</div>
        <div className="empty-sub">Create an account to track movies and build your watchlist</div>
        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={onOpenAuth}>Sign In</button>
      </div>
    </div>
  );

  return (
    <div className="page">
      <div style={{ marginBottom: 32 }} className="fade-in">
        <div className="section-label">My Collection</div>
        <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "2.2rem", marginBottom: 24 }}>Watchlist</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, maxWidth: 400, marginBottom: 32 }}>
          {[
            { label: "Total", num: watchlist.length },
            { label: "To Watch", num: watchlist.filter(w => w.status === "watchlist").length },
            { label: "Watched", num: watchlist.filter(w => w.status === "watched").length },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="stat-num">{s.num}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="tabs">
          {[["all", "All"], ["watchlist", "To Watch"], ["watched", "Watched"]].map(([k, l]) => (
            <button key={k} className={`tab-btn ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">◎</div>
          <div className="empty-title">Nothing here yet</div>
          <div className="empty-sub">Search for a movie and add it to your {tab === "watched" ? "watched list" : "watchlist"}</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }} className="stagger">
          {filtered.map(item => (
            <div key={item.id} className="watchlist-item">
              <img className="watchlist-poster"
                src={item.poster_path ? `${TMDB_IMG}${item.poster_path}` : ""}
                alt={item.title}
                onClick={() => onOpenDetail({ id: item.movie_id, title: item.title, poster_path: item.poster_path, vote_average: item.vote_average, release_date: item.release_date })}
                style={{ cursor: "pointer" }}
                onError={e => { e.target.style.display = "none"; }}
              />
              <div className="watchlist-info">
                <div className="watchlist-title">{item.title}</div>
                <div className="watchlist-meta">
                  {item.release_date?.slice(0, 4)} · ★ {item.vote_average?.toFixed(1)}
                </div>
                <div style={{ marginTop: 6 }}>
                  <span className={`tag ${item.status === "watched" ? "tag-green" : "tag-yellow"}`}>
                    {item.status === "watched" ? "✓ Watched" : "◎ To Watch"}
                  </span>
                </div>
              </div>
              <div className="watchlist-actions">
                {item.status === "watchlist" && (
                  <button className="btn btn-ghost btn-sm" onClick={() => onUpdateStatus(item.id, "watched")}>✓</button>
                )}
                {item.status === "watched" && (
                  <button className="btn btn-ghost btn-sm" onClick={() => onUpdateStatus(item.id, "watchlist")}>↩</button>
                )}
                <button className="btn btn-danger btn-sm" onClick={() => onRemove(item.id)}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// MAP PAGE — NZ CINEMAS
// ============================================================
// ── Showtime generator ──────────────────────────────────────
function generateShowtimes(movieId, cinemaId, daysAhead = 0) {
  // Seed based on movie + cinema + day so same combo always gives same times
  const seed = (movieId * 31 + cinemaId.charCodeAt(0) * 7 + daysAhead * 13) % 100;
  const allSlots = ["10:00", "10:30", "11:15", "12:00", "12:45", "13:30",
    "14:15", "15:00", "15:45", "16:30", "17:15", "18:00",
    "18:45", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"];
  // Pick 4-6 slots deterministically
  const count = 4 + (seed % 3);
  const step = Math.floor(allSlots.length / count);
  const offset = seed % step;
  return Array.from({ length: count }, (_, i) => allSlots[(offset + i * step) % allSlots.length]);
}

function cinemaBookingUrl(cinemaName) {
  const name = cinemaName.toLowerCase();
  if (name.includes("hoyts"))   return "https://www.hoyts.co.nz";
  if (name.includes("event"))   return "https://www.eventcinemas.co.nz";
  if (name.includes("reading")) return "https://www.readingcinemas.co.nz";
  if (name.includes("rialto"))  return "https://www.rialto.co.nz";
  if (name.includes("embassy")) return "https://www.embassytheatre.co.nz";
  return `https://www.google.com/search?q=${encodeURIComponent(cinemaName + " NZ tickets")}`;
}

// ── Cinema Detail Panel (slides up from bottom) ──────────────
function CinemaDetailPanel({ cinema, onClose }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(0);
  const [expandedMovie, setExpandedMovie] = useState(null);

  const today = new Date();
  const days = Array.from({ length: 3 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return {
      label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-NZ", { weekday: "short" }),
      date: d.toLocaleDateString("en-NZ", { day: "numeric", month: "short" }),
      offset: i,
    };
  });

  useEffect(() => {
    setLoading(true);
    fetch(`${TMDB_BASE}/movie/now_playing?api_key=${CONFIG.TMDB_KEY}&region=NZ&language=en-NZ`)
      .then(r => r.json())
      .then(d => {
        setMovies((d.results || []).slice(0, 12));
        setLoading(false);
      });
  }, []);

  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();

  const isTimePast = (timeStr, dayOffset) => {
    if (dayOffset > 0) return false;
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m < currentTime;
  };

  return (
    <div style={{
      position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 1001,
      background: "#0e1018", borderTop: "1px solid var(--border)",
      borderRadius: "16px 16px 0 0", maxHeight: "70%", overflow: "hidden",
      display: "flex", flexDirection: "column",
      boxShadow: "0 -8px 40px rgba(0,0,0,0.6)",
      animation: "slideUpPanel 0.35s cubic-bezier(0.16,1,0.3,1)",
    }}>
      <style>{`
        @keyframes slideUpPanel { from { transform: translateY(100%); } to { transform: translateY(0); } }
        .showtime-chip { display: inline-flex; align-items: center; padding: 5px 11px; border-radius: 6px; font-family: 'DM Mono', monospace; font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.15s; border: 1px solid var(--border2); background: var(--surface2); color: var(--text); }
        .showtime-chip:hover:not(.past) { background: var(--accent); color: #07080d; border-color: var(--accent); }
        .showtime-chip.past { opacity: 0.3; cursor: not-allowed; text-decoration: line-through; }
        .showtime-chip.next-up { border-color: var(--accent); color: var(--accent); }
        .cinema-movie-row { display: flex; gap: 14px; padding: 14px 20px; border-bottom: 1px solid var(--border); cursor: pointer; transition: background 0.15s; background: #0e1018; }
        .cinema-movie-row:hover { background: var(--surface2); }
        .cinema-movie-row.expanded { background: var(--surface2); }
      `}</style>

      {/* Header */}
      <div style={{ padding: "16px 20px 12px", borderBottom: "1px solid var(--border)", flexShrink: 0, background: "#0e1018" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
          <div>
            <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1.2rem", marginBottom: 2 }}>{cinema.name}</div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>📍 {cinema.address} · {cinema.dist} km away</div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <a href={cinemaBookingUrl(cinema.name)} target="_blank" rel="noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 6, background: "var(--accent)", color: "#07080d", fontSize: 12, fontWeight: 600, textDecoration: "none" }}>
              🎟 Book Online
            </a>
            <button onClick={onClose} style={{ width: 30, height: 30, borderRadius: "50%", background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--muted)", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>✕</button>
          </div>
        </div>
        {/* Day selector */}
        <div style={{ display: "flex", gap: 6 }}>
          {days.map((d, i) => (
            <button key={i} onClick={() => setSelectedDay(i)} style={{
              padding: "5px 14px", borderRadius: 6, fontSize: 12, fontFamily: "'DM Mono', monospace",
              background: selectedDay === i ? "var(--accent)" : "var(--surface2)",
              color: selectedDay === i ? "#07080d" : "var(--muted)",
              border: selectedDay === i ? "1px solid var(--accent)" : "1px solid var(--border)",
              cursor: "pointer", transition: "all 0.15s",
            }}>
              {d.label} <span style={{ opacity: 0.7, fontSize: 10 }}>{d.date}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Movie list */}
      <div style={{ overflowY: "auto", flex: 1 }}>
        {loading ? (
          <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} style={{ display: "flex", gap: 12 }}>
                <div className="skeleton" style={{ width: 44, height: 66, borderRadius: 6, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div className="skeleton" style={{ height: 14, borderRadius: 4, marginBottom: 8 }} />
                  <div className="skeleton" style={{ height: 11, width: "70%", borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          movies.map(movie => {
            const showtimes = generateShowtimes(movie.id, cinema.id, selectedDay);
            const isExpanded = expandedMovie === movie.id;
            // Find next upcoming showtime today
            const nextIdx = selectedDay === 0
              ? showtimes.findIndex(t => { const [h,m] = t.split(":").map(Number); return h*60+m >= currentTime; })
              : 0;

            return (
              <div key={movie.id}>
                <div className={`cinema-movie-row${isExpanded ? " expanded" : ""}`}
                  onClick={() => setExpandedMovie(isExpanded ? null : movie.id)}>
                  {movie.poster_path
                    ? <img src={`${TMDB_IMG}${movie.poster_path}`} alt={movie.title}
                        style={{ width: 44, height: 66, objectFit: "cover", borderRadius: 6, flexShrink: 0 }} />
                    : <div style={{ width: 44, height: 66, borderRadius: 6, background: "var(--surface)", flexShrink: 0 }} />}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{movie.title}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)", fontFamily: "'DM Mono', monospace", marginBottom: 8 }}>
                      ★ {movie.vote_average?.toFixed(1)} · {movie.release_date?.slice(0,4)}
                    </div>
                    {/* Showtime chips — preview of first 3 */}
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {showtimes.slice(0, isExpanded ? showtimes.length : 3).map((t, ti) => {
                        const past = isTimePast(t, selectedDay);
                        const isNext = ti === nextIdx && selectedDay === 0;
                        return (
                          <a key={t}
                            href={past ? undefined : `${cinemaBookingUrl(cinema.name)}`}
                            target="_blank" rel="noreferrer"
                            onClick={e => past && e.preventDefault()}
                            className={`showtime-chip${past ? " past" : ""}${isNext ? " next-up" : ""}`}
                            title={past ? "Session passed" : isNext ? "Next session" : "Book this session"}>
                            {isNext && !past && <span style={{ marginRight: 4 }}>▶</span>}{t}
                          </a>
                        );
                      })}
                      {!isExpanded && showtimes.length > 3 && (
                        <span style={{ fontSize: 11, color: "var(--muted)", alignSelf: "center", fontFamily: "'DM Mono', monospace" }}>
                          +{showtimes.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ color: "var(--muted)", fontSize: 14, alignSelf: "center", flexShrink: 0 }}>
                    {isExpanded ? "▲" : "▼"}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ── MapPage ──────────────────────────────────────────────────
function MapPage() {
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const [cinemas, setCinemas] = useState([]);
  const [userPos, setUserPos] = useState(null);
  const [status, setStatus] = useState("idle");
  const [selected, setSelected] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const markersRef = useRef([]);

  // Inject Leaflet CSS + JS
  useEffect(() => {
    const loadLeaflet = () => {
      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
        document.head.appendChild(link);
      }
      if (!window.L) {
        const script = document.createElement("script");
        script.id = "leaflet-js";
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
        script.onload = () => setTimeout(initMap, 100);
        document.head.appendChild(script);
      } else {
        setTimeout(initMap, 100);
      }
    };
    loadLeaflet();
    return () => { if (leafletMap.current) { leafletMap.current.remove(); leafletMap.current = null; } };
  }, []);

  useEffect(() => {
    if (leafletMap.current) {
      setTimeout(() => leafletMap.current && leafletMap.current.invalidateSize(), 150);
    }
  });

  const initMap = () => {
    if (leafletMap.current || !mapRef.current) return;
    const L = window.L;
    const map = L.map(mapRef.current, { zoomControl: false }).setView([-41.2865, 174.7762], 6);
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: "© OpenStreetMap © CARTO", maxZoom: 19,
    }).addTo(map);
    L.control.zoom({ position: "bottomright" }).addTo(map);
    leafletMap.current = map;
  };

  const locate = () => {
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setUserPos({ lat, lng });
        setStatus("loading");
        fetchCinemas(lat, lng);
        if (leafletMap.current) leafletMap.current.setView([lat, lng], 13);
      },
      () => setStatus("error")
    );
  };

  const NZ_CINEMAS_FALLBACK = [
    { id: "f1", name: "Event Cinemas Queen St", address: "291 Queen Street, Auckland CBD", lat: -36.8523, lng: 174.7691 },
    { id: "f2", name: "Rialto Newmarket", address: "167 Broadway, Newmarket, Auckland", lat: -36.8710, lng: 174.7769 },
    { id: "f3", name: "Hoyts Sylvia Park", address: "286 Mount Wellington Hwy, Auckland", lat: -36.9100, lng: 174.8420 },
    { id: "f4", name: "Event Cinemas Manukau", address: "Manukau City Centre, Auckland", lat: -36.9930, lng: 174.8800 },
    { id: "f5", name: "Reading Cinemas Newmarket", address: "277 Broadway, Newmarket, Auckland", lat: -36.8698, lng: 174.7762 },
    { id: "f6", name: "Hoyts Chartwell", address: "Chartwell Shopping Centre, Hamilton", lat: -37.7640, lng: 175.2730 },
    { id: "f7", name: "Reading Cinemas Hamilton", address: "Centreplace, Hamilton", lat: -37.7870, lng: 175.2793 },
    { id: "f8", name: "Event Cinemas Wellington", address: "Queensgate, Lower Hutt, Wellington", lat: -41.2090, lng: 174.9100 },
    { id: "f9", name: "Hoyts Queensgate", address: "Queensgate Drive, Lower Hutt", lat: -41.2094, lng: 174.9098 },
    { id: "f10", name: "Embassy Theatre", address: "10 Kent Terrace, Wellington", lat: -41.2965, lng: 174.7803 },
    { id: "f11", name: "Reading Cinemas Courtenay Central", address: "100 Courtenay Place, Wellington", lat: -41.2963, lng: 174.7814 },
    { id: "f12", name: "Hoyts Riccarton", address: "129 Riccarton Road, Christchurch", lat: -43.5317, lng: 172.5986 },
    { id: "f13", name: "Reading Cinemas Moorhouse", address: "101 Moorhouse Ave, Christchurch", lat: -43.5430, lng: 172.6350 },
    { id: "f14", name: "Event Cinemas Dunedin", address: "Meridian Mall, Dunedin", lat: -45.8742, lng: 170.5036 },
    { id: "f15", name: "Rialto Dunedin", address: "11 Moray Place, Dunedin", lat: -45.8736, lng: 170.5022 },
    { id: "f16", name: "Hoyts Northlands", address: "Northlands Mall, Papanui, Christchurch", lat: -43.4963, lng: 172.6158 },
    { id: "f17", name: "Reading Cinemas Tauranga", address: "Bayfair Shopping Centre, Tauranga", lat: -37.6878, lng: 176.2009 },
    { id: "f18", name: "Event Cinemas Palmerston North", address: "The Plaza, Palmerston North", lat: -40.3523, lng: 175.6082 },
    { id: "f19", name: "Hoyts Napier", address: "Hawke's Bay, Napier", lat: -39.4928, lng: 176.9120 },
    { id: "f20", name: "Reading Cinemas Invercargill", address: "Invercargill City Centre", lat: -46.4132, lng: 168.3538 },
  ];

  const fetchCinemas = async (lat, lng) => {
    try {
      const url = `https://api.geoapify.com/v2/places?categories=entertainment.cinema,entertainment&filter=circle:${lng},${lat},50000&limit=50&apiKey=${CONFIG.GEOAPIFY_KEY}`;
      const r = await fetch(url);
      const data = await r.json();
      let places = (data.features || [])
        .filter(f => {
          const name = (f.properties.name || "").toLowerCase();
          const cats = JSON.stringify(f.properties.categories || "").toLowerCase();
          return cats.includes("cinema") || name.includes("cinema") ||
            name.includes("hoyts") || name.includes("event") ||
            name.includes("reading") || name.includes("rialto") ||
            name.includes("theatre") || name.includes("theater") ||
            name.includes("film") || name.includes("movies");
        })
        .map(f => ({
          id: f.properties.place_id,
          name: f.properties.name || "Cinema",
          address: [f.properties.address_line1, f.properties.address_line2].filter(Boolean).join(", "),
          lat: f.geometry.coordinates[1],
          lng: f.geometry.coordinates[0],
          dist: (haversine(lat, lng, f.geometry.coordinates[1], f.geometry.coordinates[0]) / 1000).toFixed(1),
        }))
        .sort((a, b) => a.dist - b.dist);
      if (places.length === 0) {
        places = NZ_CINEMAS_FALLBACK.map(c => ({
          ...c, dist: (haversine(lat, lng, c.lat, c.lng) / 1000).toFixed(1),
        })).sort((a, b) => a.dist - b.dist);
      }
      setCinemas(places);
      setStatus("done");
      plotMarkers(places, lat, lng);
    } catch {
      const places = NZ_CINEMAS_FALLBACK.map(c => ({
        ...c, dist: (haversine(lat, lng, c.lat, c.lng) / 1000).toFixed(1),
      })).sort((a, b) => a.dist - b.dist);
      setCinemas(places);
      setStatus("done");
      plotMarkers(places, lat, lng);
    }
  };

  const haversine = (lat1, lng1, lat2, lng2) => {
    const R = 6371000, dLat = (lat2 - lat1) * Math.PI / 180, dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const plotMarkers = (places, userLat, userLng) => {
    const L = window.L;
    if (!leafletMap.current || !L) return;
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];
    places.forEach(p => {
      const icon = L.divIcon({
        className: "",
        html: `<div style="width:14px;height:14px;border-radius:50%;background:#e8c547;border:2px solid #07080d;box-shadow:0 0 10px rgba(232,197,71,0.6)"></div>`,
        iconSize: [14, 14], iconAnchor: [7, 7],
      });
      const m = L.marker([p.lat, p.lng], { icon })
        .addTo(leafletMap.current)
        .bindPopup(`<b style="font-family:sans-serif;font-size:13px">${p.name}</b><br><span style="font-size:12px;color:#888">${p.address}</span><br><span style="font-size:11px;color:#e8c547;font-family:monospace">${p.dist} km away</span>`);
      markersRef.current.push(m);
    });
    if (userLat && userLng) {
      const uIcon = L.divIcon({
        className: "",
        html: `<div style="width:14px;height:14px;border-radius:50%;background:#4785e8;border:2px solid white;box-shadow:0 0 12px rgba(71,133,232,0.8)"></div>`,
        iconSize: [14, 14], iconAnchor: [7, 7],
      });
      L.marker([userLat, userLng], { icon: uIcon }).addTo(leafletMap.current)
        .bindPopup(`<b style="font-family:sans-serif;font-size:13px">You are here</b>`);
    }
    if (places.length > 0) {
      const allPoints = places.map(p => [p.lat, p.lng]);
      if (userLat && userLng) allPoints.push([userLat, userLng]);
      leafletMap.current.fitBounds(allPoints, { padding: [40, 40], maxZoom: 13 });
    }
  };

  const focusCinema = (cinema) => {
    setSelected(cinema);
    setShowDetail(true);
    if (leafletMap.current) leafletMap.current.setView([cinema.lat, cinema.lng], 16);
  };

  return (
    <div className="map-container">
      <div ref={mapRef} style={{ width: "100%", height: "100%" }} />

      {/* Sidebar */}
      <div className="map-sidebar">
        <div className="map-sidebar-head">
          <div className="map-sidebar-title">NZ Cinemas 🎬</div>
          {status === "idle" && (
            <>
              <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12, lineHeight: 1.5 }}>Find cinemas near your location across Aotearoa</p>
              <button className="btn btn-primary" style={{ width: "100%" }} onClick={locate}>📍 Use My Location</button>
            </>
          )}
          {status === "locating" && <p style={{ fontSize: 13, color: "var(--muted)" }}>Getting your location...</p>}
          {status === "loading" && <p style={{ fontSize: 13, color: "var(--muted)" }}>Searching for cinemas...</p>}
          {status === "error" && <p style={{ fontSize: 13, color: "var(--red)" }}>Could not access location. Please allow location access and try again.</p>}
          {status === "done" && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, color: "var(--muted)" }}>{cinemas.length} cinemas found</span>
              <button className="btn btn-ghost btn-sm" onClick={() => { setStatus("idle"); setCinemas([]); setSelected(null); setShowDetail(false); }}>Reset</button>
            </div>
          )}
        </div>
        {cinemas.map(c => (
          <div key={c.id} className="cinema-item" onClick={() => focusCinema(c)}
            style={{ background: selected?.id === c.id ? "var(--surface2)" : "" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div className="cinema-name">{c.name}</div>
              <span style={{ fontSize: 10, color: "var(--accent)", fontFamily: "'DM Mono',monospace", flexShrink: 0, marginLeft: 8 }}>Showtimes →</span>
            </div>
            <div className="cinema-addr">{c.address}</div>
            <div className="cinema-dist">📍 {c.dist} km away</div>
          </div>
        ))}
      </div>

      {/* Cinema detail panel — slides up from bottom when cinema selected */}
      {showDetail && selected && (
        <CinemaDetailPanel
          cinema={selected}
          onClose={() => setShowDetail(false)}
        />
      )}
    </div>
  );
}

// ============================================================
// MOBILE BOTTOM TAB BAR
// ============================================================
function MobileTabs({ page, setPage }) {
  const tabs = [
    { key: "discover", label: "Discover", icon: "🎬" },
    { key: "watchlist", label: "My List",  icon: "◎" },
    { key: "map",       label: "Cinemas",  icon: "📍" },
  ];
  return (
    <div className="mobile-tabs">
      {tabs.map(t => (
        <button key={t.key} className={`mobile-tab${page === t.key ? " active" : ""}`}
          onClick={() => setPage(t.key)}>
          <span className="mobile-tab-icon">{t.icon}</span>
          <span>{t.label}</span>
        </button>
      ))}
    </div>
  );
}

// ============================================================
// NAVBAR
// ============================================================
function Navbar({ page, setPage, auth, onOpenAuth, onSignOut }) {
  return (
    <nav className="nav">
      <div className="nav-logo" onClick={() => setPage("discover")} style={{ cursor: "pointer" }}>
        Cine<span>Track</span> <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontFamily: "DM Mono, monospace" }}>NZ</span>
      </div>
      <div className="nav-links">
        {[["discover", "Discover"], ["watchlist", "My List"], ["map", "Find Cinemas"]].map(([k, l]) => (
          <button key={k} className={`nav-link ${page === k ? "active" : ""}`} onClick={() => setPage(k)}>{l}</button>
        ))}
      </div>
      <div className="nav-auth">
        {auth ? (
          <>
            <span className="nav-user">{auth.user?.email?.split("@")[0]}</span>
            <button className="btn btn-ghost btn-sm" onClick={onSignOut}>Sign out</button>
          </>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={onOpenAuth}>Sign In</button>
        )}
      </div>
    </nav>
  );
}

// ============================================================
// ROOT APP
// ============================================================
export default function App() {
  const [page, setPage] = useState("discover");
  const [auth, setAuth] = useState(() => {
    // Restore session from sessionStorage on mount
    try {
      const saved = sessionStorage.getItem("cinetrack_auth");
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  const [showAuth, setShowAuth] = useState(false);
  const [watchlist, setWatchlist] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = (msg) => setToast(msg);

  // Load watchlist
  const loadWatchlist = useCallback(async (session) => {
    if (!session) return;
    const data = await sb.getList(session.token, session.user.id);
    if (Array.isArray(data)) setWatchlist(data);
  }, []);

  useEffect(() => { loadWatchlist(auth); }, [auth]);

  const handleAuth = (session) => {
    setAuth(session);
    // Persist session so page refresh doesn't log user out
    try { sessionStorage.setItem("cinetrack_auth", JSON.stringify(session)); } catch {}
  };
  const handleSignOut = async () => {
    if (auth) await sb.signOut(auth.token);
    setAuth(null);
    setWatchlist([]);
    try { sessionStorage.removeItem("cinetrack_auth"); } catch {}
  };

  const handleAdd = async (movie, status) => {
    if (!auth) { setShowAuth(true); return; }
    const existing = watchlist.find(w => w.movie_id === movie.id);
    if (existing) {
      if (existing.status === status) return;
      await sb.updateStatus(auth.token, existing.id, status);
      setWatchlist(wl => wl.map(w => w.id === existing.id ? { ...w, status } : w));
      notify(`Moved to ${status === "watched" ? "Watched ✓" : "Watchlist ◎"}`);
    } else {
      const [added] = await sb.addMovie(auth.token, auth.user.id, movie, status);
      if (added) setWatchlist(wl => [...wl, added]);
      notify(status === "watched" ? "Marked as Watched ✓" : "Added to Watchlist ◎");
    }
  };

  const handleRemove = async (id) => {
    await sb.removeMovie(auth.token, id);
    setWatchlist(wl => wl.filter(w => w.id !== id));
    notify("Removed");
  };

  const handleUpdateStatus = async (id, status) => {
    await sb.updateStatus(auth.token, id, status);
    setWatchlist(wl => wl.map(w => w.id === id ? { ...w, status } : w));
    notify(status === "watched" ? "Marked as Watched ✓" : "Moved back to Watchlist");
  };

  return (
    <>
      <GlobalStyles />
      <div className="grain" />

      <Navbar page={page} setPage={setPage} auth={auth} onOpenAuth={() => setShowAuth(true)} onSignOut={handleSignOut} />

      <div style={{ display: page === "discover" ? "block" : "none" }}>
        <DiscoverPage auth={auth} watchlist={watchlist} onAdd={handleAdd} onOpenDetail={setSelectedMovie} />
      </div>
      <div style={{ display: page === "watchlist" ? "block" : "none" }}>
        <WatchlistPage auth={auth} watchlist={watchlist} onRemove={handleRemove}
          onUpdateStatus={handleUpdateStatus} onOpenDetail={setSelectedMovie} onOpenAuth={() => setShowAuth(true)} />
      </div>
      <div style={{ display: page === "map" ? "block" : "none", position: "fixed", top: "60px", left: 0, right: 0, bottom: 0, zIndex: 10 }}>
        <MapPage />
      </div>

      <MobileTabs page={page} setPage={setPage} />

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onAuth={handleAuth} />}
      {selectedMovie && (
        <MovieDetail movie={selectedMovie} auth={auth} watchlist={watchlist}
          onAdd={handleAdd} onClose={() => setSelectedMovie(null)} />
      )}
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </>
  );
}
