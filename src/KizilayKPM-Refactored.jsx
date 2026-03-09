import { useState, useCallback, useMemo, useEffect } from "react";
import { Clock, AlertTriangle, ClipboardList, Calendar, Settings, Link, Trash2, Edit, X, Users, Package, TrendingUp, Activity } from "lucide-react";

// Import modular components and utilities
import { CSS } from './styles/styles.js';
import { computeCPM, getCriticalPath, getProjectDuration } from './utils/cpm.js';
import { calculatePERT, calculateProjectPERT } from './utils/pert.js';
import { exportToExcel, exportToPDF } from './utils/exports.js';
import { STORAGE_KEYS, saveToLocalStorage, loadFromLocalStorage, isLocalStorageAvailable } from './utils/storage.js';
import { PRESETS } from './data/presets.js';

// Import UI components
import { ExportButtons } from './components/ExportButtons.jsx';
import { SaveTemplateButton } from './components/SaveTemplateButton.jsx';
import { Modal } from './components/Modal.jsx';
import { EmptyState, Alert } from './components/UIComponents.jsx';
import { NetworkDiagram } from './components/NetworkDiagram.jsx';
import { ResourceAssignment } from './components/ResourceAssignment.jsx';
import { CostAnalysis } from './components/CostAnalysis.jsx';

// Import data
import { DEFAULT_RESOURCES } from './data/resources.js';

