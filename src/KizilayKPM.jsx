import { useState, useCallback, useMemo, useEffect } from "react";
import { FileSpreadsheet, FileText, Clock, AlertTriangle, ClipboardList, Calendar, Settings, Link, Trash2, Edit, Download, X, CheckCircle, AlertCircle, Users, Package, BarChart3, TrendingUp, Activity, Save } from "lucide-react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";

// Import premium components
import { NetworkDiagram } from './components/NetworkDiagram.jsx';
import { ResourceAssignment } from './components/ResourceAssignment.jsx';
import { CostAnalysis } from './components/CostAnalysis.jsx';
import { DEFAULT_RESOURCES } from './data/resources.js';

// ─── RENK & STİL SİSTEMİ ────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@300;400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --red:        #C0392B;
    --red-dark:   #8B0000;
    --red-light:  #F9EBEA;
    --red-xlight: #FDF2F2;
    --navy:       #0D1B2A;
    --navy-mid:   #1A2E45;
    --navy-light: #243B55;
    --teal:       #148F77;
    --amber:      #D68910;
    --amber-l:    #FEF9E7;
    --green:      #1E8449;
    --green-l:    #EAFAF1;
    --gray-1:     #F8F9FA;
    --gray-2:     #ECF0F1;
    --gray-3:     #BDC3C7;
    --gray-4:     #7F8C8D;
    --gray-5:     #34495E;
    --white:      #FFFFFF;
    --text:       #1A1A1A;
    --mono:       'IBM Plex Mono', monospace;
    --sans:       'IBM Plex Sans', sans-serif;
    --shadow:     0 4px 24px rgba(0,0,0,0.10);
    --shadow-lg:  0 8px 40px rgba(0,0,0,0.16);
  }

  body { font-family: var(--sans); background: var(--gray-1); color: var(--text); }

  .app { min-height: 100vh; display: flex; flex-direction: column; }

  /* ── HEADER ── */
  .header {
    background: var(--navy);
    padding: 0 28px;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 3px solid var(--red);
    position: sticky; top: 0; z-index: 100;
  }
  .header-left { display: flex; align-items: center; gap: 14px; }
  .logo-mark {
    width: 36px; height: 36px;
    background: var(--red);
    border-radius: 4px;
    display: flex; align-items: center; justify-content: center;
    font-size: 20px; font-weight: 900; color: white;
    font-family: var(--mono);
  }
  .header-title { color: white; font-size: 15px; font-weight: 600; letter-spacing: .3px; }
  .header-sub { color: var(--gray-3); font-size: 11px; font-family: var(--mono); letter-spacing: 1px; text-transform: uppercase; }
  .badge {
    background: var(--red);
    color: white; font-size: 10px; font-family: var(--mono);
    padding: 3px 8px; border-radius: 3px; letter-spacing: .5px;
  }

  /* ── TABS ── */
  .tabs {
    background: var(--navy-mid);
    display: flex;
    padding: 0 28px;
    gap: 2px;
    border-bottom: 1px solid var(--navy-light);
  }
  .tab {
    padding: 10px 18px;
    font-size: 12px; font-weight: 500; font-family: var(--mono);
    color: var(--gray-3); cursor: pointer;
    border-bottom: 3px solid transparent;
    transition: all .2s; letter-spacing: .3px;
    text-transform: uppercase;
    background: none; border-top: none; border-left: none; border-right: none;
  }
  .tab:hover { color: white; }
  .tab.active { color: var(--red); border-bottom-color: var(--red); }

  /* ── LAYOUT ── */
  .main { display: flex; flex: 1; gap: 0; }
  .sidebar {
    width: 340px; min-width: 340px;
    background: white;
    border-right: 1px solid var(--gray-2);
    display: flex; flex-direction: column;
    max-height: calc(100vh - 97px);
    overflow-y: auto;
  }
  .content { flex: 1; padding: 24px; overflow-y: auto; max-height: calc(100vh - 97px); }

  /* ── SIDEBAR SECTIONS ── */
  .sb-section { border-bottom: 1px solid var(--gray-2); }
  .sb-header {
    padding: 14px 16px 10px;
    font-size: 10px; font-weight: 600; font-family: var(--mono);
    letter-spacing: 1.2px; text-transform: uppercase;
    color: var(--gray-4);
    display: flex; align-items: center; justify-content: space-between;
  }
  .sb-count {
    background: var(--red-light); color: var(--red);
    font-size: 10px; font-family: var(--mono);
    padding: 2px 6px; border-radius: 10px; font-weight: 600;
  }

  /* ── FORM ── */
  .form-group { padding: 0 16px 12px; }
  .form-row { display: flex; gap: 8px; margin-bottom: 8px; }
  .form-col { flex: 1; display: flex; flex-direction: column; gap: 4px; }
  label { font-size: 10px; font-weight: 600; color: var(--gray-4); letter-spacing: .8px; text-transform: uppercase; font-family: var(--mono); }
  input, select, textarea {
    width: 100%; padding: 7px 10px;
    border: 1.5px solid var(--gray-2);
    border-radius: 4px; font-size: 13px;
    font-family: var(--sans); color: var(--text);
    outline: none; transition: border-color .2s;
    background: var(--gray-1);
  }
  input:focus, select:focus { border-color: var(--red); background: white; }
  .btn {
    padding: 8px 16px; border-radius: 4px; font-size: 12px; font-weight: 600;
    cursor: pointer; border: none; transition: all .15s;
    font-family: var(--mono); letter-spacing: .3px;
  }
  .btn-primary { background: var(--red); color: white; }
  .btn-primary:hover { background: var(--red-dark); }
  .btn-secondary { background: var(--gray-2); color: var(--gray-5); }
  .btn-secondary:hover { background: var(--gray-3); }
  .btn-danger { background: #FDEDEC; color: var(--red); }
  .btn-danger:hover { background: var(--red); color: white; }
  .btn-sm { padding: 4px 10px; font-size: 11px; }
  .btn-row { display: flex; gap: 8px; }

  /* ── ACTIVITY LIST ── */
  .act-list { padding: 0 16px 12px; display: flex; flex-direction: column; gap: 6px; }
  .act-item {
    border: 1.5px solid var(--gray-2);
    border-radius: 6px; padding: 10px 12px;
    cursor: pointer; transition: all .15s;
    background: white;
  }
  .act-item:hover { border-color: var(--red); box-shadow: 0 2px 8px rgba(192,57,43,0.08); }
  .act-item.critical { border-color: var(--red); border-left: 4px solid var(--red); background: var(--red-xlight); }
  .act-item.selected { border-color: var(--navy); box-shadow: 0 0 0 2px rgba(13,27,42,.15); }
  .act-top { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
  .act-id {
    background: var(--navy); color: white;
    font-size: 10px; font-family: var(--mono); font-weight: 600;
    padding: 2px 6px; border-radius: 3px; min-width: 28px; text-align: center;
  }
  .act-id.critical { background: var(--red); }
  .act-name { font-size: 12px; font-weight: 600; flex: 1; }
  .act-meta { display: flex; gap: 8px; flex-wrap: wrap; }
  .meta-chip {
    font-size: 10px; font-family: var(--mono);
    padding: 2px 6px; border-radius: 3px;
    background: var(--gray-1); color: var(--gray-5);
  }
  .meta-chip.float-0 { background: var(--red-light); color: var(--red); font-weight: 600; }
  .meta-chip.float-low { background: var(--amber-l); color: var(--amber); }
  .meta-chip.float-ok { background: var(--green-l); color: var(--green); }

  /* ── CARDS ── */
  .cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 22px; }
  .card {
    background: white; border-radius: 8px; padding: 16px 18px;
    border: 1px solid var(--gray-2); box-shadow: var(--shadow);
  }
  .card-label { font-size: 10px; font-family: var(--mono); font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: var(--gray-4); margin-bottom: 6px; }
  .card-value { font-size: 28px; font-weight: 700; font-family: var(--mono); color: var(--navy); line-height: 1; }
  .card-value.red { color: var(--red); }
  .card-value.green { color: var(--green); }
  .card-value.amber { color: var(--amber); }
  .card-sub { font-size: 11px; color: var(--gray-4); margin-top: 4px; font-family: var(--mono); }

  /* ── CPM TABLE ── */
  .table-wrap { background: white; border-radius: 8px; border: 1px solid var(--gray-2); overflow: hidden; box-shadow: var(--shadow); margin-bottom: 22px; }
  .table-header { padding: 14px 18px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--gray-2); }
  .table-title { font-size: 12px; font-weight: 700; font-family: var(--mono); letter-spacing: .5px; text-transform: uppercase; color: var(--navy); }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th {
    background: var(--navy); color: white;
    padding: 9px 12px; text-align: left;
    font-family: var(--mono); font-size: 10px; font-weight: 600;
    letter-spacing: .8px; text-transform: uppercase; white-space: nowrap;
  }
  th.center, td.center { text-align: center; }
  td { padding: 9px 12px; border-bottom: 1px solid var(--gray-2); vertical-align: middle; }
  tr:last-child td { border-bottom: none; }
  tr.crit-row { background: var(--red-xlight); }
  tr.crit-row td { font-weight: 600; }
  tr:hover td { background: var(--gray-1); }
  tr.crit-row:hover td { background: var(--red-light); }
  .crit-badge { background: var(--red); color: white; font-size: 10px; font-family: var(--mono); padding: 2px 8px; border-radius: 10px; font-weight: 600; }
  .ok-badge { background: var(--green-l); color: var(--green); font-size: 10px; font-family: var(--mono); padding: 2px 8px; border-radius: 10px; }
  .num { font-family: var(--mono); font-weight: 600; }
  .float-0-cell { color: var(--red); font-weight: 700; font-family: var(--mono); }
  .float-low-cell { color: var(--amber); font-weight: 600; font-family: var(--mono); }
  .float-ok-cell { color: var(--green); font-family: var(--mono); }

  /* ── GANTT ── */
  .gantt-wrap { background: white; border-radius: 8px; border: 1px solid var(--gray-2); overflow: hidden; box-shadow: var(--shadow); margin-bottom: 22px; }
  .gantt-inner { overflow-x: auto; }
  .gantt-row { display: flex; border-bottom: 1px solid var(--gray-2); min-height: 36px; align-items: center; }
  .gantt-row:last-child { border-bottom: none; }
  .gantt-row.header-row { background: var(--navy); border-bottom: 2px solid var(--red); }
  .gantt-label {
    width: 200px; min-width: 200px; padding: 8px 12px;
    font-size: 11px; font-weight: 600; font-family: var(--mono);
    border-right: 2px solid var(--gray-2);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .gantt-row.header-row .gantt-label { color: white; font-size: 10px; letter-spacing: .8px; text-transform: uppercase; border-right-color: var(--navy-light); }
  .gantt-row.crit-gantt { background: var(--red-xlight); }
  .gantt-timeline { flex: 1; position: relative; height: 36px; }
  .gantt-day-header { display: flex; height: 100%; }
  .gantt-day-cell { flex: 1; display: flex; align-items: center; justify-content: center; color: var(--gray-3); font-family: var(--mono); font-size: 9px; border-right: 1px solid var(--navy-light); }
  .gantt-bar-container { position: relative; width: 100%; height: 36px; }
  .gantt-bar {
    position: absolute; top: 6px; height: 24px; border-radius: 3px;
    display: flex; align-items: center; padding: 0 6px;
    font-size: 10px; font-family: var(--mono); font-weight: 600; color: white;
    overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
    transition: opacity .2s;
    box-shadow: 0 2px 6px rgba(0,0,0,.15);
  }
  .gantt-bar.critical-bar { background: var(--red); }
  .gantt-bar.normal-bar { background: var(--navy-light); }
  .gantt-bar.float-bar { position: absolute; top: 14px; height: 8px; border-radius: 2px; background: repeating-linear-gradient(90deg, var(--gray-3) 0px, var(--gray-3) 4px, transparent 4px, transparent 8px); opacity: .6; }
  .gantt-grid-line { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--gray-2); pointer-events: none; }

  /* ── PATH DISPLAY ── */
  .path-box { background: var(--navy); border-radius: 8px; padding: 16px 20px; margin-bottom: 22px; box-shadow: var(--shadow-lg); }
  .path-label { font-size: 10px; font-family: var(--mono); font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: var(--gray-3); margin-bottom: 10px; }
  .path-chain { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
  .path-node {
    background: var(--red); color: white;
    font-family: var(--mono); font-size: 12px; font-weight: 700;
    padding: 5px 10px; border-radius: 4px;
  }
  .path-arrow { color: var(--gray-3); font-size: 16px; font-weight: 300; }
  .path-duration { color: var(--gray-3); font-family: var(--mono); font-size: 12px; margin-left: 12px; padding-left: 12px; border-left: 1px solid var(--navy-light); }

  /* ── PERT ── */
  .pert-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 22px; }
  .pert-card { background: white; border-radius: 8px; padding: 20px; border: 1px solid var(--gray-2); box-shadow: var(--shadow); }
  .pert-title { font-size: 13px; font-weight: 700; margin-bottom: 14px; color: var(--navy); font-family: var(--mono); letter-spacing: .3px; }
  .pert-inputs { display: flex; gap: 10px; margin-bottom: 14px; }
  .pert-result { background: var(--gray-1); border-radius: 6px; padding: 14px 16px; }
  .pert-formula { font-family: var(--mono); font-size: 11px; color: var(--gray-4); margin-bottom: 8px; }
  .pert-value { font-family: var(--mono); font-size: 22px; font-weight: 700; color: var(--navy); }
  .pert-value span { font-size: 13px; color: var(--gray-4); font-weight: 400; }
  .pert-secondary { display: flex; gap: 20px; margin-top: 8px; }
  .pert-sec-item { font-family: var(--mono); font-size: 11px; color: var(--gray-4); }
  .pert-sec-item strong { color: var(--navy); }

  /* ── DEP REGISTER ── */
  .dep-form { background: white; border-radius: 8px; padding: 18px; border: 1px solid var(--gray-2); margin-bottom: 18px; }
  .dep-form-title { font-size: 12px; font-weight: 700; font-family: var(--mono); color: var(--navy); margin-bottom: 12px; text-transform: uppercase; letter-spacing: .5px; }
  .dep-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: flex-end; }
  .dep-table-wrap { background: white; border-radius: 8px; border: 1px solid var(--gray-2); overflow: hidden; }
  .status-badge { font-size: 10px; font-family: var(--mono); padding: 3px 8px; border-radius: 10px; font-weight: 600; }
  .status-ok { background: var(--green-l); color: var(--green); }
  .status-risk { background: var(--red-light); color: var(--red); }
  .status-wait { background: var(--amber-l); color: var(--amber); }
  .dep-type-badge { font-size: 10px; font-family: var(--mono); padding: 2px 7px; border-radius: 3px; background: var(--gray-1); color: var(--gray-5); border: 1px solid var(--gray-2); }

  /* ── EMPTY STATE ── */
  .empty { text-align: center; padding: 48px 20px; color: var(--gray-4); }
  .empty-icon { font-size: 36px; margin-bottom: 10px; }
  .empty-text { font-size: 13px; font-family: var(--mono); }

  /* ── ALERTS ── */
  .alert { border-radius: 6px; padding: 10px 14px; font-size: 12px; margin-bottom: 14px; font-family: var(--mono); }
  .alert-info { background: var(--green-l); color: var(--green); border-left: 4px solid var(--green); }
  .alert-warn { background: var(--amber-l); color: var(--amber); border-left: 4px solid var(--amber); }
  .alert-danger { background: var(--red-light); color: var(--red); border-left: 4px solid var(--red); }

  /* ── PRESETS MODAL ── */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 200; display: flex; align-items: center; justify-content: center; }
  .modal { background: white; border-radius: 10px; width: 540px; max-height: 80vh; overflow-y: auto; box-shadow: var(--shadow-lg); }
  .modal-header { padding: 18px 20px; border-bottom: 1px solid var(--gray-2); display: flex; align-items: center; justify-content: space-between; }
  .modal-title { font-size: 14px; font-weight: 700; font-family: var(--mono); color: var(--navy); }
  .modal-body { padding: 16px 20px; }
  .preset-item { border: 1.5px solid var(--gray-2); border-radius: 6px; padding: 12px 14px; margin-bottom: 10px; cursor: pointer; transition: all .15s; }
  .preset-item:hover { border-color: var(--red); background: var(--red-xlight); }
  .preset-name { font-size: 13px; font-weight: 700; margin-bottom: 4px; }
  .preset-desc { font-size: 11px; color: var(--gray-4); font-family: var(--mono); }

  /* ── SCROLLBAR ── */
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--gray-2); border-radius: 10px; }

  .section-divider { height: 1px; background: var(--gray-2); margin: 18px 0; }
  .flex-center { display: flex; align-items: center; }
  .gap-8 { gap: 8px; }
  .text-mono { font-family: var(--mono); }
  .text-sm { font-size: 11px; }
  .text-xs { font-size: 10px; }
  .text-gray { color: var(--gray-4); }
  .fw-600 { font-weight: 600; }
  .mb-12 { margin-bottom: 12px; }
