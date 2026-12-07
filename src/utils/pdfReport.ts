import { jsPDF } from 'jspdf';
import type { ResumeAnalysisResult } from '../types/resume';

export function exportAnalysisReportPdf(analysis: ResumeAnalysisResult): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 54) {
      doc.addPage();
      y = 48;
    }
  };

  const drawSectionTitle = (title: string) => {
    ensureSpace(34);
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(1);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;
  };

  const drawParagraph = (text: string, fontSize = 10, color: [number, number, number] = [51, 65, 85]) => {
    if (!text.trim()) return;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text.trim(), contentWidth) as string[];
    const lineHeight = fontSize * 1.45;
    for (const line of lines) {
      ensureSpace(lineHeight + 4);
      doc.text(line, margin, y);
      y += lineHeight;
    }
    y += 4;
  };

  const drawBullet = (text: string, bulletPrefix = '•') => {
    if (!text.trim()) return;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    const wrapped = doc.splitTextToSize(text.trim(), contentWidth - 16) as string[];
    const lineHeight = 14.5;
    ensureSpace(wrapped.length * lineHeight + 4);
    doc.text(bulletPrefix, margin + 2, y);
    wrapped.forEach((line, idx) => {
      doc.text(line, margin + 14, y + idx * lineHeight);
    });
    y += wrapped.length * lineHeight + 3;
  };

  // Header Banner (Navy + Purple accent stripe)
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 118, 'F');
  doc.setFillColor(109, 40, 217);
  doc.rect(0, 114, pageWidth, 4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text('AI Resume Analyzer — Career Readiness Report', margin, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(203, 213, 225);
  doc.text(`Target Role: ${analysis.targetRole}`, margin, 64);
  const formattedDate = new Date(analysis.createdAt).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  doc.text(
    `Source: ${analysis.fileName}  |  Generated: ${formattedDate}  |  Words: ${analysis.extractedWordCount}`,
    margin,
    82
  );
  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'Advisory report grounded strictly in submitted resume content. Does not guarantee hiring or ATS outcomes.',
    margin,
    100
  );

  y = 142;

  // Score Summary Strip
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 64, 6, 6, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(109, 40, 217);
  doc.text(`${analysis.matchScore}%`, margin + 18, y + 32);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Overall Match Score', margin + 18, y + 48);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text(analysis.matchVerdict, margin + 140, y + 28);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `ATS Readability: ${analysis.atsObservations.readabilityScore}/100  |  Missing Skills: ${analysis.missingSkills.length}`,
    margin + 140,
    y + 46
  );
  y += 84;

  // Executive Summary
  drawSectionTitle('1. Executive Summary');
  drawParagraph(analysis.executiveSummary);

  // Rewritten Professional Summary
  if (analysis.improvements.rewrittenProfessionalSummary) {
    drawSectionTitle('2. Recommended Professional Summary');
    drawParagraph(analysis.improvements.rewrittenProfessionalSummary);
  }

  // Skills Overview
  drawSectionTitle('3. Skills & Skill Gap Assessment');
  drawParagraph(`Technical Skills Detected: ${analysis.technicalSkills.join(', ') || 'None detected'}`, 10, [15, 23, 42]);
  drawParagraph(`Soft Skills Detected: ${analysis.softSkills.join(', ') || 'None detected'}`, 10, [15, 23, 42]);
  drawParagraph(`Missing Target Skills: ${analysis.missingSkills.join(', ') || 'None flagged'}`, 10, [185, 28, 28]);

  if (analysis.skillMatrix.length > 0) {
    y += 4;
    for (const item of analysis.skillMatrix) {
      const label =
        item.status === 'matched'
          ? '[MATCHED]'
          : item.status === 'partial'
          ? '[PARTIAL]'
          : '[MISSING]';
      drawBullet(`${label} ${item.name} (${item.category} · ${item.importance} Priority): ${item.evidence}`);
    }
  }

  // Strengths & Weaknesses
  drawSectionTitle('4. Strengths & Areas for Improvement');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(22, 163, 74);
  ensureSpace(20);
  doc.text('Key Strengths', margin, y);
  y += 14;
  for (const s of analysis.strengths) {
    drawBullet(s);
  }

  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(217, 119, 6);
  ensureSpace(20);
  doc.text('Constructive Weaknesses', margin, y);
  y += 14;
  for (const w of analysis.weaknesses) {
    drawBullet(w);
  }

  // ATS Observations
  drawSectionTitle('5. ATS Readability & Formatting Observations');
  drawParagraph(analysis.atsObservations.keywordDensityNote);
  for (const note of analysis.atsObservations.formattingNotes) {
    drawBullet(note);
  }
  for (const note of analysis.atsObservations.sectionCompletenessNotes) {
    drawBullet(note);
  }

  // AI Improvement Suggestions & Bullet Rewrites
  drawSectionTitle('6. Tailored Section & Bullet Improvements');
  if (analysis.improvements.recommendedKeywords.length > 0) {
    drawParagraph(
      `Recommended Role Keywords: ${analysis.improvements.recommendedKeywords.join(', ')}`,
      10,
      [15, 23, 42]
    );
  }
  for (const sec of analysis.improvements.weakSectionSuggestions) {
    drawBullet(`${sec.section} (${sec.priority} Priority) — ${sec.recommendation}`);
  }
  for (const rw of analysis.improvements.experienceAndProjectRewrites) {
    ensureSpace(50);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(rw.context, margin, y);
    y += 14;
    if (rw.original) {
      drawParagraph(`Original: ${rw.original}`, 9.5, [100, 116, 139]);
    }
    drawParagraph(`Suggested: ${rw.improved}`, 9.5, [109, 40, 217]);
  }

  // Career Roadmap
  drawSectionTitle('7. Personalized Career Improvement Roadmap');
  for (const stage of analysis.careerRoadmap) {
    ensureSpace(44);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(`${stage.level} Level (${stage.estimatedTimeframe})`, margin, y);
    y += 14;
    drawParagraph(stage.focusSummary);
    if (stage.skillsToLearn.length > 0) {
      drawParagraph(`Skills & Tech: ${[...stage.skillsToLearn, ...stage.technologies].join(', ')}`, 9.5, [51, 65, 85]);
    }
    for (const proj of stage.practicalProjects) {
      drawBullet(`Project — ${proj.title}: ${proj.description}`);
    }
    y += 4;
  }

  const safeRole = analysis.targetRole
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  doc.save(`resume-analysis-${safeRole || 'report'}.pdf`);
}