export default function KizilayKPM() {
  // State management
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
  const [resources, setResources] = useState(DEFAULT_RESOURCES);
  const [resourceAssignments, setResourceAssignments] = useState([]);

  // Computed values
  const computed = useMemo(() => computeCPM(activities), [activities]);
  const criticalPath = useMemo(() => getCriticalPath(computed), [computed]);
  const projectDuration = useMemo(() => getProjectDuration(computed), [computed]);
  const pertResult = useMemo(() => calculatePERT(pertForm.O, pertForm.M, pertForm.P), [pertForm]);
  const projectPertResult = useMemo(() => calculateProjectPERT(activities, pertForm), [activities, pertForm]);

  // LocalStorage integration
  useEffect(() => {
    if (!isLocalStorageAvailable()) return;
    
    const savedActivities = loadFromLocalStorage(STORAGE_KEYS.ACTIVITIES);
    if (savedActivities) {
      setActivities(savedActivities);
    }
    
    const savedTemplates = loadFromLocalStorage(STORAGE_KEYS.TEMPLATES, []);
    setCustomTemplates(savedTemplates);
  }, []);

  useEffect(() => {
    if (!isLocalStorageAvailable()) return;
    saveToLocalStorage(STORAGE_KEYS.ACTIVITIES, activities);
  }, [activities]);

  useEffect(() => {
    if (!isLocalStorageAvailable()) return;
    saveToLocalStorage(STORAGE_KEYS.TEMPLATES, customTemplates);
  }, [customTemplates]);

  // Activity management functions
  const addAct = useCallback(() => {
    if (!form.name.trim() || !form.duration.trim()) return;
    const newAct = {
      id: form.id.trim() || String.fromCharCode(65 + activities.length),
      name: form.name.trim(),
      duration: form.duration.trim(),
      predecessors: form.predecessors.trim(),
      lag: form.lag.trim()
    };
    setActivities(prev => [...prev, newAct]);
    setForm({ id:"", name:"", duration:"", predecessors:"", lag:"0" });
  }, [form, activities]);

  const updateAct = useCallback(() => {
    if (!form.name.trim() || !form.duration.trim()) return;
    setActivities(prev => prev.map(a => a.id === editId ? {
      ...a,
      name: form.name.trim(),
      duration: form.duration.trim(),
      predecessors: form.predecessors.trim(),
      lag: form.lag.trim()
    } : a));
    setForm({ id:"", name:"", duration:"", predecessors:"", lag:"0" });
    setEditId(null);
  }, [form, editId]);

  const deleteAct = useCallback((id) => {
    setActivities(prev => prev.filter(a => a.id !== id));
    if (selectedAct === id) setSelectedAct(null);
  }, [selectedAct]);

  const startEdit = useCallback((act) => {
    setForm({
      id: act.id,
      name: act.name,
      duration: act.duration,
      predecessors: act.predecessors || "",
      lag: act.lag || "0"
    });
    setEditId(act.id);
  }, []);

  const clearAll = useCallback(() => {
    setActivities([]);
    setForm({ id:"", name:"", duration:"", predecessors:"", lag:"0" });
    setEditId(null);
  }, []);

  // Template management
  const saveTemplate = useCallback(() => {
    if (!templateForm.name.trim() || activities.length === 0) return;
    
    const newTemplate = {
      id: `custom-${Date.now()}`,
      name: templateForm.name.trim(),
      description: templateForm.description.trim() || "Özel şablon",
      category: "Özel",
      activities: [...activities],
      createdAt: new Date().toISOString()
    };
    
    setCustomTemplates(prev => [...prev, newTemplate]);
    setTemplateForm({ name: "", description: "" });
    setShowSaveTemplate(false);
  }, [templateForm, activities]);

  const deleteTemplate = useCallback((templateId) => {
    setCustomTemplates(prev => prev.filter(t => t.id !== templateId));
  }, []);

  const loadPreset = useCallback((preset) => {
    setActivities(preset.activities);
    setForm({ id:"", name:"", duration:"", predecessors:"", lag:"0" });
    setEditId(null);
    setSelectedAct(null);
    setShowPresets(false);
  }, []);

  const loadCustomTemplate = useCallback((template) => {
    setActivities(template.activities);
    setForm({ id:"", name:"", duration:"", predecessors:"", lag:"0" });
    setEditId(null);
    setSelectedAct(null);
    setShowPresets(false);
  }, []);

  // Dependency management
  const addDep = useCallback(() => {
    if (!depForm.activity.trim() || !depForm.predecessor.trim()) return;
    setDeps(prev => [...prev, { ...depForm, id: Date.now().toString() }]);
    setDepForm({ activity:"", predecessor:"", type:"FS", owner:"", status:"Bekliyor", notes:"" });
  }, [depForm]);

  // Utility functions
  const floatClass = (f) => f === 0 ? "float-0" : f <= 2 ? "float-low" : "float-ok";
  const floatCellClass = (f) => f === 0 ? "float-0-cell" : f <= 2 ? "float-low-cell" : "float-ok-cell";

  // Gantt calculations
  const ganttDays = projectDuration;
  const dayW = Math.max(14, Math.min(28, Math.floor(700 / Math.max(ganttDays, 1))));

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        {/* Header */}
        <header className="header">
          <div className="header-left">
            <h1 style={{display:"flex",alignItems:"center",gap:8}}>
              <Package size={28} style={{color:"var(--red)"}} />
              Kızılay Proje Yönetim Ofisi
            </h1>
          </div>
          <div className="header-right">
            <button className="btn btn-secondary btn-sm" onClick={() => setShowPresets(true)}>
              <Settings size={14} style={{marginRight:4}} />
              Hazır Şablon Yükle
            </button>
          </div>
        </header>

        {/* Main Layout */}
        <div className="main-layout">
          {/* Sidebar */}
          <aside className="sidebar">
            {/* Activity Form */}
            <div className="sb-section">
              <div className="sb-header">Aktivite Ekle</div>
              <div className="form-group">
                <label>ID</label>
                <input value={form.id} onChange={e => setForm(f => ({...f, id: e.target.value}))} placeholder="Otomatik" />
              </div>
              <div className="form-group">
                <label>Aktivite Adı</label>
                <input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Aktivite adı girin" />
              </div>
              <div className="form-group">
                <label>Süre (gün)</label>
                <input type="number" value={form.duration} onChange={e => setForm(f => ({...f, duration: e.target.value}))} placeholder="Süre" />
              </div>
              <div className="form-group">
                <label>Önceki Aktiviteler</label>
                <input value={form.predecessors} onChange={e => setForm(f => ({...f, predecessors: e.target.value}))} placeholder="A,B,C" />
              </div>
              <div className="form-group">
                <label>Lag (gecikme)</label>
                <input type="number" value={form.lag} onChange={e => setForm(f => ({...f, lag: e.target.value}))} placeholder="0" />
              </div>
              {editId ? (
                <div style={{display:"flex",gap:6}}>
                  <button className="btn btn-primary btn-sm" onClick={updateAct}>Güncelle</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => { setEditId(null); setForm({ id:"", name:"", duration:"", predecessors:"", lag:"0" }); }}>İptal</button>
                </div>
              ) : (
                <button className="btn btn-primary btn-sm" onClick={addAct}>Ekle</button>
              )}
            </div>

            {/* Activity List */}
            <div className="sb-section">
              <div className="sb-header">
                Aktivite Listesi
                <span className="sb-count">{computed.length}</span>
              </div>
              <div className="act-list">
                {computed.length === 0 ? (
                  <EmptyState type="activities" message="Henüz aktivite yok" />
                ) : (
                  computed.map(a => (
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
                        <button className="btn btn-secondary btn-sm" onClick={e => { e.stopPropagation(); startEdit(a); }}>
                          <Edit size={12} style={{marginRight:4}} />Düzenle
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={e => { e.stopPropagation(); deleteAct(a.id); }}>
                          <Trash2 size={12} style={{marginRight:4}} />Sil
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <SaveTemplateButton 
                computed={computed} 
                onClick={() => setShowSaveTemplate(true)} 
              />
            </div>
          </aside>

          {/* Content Area */}
          <main className="content">
            {/* Tabs */}
            <div className="tabs">
              <button className={`tab ${activeTab === "cpm" ? "active" : ""}`} onClick={() => setActiveTab("cpm")}>CPM Analiz</button>
              <button className={`tab ${activeTab === "pert" ? "active" : ""}`} onClick={() => setActiveTab("pert")}>PERT Analiz</button>
              <button className={`tab ${activeTab === "gantt" ? "active" : ""}`} onClick={() => setActiveTab("gantt")}>Gantt Şeması</button>
              <button className={`tab ${activeTab === "network" ? "active" : ""}`} onClick={() => setActiveTab("network")}>Ağ Diyagramı</button>
              <button className={`tab ${activeTab === "resources" ? "active" : ""}`} onClick={() => setActiveTab("resources")}>Kaynaklar</button>
              <button className={`tab ${activeTab === "costs" ? "active" : ""}`} onClick={() => setActiveTab("costs")}>Maliyetler</button>
              <button className={`tab ${activeTab === "deps" ? "active" : ""}`} onClick={() => setActiveTab("deps")}>Bağımlılıklar</button>
            </div>

            {/* CPM Tab */}
            {activeTab === "cpm" && (
              <>
                {/* KPI Cards */}
                <div className="cards">
                  <div className="card">
                    <div className="card-title">Proje Süresi</div>
                    <div className="card-value">{projectDuration}</div>
                    <div className="card-subtitle">gün</div>
                  </div>
                  <div className="card">
                    <div className="card-title">Kritik Aktiviteler</div>
                    <div className="card-value">{criticalPath.length}</div>
                    <div className="card-subtitle">/ {computed.length} toplam</div>
                  </div>
                  <div className="card">
                    <div className="card-title">Toplam Float</div>
                    <div className="card-value">{computed.reduce((sum, a) => sum + a.float, 0)}</div>
                    <div className="card-subtitle">gün</div>
                  </div>
                  <div className="card">
                    <div className="card-title">Verimlilik</div>
                    <div className="card-value">{Math.round((criticalPath.length / computed.length) * 100) || 0}%</div>
                    <div className="card-subtitle">kritik oran</div>
                  </div>
                </div>

                {/* Risk Alert */}
                {computed.filter(a => !a.critical && a.float <= 2).length > 0 && (
                  <Alert type="warn" style={{marginBottom:14}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <AlertTriangle size={16} />
                      <span>Riskli aktiviteler: {computed.filter(a=>!a.critical && a.float<=2).map(a=>`${a.id} (Float=${a.float})`).join(" · ")} — Float tükenirse kritik yola katılır.</span>
                    </div>
                  </Alert>
                )}

                {/* CPM Table */}
                <div className="table-wrap">
                  <div className="table-header">
                    <div style={{display:"flex",alignItems:"center",gap:12}}>
                      <span className="table-title">CPM Hesaplama Tablosu — İleri / Geri Geçiş Sonuçları</span>
                      <span style={{fontSize:11,fontFamily:"var(--mono)",color:"var(--gray-4)"}}>ES=Erken Başlama · EF=Erken Bitiş · LS=Geç Başlama · LF=Geç Bitiş</span>
                    </div>
                    <ExportButtons 
                      computed={computed}
                      projectDuration={projectDuration}
                      criticalPath={criticalPath}
                    />
                  </div>
                  {computed.length === 0 ? (
                    <EmptyState type="table" message="Aktivite ekleyin" />
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Aktivite Adı</th>
                          <th>Süre</th>
                          <th>Önceki</th>
                          <th>ES</th>
                          <th>EF</th>
                          <th>LS</th>
                          <th>LF</th>
                          <th>Float</th>
                          <th>Durum</th>
                        </tr>
                      </thead>
                      <tbody>
                        {computed.map(a => (
                          <tr key={a.id} className={a.critical ? "critical-row" : ""}>
                            <td><span className={`act-id ${a.critical ? "critical" : ""}`}>{a.id}</span></td>
                            <td>{a.name}</td>
                            <td>{a.duration}</td>
                            <td>{a.predecessors || "—"}</td>
                            <td className={floatCellClass(a.float)}>{a.es}</td>
                            <td className={floatCellClass(a.float)}>{a.ef}</td>
                            <td className={floatCellClass(a.float)}>{a.ls}</td>
                            <td className={floatCellClass(a.float)}>{a.lf}</td>
                            <td className={floatCellClass(a.float)}>{a.float}</td>
                            <td>
                              <span className={`status-badge ${a.critical ? "status-critical" : "status-normal"}`}>
                                {a.critical ? "KRİTİK" : "Esnek"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </>
            )}

            {/* PERT Tab */}
            {activeTab === "pert" && (
              <div>
                <h2>PERT (Program Evaluation and Review Technique) Analizi</h2>
                
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(300px, 1fr))",gap:20,marginBottom:24}}>
                  <div className="card">
                    <h3>Tek Aktivite PERT</h3>
                    <div className="form-group">
                      <label>Optimistik (O)</label>
                      <input type="number" value={pertForm.O} onChange={e => setPertForm(f => ({...f, O: e.target.value}))} />
                    </div>
                    <div className="form-group">
                      <label>En Olası (M)</label>
                      <input type="number" value={pertForm.M} onChange={e => setPertForm(f => ({...f, M: e.target.value}))} />
                    </div>
                    <div className="form-group">
                      <label>Pesimistik (P)</label>
                      <input type="number" value={pertForm.P} onChange={e => setPertForm(f => ({...f, P: e.target.value}))} />
                    </div>
                    <div style={{background:"var(--gray-1)",padding:12,borderRadius:6,marginTop:12}}>
                      <div style={{fontSize:11,color:"var(--gray-4)",marginBottom:4}}>Beklenen Süre (TE)</div>
                      <div style={{fontSize:18,fontWeight:600,color:"var(--navy)"}}>{pertResult.expectedTime.toFixed(2)} gün</div>
                      <div style={{fontSize:10,color:"var(--gray-4)",marginTop:4}}>
                        Standart Sapma: {pertResult.standardDeviation.toFixed(2)} · Varyans: {pertResult.variance.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <h3>Proje PERT Analizi</h3>
                    {projectPertResult ? (
                      <div style={{background:"var(--gray-1)",padding:12,borderRadius:6}}>
                        <div style={{fontSize:11,color:"var(--gray-4)",marginBottom:4}}>Proje Beklenen Süresi</div>
                        <div style={{fontSize:18,fontWeight:600,color:"var(--navy)"}}>{projectPertResult.totalExpectedTime.toFixed(2)} gün</div>
                        <div style={{fontSize:10,color:"var(--gray-4)",marginTop:4}}>
                          Standart Sapma: {projectPertResult.projectStdDev.toFixed(2)} · Aktivite: {projectPertResult.activityCount}
                        </div>
                      </div>
                    ) : (
                      <EmptyState type="info" message="Aktivite ekleyerek proje PERT analizi yapın" />
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Gantt Tab */}
            {activeTab === "gantt" && (
              <div>
                <h2>Gantt Şeması</h2>
                {computed.length === 0 ? (
                  <EmptyState type="gantt" message="Aktivite ekleyerek Gantt şemasını görün" />
                ) : (
                  <div className="gantt-container">
                    <div className="gantt-header">
                      <div className="gantt-activity">Aktivite</div>
                      <div className="gantt-timeline">
                        {Array.from({length: ganttDays}, (_, i) => (
                          <div key={i} style={{flex: `0 0 ${dayW}px`, borderRight: "1px solid var(--gray-2)", padding: "4px 2px", fontSize: "10px", textAlign: "center"}}>
                            {i + 1}
                          </div>
                        ))}
                      </div>
                    </div>
                    {computed.map(a => (
                      <div key={a.id} className="gantt-row">
                        <div className="gantt-activity">
                          <span className={`act-id ${a.critical ? "critical" : ""}`}>{a.id}</span>
                          <div style={{fontSize: "11px", fontWeight: 500}}>{a.name}</div>
                        </div>
                        <div className="gantt-timeline">
                          <div 
                            className={`gantt-bar ${a.critical ? "critical" : "normal"}`}
                            style={{
                              left: `${a.es * dayW}px`,
                              width: `${a.duration * dayW}px`
                            }}
                          >
                            {a.duration > 2 && a.id}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Network Diagram Tab */}
            {activeTab === "network" && (
              <div>
                <h2>Ağ Diyagramı - Aktivite İlişkileri</h2>
                {computed.length === 0 ? (
                  <EmptyState type="info" message="Aktivite ekleyerek ağ diyagramını görün" />
                ) : (
                  <div>
                    <div style={{background:"var(--gray-1)",padding:16,borderRadius:8,marginBottom:16}}>
                      <div style={{fontSize:12,color:"var(--gray-4)",marginBottom:8}}>
                        <strong>Proje Ağı</strong> - Aktiviteler arasındaki bağımlılık ilişkileri
                      </div>
                      <div style={{display:"flex",gap:16,fontSize:11}}>
                        <div style={{display:"flex",alignItems:"center",gap:4}}>
                          <div style={{width:12,height:12,backgroundColor:"var(--red)",borderRadius:2}}></div>
                          <span>Kritik Yol ({criticalPath.length} aktivite)</span>
                        </div>
                        <div style={{display:"flex",alignItems:"center",gap:4}}>
                          <div style={{width:12,height:12,backgroundColor:"var(--blue)",borderRadius:2}}></div>
                          <span>Normal Aktiviteler ({computed.length - criticalPath.length} aktivite)</span>
                        </div>
                      </div>
                    </div>
                    <NetworkDiagram activities={activities} computed={computed} />
                  </div>
                )}
              </div>
            )}

            {/* Resources Tab */}
            {activeTab === "resources" && (
              <div>
                <h2>Kaynak Yönetimi</h2>
                <ResourceAssignment 
                  activities={computed}
                  resources={resources}
                  assignments={resourceAssignments}
                  onAssignmentsChange={setResourceAssignments}
                />
              </div>
            )}

            {/* Costs Tab */}
            {activeTab === "costs" && (
              <div>
                <h2>Maliyet Analizi</h2>
                <CostAnalysis 
                  activities={computed}
                  resourceAssignments={resourceAssignments}
                  resources={resources}
                />
              </div>
            )}

            {/* Dependencies Tab */}
            {activeTab === "deps" && (
              <div>
                <h2>Bağımlılık Yönetimi</h2>
                
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(300px, 1fr))",gap:20,marginBottom:24}}>
                  <div className="card">
                    <h3>Bağımlılık Ekle</h3>
                    <div className="form-group">
                      <label>Aktivite</label>
                      <input value={depForm.activity} onChange={e => setDepForm(f => ({...f, activity: e.target.value}))} placeholder="Aktivite ID" />
                    </div>
                    <div className="form-group">
                      <label>Bağlı Olduğu</label>
                      <input value={depForm.predecessor} onChange={e => setDepForm(f => ({...f, predecessor: e.target.value}))} placeholder="Önceki aktivite" />
                    </div>
                    <div className="form-group">
                      <label>Tür</label>
                      <select value={depForm.type} onChange={e => setDepForm(f => ({...f, type: e.target.value}))}>
                        <option value="FS">Finish-to-Start</option>
                        <option value="SS">Start-to-Start</option>
                        <option value="FF">Finish-to-Finish</option>
                        <option value="SF">Start-to-Finish</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Sorumlu</label>
                      <input value={depForm.owner} onChange={e => setDepForm(f => ({...f, owner: e.target.value}))} placeholder="Kişi/Departman" />
                    </div>
                    <div className="form-group">
                      <label>Durum</label>
                      <select value={depForm.status} onChange={e => setDepForm(f => ({...f, status: e.target.value}))}>
                        <option value="Bekliyor">Bekliyor</option>
                        <option value="İşlemde">İşlemde</option>
                        <option value="Tamamlandı">Tamamlandı</option>
                        <option value="Risk Altında">Risk Altında</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Notlar</label>
                      <textarea value={depForm.notes} onChange={e => setDepForm(f => ({...f, notes: e.target.value}))} placeholder="Ek bilgiler..." rows={2} />
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={addDep}>Ekle</button>
                  </div>

                  <div className="card">
                    <h3>Bağımlılık Listesi</h3>
                    {deps.length === 0 ? (
                      <EmptyState type="dependencies" message="Bağımlılık kaydı yok. Yukarıdan ekleyin." />
                    ) : (
                      <table style={{fontSize: "11px"}}>
                        <thead>
                          <tr>
                            <th>Aktivite</th>
                            <th>Bağlı</th>
                            <th>Tür</th>
                            <th>Sorumlu</th>
                            <th>Durum</th>
                            <th>Notlar</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {deps.map((d, i) => (
                            <tr key={d.id}>
                              <td><span style={{fontFamily:"var(--mono)"}}>{d.activity}</span></td>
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
                                <button className="btn btn-danger btn-sm" onClick={() => setDeps(prev => prev.filter((_,j)=>j!==i))}>
                                  <Trash2 size={12} style={{marginRight:4}} />Sil
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                {deps.filter(d=>d.status==="Risk Altında").length > 0 && (
                  <Alert type="danger" style={{marginTop:14}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <AlertCircle size={16} />
                      <span>Risk altında bağımlılık: {deps.filter(d=>d.status==="Risk Altında").map(d=>d.id).join(" · ")} — Eskalasyon gerekebilir.</span>
                    </div>
                  </Alert>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Presets Modal */}
      <Modal 
        title="Hazır Kızılay Şablonları" 
        show={showPresets} 
        onClose={() => setShowPresets(false)}
      >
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
      </Modal>

      {/* Save Template Modal */}
      <Modal 
        title="Şablon Olarak Kaydet" 
        show={showSaveTemplate} 
        onClose={() => setShowSaveTemplate(false)}
      >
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
      </Modal>
    </>
  );
}
