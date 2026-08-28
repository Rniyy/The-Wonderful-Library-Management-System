:root {
  /* soft, muted light palette — no harsh brights, no dark background */
  --bg: #EEF1EC;
  --surface: #FFFFFF;
  --surface-alt: #F6F8F4;
  --border: #E1E6DC;
  --border-strong: #CBD2C4;
  --text: #333A34;
  --text-muted: #737C71;
  --text-faint: #9AA396;

  --accent: #6E8C7A;
  --accent-dark: #4F6B5A;
  --accent-soft: #E1EAE3;

  --warm: #C08560;
  --warm-dark: #9C6644;
  --warm-soft: #F2E3D9;

  --amber-dark: #B08239;
  --amber-soft: #F3E8D3;

  --danger: #C07158;
  --danger-dark: #A25640;
  --danger-soft: #F3DFD8;

  /* fixed regardless of theme — used where the color must never flip (e.g. the toast) */
  --ink-fixed: #333A34;
  --danger-dark-fixed: #A25640;

  --radius: 14px;
  --radius-sm: 9px;
  --shadow-sm: 0 1px 2px rgba(40,44,38,0.05), 0 2px 5px rgba(40,44,38,0.05);
  --shadow-md: 0 3px 8px rgba(40,44,38,0.06), 0 10px 22px rgba(40,44,38,0.07);

  --font-display: "Fraunces", Georgia, serif;
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: "IBM Plex Mono", "Courier New", monospace;
}

/* -------------------- dark mode -------------------- */
[data-theme="dark"] {
  --bg: #1C221E;
  --surface: #262E28;
  --surface-alt: #2E372F;
  --border: #3A443C;
  --border-strong: #4C584D;
  --text: #E5E8E1;
  --text-muted: #A6B0A2;
  --text-faint: #77826F;

  --accent: #7FAA8F;
  --accent-dark: #A9CBB4;
  --accent-soft: #2C3B31;

  --warm: #D19B76;
  --warm-dark: #E7BFA0;
  --warm-soft: #3A2E24;

  --amber-dark: #E0BE84;
  --amber-soft: #3A3122;

  --danger: #D68972;
  --danger-dark: #EBB09E;
  --danger-soft: #3D2620;

  --shadow-sm: 0 1px 2px rgba(0,0,0,0.3), 0 2px 5px rgba(0,0,0,0.25);
  --shadow-md: 0 3px 8px rgba(0,0,0,0.35), 0 10px 22px rgba(0,0,0,0.4);
}

* { box-sizing: border-box; }

html { scroll-behavior: smooth; }

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  transition: background 0.2s ease, color 0.2s ease;
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: 1.55;
  min-height: 100vh;
}

@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}

/* -------------------- leaderboard -------------------- */
.leaderboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}
.leaderboard-column {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  padding: 20px 20px 16px;
}
.leaderboard-heading {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.1rem;
  margin: 0 0 14px;
  color: var(--text);
}
.leaderboard-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.leaderboard-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 10px;
  border-radius: var(--radius-sm);
  background: var(--surface-alt);
}
.leaderboard-rank {
  flex: none;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 11px;
  font-weight: 700;
  background: var(--border);
  color: var(--text-muted);
}
.leaderboard-item.rank-1 .leaderboard-rank { background: #E8CC7A; color: #6B531C; }
.leaderboard-item.rank-2 .leaderboard-rank { background: #D3D8CE; color: #565E52; }
.leaderboard-item.rank-3 .leaderboard-rank { background: #E0B892; color: #6B4423; }
.leaderboard-name {
  flex: 1;
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.leaderboard-count {
  flex: none;
  font-size: 11px;
  font-weight: 600;
  color: var(--accent-dark);
  background: var(--accent-soft);
  padding: 2px 9px;
  border-radius: 999px;
}

/* -------------------- analytics -------------------- */
.analytics-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  padding: 20px 22px 16px;
}
.analytics-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}
.analytics-legend {
  display: flex;
  gap: 16px;
}
.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-muted);
}
.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}
.legend-dot--issue { background: var(--warm-dark); }
.legend-dot--return { background: var(--accent-dark); }
.analytics-svg { width: 100%; height: auto; display: block; }
.analytics-axis-line { stroke: var(--border-strong); stroke-width: 1; }
.analytics-axis-label {
  font-family: var(--font-sans);
  font-size: 9px;
  fill: var(--text-faint);
}
.analytics-bar-group rect { transition: opacity 0.15s ease; }
.analytics-bar-group:hover rect { opacity: 0.75; }

