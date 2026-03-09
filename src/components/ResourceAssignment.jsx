import React, { useState, useMemo } from 'react';
import { Users, AlertTriangle, TrendingUp, DollarSign, Plus, Trash2, Edit } from 'lucide-react';
import { 
  calculateResourceUtilization, 
  checkResourceConflicts, 
  calculateResourceCosts,
  getAvailableResources,
  autoAssignResources 
} from '../utils/resources.js';
import { DEFAULT_RESOURCES, RESOURCE_TYPES, RESOURCE_SKILLS } from '../data/resources.js';

export const ResourceAssignment = ({ activities, resources, assignments, onAssignmentsChange }) => {
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [selectedResource, setSelectedResource] = useState(null);
  const [allocatedHours, setAllocatedHours] = useState(8);
  const [role, setRole] = useState('Team Member');

  // Calculate resource utilization
  const resourceUtilization = useMemo(() => {
    return resources.map(resource => 
      calculateResourceUtilization(assignments, resource, activities.length > 0 ? Math.max(...activities.map(a => a.ef)) : 30)
    );
  }, [assignments, resources, activities]);

  // Check for conflicts
  const conflicts = useMemo(() => {
    return checkResourceConflicts(assignments, activities);
  }, [assignments, activities]);

  // Calculate costs
  const costs = useMemo(() => {
    return calculateResourceCosts(assignments, resources);
  }, [assignments, resources]);

  // Get available resources for selected activity
  const availableResources = useMemo(() => {
    if (!selectedActivity) return [];
    return getAvailableResources(selectedActivity, resources, assignments);
  }, [selectedActivity, resources, assignments]);

  // Add assignment
  const addAssignment = () => {
    if (!selectedActivity || !selectedResource || !allocatedHours) return;

    const newAssignment = {
      id: `assign-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      activityId: selectedActivity.id,
      resourceId: selectedResource.id,
      allocatedHours: parseFloat(allocatedHours),
      role,
      assignedAt: new Date().toISOString()
    };

    onAssignmentsChange([...assignments, newAssignment]);
    
    // Reset form
    setSelectedActivity(null);
    setSelectedResource(null);
    setAllocatedHours(8);
    setRole('Team Member');
  };

  // Remove assignment
  const removeAssignment = (assignmentId) => {
    onAssignmentsChange(assignments.filter(a => a.id !== assignmentId));
  };

  // Auto-assign all resources
  const autoAssign = () => {
    const newAssignments = autoAssignResources(activities, resources, assignments);
    onAssignmentsChange(newAssignments);
  };

  return (
    <div>
      {/* Resource Overview Cards */}
      <div className="cards" style={{marginBottom:24}}>
        <div className="card">
          <div className="card-title">Toplam Kaynak</div>
          <div className="card-value">{resources.length}</div>
          <div className="card-subtitle">personel/ekipman</div>
        </div>
        <div className="card">
          <div className="card-title">Atama Yapılan</div>
          <div className="card-value">{assignments.length}</div>
          <div className="card-subtitle">aktivite</div>
        </div>
        <div className="card">
          <div className="card-title">Kaynak Çakışması</div>
          <div className="card-value" style={{color: conflicts.length > 0 ? 'var(--red)' : 'var(--green)'}}>
            {conflicts.length}
          </div>
          <div className="card-subtitle">çakışma</div>
        </div>
        <div className="card">
          <div className="card-title">Toplam Maliyet</div>
          <div className="card-value">₺{costs.totalCost.toLocaleString('tr-TR')}</div>
          <div className="card-subtitle">kaynak maliyeti</div>
        </div>
      </div>

      {/* Conflicts Alert */}
      {conflicts.length > 0 && (
        <div className="alert alert-danger" style={{marginBottom:16}}>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <AlertTriangle size={16} />
            <span>
              {conflicts.length} kaynak çakışması tespit edildi! 
              {conflicts.slice(0, 3).map(c => `${c.activity1.id}+${c.activity2.id}`).join(', ')}
              {conflicts.length > 3 && ' ...'}
            </span>
          </div>
        </div>
      )}

      {/* Resource Assignment Form */}
      <div className="card" style={{marginBottom:24}}>
        <h3 style={{marginBottom:16, display:"flex", alignItems:"center", gap:8}}>
          <Users size={18} />
          Kaynak Atama
        </h3>
        
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(200px, 1fr))",gap:16,marginBottom:16}}>
          <div className="form-group">
            <label>Aktivite</label>
            <select 
              value={selectedActivity?.id || ''} 
              onChange={(e) => setSelectedActivity(activities.find(a => a.id === e.target.value))}
            >
              <option value="">Aktivite seçin</option>
              {activities.map(activity => (
                <option key={activity.id} value={activity.id}>
                  {activity.id} - {activity.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label>Kaynak</label>
            <select 
              value={selectedResource?.id || ''} 
              onChange={(e) => setSelectedResource(resources.find(r => r.id === e.target.value))}
              disabled={!selectedActivity}
            >
              <option value="">Kaynak seçin</option>
              {availableResources.map(resource => (
                <option key={resource.id} value={resource.id}>
                  {resource.name} - {resource.type}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label>Saat (Toplam)</label>
            <input 
              type="number" 
              value={allocatedHours} 
              onChange={(e) => setAllocatedHours(e.target.value)}
              min="1"
              max="160"
              disabled={!selectedResource}
            />
          </div>
          
          <div className="form-group">
            <label>Rol</label>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)}
              disabled={!selectedResource}
            >
              <option value="Team Member">Ekip Üyesi</option>
              <option value="Team Lead">Ekip Lideri</option>
              <option value="Consultant">Danışman</option>
              <option value="Reviewer">Gözden Geçiren</option>
            </select>
          </div>
        </div>
        
        <div style={{display:"flex",gap:8}}>
          <button 
            className="btn btn-primary btn-sm" 
            onClick={addAssignment}
            disabled={!selectedActivity || !selectedResource || !allocatedHours}
          >
            <Plus size={14} style={{marginRight:4}} />
            Atama Yap
          </button>
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={autoAssign}
            disabled={activities.length === 0}
          >
            <TrendingUp size={14} style={{marginRight:4}} />
            Otomatik Ata
          </button>
        </div>
      </div>

      {/* Resource Utilization Chart */}
      <div className="card" style={{marginBottom:24}}>
        <h3 style={{marginBottom:16, display:"flex", alignItems:"center", gap:8}}>
          <TrendingUp size={18} />
          Kaynak Kullanım Oranları
        </h3>
        
        <div style={{maxHeight:300, overflowY:'auto'}}>
          {resourceUtilization.map(resource => (
            <div key={resource.resourceId} style={{marginBottom:12}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                <span style={{fontSize:12,fontWeight:500}}>{resource.resourceName}</span>
                <span style={{fontSize:11,color:resource.isOverallocated ? 'var(--red)' : 'var(--gray-4)'}}>
                  {resource.utilization.toFixed(1)}% ({resource.totalAllocatedHours}/{resource.totalAvailableHours} saat)
                </span>
              </div>
              <div style={{height:8,backgroundColor:"var(--gray-2)",borderRadius:4,overflow:"hidden"}}>
                <div 
                  style={{
                    height:"100%",
                    width:`${Math.min(resource.utilization, 100)}%`,
                    backgroundColor: resource.isOverallocated ? "var(--red)" : "var(--green)",
                    transition:"width 0.3s ease"
                  }}
                />
              </div>
              {resource.isOverallocated && (
                <div style={{fontSize:10,color:"var(--red)",marginTop:2}}>
                  ⚠️ Aşırı yüklendi!
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Current Assignments */}
      <div className="card">
        <h3 style={{marginBottom:16}}>Mevcut Atamalar</h3>
        
        {assignments.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">
              <Users size={32} />
            </div>
            <div className="empty-text">Henüz kaynak ataması yapılmadı</div>
          </div>
        ) : (
          <table style={{fontSize:12}}>
            <thead>
              <tr>
                <th>Aktivite</th>
                <th>Kaynak</th>
                <th>Saat</th>
                <th>Rol</th>
                <th>Maliyet</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {assignments.map(assignment => {
                const activity = activities.find(a => a.id === assignment.activityId);
                const resource = resources.find(r => r.id === assignment.resourceId);
                const cost = assignment.allocatedHours * (resource?.costPerHour || 0);
                
                return (
                  <tr key={assignment.id}>
                    <td>
                      <span style={{fontFamily:"var(--mono)",fontWeight:500}}>
                        {activity?.id || 'N/A'}
                      </span>
                      <div style={{fontSize:10,color:"var(--gray-4)"}}>
                        {activity?.name || 'Bilinmeyen aktivite'}
                      </div>
                    </td>
                    <td>
                      <div style={{fontWeight:500}}>{resource?.name || 'N/A'}</div>
                      <div style={{fontSize:10,color:"var(--gray-4)"}}>
                        {resource?.type || 'Bilinmeyen'}
                      </div>
                    </td>
                    <td>{assignment.allocatedHours} saat</td>
                    <td>{assignment.role}</td>
                    <td style={{fontFamily:"var(--mono)"}}>
                      ₺{cost.toLocaleString('tr-TR')}
                    </td>
                    <td>
                      <button 
                        className="btn btn-danger btn-sm" 
                        onClick={() => removeAssignment(assignment.id)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ResourceAssignment;
