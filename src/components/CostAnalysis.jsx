import React, { useState, useMemo } from 'react';
import { DollarSign, TrendingUp, AlertTriangle, Target, PieChart, BarChart3, Lightbulb, Download } from 'lucide-react';
import { 
  calculateProjectCosts, 
  generateCostOptimization, 
  calculateROI,
  trackBudget,
  COST_CATEGORIES,
  DEFAULT_COST_FACTORS
} from '../utils/costs.js';
import { exportToExcel, exportToPDF } from '../utils/exports.js';

export const CostAnalysis = ({ activities, resourceAssignments, resources }) => {
  const [budgetLimits, setBudgetLimits] = useState({
    labor: 50000,
    overhead: 10000,
    materials: 20000,
    contingency: 8000,
    quality: 4000,
    risk: 2400
  });
  const [expectedBenefits, setExpectedBenefits] = useState(150000);
  const [showOptimization, setShowOptimization] = useState(false);

  // Calculate project costs
  const projectCosts = useMemo(() => {
    return calculateProjectCosts(activities, resourceAssignments, resources);
  }, [activities, resourceAssignments, resources]);

  // Generate optimization suggestions
  const optimizations = useMemo(() => {
    return generateCostOptimization(projectCosts, activities, resourceAssignments, resources);
  }, [projectCosts, activities, resourceAssignments, resources]);

  // Calculate ROI
  const roi = useMemo(() => {
    return calculateROI(projectCosts.totalWithProfit, expectedBenefits);
  }, [projectCosts.totalWithProfit, expectedBenefits]);

  // Track budget
  const budgetStatus = useMemo(() => {
    return trackBudget(projectCosts, budgetLimits);
  }, [projectCosts, budgetLimits]);

  // Export cost report
  const exportCostReport = () => {
    const reportData = [
      ["Maliyet Analizi Raporu"],
      [],
      ["Proje Bilgileri"],
      ["Toplam Aktivite", activities.length],
      ["Proje Süresi", activities.length > 0 ? Math.max(...activities.map(a => a.ef)) : 0],
      ["Kaynak Ataması", resourceAssignments.length],
      [],
      ["Maliyet Detayları"],
      ["İş Gücü", `₺${projectCosts.totalCosts.labor.toLocaleString('tr-TR')}`],
      ["Genel Giderler", `₺${projectCosts.totalCosts.overhead.toLocaleString('tr-TR')}`],
      ["Malzemeler", `₺${projectCosts.totalCosts.materials.toLocaleString('tr-TR')}`],
      ["Önlem Giderleri", `₺${projectCosts.totalCosts.contingency.toLocaleString('tr-TR')}`],
      ["Kalite Güvence", `₺${projectCosts.totalCosts.quality.toLocaleString('tr-TR')}`],
      ["Risk Yönetimi", `₺${projectCosts.totalCosts.risk.toLocaleString('tr-TR')}`],
      ["Toplam Maliyet", `₺${projectCosts.totalCosts.total.toLocaleString('tr-TR')}`],
      ["Kar Marjı", `₺${projectCosts.profitAmount.toLocaleString('tr-TR')}`],
      ["Toplam Bütçe", `₺${projectCosts.totalWithProfit.toLocaleString('tr-TR')}`],
      [],
      ["ROI Analizi"],
      ["Beklenen Fayda", `₺${expectedBenefits.toLocaleString('tr-TR')}`],
      ["Net Fayda", `₺${roi.netBenefit.toLocaleString('tr-TR')}`],
      ["ROI Oranı", `%${roi.roiPercentage.toFixed(2)}`],
      ["Geri Ödeme Süresi", roi.paybackPeriod ? `${roi.paybackPeriod.toFixed(1)} ay` : 'Hesaplanamıyor']
    ];

    // Add activity costs
    reportData.push([], ["Aktivite Maliyetleri"]);
    reportData.push(["Aktivite ID", "Adı", "Süre", "İş Gücü", "Genel Giderler", "Toplam Maliyet", "Günlük Maliyet"]);
    
    projectCosts.activityCosts.forEach(activity => {
      reportData.push([
        activity.activityId,
        activity.activityName,
        activity.duration,
        `₺${activity.costs.labor.toLocaleString('tr-TR')}`,
        `₺${activity.costs.overhead.toLocaleString('tr-TR')}`,
        `₺${activity.costs.total.toLocaleString('tr-TR')}`,
        `₺${activity.costPerDay.toLocaleString('tr-TR')}`
      ]);
    });

    const ws = XLSX.utils.aoa_to_sheet(reportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Maliyet Analizi");
    XLSX.writeFile(wb, `Kizilay_Maliyet_Analiz_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Simple bar chart component
  const SimpleBarChart = ({ data, title }) => {
    const maxValue = Math.max(...Object.values(data));
    
    return (
      <div style={{background: 'white', padding: 16, borderRadius: 8, border: '1px solid var(--gray-2)'}}>
        <h4 style={{marginBottom: 12, fontSize: 14}}>{title}</h4>
        {Object.entries(data).map(([key, value]) => (
          <div key={key} style={{marginBottom: 8}}>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 4}}>
              <span style={{fontSize: 11}}>{key}</span>
              <span style={{fontSize: 11, fontFamily: 'var(--mono)'}}>
                ₺{value.toLocaleString('tr-TR')}
              </span>
            </div>
            <div style={{height: 6, backgroundColor: 'var(--gray-2)', borderRadius: 3, overflow: 'hidden'}}>
              <div 
                style={{
                  height: '100%',
                  width: `${(value / maxValue) * 100}%`,
                  backgroundColor: key === 'Toplam Maliyet' ? 'var(--red)' : 'var(--blue)',
                  transition: 'width 0.3s ease'
                }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      {/* Cost Overview Cards */}
      <div className="cards" style={{marginBottom:24}}>
        <div className="card">
          <div className="card-title">Toplam Maliyet</div>
          <div className="card-value">₺{projectCosts.totalCosts.total.toLocaleString('tr-TR')}</div>
          <div className="card-subtitle">doğrudan maliyetler</div>
        </div>
        <div className="card">
          <div className="card-title">Genel Bütçe</div>
          <div className="card-value">₺{projectCosts.totalWithProfit.toLocaleString('tr-TR')}</div>
          <div className="card-subtitle">kar marjı dahil</div>
        </div>
        <div className="card">
          <div className="card-title">ROI</div>
          <div className="card-value" style={{color: roi.roiPercentage > 0 ? 'var(--green)' : 'var(--red)'}}>
            %{roi.roiPercentage.toFixed(1)}
          </div>
          <div className="card-subtitle">yatırım getirisi</div>
        </div>
        <div className="card">
          <div className="card-title">Geri Ödeme</div>
          <div className="card-value">
            {roi.paybackPeriod ? `${roi.paybackPeriod.toFixed(1)} ay` : 'N/A'}
          </div>
          <div className="card-subtitle">ay cinsinden</div>
        </div>
      </div>

      {/* Budget Status */}
      <div className="card" style={{marginBottom:24}}>
        <h3 style={{marginBottom:16, display:"flex", alignItems:"center", gap:8}}>
          <Target size={18} />
          Bütçe Durumu
        </h3>
        
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(200px, 1fr))",gap:16}}>
          {Object.entries(budgetStatus).map(([category, status]) => (
            <div key={category} style={{padding:12, backgroundColor:"var(--gray-1)",borderRadius:6}}>
              <div style={{fontSize:12,fontWeight:500,marginBottom:4}}>{category}</div>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                <span style={{fontSize:10,color:"var(--gray-4)"}}>Bütçe:</span>
                <span style={{fontSize:10,fontFamily:"var(--mono)"}}>
                  ₺{status.budget.toLocaleString('tr-TR')}
                </span>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                <span style={{fontSize:10,color:"var(--gray-4)"}}>Gerçekleşen:</span>
                <span style={{fontSize:10,fontFamily:"var(--mono)"}}>
                  ₺{status.actual.toLocaleString('tr-TR')}
                </span>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontSize:10,color:"var(--gray-4)"}}>Durum:</span>
                <span style={{
                  fontSize:9,
                  padding:"2px 6px",
                  borderRadius:4,
                  backgroundColor: status.status === 'Over Budget' ? 'var(--red-light)' : 
                                 status.status === 'Under Budget' ? 'var(--green-l)' : 'var(--gray-2)',
                  color: status.status === 'Over Budget' ? 'var(--red)' : 
                         status.status === 'Under Budget' ? 'var(--green)' : 'var(--gray-4)'
                }}>
                  {status.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cost Charts */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(300px, 1fr))",gap:16,marginBottom:24}}>
        <SimpleBarChart 
          data={projectCosts.totalCosts} 
          title="Maliyet Dağılımı" 
        />
        
        <div style={{background: 'white', padding: 16, borderRadius: 8, border: '1px solid var(--gray-2)'}}>
          <h4 style={{marginBottom: 12, fontSize: 14, display:"flex", alignItems:"center", gap:8}}>
            <PieChart size={16} />
            Bütçe Kullanım Oranları
          </h4>
          {Object.entries(budgetStatus).map(([category, status]) => {
            const percentage = status.budget > 0 ? (status.actual / status.budget) * 100 : 0;
            return (
              <div key={category} style={{marginBottom: 8}}>
                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 4}}>
                  <span style={{fontSize: 11}}>{category}</span>
                  <span style={{fontSize: 11, fontFamily: 'var(--mono)'}}>
                    %{percentage.toFixed(1)}
                  </span>
                </div>
                <div style={{height: 6, backgroundColor: 'var(--gray-2)', borderRadius: 3, overflow: 'hidden'}}>
                  <div 
                    style={{
                      height: '100%',
                      width: `${Math.min(percentage, 100)}%`,
                      backgroundColor: percentage > 100 ? 'var(--red)' : 'var(--green)',
                      transition: 'width 0.3s ease'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Activity Costs Table */}
      <div className="card" style={{marginBottom:24}}>
        <h3 style={{marginBottom:16, display:"flex", alignItems:"center", gap:8}}>
          <BarChart3 size={18} />
          Aktivite Maliyetleri
        </h3>
        
        {projectCosts.activityCosts.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">
              <DollarSign size={32} />
            </div>
            <div className="empty-text">Maliyet hesaplaması için kaynak ataması yapın</div>
          </div>
        ) : (
          <table style={{fontSize:12}}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Aktivite</th>
                <th>Süre</th>
                <th>İş Gücü</th>
                <th>Genel Gider</th>
                <th>Toplam</th>
                <th>Günlük</th>
              </tr>
            </thead>
            <tbody>
              {projectCosts.activityCosts.map(activity => (
                <tr key={activity.activityId}>
                  <td><span style={{fontFamily:"var(--mono)"}}>{activity.activityId}</span></td>
                  <td>{activity.activityName}</td>
                  <td>{activity.duration} gün</td>
                  <td style={{fontFamily:"var(--mono)"}}>
                    ₺{activity.costs.labor.toLocaleString('tr-TR')}
                  </td>
                  <td style={{fontFamily:"var(--mono)"}}>
                    ₺{activity.costs.overhead.toLocaleString('tr-TR')}
                  </td>
                  <td style={{fontFamily:"var(--mono)",fontWeight:600}}>
                    ₺{activity.costs.total.toLocaleString('tr-TR')}
                  </td>
                  <td style={{fontFamily:"var(--mono)"}}>
                    ₺{activity.costPerDay.toLocaleString('tr-TR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ROI Settings */}
      <div className="card" style={{marginBottom:24}}>
        <h3 style={{marginBottom:16, display:"flex", alignItems:"center", gap:8}}>
          <TrendingUp size={18} />
          ROI Analizi
        </h3>
        
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(200px, 1fr))",gap:16,marginBottom:16}}>
          <div className="form-group">
            <label>Beklenen Fayda (₺)</label>
            <input 
              type="number" 
              value={expectedBenefits} 
              onChange={(e) => setExpectedBenefits(parseFloat(e.target.value) || 0)}
              min="0"
            />
          </div>
        </div>
        
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(150px, 1fr))",gap:16}}>
          <div style={{textAlign:"center",padding:12,backgroundColor:"var(--gray-1)",borderRadius:6}}>
            <div style={{fontSize:10,color:"var(--gray-4)",marginBottom:4}}>Net Fayda</div>
            <div style={{fontSize:16,fontWeight:600,color: roi.netBenefit > 0 ? 'var(--green)' : 'var(--red)'}}>
              ₺{roi.netBenefit.toLocaleString('tr-TR')}
            </div>
          </div>
          <div style={{textAlign:"center",padding:12,backgroundColor:"var(--gray-1)",borderRadius:6}}>
            <div style={{fontSize:10,color:"var(--gray-4)",marginBottom:4}}>ROI Oranı</div>
            <div style={{fontSize:16,fontWeight:600,color: roi.roiPercentage > 0 ? 'var(--green)' : 'var(--red)'}}>
              %{roi.roiPercentage.toFixed(1)}
            </div>
          </div>
          <div style={{textAlign:"center",padding:12,backgroundColor:"var(--gray-1)",borderRadius:6}}>
            <div style={{fontSize:10,color:"var(--gray-4)",marginBottom:4}}>Geri Ödeme</div>
            <div style={{fontSize:16,fontWeight:600}}>
              {roi.paybackPeriod ? `${roi.paybackPeriod.toFixed(1)} ay` : 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Cost Optimization */}
      <div className="card">
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <h3 style={{display:"flex", alignItems:"center", gap:8}}>
            <Lightbulb size={18} />
            Maliyet Optimizasyon Önerileri
          </h3>
          <button 
            className="btn btn-secondary btn-sm"
            onClick={() => setShowOptimization(!showOptimization)}
          >
            {showOptimization ? 'Gizle' : 'Göster'}
          </button>
        </div>
        
        {showOptimization && (
          <div>
            {optimizations.length === 0 ? (
              <div style={{textAlign:"center",padding:20,color:"var(--gray-4)"}}>
                <TrendingUp size={32} style={{marginBottom:8}} />
                <div>Maliyet optimizasyon önerisi bulunamadı</div>
              </div>
            ) : (
              <div>
                {optimizations.map((optimization, index) => (
                  <div key={index} style={{
                    padding:12,
                    backgroundColor:"var(--gray-1)",
                    borderRadius:6,
                    marginBottom:8,
                    borderLeft: `4px solid ${
                      optimization.priority === 'high' ? 'var(--red)' : 
                      optimization.priority === 'medium' ? 'var(--orange)' : 'var(--blue)'
                    }`
                  }}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                      <div>
                        <div style={{fontWeight:600,fontSize:13,marginBottom:4}}>
                          {optimization.title}
                        </div>
                        <div style={{fontSize:11,color:"var(--gray-4)",marginBottom:4}}>
                          {optimization.description}
                        </div>
                        <div style={{fontSize:11,fontStyle:"italic"}}>
                          💡 {optimization.action}
                        </div>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <span style={{
                          fontSize:9,
                          padding:"2px 6px",
                          borderRadius:4,
                          backgroundColor: optimization.priority === 'high' ? 'var(--red-light)' : 
                                         optimization.priority === 'medium' ? 'var(--orange-l)' : 'var(--blue-l)',
                          color: optimization.priority === 'high' ? 'var(--red)' : 
                                 optimization.priority === 'medium' ? 'var(--orange)' : 'var(--blue)'
                        }}>
                          {optimization.priority === 'high' ? 'Yüksek' : 
                           optimization.priority === 'medium' ? 'Orta' : 'Düşük'}
                        </span>
                        {optimization.potentialSavings > 0 && (
                          <div style={{fontSize:10,fontFamily:"var(--mono)",marginTop:4,color:"var(--green)"}}>
                            -₺{optimization.potentialSavings.toLocaleString('tr-TR')}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Export Actions */}
      <div style={{display:"flex",gap:8,marginTop:24}}>
        <button className="btn btn-primary btn-sm" onClick={exportCostReport}>
          <Download size={14} style={{marginRight:4}} />
          Excel Raporu
        </button>
      </div>
    </div>
  );
};

export default CostAnalysis;