/* -------------------- branch breakdown -------------------- */
.branch-breakdown {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 9px;
}
.branch-chip {
  font-size: 10.5px;
  color: var(--text-muted);
  background: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 3px 9px;
}

/* -------------------- barcode scanning -------------------- */
.input-with-scan {
  display: flex;
  align-items: center;
  gap: 6px;
}
.input-with-scan input { flex: 1; }
.scan-btn {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface-alt);
  color: var(--text-muted);
  cursor: pointer;
}
.scan-btn:hover { background: var(--accent-soft); color: var(--accent-dark); border-color: var(--accent); }

.scanner-overlay {
  position: fixed;
  inset: 0;
  display: none;
  align-items: center;
  justify-content: center;
  background: rgba(51, 58, 52, 0.7);
  z-index: 1300;
  padding: 20px;
}
.scanner-overlay.is-visible { display: flex; }
.scanner-card {
  width: 100%;
  max-width: 360px;
  background: var(--surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow-md);
  padding: 20px;
  text-align: center;
}
.scanner-title {
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 13px;
  color: var(--text);
  margin: 0 0 14px;
}
.scanner-video-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: #1a1a1a;
  margin-bottom: 12px;
}
.scanner-video-wrap video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.scanner-reticle {
  position: absolute;
  inset: 20%;
  border: 2px solid rgba(255, 255, 255, 0.75);
  border-radius: 8px;
  pointer-events: none;
}
.scanner-status {
  font-family: var(--font-sans);
  font-size: 12.5px;
  color: var(--text-muted);
  min-height: 1.2em;
  margin: 0 0 14px;
}

/* -------------------- staff login -------------------- */
.login-overlay {
  position: fixed;
  inset: 0;
  display: none;
  align-items: center;
  justify-content: center;
  background: rgba(51, 58, 52, 0.55);
  backdrop-filter: blur(2px);
  z-index: 1200;
  padding: 20px;
}
.login-overlay.is-visible { display: flex; }
.login-card {
  width: 100%;
  max-width: 320px;
  background: var(--surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow-md);
  padding: 30px 26px 26px;
  text-align: center;
}
.login-card h2 {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.6rem;
  margin: 4px 0 20px;
  color: var(--text);
}
.login-card label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-faint);
  text-align: left;
  margin-bottom: 16px;
}
.login-card input {
  font-family: var(--font-sans);
  font-size: 14px;
  padding: 10px 13px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface-alt);
  color: var(--text);
}
.login-card input:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.login-card .stamp-button { width: 100%; }
.login-card .form-error { text-align: center; }

.signed-in-as {
  margin: 14px 0 0;
  font-family: var(--font-sans);
  font-size: 11.5px;
  color: var(--text-faint);
}
.logout-button {
  margin-top: 2px;
  font-family: var(--font-sans);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-faint);
  background: none;
  border: none;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.logout-button:hover { color: var(--text-muted); }

.you-tag {
  display: inline-block;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--accent-dark);
  background: var(--accent-soft);
  border-radius: 999px;
  padding: 1px 7px;
  vertical-align: middle;
  margin-left: 4px;
}

.staff-edit-form {
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.staff-edit-form label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-faint);
}
.staff-edit-form input {
  font-family: var(--font-sans);
  font-size: 13px;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface-alt);
  color: var(--text);
}
.staff-edit-form input:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.staff-edit-form .form-error { margin: 0; }
.staff-edit-form select {
  font-family: var(--font-sans);
  font-size: 13px;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface-alt);
  color: var(--text);
}

