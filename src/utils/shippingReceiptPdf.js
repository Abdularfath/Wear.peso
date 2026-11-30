import { jsPDF } from 'jspdf';
import { formatReceiptCurrency } from './shippingReceiptData';

const COLORS = {
  ink: [17, 24, 39],
  muted: [100, 116, 139],
  gold: [139, 90, 43],
  border: [226, 232, 240],
  surface: [248, 248, 247],
  white: [255, 255, 255]
};

/**
 * Generate and download an industry-standard A4 PDF Shipping Receipt & Dispatch Manifest.
 */
export function generateShippingReceiptPdf(receipt) {
  if (!receipt) {
    throw new Error('Order data is required to generate a shipping receipt.');
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const currency = receipt.totals.currencyCode;

  const ensureSpace = (currentY, neededHeight) => {
    if (currentY + neededHeight <= pageHeight - 18) {
      return currentY;
    }
    doc.addPage();
    return 18;
  };

  // 1. Header Banner
  doc.setFillColor(...COLORS.ink);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(...COLORS.white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(String(receipt.merchant.name || 'STORE').toUpperCase(), margin, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(212, 175, 55);
  doc.text('SHIPPING RECEIPT & DISPATCH MANIFEST', margin, 19);

  doc.setTextColor(220, 220, 220);
  doc.setFontSize(8);
  const merchantContact = [receipt.merchant.phone, receipt.merchant.email].filter(Boolean).join('  |  ');
  if (merchantContact) {
    doc.text(merchantContact, margin, 26);
  }

  // Right-aligned Order Meta in Header
  doc.setTextColor(...COLORS.white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`ORDER #${receipt.orderRef}`, pageWidth - margin, 13, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(220, 220, 220);
  doc.text(`Date: ${receipt.orderDate}`, pageWidth - margin, 19, { align: 'right' });
  doc.text(`Status: ${receipt.status}`, pageWidth - margin, 25, { align: 'right' });

  let y = 42;

  // 2. Ship From & Ship To Two-Column Cards
  const colGap = 6;
  const colWidth = (contentWidth - colGap) / 2;

  const shipToLines = [
    receipt.recipient.fullName,
    receipt.recipient.address,
    receipt.recipient.city,
    `Tel: ${receipt.recipient.phone}`,
    `Email: ${receipt.recipient.email}`
  ].filter(Boolean);

  const shipFromLines = [
    receipt.merchant.name,
    receipt.merchant.address,
    receipt.merchant.phone ? `Tel: ${receipt.merchant.phone}` : '',
    receipt.merchant.email ? `Email: ${receipt.merchant.email}` : ''
  ].filter(Boolean);

  const wrappedFrom = doc.splitTextToSize(shipFromLines.join('\n'), colWidth - 8);
  const wrappedTo = doc.splitTextToSize(shipToLines.join('\n'), colWidth - 8);
  const maxLines = Math.max(wrappedFrom.length, wrappedTo.length);
  const addressBoxHeight = Math.max(30, 12 + maxLines * 4.2 + (receipt.recipient.isGift ? 6 : 0));

  // Ship From Box
  doc.setFillColor(...COLORS.surface);
  doc.setDrawColor(...COLORS.border);
  doc.roundedRect(margin, y, colWidth, addressBoxHeight, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.gold);
  doc.text('SHIP FROM (ORIGIN)', margin + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.ink);
  doc.text(wrappedFrom, margin + 4, y + 11.5);

  // Ship To Box
  const rightX = margin + colWidth + colGap;
  doc.setFillColor(...COLORS.surface);
  doc.setDrawColor(...COLORS.border);
  doc.roundedRect(rightX, y, colWidth, addressBoxHeight, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.gold);
  doc.text('SHIP TO (RECIPIENT)', rightX + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.ink);
  doc.text(wrappedTo, rightX + 4, y + 11.5);

  if (receipt.recipient.isGift) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.gold);
    doc.text('GIFT ORDER: White-glove wrap requested (omit pricing on outer slip)', rightX + 4, y + addressBoxHeight - 3);
  }

  y += addressBoxHeight + 6;

  // 3. Logistics & Tracking Strip
  const notesWrapped = receipt.logistics.dispatchNotes
    ? doc.splitTextToSize(`Dispatch Notes: ${receipt.logistics.dispatchNotes}`, contentWidth - 8)
    : [];
  const logisticsBoxHeight = 20 + (notesWrapped.length > 0 ? notesWrapped.length * 4 + 3 : 0);

  doc.setFillColor(...COLORS.white);
  doc.setDrawColor(...COLORS.border);
  doc.roundedRect(margin, y, contentWidth, logisticsBoxHeight, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.gold);
  doc.text('LOGISTICS & WAYBILL TELEMETRY', margin + 4, y + 6);

  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.ink);
  doc.setFont('helvetica', 'bold');
  doc.text('Courier Partner:', margin + 4, y + 12);
  doc.setFont('helvetica', 'normal');
  doc.text(String(receipt.logistics.courierPartner), margin + 32, y + 12);

  doc.setFont('helvetica', 'bold');
  doc.text('Waybill / Tracking:', margin + 96, y + 12);
  doc.setFont('helvetica', 'normal');
  doc.text(String(receipt.logistics.trackingNumber), margin + 128, y + 12);

  if (receipt.logistics.trackingUrl) {
    doc.setFont('helvetica', 'bold');
    doc.text('Tracking URL:', margin + 4, y + 17);
    doc.setFont('helvetica', 'normal');
    doc.text(String(receipt.logistics.trackingUrl).slice(0, 88), margin + 28, y + 17);
  }

  if (notesWrapped.length > 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.muted);
    doc.text(notesWrapped, margin + 4, y + 22);
  }

  y += logisticsBoxHeight + 7;

  // 4. Itemized Consignment Table Header
  const drawTableHeader = (startY) => {
    doc.setFillColor(...COLORS.ink);
    doc.rect(margin, startY, contentWidth, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.white);
    doc.text('#', margin + 3, startY + 5.3);
    doc.text('ITEM & REFERENCE', margin + 11, startY + 5.3);
    doc.text('QTY', margin + 124, startY + 5.3, { align: 'right' });
    doc.text('UNIT PRICE', margin + 152, startY + 5.3, { align: 'right' });
    doc.text('LINE TOTAL', pageWidth - margin - 3, startY + 5.3, { align: 'right' });
    return startY + 8;
  };

  y = ensureSpace(y, 20);
  y = drawTableHeader(y);

  receipt.items.forEach((item, idx) => {
    const descParts = [item.name];
    const metaLine = [`Ref: ${item.sku}`, item.variant].filter(Boolean).join(' • ');
    if (metaLine) descParts.push(metaLine);
    const wrappedItem = doc.splitTextToSize(descParts.join('\n'), 105);
    const rowHeight = Math.max(10, wrappedItem.length * 4 + 4);

    if (y + rowHeight > pageHeight - 20) {
      doc.addPage();
      y = drawTableHeader(16);
    }

    if (idx % 2 === 1) {
      doc.setFillColor(...COLORS.surface);
      doc.rect(margin, y, contentWidth, rowHeight, 'F');
    }
    doc.setDrawColor(...COLORS.border);
    doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.ink);
    doc.text(String(item.index), margin + 3, y + 5.5);
    doc.text(wrappedItem, margin + 11, y + 5.5);
    doc.text(String(item.quantity), margin + 124, y + 5.5, { align: 'right' });
    doc.text(formatReceiptCurrency(item.unitPrice, currency), margin + 152, y + 5.5, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(formatReceiptCurrency(item.lineTotal, currency), pageWidth - margin - 3, y + 5.5, { align: 'right' });

    y += rowHeight;
  });

  y += 7;

  // 5. Financial Ledger & Payment Summary
  y = ensureSpace(y, 48);
  const summaryStartY = y;

  // Left: Payment Verification Box
  doc.setFillColor(...COLORS.surface);
  doc.setDrawColor(...COLORS.border);
  doc.roundedRect(margin, summaryStartY, 86, 36, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.gold);
  doc.text('PAYMENT & CONSIGNMENT SUMMARY', margin + 4, summaryStartY + 6);

  doc.setFontSize(8);
  doc.setTextColor(...COLORS.ink);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total Units: ${receipt.totals.totalUnits}`, margin + 4, summaryStartY + 13);
  doc.text(`Payment Method: ${receipt.payment.method}`, margin + 4, summaryStartY + 18.5);
  doc.text(`Payment Status: ${receipt.payment.status}`, margin + 4, summaryStartY + 24);
  const refWrapped = doc.splitTextToSize(`Ref: ${receipt.payment.paymentIntentId}`, 78);
  doc.text(refWrapped, margin + 4, summaryStartY + 29.5);

  // Right: Totals Table
  const totalsX = margin + 94;
  const totalsW = contentWidth - 94;
  doc.setFillColor(...COLORS.white);
  doc.setDrawColor(...COLORS.border);
  doc.roundedRect(totalsX, summaryStartY, totalsW, 36, 1.5, 1.5, 'FD');

  let ty = summaryStartY + 7;
  const drawTotalRow = (label, val, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 9.5 : 8.5);
    doc.setTextColor(...COLORS.ink);
    doc.text(label, totalsX + 4, ty);
    doc.text(val, totalsX + totalsW - 4, ty, { align: 'right' });
    ty += bold ? 6.5 : 5.2;
  };

  drawTotalRow('Items Subtotal', formatReceiptCurrency(receipt.totals.subtotal, currency));
  if (receipt.totals.discount > 0) {
    const discLabel = receipt.totals.couponCode ? `Discount (${receipt.totals.couponCode})` : 'Discount';
    drawTotalRow(discLabel, `- ${formatReceiptCurrency(receipt.totals.discount, currency)}`);
  }
  drawTotalRow(
    'Insured Shipping',
    receipt.totals.shipping === 0 ? 'FREE' : formatReceiptCurrency(receipt.totals.shipping, currency)
  );
  drawTotalRow('Tax / VAT', formatReceiptCurrency(receipt.totals.vat, currency));

  doc.setDrawColor(...COLORS.border);
  doc.line(totalsX + 4, ty - 2.5, totalsX + totalsW - 4, ty - 2.5);
  ty += 2;
  drawTotalRow('Total Billed Amount', formatReceiptCurrency(receipt.totals.total, currency), true);

  y = summaryStartY + 46;

  // 6. Industry-Standard Chain-of-Custody Sign-Off
  y = ensureSpace(y, 26);
  doc.setDrawColor(...COLORS.border);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.gold);
  doc.text('DISPATCH VERIFICATION & CHAIN OF CUSTODY', margin, y);
  y += 8;

  const sigWidth = (contentWidth - 12) / 3;
  const labels = ['Packed & Verified By (Signature / Date)', 'Courier Handoff Signature', 'Recipient Delivery Signature'];
  labels.forEach((lbl, idx) => {
    const sx = margin + idx * (sigWidth + 6);
    doc.setDrawColor(...COLORS.muted);
    doc.line(sx, y + 6, sx + sigWidth, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...COLORS.muted);
    doc.text(lbl, sx, y + 10);
  });

  // 7. Page Numbers & Generation Timestamp Footer on Every Page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.muted);
    doc.text(
      `Generated ${receipt.generatedAt} • ${receipt.merchant.name} • Order #${receipt.orderRef}`,
      margin,
      pageHeight - 8
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  }

  const fileName = `Shipping-Receipt-${receipt.orderRef}.pdf`;
  doc.save(fileName);
  return { fileName, receipt };
}
