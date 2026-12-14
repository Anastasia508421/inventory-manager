
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import { formatValue } from './items';

// generam raportul pdf
export const exportPDF = (items) => {
  const doc = new jsPDF();

  // adaugam titlul raportului
  doc.setFontSize(18);
  doc.text('Raport inventar', 14, 20);

  // pregatim datele pentru tabel
  const rows = items.map((item) => [
    item.name,
    item.serialNumber,
    formatValue(item.value),
  ]);

  // generam tabelul
  autoTable(doc, {
    startY: 30,
    head: [['Denumire', 'Numar de serie', 'Valoare']],
    body: rows,
    theme: 'grid',
    headStyles: {
      fillColor: [37, 99, 235],
    },
  });

  // descarcam documentul pdf
  doc.save('inventar.pdf');
};