.role-badge {
  display: inline-block;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  border-radius: 999px;
  padding: 1px 8px;
  margin-right: 6px;
  vertical-align: middle;
}
.role-badge--admin { background: var(--amber-soft); color: var(--amber-dark); }
.role-badge--staff { background: var(--surface-alt); color: var(--text-faint); border: 1px solid var(--border); }

/* -------------------- theme toggle -------------------- */
.theme-toggle {
  position: fixed;
  top: 18px;
  right: 18px;
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
  cursor: pointer;
  box-shadow: var(--shadow-sm);
}
.theme-toggle:hover { color: var(--accent-dark); border-color: var(--accent); }
.theme-toggle .icon-moon { display: none; }
[data-theme="dark"] .theme-toggle .icon-sun { display: none; }
[data-theme="dark"] .theme-toggle .icon-moon { display: block; }

/* -------------------- decorative rail (removed in the clean layout) -------------------- */
.drawer-rail { display: none; }

/* -------------------- masthead -------------------- */
.masthead {
  padding: 56px 24px 28px;
  text-align: center;
}
.masthead-inner { max-width: 720px; margin: 0 auto; }
.eyebrow {
  font-family: var(--font-sans);
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-size: 11px;
  color: var(--accent-dark);
  margin: 0 0 14px;
}
.masthead h1 {
  font-family: var(--font-display);
  font-optical-sizing: auto;
  font-weight: 600;
  font-size: clamp(2.4rem, 5.5vw, 3.6rem);
  margin: 0;
  color: var(--text);
  letter-spacing: -0.01em;
}
.tagline {
  font-family: var(--font-sans);
  color: var(--text-muted);
  margin: 12px 0 0;
  font-size: 14.5px;
}

/* -------------------- nav (segmented pill tabs) -------------------- */
.drawer-nav {
  display: flex;
  width: fit-content;
  gap: 2px;
  margin: 8px auto 0;
  padding: 4px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 999px;
  box-shadow: var(--shadow-sm);
  max-width: calc(100% - 32px);
  overflow-x: auto;
}
.drawer-tab {
  cursor: pointer;
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 13px;
  letter-spacing: 0.01em;
  padding: 10px 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 999px;
  transition: background 0.15s ease, color 0.15s ease;
  white-space: nowrap;
}
.drawer-tab:hover { color: var(--text); background: var(--surface-alt); }
.drawer-tab.is-active {
  background: var(--accent-soft);
  color: var(--accent-dark);
}
.drawer-count {
  font-size: 11px;
  background: rgba(51, 58, 52, 0.08);
  padding: 1px 7px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}
.drawer-tab.is-active .drawer-count { background: rgba(79, 107, 90, 0.15); }

/* -------------------- stats strip -------------------- */
.stats-strip {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  max-width: 820px;
  margin: 24px auto 0;
  padding: 0 16px;
}
.stat {
  flex: 1 1 130px;
  text-align: center;
  padding: 14px 10px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-sm);
}
.stat.stat--fines .stat-value { color: var(--danger-dark); }
.stat-value {
  display: block;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.55rem;
  color: var(--accent-dark);
  font-variant-numeric: tabular-nums;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.stat-value.is-bumped { transform: scale(1.2); }
.stat-label {
  display: block;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--text-faint);
  margin-top: 3px;
}

/* -------------------- search row -------------------- */
.search-row { margin-bottom: 16px; display: flex; gap: 10px; flex-wrap: wrap; }
.search-row input {
  flex: 1 1 220px;
  font-family: var(--font-sans);
  font-size: 13.5px;
  padding: 11px 16px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
}
.search-row input::placeholder { color: var(--text-faint); }
.search-row input:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.search-row select {
  flex: 0 1 180px;
  font-family: var(--font-sans);
  font-size: 13px;
  padding: 10px 14px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
}
.search-row select:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }

.category-chip {
  display: inline-block;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--text-muted);
  background: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 2px 9px;
  margin: 4px 0 8px;
}

