import { jsPDF } from 'jspdf';
import type { SampleResumePreset } from '../data/sampleResumes';

function buildSamplePdfDoc(sample: SampleResumePreset): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 54;

  const lines = sample.resumeText.split('\n');
  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      y += 8;
      return;
    }

    const isName = index === 0;
    const isHeading =
      !isName &&
      line === line.toUpperCase() &&
      /[A-Z]/.test(line) &&
      line.length <= 36;

    if (isName) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
    } else if (isHeading) {
      y += 6;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
    }

    const wrapped = doc.splitTextToSize(line, maxWidth) as string[];
    const lineHeight = isName ? 22 : isHeading ? 16 : 14.5;

    for (const part of wrapped) {
      if (y + lineHeight > pageHeight - 48) {
        doc.addPage();
        y = 54;
      }
      doc.text(part, margin, y);
      y += lineHeight;
    }

    if (isHeading) {
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.75);
      doc.line(margin, y - 3, pageWidth - margin, y - 3);
      y += 4;
    }
  });

  return doc;
}

export function createSampleResumePdfFile(sample: SampleResumePreset): File {
  const doc = buildSamplePdfDoc(sample);
  const arrayBuffer = doc.output('arraybuffer');
  const fileName = `${sample.id}-resume.pdf`;
  return new File([arrayBuffer], fileName, { type: 'application/pdf' });
}

export function downloadSampleResumePdf(sample: SampleResumePreset): void {
  const doc = buildSamplePdfDoc(sample);
  doc.save(`${sample.id}-resume.pdf`);
}
