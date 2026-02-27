import jsPDF from "jspdf";
import type { Itinerary } from "@/components/ItineraryDisplay";

export function exportItineraryPdf(itinerary: Itinerary) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  const checkPage = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 15) {
      doc.addPage();
      y = 20;
    }
  };

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(40, 40, 40);
  doc.text(itinerary.title, margin, y);
  y += 10;

  // Summary
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  const summaryLines = doc.splitTextToSize(itinerary.summary, contentWidth);
  checkPage(summaryLines.length * 5);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 5 + 8;

  // Divider
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Days
  for (const day of itinerary.days) {
    checkPage(20);

    // Day header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(60, 60, 60);
    doc.text(`Day ${day.day}: ${day.title}`, margin, y);
    y += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(130, 130, 130);
    doc.text(day.date, margin, y);
    y += 7;

    // Activities
    for (const activity of day.activities) {
      checkPage(25);

      // Time + Title
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);
      doc.text(`${activity.time}  —  ${activity.title}`, margin + 4, y);
      y += 5;

      // Duration
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(140, 140, 140);
      doc.text(`Duration: ${activity.duration}`, margin + 4, y);
      y += 4;

      // Description
      doc.setFontSize(9);
      doc.setTextColor(80, 80, 80);
      const descLines = doc.splitTextToSize(activity.description, contentWidth - 8);
      checkPage(descLines.length * 4);
      doc.text(descLines, margin + 4, y);
      y += descLines.length * 4 + 1;

      // Tip
      if (activity.tip) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(180, 120, 60);
        const tipLines = doc.splitTextToSize(`💡 ${activity.tip}`, contentWidth - 8);
        checkPage(tipLines.length * 4);
        doc.text(tipLines, margin + 4, y);
        y += tipLines.length * 4 + 1;
      }

      // Tags
      if (activity.tags.length) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(120, 120, 120);
        doc.text(activity.tags.join("  •  "), margin + 4, y);
        y += 4;
      }

      y += 3;
    }

    // Day divider
    checkPage(6);
    doc.setDrawColor(220, 220, 220);
    doc.line(margin, y, pageWidth - margin, y);
    y += 8;
  }

  doc.save(`${itinerary.title.replace(/\s+/g, "-").toLowerCase()}.pdf`);
}
