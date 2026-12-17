import { jsPDF } from 'jspdf';
import { APP_CONFIG } from '../constants/appConfig';
import { formatDateTime } from './formatters';

function formatPdfCurrency(amount) {
  const numericAmount = Number(amount) || 0;
  const formatted = new Intl.NumberFormat(APP_CONFIG.LOCALE, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericAmount);
  return `Rs. ${formatted}`;
}

/**
 * Generates and downloads a formatted invoice PDF using jsPDF.
 */
export function generateInvoicePDF(bill, shopProfile) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const rightX = pageWidth - 14;

  // Shop header
  doc.setFontSize(18);
  doc.setFont(undefined, 'bold');
  doc.text(shopProfile?.name || 'Shop Management System', 14, 20);

  doc.setFontSize(9.5);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(80);
  if (shopProfile?.address) {
    doc.text(shopProfile.address, 14, 27);
  }
  const contactParts = [
    shopProfile?.phone ? `Phone: ${shopProfile.phone}` : '',
    shopProfile?.email ? `Email: ${shopProfile.email}` : '',
  ].filter(Boolean);
  if (contactParts.length > 0) {
    doc.text(contactParts.join('  |  '), 14, 32);
  }
  if (shopProfile?.gstin) {
    doc.text(`GSTIN: ${shopProfile.gstin}`, 14, 37);
  }

  // Invoice badge on top right
  doc.setTextColor(20);
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('INVOICE', rightX, 20, { align: 'right' });
  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text(`No: ${bill.billNumber || 'DRAFT'}`, rightX, 27, { align: 'right' });
  doc.text(`Date: ${formatDateTime(bill.createdAt || new Date().toISOString())}`, rightX, 33, {
    align: 'right',
  });

  // Divider
  doc.setDrawColor(210);
  doc.line(14, 43, rightX, 43);

  // Customer info
  doc.setFontSize(10);
  doc.setFont(undefined, 'bold');
  doc.text('Billed To:', 14, 51);
  doc.setFont(undefined, 'normal');
  doc.text(bill.customerName || 'Walk-in Customer', 14, 57);
  if (bill.customerPhone) {
    doc.text(`Phone: ${bill.customerPhone}`, 14, 63);
  }

  // Table header
  let y = 74;
  doc.setFillColor(245, 247, 250);
  doc.rect(14, y - 5, rightX - 14, 8, 'F');
  doc.setFont(undefined, 'bold');
  doc.setFontSize(9.5);
  doc.text('Item', 16, y);
  doc.text('Qty', 115, y, { align: 'right' });
  doc.text('Rate', 150, y, { align: 'right' });
  doc.text('Amount', rightX - 2, y, { align: 'right' });

  // Line items
  doc.setFont(undefined, 'normal');
  y += 8;
  (bill.items || []).forEach((item) => {
    if (y > 265) {
      doc.addPage();
      y = 20;
    }

    const qty = Number(item.quantity) || 0;
    const price = Number(item.sellingPrice) || 0;
    const lineTotal = price * qty;

    doc.text(String(item.name || '').slice(0, 48), 16, y);
    const quantityLabel =
      item.saleType === 'weight' ? `${qty} kg` : `${Number.isInteger(qty) ? qty : qty} pcs`;
    doc.text(quantityLabel, 115, y, { align: 'right' });
    const rateLabel = `${formatPdfCurrency(price)} / ${item.saleType === 'weight' ? 'kg' : 'pc'}`;
    doc.text(rateLabel, 150, y, { align: 'right' });
    doc.text(formatPdfCurrency(lineTotal), rightX - 2, y, { align: 'right' });

    doc.setDrawColor(235);
    doc.line(14, y + 2.5, rightX, y + 2.5);
    y += 8;
  });

  // Totals section
  if (y > 245) {
    doc.addPage();
    y = 20;
  }
  y += 4;
  doc.setFontSize(10);
  doc.text('Subtotal:', 145, y, { align: 'right' });
  doc.text(formatPdfCurrency(bill.subtotal), rightX - 2, y, { align: 'right' });

  y += 6;
  doc.text('Discount:', 145, y, { align: 'right' });
  doc.text(`-${formatPdfCurrency(bill.discountAmount)}`, rightX - 2, y, { align: 'right' });

  y += 3;
  doc.setDrawColor(180);
  doc.line(120, y, rightX, y);

  y += 6;
  doc.setFontSize(11.5);
  doc.setFont(undefined, 'bold');
  doc.text('Grand Total:', 145, y, { align: 'right' });
  doc.text(formatPdfCurrency(bill.grandTotal), rightX - 2, y, { align: 'right' });

  // Footer
  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(120);
  doc.text('Thank you for shopping with us!', pageWidth / 2, 285, { align: 'center' });

  doc.save(`${bill.billNumber || 'invoice'}.pdf`);
}