/* -------------------- stage / panels -------------------- */
.stage {
  max-width: 960px;
  margin: 0 auto;
  padding: 32px 24px 100px;
}
.panel { display: none; }
.panel.is-active { display: block; animation: rise 0.25s ease; }
@keyframes rise {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

/* -------------------- entry forms -------------------- */
.entry-form {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  padding: 22px 24px 20px;
  margin-bottom: 28px;
}
.entry-form h2 {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.2rem;
  margin: 0 0 16px;
  color: var(--text);
}
.field-row {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: end;
}
.field-row label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-faint);
  flex: 1 1 180px;
}
.field-row input {
  font-family: var(--font-sans);
  font-size: 14px;
  padding: 10px 13px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface-alt);
  color: var(--text);
}
.field-row input:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
  background: var(--surface);
}
.button-pair { display: flex; gap: 10px; flex: 1 1 220px; }
.copies-field { flex: 0 1 90px; }
.branch-field { flex: 0 1 160px; }
.branch-field select {
  font-family: var(--font-sans);
  font-size: 14px;
  padding: 10px 13px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface-alt);
  color: var(--text);
  width: 100%;
}
.branch-field select:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }

.cover-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-faint);
  flex: 1 1 220px;
}
.cover-field input[type="file"] {
  font-family: var(--font-sans);
  font-size: 12px;
  color: var(--text-muted);
  padding: 6px 0;
}
.cover-preview {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 0 0 auto;
}
.cover-preview img {
  width: 44px;
  height: 60px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid var(--border);
  overflow: hidden;
  color: transparent; /* hide alt text if the image fails to load */
  background: var(--surface-alt);
}
.cover-preview .cover-error {
  font-family: var(--font-sans);
  font-size: 11px;
  color: var(--danger-dark);
  max-width: 160px;
}
.cover-preview button {
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 11px;
  background: none;
  border: 1px solid var(--border-strong);
  color: var(--text-muted);
  border-radius: var(--radius-sm);
  padding: 6px 10px;
  cursor: pointer;
}
.cover-preview button:hover { background: var(--surface-alt); color: var(--text); }

.stamp-button {
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 13px;
  letter-spacing: 0.01em;
  padding: 11px 20px;
  border-radius: 999px;
  border: 1.5px solid var(--accent);
  background: var(--accent);
  color: #FFFFFF;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.1s ease, background 0.15s ease, border-color 0.15s ease;
}
.stamp-button:hover { background: var(--accent-dark); border-color: var(--accent-dark); }
.stamp-button:active { transform: scale(0.97); }
.stamp-button--ghost {
  background: transparent;
  color: var(--warm-dark);
  border-color: var(--warm);
}
.stamp-button--ghost:hover { background: var(--warm-soft); }
.stamp-button--hold {
  background: transparent;
  color: var(--amber-dark);
  border-color: #D1AE64;
}
.stamp-button--hold:hover { background: var(--amber-soft); }
.stamp-button--renew {
  background: transparent;
  color: var(--accent-dark);
  border-color: var(--accent);
}
.stamp-button--renew:hover { background: var(--accent-soft); }
.stamp-button:focus-visible { outline: 2px solid var(--accent-dark); outline-offset: 2px; }

.form-error {
  color: var(--danger-dark);
  font-size: 12.5px;
  margin: 12px 0 0;
  min-height: 1em;
}

/* -------------------- index cards -------------------- */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 16px;
}
.index-card {
  position: relative;
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px 18px 18px;
  box-shadow: var(--shadow-sm);
  font-family: var(--font-sans);
  overflow: hidden;
  opacity: 0;
  animation: card-in 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}
