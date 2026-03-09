import React, { useState, useEffect } from 'react';
import { Settings, LogOut, Users, Plus, Search } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { db } from '../utils/supabase.js';
import AuthForm from './AuthForm.jsx';

export const ProjectManagement = ({ currentProject, onProjectChange }) => {
  const { user, signOut } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewProject, setShowNewProject] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    start_date: '',
    end_date: '',
    budget: ''
  });

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const { data, error } = await db.projects.getAll();
      if (error) throw error;
      setProjects(data || []);
    } catch (err) {
      console.error('Error loading projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const createProject = async () => {
    if (!newProject.name.trim()) return;

    try {
      const projectData = {
        name: newProject.name.trim(),
        description: newProject.description.trim(),
        owner_id: user.id,
        start_date: newProject.start_date || null,
        end_date: newProject.end_date || null,
        budget: newProject.budget ? parseFloat(newProject.budget) : null
      };

      const { data, error } = await db.projects.create(projectData);
      if (error) throw error;

      setProjects(prev => [data, ...prev]);
      setNewProject({ name: '', description: '', start_date: '', end_date: '', budget: '' });
      setShowNewProject(false);
      onProjectChange?.(data);
    } catch (err) {
      console.error('Error creating project:', err);
    }
  };

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!user) {
    return <AuthForm mode="signin" />;
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        paddingBottom: '16px',
        borderBottom: '1px solid #e9ecef'
      }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#2c3e50', marginBottom: '4px' }}>
            Proje Yönetimi
          </h2>
          <p style={{ fontSize: '14px', color: '#7f8c8d' }}>
            Hoş geldiniz, {user.user_metadata?.display_name || user.email}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={() => setShowNewProject(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              backgroundColor: '#c0392b',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            <Plus size={16} />
            Yeni Proje
          </button>
          <button
            onClick={signOut}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              backgroundColor: '#95a5a6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            <LogOut size={16} />
            Çıkış
          </button>
        </div>
      </div>

      {/* Search */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={18} style={{
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: '#95a5a6'
          }} />
          <input
            type="text"
            placeholder="Proje ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px 10px 40px',
              border: '1.5px solid #e9ecef',
              borderRadius: '6px',
              fontSize: '14px'
            }}
          />
        </div>
      </div>

      {/* New Project Modal */}
      {showNewProject && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '24px',
            width: '90%',
            maxWidth: '500px',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px' }}>
              Yeni Proje Oluştur
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                  Proje Adı *
                </label>
                <input
                  type="text"
                  value={newProject.name}
                  onChange={(e) => setNewProject(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Proje adını girin"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1.5px solid #e9ecef',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                  Açıklama
                </label>
                <textarea
                  value={newProject.description}
                  onChange={(e) => setNewProject(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Proje açıklaması..."
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1.5px solid #e9ecef',
                    borderRadius: '6px',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                    Başlangıç Tarihi
                  </label>
                  <input
                    type="date"
                    value={newProject.start_date}
                    onChange={(e) => setNewProject(prev => ({ ...prev, start_date: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1.5px solid #e9ecef',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                    Bitiş Tarihi
                  </label>
                  <input
                    type="date"
                    value={newProject.end_date}
                    onChange={(e) => setNewProject(prev => ({ ...prev, end_date: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1.5px solid #e9ecef',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                  Bütçe (₺)
                </label>
                <input
                  type="number"
                  value={newProject.budget}
                  onChange={(e) => setNewProject(prev => ({ ...prev, budget: e.target.value }))}
                  placeholder="0.00"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1.5px solid #e9ecef',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button
                onClick={() => setShowNewProject(false)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#95a5a6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                İptal
              </button>
              <button
                onClick={createProject}
                disabled={!newProject.name.trim()}
                style={{
                  padding: '8px 16px',
                  backgroundColor: newProject.name.trim() ? '#c0392b' : '#95a5a6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: '500',
                  cursor: newProject.name.trim() ? 'pointer' : 'not-allowed'
                }}
              >
                Oluştur
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Projects List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#7f8c8d' }}>
          Projeler yükleniyor...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ marginBottom: '16px' }}>
            <Users size={48} style={{ color: '#95a5a6' }} />
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#2c3e50', marginBottom: '8px' }}>
            {searchTerm ? 'Proje Bulunamadı' : 'Henüz Proje Yok'}
          </h3>
          <p style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '16px' }}>
            {searchTerm ? 'Arama kriterinize uygun proje bulunamadı.' : 'İlk projenizi oluşturarak başlayın.'}
          </p>
          {!searchTerm && (
            <button
              onClick={() => setShowNewProject(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 20px',
                backgroundColor: '#c0392b',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                margin: '0 auto'
              }}
            >
              <Plus size={16} />
              İlk Proje Oluştur
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '12px' }}>
          {filteredProjects.map(project => (
            <div
              key={project.id}
              onClick={() => onProjectChange?.(project)}
              style={{
                padding: '16px',
                border: '1.5px solid #e9ecef',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => {
                e.target.style.borderColor = '#3498db';
                e.target.style.boxShadow = '0 4px 12px rgba(52, 152, 219, 0.1)';
              }}
              onMouseOut={(e) => {
                e.target.style.borderColor = '#e9ecef';
                e.target.style.boxShadow = 'none';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#2c3e50', marginBottom: '4px' }}>
                    {project.name}
                  </h3>
                  {project.description && (
                    <p style={{ fontSize: '13px', color: '#7f8c8d', lineHeight: '1.4' }}>
                      {project.description}
                    </p>
                  )}
                </div>
                <span style={{
                  padding: '4px 8px',
                  backgroundColor: '#e8f8f5',
                  color: '#27ae60',
                  fontSize: '11px',
                  fontWeight: '500',
                  borderRadius: '4px'
                }}>
                  {project.status}
                </span>
              </div>
              
              <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#7f8c8d' }}>
                {project.start_date && (
                  <span>Başlangıç: {new Date(project.start_date).toLocaleDateString('tr-TR')}</span>
                )}
                {project.end_date && (
                  <span>Bitiş: {new Date(project.end_date).toLocaleDateString('tr-TR')}</span>
                )}
                {project.budget && (
                  <span>Bütçe: ₺{project.budget.toLocaleString('tr-TR')}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectManagement;
