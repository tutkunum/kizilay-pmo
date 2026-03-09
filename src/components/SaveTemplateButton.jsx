import React from 'react';
import { Save } from 'lucide-react';

export const SaveTemplateButton = ({ computed, onClick }) => {
  if (computed.length === 0) return null;
  
  return (
    <div style={{padding: "0 16px 12px"}}>
      <button 
        className="btn btn-primary btn-sm" 
        onClick={onClick}
        style={{width: "100%"}}
      >
        <Save size={14} style={{marginRight:6}} />
        Şablon Olarak Kaydet
      </button>
      <div style={{marginTop:8, padding:8, background:"var(--gray-1)", borderRadius:4, fontSize:10, fontFamily:"var(--mono)", color:"var(--gray-4)"}}>
        💾 Kaydedilen Şablonlar: 0 adet
      </div>
    </div>
  );
};