`;

// ─── CPM ALGORİTMASI ────────────────────────────────────────────────────────
function computeCPM(activities) {
  if (!activities.length) return [];
  const acts = activities.map(a => ({
    ...a,
    preds: a.predecessors ? a.predecessors.split(",").map(s => s.trim().toUpperCase()).filter(Boolean) : [],
    duration: parseInt(a.duration) || 1,
    es: 0, ef: 0, ls: 0, lf: 0, float: 0, critical: false
  }));
  const map = {};
  acts.forEach(a => { map[a.id.toUpperCase()] = a; });

  // Topological sort (Kahn's algorithm)
  const inDeg = {};
  acts.forEach(a => { inDeg[a.id.toUpperCase()] = 0; });
  acts.forEach(a => a.preds.forEach(p => { if (map[p]) inDeg[a.id.toUpperCase()]++; }));
  const queue = acts.filter(a => inDeg[a.id.toUpperCase()] === 0);
  const sorted = [];
  while (queue.length) {
    const cur = queue.shift();
    sorted.push(cur);
    acts.forEach(a => {
      if (a.preds.includes(cur.id.toUpperCase())) {
        inDeg[a.id.toUpperCase()]--;
        if (inDeg[a.id.toUpperCase()] === 0) queue.push(a);
      }
    });
  }

  // Forward pass
  sorted.forEach(a => {
    const lag = parseInt(a.lag) || 0;
    if (a.preds.length === 0) {
      a.es = 1;
    } else {
      const predEFs = a.preds.map(p => map[p] ? (map[p].ef + 1 + lag) : 1);
      a.es = Math.max(...predEFs);
    }
    a.ef = a.es + a.duration - 1;
  });

  // Find project end
  const maxEF = Math.max(...sorted.map(a => a.ef));

  // Backward pass
  const rev = [...sorted].reverse();
  rev.forEach(a => {
    const successors = sorted.filter(s => s.preds.includes(a.id.toUpperCase()));
    if (successors.length === 0) {
      a.lf = maxEF;
    } else {
      const lag = parseInt(a.lag) || 0;
      const minLS = Math.min(...successors.map(s => s.ls - 1 - lag));
      a.lf = minLS;
    }
    a.ls = a.lf - a.duration + 1;
  });

  // Float & Critical
  sorted.forEach(a => {
    a.float = a.ls - a.es;
    a.critical = a.float === 0;
  });

  return sorted;
}

function getCriticalPath(computed) {
  return computed.filter(a => a.critical);
}

// ─── PERT HESAPLAMA ──────────────────────────────────────────────────────────
function calcPERT(O, M, P) {
  const te = (O + 4 * M + P) / 6;
  const sd = (P - O) / 6;
  const variance = sd * sd;
  return { te: +te.toFixed(2), sd: +sd.toFixed(2), variance: +variance.toFixed(2) };
}

// ─── PRESET VERİLERİ ─────────────────────────────────────────────────────────
const PRESETS = [
  {
    id: "deprem", name: "Deprem Bolgesi Mudahale (72 Saat)", category: "Afet",
    desc: "Deprem sonrasi ilk 72 saatlik operasyonel koordinasyon projesi — saat bazli",
    activities: [
      { id:"A", name:"Durum Degerlendirimesi (Saha Kesfi)", duration:"8", predecessors:"", lag:"0" },
      { id:"B", name:"Komuta Merkezi Kurulumu", duration:"4", predecessors:"A", lag:"0" },
      { id:"C", name:"AFAD Koordinasyon Toplantisi", duration:"2", predecessors:"B", lag:"0" },
      { id:"D", name:"Lojistik Tir Mobilizasyonu", duration:"6", predecessors:"A", lag:"0" },
      { id:"E", name:"Kan Temini Koordinasyonu", duration:"5", predecessors:"B", lag:"0" },
      { id:"F", name:"Giysi ve Battaniye Dagitimi", duration:"4", predecessors:"C,D", lag:"0" },
      { id:"G", name:"Mobil Mutfak Kurulumu", duration:"3", predecessors:"D", lag:"0" },
      { id:"H", name:"Yemek Dagitimi Baslangici", duration:"6", predecessors:"F,G", lag:"0" },
      { id:"I", name:"Kan Nakil Lojistigi", duration:"4", predecessors:"E", lag:"0" },
      { id:"J", name:"Operasyon Kapanis ve Raporlama", duration:"3", predecessors:"H,I", lag:"0" },
    ]
  },
  {
    id: "kan", name: "Kan Hizmetleri Mobil Sistem Projesi", category: "Dijital",
    desc: "Mobil kan bagisi ve stok takip sistemi kurulumu — is gunu bazli",
    activities: [
      { id:"K1", name:"Gereksinim Analizi", duration:"10", predecessors:"", lag:"0" },
      { id:"K2", name:"Yazilim Mimarisi Tasarimi", duration:"8", predecessors:"K1", lag:"0" },
      { id:"K3", name:"SAP ERP Entegrasyon Modulu", duration:"15", predecessors:"K2", lag:"0" },
      { id:"K4", name:"Mobil Uygulama On Yuz", duration:"12", predecessors:"K2", lag:"3" },
      { id:"K5", name:"KVKK Uyum Degerlendirmesi", duration:"7", predecessors:"K1", lag:"2" },
      { id:"K6", name:"Test Ortami Kurulumu", duration:"4", predecessors:"K3", lag:"0" },
      { id:"K7", name:"SAP Entegrasyon Testi", duration:"6", predecessors:"K3,K6", lag:"0" },
      { id:"K8", name:"Mobil Uygulama UAT", duration:"5", predecessors:"K4,K6", lag:"0" },
      { id:"K9", name:"KVKK Onay Belgesi", duration:"3", predecessors:"K5", lag:"0" },
      { id:"K10", name:"Pilot Il Lojistik Hazirligi", duration:"4", predecessors:"K8,K9", lag:"0" },
      { id:"K11", name:"Pilot Il Canli Gecis (3 il)", duration:"10", predecessors:"K7,K10", lag:"0" },
      { id:"K12", name:"Hata Giderme ve Optimizasyon", duration:"6", predecessors:"K11", lag:"0" },
      { id:"K13", name:"Ulke Geneli Egitim", duration:"8", predecessors:"K12", lag:"2" },
      { id:"K14", name:"Tam Canli Gecis (81 il)", duration:"5", predecessors:"K12,K13", lag:"0" },
    ]
  },
  {
    id: "goc", name: "Goc Barinma Destek Programi", category: "İnsani Yardım",
    desc: "Cok lokasyonlu goc programi — Ankara, Gaziantep, Hatay koordinasyonu",
    activities: [
      { id:"G1", name:"Kapsam Belgesi (Ankara)", duration:"5", predecessors:"", lag:"0" },
      { id:"G2", name:"Ihale Sureci (Ankara)", duration:"10", predecessors:"G1", lag:"0" },
      { id:"G3", name:"Depo Kurulumu (Gaziantep)", duration:"7", predecessors:"G2", lag:"0" },
      { id:"G4", name:"Personel Egitimi (Gaziantep)", duration:"5", predecessors:"G3", lag:"0" },
      { id:"G5", name:"Ihtiyac Tespiti (Hatay Sahne)", duration:"4", predecessors:"G1", lag:"2" },
      { id:"G6", name:"UNHCR Koordinasyonu", duration:"8", predecessors:"G1", lag:"0" },
      { id:"G7", name:"Mal Dagitimi (Hatay Sahne)", duration:"6", predecessors:"G3,G4,G5", lag:"0" },
      { id:"G8", name:"Donor Raporlamasi (Ankara)", duration:"3", predecessors:"G6,G7", lag:"0" },
    ]
  }
];

// ─── ANA UYGULAMA ────────────────────────────────────────────────────────────
export default function KizilayKPM() {
  const [activeTab, setActiveTab] = useState("cpm");
  const [activities, setActivities] = useState(PRESETS[0].activities);
  const [form, setForm] = useState({ id:"", name:"", duration:"", predecessors:"", lag:"0" });
  const [editId, setEditId] = useState(null);
  const [selectedAct, setSelectedAct] = useState(null);
  const [showPresets, setShowPresets] = useState(false);
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);
  const [customTemplates, setCustomTemplates] = useState([]);
  const [templateForm, setTemplateForm] = useState({ name: "", description: "" });
  const [pertForm, setPertForm] = useState({ O:"3", M:"5", P:"10" });
  const [deps, setDeps] = useState([]);
  const [depForm, setDepForm] = useState({ activity:"", predecessor:"", type:"FS", owner:"", status:"Bekliyor", notes:"" });
  
  // Premium resource states
  const [resources, setResources] = useState(DEFAULT_RESOURCES);
  const [resourceAssignments, setResourceAssignments] = useState([]);

  const computed = useMemo(() => computeCPM(activities), [activities]);
  const criticalPath = useMemo(() => getCriticalPath(computed), [computed]);
  const projectDuration = useMemo(() => computed.length ? Math.max(...computed.map(a => a.ef)) : 0, [computed]);
  const pertResult = useMemo(() => {
    const O = parseFloat(pertForm.O) || 0;
    const M = parseFloat(pertForm.M) || 0;
    const P = parseFloat(pertForm.P) || 0;
    return calcPERT(O, M, P);
  }, [pertForm]);

  const addOrUpdate = useCallback(() => {
    if (!form.id.trim() || !form.name.trim() || !form.duration) return;
    const entry = { ...form, id: form.id.toUpperCase().trim() };
    if (editId) {
      setActivities(prev => prev.map(a => a.id === editId ? entry : a));
      setEditId(null);
    } else {
      if (activities.find(a => a.id === entry.id)) return;
      setActivities(prev => [...prev, entry]);
    }
    setForm({ id:"", name:"", duration:"", predecessors:"", lag:"0" });
  }, [form, editId, activities]);

  const startEdit = useCallback((act) => {
    setForm({ id: act.id, name: act.name, duration: act.duration, predecessors: act.predecessors, lag: act.lag || "0" });
    setEditId(act.id);
    setSelectedAct(act.id);
  }, []);

  const deleteAct = useCallback((id) => {
    setActivities(prev => prev.filter(a => a.id !== id));
    if (editId === id) { setEditId(null); setForm({ id:"", name:"", duration:"", predecessors:"", lag:"0" }); }
  }, [editId]);

  const loadPreset = useCallback((preset) => {
    setActivities(preset.activities);
    setForm({ id:"", name:"", duration:"", predecessors:"", lag:"0" });
    setEditId(null); setSelectedAct(null); setShowPresets(false);
  }, []);

  const clearAll = () => { setActivities([]); setForm({ id:"", name:"", duration:"", predecessors:"", lag:"0" }); setEditId(null); };

  // Export functions
  const exportToExcel = useCallback(() => {
    if (computed.length === 0) return;
    
    const wsData = [
      ["ID", "Aktivite Adı", "Süre", "Önceki Aktiviteler", "ES", "EF", "LS", "LF", "Float", "Durum"],
      ...computed.map(a => [
        a.id,
        a.name,
        a.duration,
        a.predecessors || "—",
        a.es,
        a.ef,
        a.ls,
        a.lf,
        a.float,
        a.critical ? "KRİTİK" : "Esnek"
      ])
    ];
    
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "CPM Analiz");
    XLSX.writeFile(wb, `Kizilay_CPM_Analiz_${new Date().toISOString().split('T')[0]}.xlsx`);
  }, [computed]);

  const exportToPDF = useCallback(() => {
    if (computed.length === 0) return;
    
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(16);
    doc.text("Kızılay Proje Yönetim Ofisi - CPM Analiz Raporu", 14, 15);
    doc.setFontSize(10);
    doc.text(`Tarih: ${new Date().toLocaleDateString('tr-TR')}`, 14, 22);
    doc.text(`Proje Süresi: ${projectDuration} birim`, 14, 28);
    doc.text(`Kritik Aktiviteler: ${criticalPath.length}/${computed.length}`, 14, 34);
    
    // Add table
    const tableData = computed.map(a => [
      a.id,
      a.name,
      a.duration,
      a.predecessors || "—",
      a.es,
      a.ef,
      a.ls,
      a.lf,
      a.float,
      a.critical ? "KRİTİK" : "Esnek"
    ]);
    
    doc.autoTable({
      head: [["ID", "Aktivite Adı", "Süre", "Önceki", "ES", "EF", "LS", "LF", "Float", "Durum"]],
      body: tableData,
      startY: 40,
      styles: { fontSize: 8, font: "helvetica" },
      headStyles: { fillColor: [192, 57, 43], textColor: 255 },
      alternateRowStyles: { fillColor: [245, 245, 245] }
    });
    
    // Add critical path
    if (criticalPath.length > 0) {
      const finalY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(12);
      doc.text("Kritik Yol:", 14, finalY);
      doc.setFontSize(10);
      doc.text(criticalPath.map(a => a.id).join(" → "), 14, finalY + 6);
    }
    
    doc.save(`Kizilay_CPM_Rapor_${new Date().toISOString().split('T')[0]}.pdf`);
  }, [computed, projectDuration, criticalPath]);

  // LocalStorage integration
  useEffect(() => {
    const savedActivities = localStorage.getItem('kizilay-pmo-activities');
    if (savedActivities) {
      try {
        setActivities(JSON.parse(savedActivities));
      } catch (e) {
        console.error('Failed to load activities from localStorage:', e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('kizilay-pmo-activities', JSON.stringify(activities));
  }, [activities]);

  // Custom templates management
  useEffect(() => {
    // Check if localStorage is available
    try {
      const testKey = 'test-localstorage';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      console.log('localStorage is available');
    } catch (e) {
      console.error('localStorage is not available:', e);
      return;
    }
    
    const savedTemplates = localStorage.getItem('kizilay-pmo-templates');
    console.log('Loading templates from localStorage:', savedTemplates);
    if (savedTemplates) {
      try {
        const parsed = JSON.parse(savedTemplates);
        console.log('Parsed templates:', parsed);
        setCustomTemplates(parsed);
      } catch (e) {
        console.error('Failed to load templates from localStorage:', e);
      }
    } else {
      console.log('No templates found in localStorage');
    }
    
    // Debug function for browser console
    window.checkTemplates = () => {
      console.log('=== TEMPLATE DEBUG ===');
      console.log('localStorage available:', typeof Storage !== 'undefined');
      console.log('localStorage templates:', localStorage.getItem('kizilay-pmo-templates'));
      const currentTemplates = JSON.parse(localStorage.getItem('kizilay-pmo-templates') || '[]');
      console.log('Current templates from storage:', currentTemplates);
      console.log('All localStorage keys:', Object.keys(localStorage));
    };
    
    window.checkBrowserSettings = () => {
      console.log('=== BROWSER SETTINGS DEBUG ===');
      console.log('User-Agent:', navigator.userAgent);
      console.log('In Private Mode:', !window.localStorage);
      console.log('Storage Quota:', navigator.storage ? navigator.storage.estimate : 'Not available');
      console.log('Cookies Enabled:', navigator.cookieEnabled);
      
      // Test localStorage persistence
      try {
        const testKey = 'persistence-test';
        localStorage.setItem(testKey, Date.now().toString());
        const stored = localStorage.getItem(testKey);
        localStorage.removeItem(testKey);
        console.log('Persistence Test:', stored ? 'PASS' : 'FAIL');
      } catch (e) {
        console.log('Persistence Test: FAIL -', e.message);
      }
    };
  }, []);

  useEffect(() => {
    console.log('Saving templates to localStorage:', customTemplates);
    localStorage.setItem('kizilay-pmo-templates', JSON.stringify(customTemplates));
  }, [customTemplates]);

  const saveTemplate = useCallback(() => {
    console.log('🔍 SAVE TEMPLATE DEBUG:');
    console.log('- templateForm.name:', templateForm.name);
    console.log('- templateForm.description:', templateForm.description);
    console.log('- activities.length:', activities.length);
    console.log('- activities:', activities);
    
    if (!templateForm.name.trim() || activities.length === 0) {
      console.log('❌ Save conditions not met: name is empty or no activities');
      return;
    }
    
    const newTemplate = {
      id: `custom-${Date.now()}`,
      name: templateForm.name.trim(),
      description: templateForm.description.trim() || "Özel şablon",
      category: "Özel",
      activities: [...activities],
      createdAt: new Date().toISOString()
    };
    
    console.log('📝 New template to save:', newTemplate);
    
    setCustomTemplates(prev => {
      console.log('📚 Previous templates:', prev);
      const updated = [...prev, newTemplate];
      console.log('✅ Updated templates:', updated);
      return updated;
    });
    
    setTemplateForm({ name: "", description: "" });
    setShowSaveTemplate(false);
    
    console.log('🎉 Template save process completed');
  }, [templateForm, activities]);

  const deleteTemplate = useCallback((templateId) => {
    console.log('Deleting template:', templateId);
    setCustomTemplates(prev => {
      const updated = prev.filter(t => t.id !== templateId);
      console.log('Templates after deletion:', updated);
      return updated;
    });
  }, []);

  const loadCustomTemplate = useCallback((template) => {
    setActivities(template.activities);
    setForm({ id:"", name:"", duration:"", predecessors:"", lag:"0" });
    setEditId(null); 
    setSelectedAct(null); 
    setShowPresets(false);
  }, []);

  const floatClass = (f) => f === 0 ? "float-0" : f <= 2 ? "float-low" : "float-ok";
  const floatCellClass = (f) => f === 0 ? "float-0-cell" : f <= 2 ? "float-low-cell" : "float-ok-cell";

  // Gantt
  const ganttDays = projectDuration;
  const dayW = Math.max(14, Math.min(28, Math.floor(700 / Math.max(ganttDays, 1))));

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        {/* HEADER */}
        <header className="header">
          <div className="header-left">
            <div className="logo-mark">K</div>
            <div>
              <div className="header-title">Kizılay Proje Yönetim Ofisi</div>
              <div className="header-sub">Bagimlilik Yönetimi & Kritik Yol Hesaplama Sistemi</div>
            </div>
          </div>
          <div style={{display:"flex",gap:10,alignItems:"center"}}>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowPresets(true)}>Hazır Şablon Yükle</button>
            <button className="btn btn-danger btn-sm" onClick={clearAll}>Temizle</button>
            <span className="badge">CPM v1.0</span>
          </div>
        </header>

        {/* TABS */}
        <nav className="tabs">
          {[
            { id:"cpm",  label:"CPM Hesaplama" },
            { id:"gantt",label:"Gantt Şeması" },
            { id:"pert", label:"PERT / 3-Nokta Tahmin" },
            { id:"network", label:"🎯 Ağ Diyagramı" },
            { id:"resources", label:"👥 Kaynaklar" },
            { id:"costs", label:"💰 Maliyetler" },
            { id:"dep",  label:"Bağımlılık Defteri" },
          ].map(t => (
            <button key={t.id} className={`tab ${activeTab === t.id ? "active" : ""}`} onClick={() => setActiveTab(t.id)}>{t.label}</button>
          ))}
        </nav>

        <div className="main">
          {/* ── SIDEBAR ── */}
          <aside className="sidebar">
            <div className="sb-section">
              <div className="sb-header">
                Aktivite Ekle / Düzenle
              </div>
              <div className="form-group">
                <div className="form-row">
                  <div className="form-col" style={{maxWidth:80}}>
                    <label>ID</label>
                    <input value={form.id} onChange={e => setForm(f=>({...f,id:e.target.value}))} placeholder="A" disabled={!!editId} />
                  </div>
                  <div className="form-col">
                    <label>Aktivite Adı</label>
                    <input value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} placeholder="Aktivite açıklaması..." />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-col">
                    <label>Süre (gün/saat)</label>
                    <input type="number" min="1" value={form.duration} onChange={e => setForm(f=>({...f,duration:e.target.value}))} placeholder="5" />
                  </div>
                  <div className="form-col">
                    <label>Lag</label>
                    <input type="number" value={form.lag} onChange={e => setForm(f=>({...f,lag:e.target.value}))} placeholder="0" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-col">
                    <label>Önceki Aktiviteler (virgülle)</label>
                    <input value={form.predecessors} onChange={e => setForm(f=>({...f,predecessors:e.target.value}))} placeholder="A, B, C" />
                  </div>
                </div>
                <div className="btn-row">
                  <button className="btn btn-primary btn-sm" style={{flex:1}} onClick={addOrUpdate}>
                    {editId ? "Güncelle" : "Ekle"}
                  </button>
                  {editId && <button className="btn btn-secondary btn-sm" onClick={() => { setEditId(null); setForm({id:"",name:"",duration:"",predecessors:"",lag:"0"}); }}>İptal</button>}
                </div>
              </div>
            </div>

            <div className="sb-section">
              <div className="sb-header">
                Aktivite Listesi
                <span className="sb-count">{computed.length}</span>
              </div>
              <div className="act-list">
                {computed.length === 0 && (
                  <div className="empty"><div className="empty-icon"><ClipboardList size={32} /></div><div className="empty-text">Henüz aktivite yok</div></div>
                )}
                {computed.map(a => (
                  <div
                    key={a.id}
                    className={`act-item ${a.critical ? "critical" : ""} ${selectedAct === a.id ? "selected" : ""}`}
                    onClick={() => setSelectedAct(selectedAct === a.id ? null : a.id)}
                  >
                    <div className="act-top">
                      <span className={`act-id ${a.critical ? "critical" : ""}`}>{a.id}</span>
                      <span className="act-name">{a.name}</span>
                    </div>
                    <div className="act-meta">
                      <span className="meta-chip"><Clock size={12} style={{marginRight:4}} />{a.duration} birim</span>
                      <span className={`meta-chip ${floatClass(a.float)}`}>Float: {a.float}</span>
                      {a.predecessors && <span className="meta-chip">← {a.predecessors}</span>}
                    </div>
                    <div style={{display:"flex",gap:6,marginTop:6}}>
                      <button className="btn btn-secondary btn-sm" onClick={e => { e.stopPropagation(); startEdit(a); }}><Edit size={12} style={{marginRight:4}} />Düzenle</button>
                      <button className="btn btn-danger btn-sm" onClick={e => { e.stopPropagation(); deleteAct(a.id); }}><Trash2 size={12} style={{marginRight:4}} />Sil</button>
                    </div>
                  </div>
                ))}
              </div>
              {computed.length > 0 && (
                <div style={{padding: "0 16px 12px"}}>
                  <button 
                    className="btn btn-primary btn-sm" 
                    onClick={() => setShowSaveTemplate(true)}
                    style={{width: "100%"}}
                  >
                    <Save size={14} style={{marginRight:6}} />
                    Şablon Olarak Kaydet
                  </button>
                  <div style={{marginTop:8, padding:8, background:"var(--gray-1)", borderRadius:4, fontSize:10, fontFamily:"var(--mono)", color:"var(--gray-4)"}}>
                    💾 Kaydedilen Şablonlar: {customTemplates.length} adet
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* ── CONTENT ── */}
          <main className="content">
            {/* ── TAB: CPM ── */}
            {activeTab === "cpm" && (
              <>
                {/* KPI Kartları */}
                <div className="cards">
                  <div className="card">
                    <div className="card-label">Proje Toplam Süresi</div>
                    <div className="card-value red">{projectDuration}</div>
                    <div className="card-sub">birim (gün/saat)</div>
                  </div>
                  <div className="card">
                    <div className="card-label">Kritik Aktivite Sayısı</div>
                    <div className="card-value">{criticalPath.length}<span style={{fontSize:14,color:"var(--gray-4)"}}>/{computed.length}</span></div>
                    <div className="card-sub">Float = 0 olan aktiviteler</div>
                  </div>
                  <div className="card">
                    <div className="card-label">Max Float</div>
                    <div className="card-value green">{computed.length ? Math.max(...computed.map(a=>a.float)) : 0}</div>
                    <div className="card-sub">En esnek aktivite</div>
                  </div>
                  <div className="card">
                    <div className="card-label">Riskli Aktiviteler</div>
                    <div className="card-value amber">{computed.filter(a=>a.float>0 && a.float<=2).length}</div>
                    <div className="card-sub">Float 1–2 birim arası</div>
                  </div>
                </div>

                {/* Kritik Yol Gösterimi */}
                {criticalPath.length > 0 && (
                  <div className="path-box">
                    <div className="path-label">Kritik Yol</div>
                    <div style={{display:"flex",alignItems:"center",flexWrap:"wrap",gap:8}}>
                      {criticalPath.map((a, i) => (
                        <div key={a.id} style={{display:"flex",alignItems:"center",gap:6}}>
                          <div className="path-node" title={a.name}>{a.id}</div>
                          {i < criticalPath.length - 1 && <span className="path-arrow">→</span>}
                        </div>
                      ))}
                      <span className="path-duration">Toplam: {projectDuration} birim</span>
                    </div>
                    <div style={{marginTop:8,fontSize:11,fontFamily:"var(--mono)",color:"var(--gray-3)"}}>
                      Bu aktivitelerde yaşanacak her gecikme projenin teslim tarihini doğrudan uzatır.
                    </div>
                  </div>
                )}

                {/* Eskalasyon Uyarıları */}
                {computed.filter(a=>!a.critical && a.float<=2).length > 0 && (
                  <div className="alert alert-warn" style={{marginBottom:14}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <AlertTriangle size={16} />
                      <span>Riskli aktiviteler: {computed.filter(a=>!a.critical && a.float<=2).map(a=>`${a.id} (Float=${a.float})`).join(" · ")} — Float tükenirse kritik yola katılır.</span>
                    </div>
                  </div>
                )}

                {/* CPM Tablosu */}
                <div className="table-wrap">
                  <div className="table-header">
                  <div style={{display:"flex",alignItems:"center",gap:12}}>
                    <span className="table-title">CPM Hesaplama Tablosu — İleri / Geri Geçiş Sonuçları</span>
                    <span style={{fontSize:11,fontFamily:"var(--mono)",color:"var(--gray-4)"}}>ES=Erken Başlama · EF=Erken Bitiş · LS=Geç Başlama · LF=Geç Bitiş</span>
                  </div>
                  <div style={{display:"flex",gap:8}}>
                    <button className="btn btn-secondary btn-sm" onClick={exportToExcel} title="Excel olarak indir">
                      <FileSpreadsheet size={14} style={{marginRight:4}} />
                      Excel
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={exportToPDF} title="PDF olarak indir">
                      <FileText size={14} style={{marginRight:4}} />
                      PDF
                    </button>
                  </div>
                </div>
                  {computed.length === 0 ? (
                    <div className="empty"><div className="empty-icon"><BarChart3 size={32} /></div><div className="empty-text">Aktivite ekleyin</div></div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Aktivite Adı</th>
                          <th className="center">Süre</th>
                          <th>Önceki</th>
                          <th className="center">ES</th>
                          <th className="center">EF</th>
                          <th className="center">LS</th>
                          <th className="center">LF</th>
                          <th className="center">Float</th>
                          <th className="center">Durum</th>
                        </tr>
                      </thead>
                      <tbody>
                        {computed.map(a => (
                          <tr key={a.id} className={a.critical ? "crit-row" : ""}>
                            <td><span className="num" style={{color: a.critical ? "var(--red)" : "var(--navy)", fontWeight:700}}>{a.id}</span></td>
                            <td style={{fontWeight: a.critical ? 600 : 400}}>{a.name}</td>
                            <td className="center"><span className="num">{a.duration}</span></td>
                            <td><span style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--gray-4)"}}>{a.predecessors || "—"}</span></td>
                            <td className="center"><span className="num">{a.es}</span></td>
                            <td className="center"><span className="num">{a.ef}</span></td>
                            <td className="center"><span className="num">{a.ls}</span></td>
                            <td className="center"><span className="num">{a.lf}</span></td>
                            <td className="center"><span className={floatCellClass(a.float)}>{a.float}</span></td>
                            <td className="center">
                              {a.critical
                                ? <span className="crit-badge">KRİTİK</span>
                                : <span className="ok-badge">Esnek</span>
                              }
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Detaylı Analiz */}
                {selectedAct && (() => {
                  const a = computed.find(x => x.id === selectedAct);
                  if (!a) return null;
                  const succs = computed.filter(s => s.preds.includes(a.id));
                  return (
                    <div className="table-wrap">
                      <div className="table-header">
                        <span className="table-title">Aktivite Detayı — {a.id}: {a.name}</span>
                        <button className="btn btn-secondary btn-sm" onClick={() => setSelectedAct(null)}>Kapat</button>
                      </div>
                      <div style={{padding:"16px 18px",display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
                        {[
                          ["ES (Erken Başlama)", a.es],["EF (Erken Bitiş)", a.ef],
                          ["LS (Geç Başlama)", a.ls],["LF (Geç Bitiş)", a.lf],
                        ].map(([l,v]) => (
                          <div key={l} style={{background:"var(--gray-1)",borderRadius:6,padding:"10px 12px"}}>
                            <div style={{fontSize:10,fontFamily:"var(--mono)",color:"var(--gray-4)",marginBottom:4}}>{l}</div>
                            <div style={{fontSize:22,fontWeight:700,fontFamily:"var(--mono)",color:"var(--navy)"}}>{v}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{padding:"0 18px 16px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                        <div style={{background: a.float===0?"var(--red-light)":"var(--green-l)",borderRadius:6,padding:"10px 12px"}}>
                          <div style={{fontSize:10,fontFamily:"var(--mono)",color: a.float===0?"var(--red)":"var(--green)",marginBottom:4}}>TOTAL FLOAT</div>
                          <div style={{fontSize:22,fontWeight:700,fontFamily:"var(--mono)",color: a.float===0?"var(--red)":"var(--green)"}}>{a.float} birim</div>
                          <div style={{fontSize:11,fontFamily:"var(--mono)",color:"var(--gray-4)",marginTop:4}}>
                            {a.float===0?"Bu aktivite KRİTİK — gecikme tolere edilmez":a.float<=2?"DİKKAT: Float az — yakından izle":"Yeterli esneklik mevcut"}
                          </div>
                        </div>
                        <div style={{background:"var(--gray-1)",borderRadius:6,padding:"10px 12px"}}>
                          <div style={{fontSize:10,fontFamily:"var(--mono)",color:"var(--gray-4)",marginBottom:6}}>BAĞLANTILAR</div>
                          <div style={{fontSize:12,fontFamily:"var(--mono)"}}>
                            <div>← Önceki: <strong>{a.predecessors || "Yok"}</strong></div>
                            <div style={{marginTop:4}}>→ Sonraki: <strong>{succs.map(s=>s.id).join(", ") || "Yok (Son aktivite)"}</strong></div>
                            {a.lag && parseInt(a.lag) > 0 && <div style={{marginTop:4}}><Clock size={12} style={{marginRight:4,display:"inline-block"}} />Lag: <strong>{a.lag} birim</strong></div>}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </>
            )}

            {/* ── TAB: GANTT ── */}
            {activeTab === "gantt" && (
              <>
                {computed.length === 0 ? (
                  <div className="empty"><div className="empty-icon"><Calendar size={32} /></div><div className="empty-text">Aktivite ekleyerek Gantt şemasını görün</div></div>
                ) : (
                  <>
                    <div style={{marginBottom:14,display:"flex",gap:16,alignItems:"center"}}>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <div style={{width:16,height:10,background:"var(--red)",borderRadius:2}}></div>
                        <span style={{fontSize:11,fontFamily:"var(--mono)",color:"var(--gray-4)"}}>Kritik aktivite</span>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <div style={{width:16,height:10,background:"var(--navy-light)",borderRadius:2}}></div>
                        <span style={{fontSize:11,fontFamily:"var(--mono)",color:"var(--gray-4)"}}>Normal aktivite</span>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <div style={{width:16,height:6,background:"repeating-linear-gradient(90deg,var(--gray-3) 0,var(--gray-3) 4px,transparent 4px,transparent 8px)",borderRadius:2}}></div>
                        <span style={{fontSize:11,fontFamily:"var(--mono)",color:"var(--gray-4)"}}>Float (esneklik)</span>
                      </div>
                      <span style={{marginLeft:"auto",fontSize:11,fontFamily:"var(--mono)",color:"var(--gray-4)"}}>
                        Toplam: {projectDuration} birim
                      </span>
                    </div>
                    <div className="gantt-wrap">
                      <div className="gantt-inner">
                        <div style={{minWidth: 200 + projectDuration * dayW + 20}}>
                          {/* Header row */}
                          <div className="gantt-row header-row">
                            <div className="gantt-label">Aktivite</div>
                            <div className="gantt-timeline">
                              <div className="gantt-day-header">
                                {Array.from({length: projectDuration}, (_, i) => (
                                  <div key={i} className="gantt-day-cell" style={{minWidth:dayW}}>
                                    {(i+1) % Math.max(1, Math.floor(projectDuration/10)) === 0 || i===0 ? i+1 : ""}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                          {/* Activity rows */}
                          {computed.map(a => {
                            const left = (a.es - 1) * dayW;
                            const width = a.duration * dayW;
                            const floatWidth = a.float * dayW;
                            return (
                              <div key={a.id} className={`gantt-row ${a.critical ? "crit-gantt" : ""}`}>
                                <div className="gantt-label" title={a.name} style={{color: a.critical ? "var(--red)" : "var(--text)", fontWeight: a.critical ? 700 : 400}}>
                                  <span style={{marginRight:6,fontFamily:"var(--mono)",fontSize:10,fontWeight:700,color:a.critical?"var(--red)":"var(--gray-4)"}}>{a.id}</span>
                                  {a.name}
                                </div>
                                <div className="gantt-timeline">
                                  <div className="gantt-bar-container">
                                    {/* Grid lines */}
                                    {Array.from({length: projectDuration}, (_, i) => (
                                      <div key={i} className="gantt-grid-line" style={{left: i * dayW}} />
                                    ))}
                                    {/* Float bar */}
                                    {a.float > 0 && (
                                      <div className="gantt-bar float-bar" style={{left: left + width, width: floatWidth}} />
                                    )}
                                    {/* Main bar */}
                                    <div className={`gantt-bar ${a.critical ? "critical-bar" : "normal-bar"}`} style={{left, width}}>
                                      {width > 30 && `${a.es}→${a.ef}`}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}

            {/* ── TAB: PERT ── */}
            {activeTab === "pert" && (
              <>
                <div className="alert alert-info" style={{marginBottom:18}}>
                  3-Nokta Tahmin (PERT); belirsizlik yüksek projelerde tek nokta yerine iyimser/gerçekçi/kötümser süre tahminlerini ağırlıklı ortalamayla birleştirir.
                </div>
                <div className="pert-grid">
                  {/* PERT Hesaplayıcı */}
                  <div className="pert-card">
                    <div className="pert-title">PERT / 3-Nokta Tahmin Hesaplayıcı</div>
                    <div className="pert-inputs">
                      <div className="form-col">
                        <label>İyimser (O)</label>
                        <input type="number" value={pertForm.O} onChange={e => setPertForm(f=>({...f,O:e.target.value}))} placeholder="3" />
                      </div>
                      <div className="form-col">
                        <label>Gerçekçi (M)</label>
                        <input type="number" value={pertForm.M} onChange={e => setPertForm(f=>({...f,M:e.target.value}))} placeholder="5" />
                      </div>
                      <div className="form-col">
                        <label>Kötümser (P)</label>
                        <input type="number" value={pertForm.P} onChange={e => setPertForm(f=>({...f,P:e.target.value}))} placeholder="10" />
                      </div>
                    </div>
                    <div className="pert-result">
                      <div className="pert-formula">(O + 4M + P) / 6</div>
                      <div className="pert-value">{pertResult.te} <span>birim (beklenen süre)</span></div>
                      <div className="pert-secondary">
                        <div className="pert-sec-item">Std. Sapma: <strong>{pertResult.sd}</strong></div>
                        <div className="pert-sec-item">Varyans: <strong>{pertResult.variance}</strong></div>
                        <div className="pert-sec-item">Aralık (±1σ): <strong>{+(pertResult.te - pertResult.sd).toFixed(2)} – {+(pertResult.te + pertResult.sd).toFixed(2)}</strong></div>
                      </div>
                    </div>
                  </div>

                  {/* Proje Olasılık Analizi */}
                  <div className="pert-card">
                    <div className="pert-title">Proje Tamamlanma Güven Aralığı</div>
                    {computed.filter(a=>a.critical).length > 0 ? (
                      (() => {
                        const critVarSum = criticalPath.reduce((acc, a) => acc + Math.pow((10-3)/6, 2), 0);
                        const projSD = +Math.sqrt(critVarSum).toFixed(2);
                        return (
                          <div>
                            <div style={{marginBottom:12,fontSize:12,color:"var(--gray-4)",fontFamily:"var(--mono)"}}>
                              Kritik yol üzerindeki aktivitelerin varyansları toplanarak proje süresi güven aralığı hesaplanır.
                            </div>
                            {[
                              ["Proje Süresi (CPM)", projectDuration, "birim", "var(--navy)"],
                              ["Kritik Aktivite Sayısı", criticalPath.length, "aktivite", "var(--red)"],
                              ["Tahmini Proje Std.Sapma", projSD, "birim", "var(--amber)"],
                              ["%68 Güven Aralığı", `${projectDuration - projSD} – ${projectDuration + projSD}`, "birim", "var(--green)"],
                              ["%95 Güven Aralığı", `${+(projectDuration - 2*projSD).toFixed(1)} – ${+(projectDuration + 2*projSD).toFixed(1)}`, "birim", "var(--teal)"],
                            ].map(([l,v,u,c]) => (
                              <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid var(--gray-2)"}}>
                                <span style={{fontSize:12,color:"var(--gray-4)",fontFamily:"var(--mono)"}}>{l}</span>
                                <span style={{fontSize:13,fontWeight:700,fontFamily:"var(--mono)",color:c}}>{v} <span style={{fontWeight:400,color:"var(--gray-4)",fontSize:11}}>{u}</span></span>
                              </div>
                            ))}
                          </div>
                        );
                      })()
                    ) : (
                      <div className="empty"><div className="empty-text">CPM hesaplaması için aktivite ekleyin</div></div>
                    )}
                  </div>
                </div>

                {/* Aktivite bazlı PERT */}
                <div className="table-wrap">
                  <div className="table-header">
                    <span className="table-title">Aktivite Bazlı PERT Analizi</span>
                    <span style={{fontSize:11,fontFamily:"var(--mono)",color:"var(--gray-4)"}}>Kritik aktiviteler için 3-nokta tahmin önerilmektedir</span>
                  </div>
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Aktivite</th>
                        <th className="center">Mevcut Süre</th>
                        <th className="center">Durum</th>
                        <th className="center">Öneri (Te ile değiştirin)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {computed.map(a => (
                        <tr key={a.id} className={a.critical ? "crit-row" : ""}>
                          <td><span className="num" style={{color:a.critical?"var(--red)":"var(--navy)",fontWeight:700}}>{a.id}</span></td>
                          <td>{a.name}</td>
                          <td className="center"><span className="num">{a.duration} birim</span></td>
                          <td className="center">{a.critical ? <span className="crit-badge">KRİTİK</span> : <span className="ok-badge">Esnek</span>}</td>
                          <td className="center" style={{fontSize:11,fontFamily:"var(--mono)",color:"var(--gray-4)"}}>
                            {a.critical ? "3-nokta tahmin ZORUNLU" : "Opsiyonel"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ── TAB: AĞ DIYAGRAMI ── */}
            {activeTab === "network" && (
              <div style={{padding:20}}>
                <div style={{textAlign:"center", marginBottom:20}}>
                  <h2 style={{color:"var(--navy)", marginBottom:8}}>🎯 Görsel Ağ Diyagramı</h2>
                  <p style={{color:"var(--gray-4)"}}>Aktiviteler arasındaki ilişkileri interaktif diyagramda görün</p>
                </div>
                <NetworkDiagram activities={activities} computed={computed} />
              </div>
            )}

            {/* ── TAB: KAYNAKLAR ── */}
            {activeTab === "resources" && (
              <div style={{padding:20}}>
                <div style={{textAlign:"center", marginBottom:20}}>
                  <h2 style={{color:"var(--navy)", marginBottom:8}}>👥 Kaynak Yönetimi</h2>
                  <p style={{color:"var(--gray-4)"}}>Personel ve ekipman atama, kullanım oranları</p>
                </div>
                <ResourceAssignment 
                  activities={computed}
                  resources={resources}
                  assignments={resourceAssignments}
                  onAssignmentsChange={setResourceAssignments}
                />
              </div>
            )}

            {/* ── TAB: MALİYETLER ── */}
            {activeTab === "costs" && (
              <div style={{padding:20}}>
                <div style={{textAlign:"center", marginBottom:20}}>
                  <h2 style={{color:"var(--navy)", marginBottom:8}}>💰 Maliyet Analizi</h2>
                  <p style={{color:"var(--gray-4)"}}>Bütçe, ROI ve maliyet optimizasyonu</p>
                </div>
                <CostAnalysis 
                  activities={computed}
                  resourceAssignments={resourceAssignments}
                  resources={resources}
                />
              </div>
            )}

            {/* ── TAB: BAĞIMLILIK DEFTERİ ── */}
            {activeTab === "dep" && (
              <>
                <div className="dep-form">
                  <div className="dep-form-title">Yeni Bağımlılık Kaydı</div>
                  <div className="dep-row">
                    <div className="form-col" style={{minWidth:120}}>
                      <label>Etkilenen Aktivite</label>
                      <input value={depForm.activity} onChange={e=>setDepForm(f=>({...f,activity:e.target.value}))} placeholder="K11" />
                    </div>
                    <div className="form-col" style={{minWidth:120}}>
                      <label>Önceki Aktivite / Karar</label>
                      <input value={depForm.predecessor} onChange={e=>setDepForm(f=>({...f,predecessor:e.target.value}))} placeholder="K7, K10" />
                    </div>
                    <div className="form-col" style={{minWidth:100}}>
                      <label>Bağımlılık Türü</label>
                      <select value={depForm.type} onChange={e=>setDepForm(f=>({...f,type:e.target.value}))}>
                        <option>FS</option><option>SS</option><option>FF</option><option>SF</option>
                        <option>FS-External</option><option>FS-Mandatory</option>
                      </select>
                    </div>
                    <div className="form-col" style={{minWidth:120}}>
                      <label>Sorumlu</label>
                      <input value={depForm.owner} onChange={e=>setDepForm(f=>({...f,owner:e.target.value}))} placeholder="Proje Müdürü" />
                    </div>
                    <div className="form-col" style={{minWidth:100}}>
                      <label>Durum</label>
                      <select value={depForm.status} onChange={e=>setDepForm(f=>({...f,status:e.target.value}))}>
                        <option>Bekliyor</option><option>Tamamlandı</option><option>Risk Altında</option>
                      </select>
                    </div>
                    <div className="form-col" style={{minWidth:160}}>
                      <label>Not</label>
                      <input value={depForm.notes} onChange={e=>setDepForm(f=>({...f,notes:e.target.value}))} placeholder="Ek açıklama..." />
                    </div>
                    <div className="form-col" style={{justifyContent:"flex-end",minWidth:80}}>
                      <label>&nbsp;</label>
                      <button className="btn btn-primary btn-sm" onClick={() => {
                        if (!depForm.activity) return;
                        setDeps(prev => [...prev, { ...depForm, id: `DEP-${String(prev.length+1).padStart(3,"0")}` }]);
                        setDepForm(f => ({...f, activity:"", predecessor:"", owner:"", notes:""}));
                      }}>Kaydet</button>
                    </div>
                  </div>
                </div>

                <div className="dep-table-wrap">
                  {deps.length === 0 ? (
                    <div className="empty"><div className="empty-icon"><Link size={32} /></div><div className="empty-text">Bağımlılık kaydı yok. Yukarıdan ekleyin.</div></div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Etkilenen Aktivite</th>
                          <th>Önceki Aktivite</th>
                          <th>Tür</th>
                          <th>Sorumlu</th>
                          <th>Durum</th>
                          <th>Not</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {deps.map((d, i) => (
                          <tr key={d.id}>
                            <td><span style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--gray-4)"}}>{d.id}</span></td>
                            <td><span style={{fontFamily:"var(--mono)",fontWeight:700}}>{d.activity}</span></td>
                            <td><span style={{fontFamily:"var(--mono)"}}>{d.predecessor}</span></td>
                            <td><span className="dep-type-badge">{d.type}</span></td>
                            <td style={{fontSize:12}}>{d.owner}</td>
                            <td>
                              <span className={`status-badge ${d.status==="Tamamlandı"?"status-ok":d.status==="Risk Altında"?"status-risk":"status-wait"}`}>
                                {d.status}
                              </span>
                            </td>
                            <td style={{fontSize:11,color:"var(--gray-4)"}}>{d.notes}</td>
                            <td>
                              <button className="btn btn-danger btn-sm" onClick={() => setDeps(prev => prev.filter((_,j)=>j!==i))}><Trash2 size={12} style={{marginRight:4}} />Sil</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {deps.filter(d=>d.status==="Risk Altında").length > 0 && (
                  <div className="alert alert-danger" style={{marginTop:14}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <AlertCircle size={16} />
                      <span>Risk altında bağımlılık: {deps.filter(d=>d.status==="Risk Altında").map(d=>d.id).join(" · ")} — Eskalasyon gerekebilir.</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </main>
        </div>

        {/* PRESETS MODAL */}
        {showPresets && (
          <div className="modal-overlay" onClick={() => setShowPresets(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <span className="modal-title">Hazır Kızılay Şablonları</span>
                <button className="btn btn-secondary btn-sm" onClick={() => setShowPresets(false)}><X size={14} /></button>
              </div>
              <div className="modal-body">
                {PRESETS.map(p => (
                  <div key={p.id} className="preset-item" onClick={() => loadPreset(p)}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
                      <span className="preset-name">{p.name}</span>
                      <span style={{background:"var(--red-light)",color:"var(--red)",fontSize:10,fontFamily:"var(--mono)",padding:"2px 8px",borderRadius:10}}>{p.category}</span>
                    </div>
                    <div className="preset-desc">{p.desc} · {p.activities.length} aktivite</div>
                  </div>
                ))}
                {customTemplates.length > 0 && (
                  <>
                    <div style={{margin:"20px 0",padding:"10px 0",borderTop:"1px solid var(--gray-2)",borderBottom:"1px solid var(--gray-2)"}}>
                      <div style={{fontSize:12,fontFamily:"var(--mono)",color:"var(--gray-4)",marginBottom:8,textTransform:"uppercase",letterSpacing:"1px"}}>Özel Şablonlarınız</div>
                    </div>
                    {customTemplates.map(t => (
                      <div key={t.id} className="preset-item" onClick={() => loadCustomTemplate(t)}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
                          <span className="preset-name">{t.name}</span>
                          <div style={{display:"flex",gap:6,alignItems:"center"}}>
                            <span style={{background:"var(--green-l)",color:"var(--green)",fontSize:10,fontFamily:"var(--mono)",padding:"2px 8px",borderRadius:10}}>{t.category}</span>
                            <button 
                              className="btn btn-danger btn-sm" 
                              onClick={e => { e.stopPropagation(); deleteTemplate(t.id); }}
                              style={{padding:"2px 6px",fontSize:10}}
                            >
                              <Trash2 size={10} />
                            </button>
                          </div>
                        </div>
                        <div className="preset-desc">{t.description} · {t.activities.length} aktivite</div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SAVE TEMPLATE MODAL */}
        {showSaveTemplate && (
          <div className="modal-overlay" onClick={() => setShowSaveTemplate(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <span className="modal-title">Şablon Olarak Kaydet</span>
                <button className="btn btn-secondary btn-sm" onClick={() => setShowSaveTemplate(false)}><X size={14} /></button>
              </div>
              <div className="modal-body">
                <div style={{marginBottom:16}}>
                  <label style={{display:"block",marginBottom:6,fontSize:10,fontFamily:"var(--mono)",color:"var(--gray-4)",textTransform:"uppercase",letterSpacing:"1px"}}>Şablon Adı</label>
                  <input 
                    value={templateForm.name}
                    onChange={e => setTemplateForm(f => ({...f, name: e.target.value}))}
                    placeholder="Örnek: İnşaat Projesi Şablonu"
                    style={{width:"100%",padding:"8px 12px",border:"1.5px solid var(--gray-2)",borderRadius:"4px",fontSize:"13px"}}
                    autoFocus
                  />
                </div>
                <div style={{marginBottom:16}}>
                  <label style={{display:"block",marginBottom:6,fontSize:10,fontFamily:"var(--mono)",color:"var(--gray-4)",textTransform:"uppercase",letterSpacing:"1px"}}>Açıklama (Opsiyonel)</label>
                  <textarea 
                    value={templateForm.description}
                    onChange={e => setTemplateForm(f => ({...f, description: e.target.value}))}
                    placeholder="Şablonun kullanım amacı ve özellikleri..."
                    style={{width:"100%",padding:"8px 12px",border:"1.5px solid var(--gray-2)",borderRadius:"4px",fontSize:"13px",minHeight:"80px",resize:"vertical"}}
                  />
                </div>
                <div style={{background:"var(--gray-1)",borderRadius:"6px",padding:"12px",marginBottom:16}}>
                  <div style={{fontSize:11,fontFamily:"var(--mono)",color:"var(--gray-4)",marginBottom:4}}>Kaydedilecek Aktiviteler</div>
                  <div style={{fontSize:12,fontWeight:600,color:"var(--navy)"}}>{computed.length} aktivite</div>
                  <div style={{fontSize:10,color:"var(--gray-4)",marginTop:4}}>
                    Toplam süre: {projectDuration} birim · Kritik aktiviteler: {criticalPath.length}
                  </div>
                </div>
                <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
                  <button className="btn btn-secondary btn-sm" onClick={() => setShowSaveTemplate(false)}>İptal</button>
                  <button 
                    className="btn btn-primary btn-sm" 
                    onClick={saveTemplate}
                    disabled={!templateForm.name.trim() || computed.length === 0}
                  >
                    <Save size={14} style={{marginRight:6}} />
                    Kaydet
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