.index-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
}
.index-card .spine {
  position: absolute;
  top: 0; left: 0; right: 0;
  width: auto;
  height: 4px;
  border-radius: var(--radius) var(--radius) 0 0;
}
.index-card .card-cover {
  margin: -20px -18px 14px;
  height: 120px;
  overflow: hidden;
}
.index-card .card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
@keyframes card-in {
  from { opacity: 0; transform: translateY(10px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.index-card .card-id {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--text-faint);
  letter-spacing: 0.06em;
  margin: 6px 0 8px;
}
.index-card h3 {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.08rem;
  margin: 0 0 4px;
  line-height: 1.28;
  color: var(--text);
}
.index-card .card-sub {
  font-size: 12.5px;
  color: var(--text-muted);
  margin: 0 0 12px;
}
.status-stamp {
  display: inline-flex;
  align-items: center;
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 10.5px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 4px 10px;
  border-radius: 999px;
}
.status-stamp.available { background: var(--accent-soft); color: var(--accent-dark); }
.status-stamp.issued { background: var(--warm-soft); color: var(--warm-dark); }
.status-stamp.reserved { background: var(--amber-soft); color: var(--amber-dark); }

/* -------------------- hold queue -------------------- */
.hold-list { margin-top: 12px; }
.hold-list-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-faint);
  margin: 0 0 6px;
}
.hold-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  color: var(--text-muted);
  background: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 3px 6px 3px 10px;
  margin: 0 5px 5px 0;
}
.hold-chip button {
  border: none;
  background: none;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 13px;
  line-height: 1;
  padding: 2px 3px;
}
.hold-chip button:hover { color: var(--danger-dark); }

/* -------------------- due date badge & progress -------------------- */
.due-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
  margin-top: 10px;
}
.due-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  flex: none;
}
.due-badge.due-ok { color: var(--text-muted); }
.due-badge.due-soon { color: var(--amber-dark); }
.due-badge.due-late { color: var(--danger-dark); }
.due-badge.due-late .due-dot { animation: dot-pulse 1.2s ease-in-out infinite; }
@keyframes dot-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(1.4); }
}

.due-progress {
  height: 4px;
  border-radius: 2px;
  background: var(--border);
  margin-top: 7px;
  overflow: hidden;
}
.due-progress-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.3s ease;
}
.due-progress-fill.due-ok { background: var(--accent); }
.due-progress-fill.due-soon { background: var(--amber-dark); }
.due-progress-fill.due-late { background: var(--danger); }

.index-card.is-overdue {
  animation: card-in 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards, overdue-glow 2.4s ease-in-out infinite;
}
@keyframes overdue-glow {
  0%, 100% { box-shadow: var(--shadow-sm), 0 0 0 rgba(192,113,88,0); }
  50% { box-shadow: var(--shadow-sm), 0 0 0 3px rgba(192,113,88,0.16); }
}

.late-tag {
  display: inline-block;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--danger-dark);
  background: var(--danger-soft);
  border-radius: 999px;
  padding: 2px 8px;
}

.card-actions {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}
.card-actions button {
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 11px;
  letter-spacing: 0.02em;
  background: none;
  border: 1px solid var(--border-strong);
  color: var(--text-muted);
  border-radius: var(--radius-sm);
  padding: 6px 10px;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.card-actions button:hover { background: var(--surface-alt); color: var(--text); }
.card-actions button.card-actions--renew {
  border-color: var(--accent);
  color: var(--accent-dark);
}
.card-actions button.card-actions--renew:hover { background: var(--accent-soft); }

/* -------------------- reminders -------------------- */
/* -------------------- backup & restore -------------------- */
.backup-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  padding: 18px 20px 16px;
  margin-top: 20px;
}
.backup-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 10px;
}
.restore-upload {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-faint);
}
.restore-upload input[type="file"] {
  font-family: var(--font-sans);
  font-size: 12px;
  color: var(--text-muted);
}
.backup-status {
  font-size: 12.5px;
  color: var(--accent-dark);
  margin: 10px 0 0;
  min-height: 1em;
}

.reminders-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  padding: 18px 20px 16px;
  margin-bottom: 20px;
}
.reminders-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 8px;
}
.reminders-status {
  font-size: 12.5px;
  color: var(--text-muted);
  margin: 0 0 10px;
}
.reminders-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 220px;
  overflow-y: auto;
}
.reminder-item {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 12.5px;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  background: var(--surface-alt);
}
.reminder-kind {
  flex: none;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 999px;
}
.reminder-kind--overdue { background: var(--danger-soft); color: var(--danger-dark); }
.reminder-kind--due_soon { background: var(--amber-soft); color: var(--amber-dark); }
.reminder-text { flex: 1; color: var(--text); min-width: 160px; }
.reminder-email { flex: none; color: var(--text-faint); }

