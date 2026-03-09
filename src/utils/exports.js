// Export functions for Excel and PDF
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const exportToExcel = (computed) => {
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
};

export const exportToPDF = (computed, projectDuration, criticalPath) => {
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
};
