// CSS Variables and Base Styles
export const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@300;400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy: #0f172a;
    --red: #c0392b;
    --red-l: #fde8e6;
    --red-light: #fadbd8;
    --green: #27ae60;
    --green-l: #e8f8f5;
    --orange: #f39c12;
    --orange-l: #fef5e7;
    --blue: #3498db;
    --blue-l: #ebf5fb;
    --gray-1: #f8f9fa;
    --gray-2: #e9ecef;
    --gray-3: #6c757d;
    --gray-4: #495057;
    --mono: "IBM Plex Mono", monospace;
    --sans: "IBM Plex Sans", sans-serif;
  }

  body {
    font-family: var(--sans);
    font-size: 13px;
    color: var(--navy);
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    padding: 20px;
  }

  /* Layout */
  .app {
    max-width: 1400px;
    margin: 0 auto;
    background: white;
    border-radius: 12px;
    box-shadow: 0 20px 60px rgba(0,0,0,0.15);
    display: grid;
    grid-template-columns: 320px 1fr;
    overflow: hidden;
  }

  .sidebar { background: var(--gray-1); border-right: 1px solid var(--gray-2); padding: 20px; overflow-y: auto; max-height: calc(100vh - 40px); }
  .content { padding: 20px; overflow-y: auto; max-height: calc(100vh - 40px); }

  /* Typography */
  h1 { font-size: 24px; font-weight: 700; margin-bottom: 16px; color: var(--navy); }
  h2 { font-size: 18px; font-weight: 600; margin-bottom: 12px; color: var(--navy); }
  h3 { font-size: 16px; font-weight: 600; margin-bottom: 8px; color: var(--navy); }

  /* Forms */
  .form-group { margin-bottom: 16px; }
  label { display: block; margin-bottom: 4px; font-weight: 500; font-size: 12px; color: var(--gray-4); text-transform: uppercase; letter-spacing: 0.5px; }
  input, select, textarea { width: 100%; padding: 8px 12px; border: 1.5px solid var(--gray-2); border-radius: 6px; font-size: 13px; transition: all 0.2s; }
  input:focus, select:focus, textarea:focus { outline: none; border-color: var(--blue); box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1); }

  /* Buttons */
  .btn {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 8px 16px; border: none; border-radius: 6px; font-size: 13px; font-weight: 500;
    cursor: pointer; transition: all 0.2s; text-decoration: none; font-family: inherit;
  }
  .btn-primary { background: var(--navy); color: white; }
  .btn-primary:hover { background: #1e293b; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(15, 23, 42, 0.2); }
  .btn-secondary { background: var(--gray-2); color: var(--gray-4); }
  .btn-secondary:hover { background: var(--gray-3); color: white; }
  .btn-danger { background: var(--red); color: white; }
  .btn-danger:hover { background: #e74c3c; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(192, 57, 43, 0.2); }
  .btn-sm { padding: 6px 12px; font-size: 12px; }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none !important; }

  /* Cards */
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px; }
  .card { background: white; border-radius: 8px; padding: 16px; border: 1px solid var(--gray-2); box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
  .card-title { font-size: 12px; color: var(--gray-3); margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px; }
  .card-value { font-size: 24px; font-weight: 700; color: var(--navy); }
  .card-subtitle { font-size: 11px; color: var(--gray-4); margin-top: 4px; }

  /* Tables */
  .table-wrap { background: white; border-radius: 8px; border: 1px solid var(--gray-2); overflow: hidden; margin-bottom: 16px; }
  .table-header { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: var(--gray-1); border-bottom: 1px solid var(--gray-2); }
  .table-title { font-weight: 600; color: var(--navy); }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th, td { padding: 8px 12px; text-align: left; border-bottom: 1px solid var(--gray-2); }
  th { background: var(--gray-1); font-weight: 600; font-family: var(--mono); color: var(--gray-4); }
  tr:hover { background: var(--gray-1); }

  /* Activity List */
  .sb-section { margin-bottom: 24px; }
  .sb-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; font-weight: 600; }
  .sb-count { background: var(--navy); color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-family: var(--mono); }
  .act-list { max-height: 400px; overflow-y: auto; }
  .act-item { background: white; border: 1px solid var(--gray-2); border-radius: 6px; padding: 12px; margin-bottom: 8px; cursor: pointer; transition: all 0.2s; }
  .act-item:hover { border-color: var(--blue); box-shadow: 0 2px 8px rgba(52, 152, 219, 0.1); }
  .act-item.selected { border-color: var(--blue); background: var(--blue-l); }
  .act-item.critical { border-color: var(--red); background: var(--red-l); }
  .act-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
  .act-id { font-family: var(--mono); font-weight: 600; padding: 2px 6px; border-radius: 4px; font-size: 11px; }
  .act-id.critical { background: var(--red); color: white; }
  .act-name { font-weight: 500; }
  .act-meta { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .meta-chip { background: var(--gray-2); padding: 2px 6px; border-radius: 4px; font-size: 11px; font-family: var(--mono); }
  .float-0 { background: var(--red); color: white; }
  .float-low { background: var(--orange); color: white; }
  .float-ok { background: var(--green); color: white; }

  /* Modals */
  .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
  .modal { background: white; border-radius: 12px; max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
  .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid var(--gray-2); }
  .modal-title { font-weight: 600; font-size: 16px; }
  .modal-body { padding: 20px; }

  /* Presets */
  .preset-item { background: var(--gray-1); border: 1px solid var(--gray-2); border-radius: 6px; padding: 12px; margin-bottom: 8px; cursor: pointer; transition: all 0.2s; }
  .preset-item:hover { border-color: var(--blue); box-shadow: 0 2px 8px rgba(52, 152, 219, 0.1); }
  .preset-name { font-weight: 600; margin-bottom: 4px; }
  .preset-desc { font-size: 12px; color: var(--gray-4); }

  /* Empty States */
  .empty { text-align: center; padding: 40px 20px; color: var(--gray-3); }
  .empty-icon { margin-bottom: 12px; opacity: 0.5; }
  .empty-text { font-size: 14px; }

  /* Alerts */
  .alert { padding: 12px; border-radius: 6px; margin-bottom: 16px; }
  .alert-warn { background: var(--orange-l); border: 1px solid var(--orange); color: #856404; }
  .alert-danger { background: var(--red-l); border: 1px solid var(--red); color: #721c24; }
  .alert-info { background: var(--blue-l); border: 1px solid var(--blue); color: #0c5460; }

  /* Status Badges */
  .status-badge { padding: 2px 8px; border-radius: 12px; font-size: 10px; font-weight: 500; font-family: var(--mono); }
  .status-ok { background: var(--green-l); color: var(--green); }
  .status-risk { background: var(--orange-l); color: var(--orange); }
  .status-wait { background: var(--gray-2); color: var(--gray-4); }

  /* Dependency Types */
  .dep-type-badge { background: var(--blue-l); color: var(--blue); padding: 2px 6px; border-radius: 4px; font-size: 10px; font-family: var(--mono); }

  /* Tabs */
  .tabs { display: flex; gap: 4px; margin-bottom: 20px; border-bottom: 2px solid var(--gray-2); }
  .tab { padding: 8px 16px; background: none; border: none; border-bottom: 2px solid transparent; font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s; }
  .tab:hover { color: var(--blue); }
  .tab.active { border-bottom-color: var(--blue); color: var(--blue); }

  /* Gantt Chart */
  .gantt-container { background: white; border: 1px solid var(--gray-2); border-radius: 8px; overflow: auto; margin-bottom: 16px; }
  .gantt-header { display: flex; background: var(--gray-1); border-bottom: 1px solid var(--gray-2); font-size: 11px; font-family: var(--mono); }
  .gantt-row { display: flex; border-bottom: 1px solid var(--gray-2); min-height: 32px; }
  .gantt-activity { flex: 0 0 120px; padding: 8px; border-right: 1px solid var(--gray-2); font-size: 12px; }
  .gantt-timeline { flex: 1; position: relative; }
  .gantt-bar { position: absolute; height: 20px; top: 6px; border-radius: 3px; display: flex; align-items: center; padding: 0 4px; font-size: 10px; color: white; font-weight: 500; }
  .gantt-bar.critical { background: var(--red); }
  .gantt-bar.normal { background: var(--blue); }

  /* Responsive */
  @media (max-width: 768px) {
    .app { grid-template-columns: 1fr; max-width: 100%; }
    .sidebar { border-right: none; border-bottom: 1px solid var(--gray-2); max-height: none; }
    .content { padding: 16px; }
    .cards { grid-template-columns: 1fr; }
  }
`;
