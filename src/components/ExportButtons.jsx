import React from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { exportToExcel, exportToPDF } from '../utils/exports';

export const ExportButtons = ({ computed, projectDuration, criticalPath }) => {
  return (
    <div style={{display:"flex",gap:8}}>
      <button 
        className="btn btn-secondary btn-sm" 
        onClick={() => exportToExcel(computed)} 
        title="Excel olarak indir"
      >
        <FileSpreadsheet size={14} style={{marginRight:4}} />
        Excel
      </button>
      <button 
        className="btn btn-secondary btn-sm" 
        onClick={() => exportToPDF(computed, projectDuration, criticalPath)} 
        title="PDF olarak indir"
      >
        <FileText size={14} style={{marginRight:4}} />
        PDF
      </button>
    </div>
  );
};
