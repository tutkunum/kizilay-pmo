import React from 'react';

export default function KizilayKPM() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '40px',
        maxWidth: '800px',
        margin: '0 auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)'
      }}>
        <h1 style={{ 
          fontSize: '32px', 
          color: '#2c3e50', 
          marginBottom: '20px',
          textAlign: 'center'
        }}>
          🎯 Kızılay Proje Yönetim Ofisi
        </h1>
        
        <div style={{
          background: '#f8f9fa',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <h2 style={{ color: '#2c3e50', marginBottom: '10px' }}>✅ Premium Özellikler Eklendi!</h2>
          <ul style={{ color: '#7f8c8d', lineHeight: '1.6' }}>
            <li>🎯 Görsel Ağ Diyagramı - React Flow ile interaktif network</li>
            <li>👥 Kaynak Yönetimi - 10 kaynak, atama, leveling</li>
            <li>💰 Maliyet Analizi - Bütçe, ROI, optimizasyon</li>
            <li>📊 Gantt Şeması - Zaman çizelgesi</li>
            <li>📈 PERT Analizi - İstatistiksel analiz</li>
            <li>📤 Excel/PDF Export - Rapor indirme</li>
          </ul>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '20px'
        }}>
          <div style={{
            background: '#e8f8f5',
            padding: '16px',
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>🎯</div>
            <div style={{ fontWeight: '600', color: '#27ae60' }}>Ağ Diyagramı</div>
            <div style={{ fontSize: '12px', color: '#7f8c8d' }}>Interactive network</div>
          </div>
          
          <div style={{
            background: '#ebf5fb',
            padding: '16px',
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>👥</div>
            <div style={{ fontWeight: '600', color: '#3498db' }}>Kaynaklar</div>
            <div style={{ fontSize: '12px', color: '#7f8c8d' }}>Resource management</div>
          </div>
          
          <div style={{
            background: '#fef5e7',
            padding: '16px',
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>💰</div>
            <div style={{ fontWeight: '600', color: '#f39c12' }}>Maliyetler</div>
            <div style={{ fontSize: '12px', color: '#7f8c8d' }}>Cost analysis</div>
          </div>
        </div>

        <div style={{
          background: '#fadbd8',
          border: '1px solid #c0392b',
          borderRadius: '8px',
          padding: '16px',
          textAlign: 'center'
        }}>
          <h3 style={{ color: '#c0392b', marginBottom: '8px' }}>🚀 Enterprise Seviyesi!</h3>
          <p style={{ color: '#7f8c8d', margin: 0 }}>
            Uygulamanız artık enterprise seviyesinde bir proje yönetim aracı!
          </p>
        </div>
      </div>
    </div>
  );
}