/* -------------------- ledger table -------------------- */
.ledger-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.ledger-heading {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.1rem;
  color: var(--text);
  margin: 0;
}
.export-button {
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 12px;
  letter-spacing: 0.02em;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  color: var(--text-muted);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.export-button:hover {
  background: var(--accent-soft);
  color: var(--accent-dark);
  border-color: var(--accent);
}

.ledger {
  width: 100%;
  border-collapse: collapse;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  font-size: 13px;
}
.ledger thead th {
  text-align: left;
  font-family: var(--font-sans);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--text-faint);
  background: var(--surface-alt);
  padding: 12px 14px;
  border-bottom: 1px solid var(--border);
}
.ledger tbody td {
  padding: 11px 14px;
  border-bottom: 1px solid var(--border);
  color: var(--text);
}
.ledger tbody tr:last-child td { border-bottom: none; }
.ledger tbody tr:hover td { background: var(--surface-alt); }
.ledger .type-issue { color: var(--warm-dark); font-weight: 600; }
.ledger .type-return { color: var(--accent-dark); font-weight: 600; }
.ledger .type-renew { color: var(--amber-dark); font-weight: 600; }

/* -------------------- empty state -------------------- */
.empty-note {
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
  padding: 30px 12px;
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius);
  background: var(--surface-alt);
}

/* -------------------- toast -------------------- */
.toast {
  position: fixed;
  bottom: 22px;
  left: 50%;
  transform: translateX(-50%) translateY(20px);
  background: var(--ink-fixed);
  color: #FFFFFF;
  font-family: var(--font-sans);
  font-weight: 500;
  font-size: 13px;
  padding: 11px 20px;
  border-radius: 999px;
  box-shadow: var(--shadow-md);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.toast.is-visible { opacity: 1; transform: translateX(-50%) translateY(0); }
.toast.is-error { background: var(--danger-dark-fixed); }

/* -------------------- stamp slam overlay -------------------- */
.stamp-overlay {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 999;
  opacity: 0;
  background: rgba(238, 241, 236, 0);
  transition: background 0.3s ease;
}
.stamp-overlay.is-playing { opacity: 1; background: rgba(238, 241, 236, 0.6); }
.stamp-mark {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: clamp(2.6rem, 10vw, 6rem);
  letter-spacing: 0.03em;
  padding: 14px 44px;
  background: var(--surface);
  border: 4px solid currentColor;
  border-radius: 16px;
  transform: scale(3) rotate(-6deg);
  opacity: 0;
  box-shadow: var(--shadow-md);
}
.stamp-mark.type-issue { color: var(--warm-dark); }
.stamp-mark.type-return { color: var(--accent-dark); }
.stamp-overlay.is-playing .stamp-mark {
  animation: stamp-slam 0.55s cubic-bezier(0.2, 0.9, 0.3, 1.2) forwards;
}
@keyframes stamp-slam {
  0%   { transform: scale(3.4) rotate(-8deg); opacity: 0; }
  55%  { transform: scale(0.92) rotate(-4deg); opacity: 1; }
  70%  { transform: scale(1.05) rotate(-4deg); }
  100% { transform: scale(1) rotate(-4deg); opacity: 0; transition: opacity 0.35s ease 0.45s; }
}
body.is-shaking { animation: shake 0.4s ease; }
@keyframes shake {
  10%, 90% { transform: translateX(-1px); }
  20%, 80% { transform: translateX(2px); }
  30%, 50%, 70% { transform: translateX(-4px); }
  40%, 60% { transform: translateX(4px); }
}

/* -------------------- responsive -------------------- */
@media (max-width: 560px) {
  .masthead { padding: 44px 16px 20px; }
  .drawer-tab { font-size: 12px; padding: 9px 13px; }
  .field-row { flex-direction: column; align-items: stretch; }
  .ledger { font-size: 11.5px; }
  .ledger thead th, .ledger tbody td { padding: 9px 8px; }
}