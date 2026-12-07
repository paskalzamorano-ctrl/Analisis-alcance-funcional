@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');

:root {
  --teal: #207f86;
  --teal-dark: #176970;
  --ink: #183238;
  --muted: #718286;
  --line: #dfe8e8;
  --soft: #f4f8f8;
  --white: #fff;
  --shadow: 0 12px 35px rgba(20,65,70,.07);
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: #f7f9f9;
  color: var(--ink);
  font-family: 'DM Sans', sans-serif;
}

.topbar {
  height: 76px;
  background: white;
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 5%;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  color: inherit;
  text-decoration: none;
}

.brand-mark {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: var(--teal);
  color: white;
  display: grid;
  place-items: center;
  font: 800 15px Manrope;
}

.brand strong {
  display: block;
  font: 800 14px Manrope;
  letter-spacing: 1.1px;
}

.brand small {
  display: block;
  color: #829194;
  font-size: 9px;
  letter-spacing: 1.8px;
  margin-top: 3px;
}

.status-pill {
  font-size: 12px;
  color: #607579;
  background: #f0f6f6;
  border: 1px solid #e0ebeb;
  padding: 8px 12px;
  border-radius: 30px;
}

.shell {
  max-width: 1180px;
  margin: auto;
  padding: 38px 24px 28px;
}

.hero {
  background: linear-gradient(115deg,#e7f2f2,#f7fbfb);
  border: 1px solid #dfebeb;
  border-radius: 22px;
  padding: 42px 48px;
}

.eyebrow {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  color: var(--teal);
  margin-bottom: 12px;
}

.hero h1 {
  font: 800 clamp(28px,4vw,43px)/1.15 Manrope;
  margin: 0;
  letter-spacing: -1.6px;
}

.hero h1 em {
  font-style: normal;
  color: var(--teal);
}

.intro {
  color: #63777a;
  max-width: 530px;
  line-height: 1.6;
  margin-top: 17px;
}

.tabs {
  display: flex;
  gap: 7px;
  margin: 27px 0 22px;
  border-bottom: 1px solid var(--line);
}

.tab {
  border: 0;
  background: none;
  padding: 13px 19px;
  color: #718286;
  font: 600 13px 'DM Sans';
  cursor: pointer;
  border-bottom: 2px solid transparent;
}

.tab.active {
  color: var(--teal);
  border-color: var(--teal);
}

.panel {
  display: none;
}

.panel.active {
  display: block;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: end;
  margin: 24px 0 18px;
}

.section-heading h2 {
  font: 800 25px Manrope;
  margin: 0;
}

.muted {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.5;
}

.mode-grid {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  gap: 13px;
}

.mode-card {
  background: white;
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 19px;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 154px;
  color: var(--ink);
}

.mode-card.selected {
  border: 1.5px solid var(--teal);
  box-shadow: 0 0 0 3px #207f8612;
}

.mode-icon {
  font-size: 22px;
  color: var(--teal);
  font-weight: 700;
}

.mode-card strong {
  font: 700 14px Manrope;
}

.mode-card small {
  color: var(--muted);
  font-size: 11px;
  line-height: 1.5;
}

.mode-content {
  margin-top: 18px;
  background: white;
  border: 1px solid var(--line);
  border-radius: 17px;
  padding: 23px;
  box-shadow: var(--shadow);
}

.hidden {
  display: none !important;
}

.dual-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.inner-card {
  border: 1px solid var(--line);
  border-radius: 13px;
  padding: 18px;
  background: white;
}

.step {
  font-size: 9px;
  letter-spacing: 1.6px;
  color: var(--teal);
  font-weight: 700;
}

.inner-card h3,
.inner-card h4 {
  font: 700 16px Manrope;
}

.inner-card h4 {
  font-size: 17px;
  margin: 8px 0 15px;
}

label {
  display: block;
  font-size: 11px;
  color: #53696d;
  font-weight: 600;
  margin: 10px 0 6px;
}

input, select {
  width: 100%;
  border: 1px solid #d9e4e4;
  border-radius: 8px;
  background: white;
  padding: 11px 12px;
  font: 12px 'DM Sans';
  color: var(--ink);
}

button {
  font-family: inherit;
}

.primary, .secondary {
  border: 0;
  border-radius: 8px;
  padding: 11px 15px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.primary {
  background: var(--teal);
  color: white;
}

.primary:hover {
  background: var(--teal-dark);
}

.primary:disabled {
  opacity: .45;
  cursor: not-allowed;
}

.secondary {
  background: #edf4f4;
  color: #38666a;
  border: 1px solid #dce9e9;
}

.inner-card .primary {
  width: 100%;
  margin: 12px 0;
}

.code-display {
  background: #eef7f7;
  border: 1px dashed #9dc6c8;
  border-radius: 10px;
  padding: 12px;
  text-align: center;
  margin: 10px 0;
}

.code-display span,
.code-display small {
  display: block;
  color: #668084;
  font-size: 9px;
}

.code-display strong {
  display: block;
  font: 800 23px Manrope;
  letter-spacing: 2px;
  color: var(--teal);
  margin: 4px;
}

video {
  width: 100%;
  background: #17282b;
  border-radius: 9px;
  max-height: 260px;
  object-fit: contain;
  margin-top: 12px;
  min-height: 100px;
}

.button-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 9px;
}

.button-row button {
  flex: 1;
}

.small-note {
  font-size: 10px;
  color: #819194;
  line-height: 1.5;
}

.record-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  background: #f2f8f8;
  border: 1px solid #deebeb;
  border-radius: 12px;
  padding: 15px 17px;
  margin-top: 14px;
}

.record-bar strong {
  font: 700 13px Manrope;
}

.notice {
  margin-top: 14px;
  background: #fff9ed;
  border: 1px solid #f1e4c7;
  color: #78633d;
  border-radius: 10px;
  padding: 13px 15px;
  font-size: 11px;
  line-height: 1.6;
}

.upload-grid, .video-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.upload-box {
  border: 1.5px dashed #b8cecf;
  background: #f7fbfb;
  border-radius: 13px;
  padding: 25px 15px;
  text-align: center;
  cursor: pointer;
}

.upload-box span {
  font-size: 27px;
  color: var(--teal);
}

.upload-box strong {
  display: block;
  font: 700 13px Manrope;
}

.upload-box small {
  display: block;
  font-size: 10px;
  color: var(--muted);
}

.upload-box input {
  font-size: 10px;
  margin-top: 8px;
}

.single-upload {
  max-width: 500px;
}

.single-preview {
  max-width: 600px;
}

.analysis-toolbar {
  display: flex;
  align-items: end;
  gap: 12px;
  background: white;
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
}

.analysis-toolbar label {
  width: 250px;
  margin: 0;
}

.analysis-layout {
  display: grid;
  grid-template-columns: 1.25fr .75fr;
  gap: 15px;
  margin-top: 15px;
}

.video-analysis, .chart-card {
  background: white;
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 15px;
}

.video-analysis video {
  max-height: 390px;
}

.metrics {
  display: grid;
  gap: 10px;
}

.metric-card {
  background: white;
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 17px;
}

.metric-card span {
  font-size: 11px;
  color: #657a7e;
}

.metric-card strong {
  display: block;
  font: 800 26px Manrope;
  color: var(--teal);
  margin: 7px 0;
}

.metric-card small {
  font-size: 9px;
  color: #98a5a7;
}

.marker-list {
  font-size: 10px;
  color: #567276;
  margin-top: 10px;
}

.chart-card {
  margin-top: 15px;
}

.chart-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-head h3 {
  font: 700 16px Manrope;
}

canvas {
  width: 100%;
  height: auto;
  margin-top: 12px;
}

.about-grid {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  gap: 13px;
}

.inner-card ul {
  padding-left: 17px;
  color: #65777a;
  font-size: 11px;
  line-height: 1.8;
}

.citation-note {
  font-size: 10px;
  color: #839295;
  line-height: 1.6;
  margin-top: 17px;
}

footer {
  display: flex;
  justify-content: space-between;
  border-top: 1px solid var(--line);
  margin-top: 38px;
  padding: 18px 2px;
  color: #92a0a2;
  font-size: 9px;
}

footer span:first-child {
  font-weight: 800;
  letter-spacing: 1.5px;
  color: var(--teal);
}

@media(max-width:760px) {
  .shell {
    padding: 20px 14px;
  }

  .hero {
    padding: 28px 22px;
  }

  .hero h1 {
    font-size: 28px;
  }

  .mode-grid,
  .dual-grid,
  .upload-grid,
  .video-grid,
  .analysis-layout,
  .about-grid {
    grid-template-columns: 1fr;
  }

  .section-heading {
    display: block;
  }

  .mode-content {
    padding: 14px;
  }

  .record-bar {
    display: block;
  }

  .record-bar .button-row {
    margin-top: 12px;
  }

  .analysis-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .analysis-toolbar label {
    width: 100%;
  }

  .tabs {
    overflow-x: auto;
  }

  .tab {
    white-space: nowrap;
    padding: 12px;
  }

  .topbar {
    padding: 0 14px;
  }

  footer {
    gap: 10px;
    flex-direction: column;
  }
}
