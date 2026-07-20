import jsPDF from 'jspdf'
import { formatCurrency } from './calculations'

export interface InvoiceItem {
  productName: string
  quantity: number
  unitPrice: number
  total: number
}

export interface InvoiceData {
  invoiceNumber: string
  date: string
  customerName: string
  businessName: string
  businessAddress?: string
  items: InvoiceItem[]
  subtotal: number
  tax: number
  discount: number
  grandTotal: number
  paymentMethod: string
  notes?: string
}

export const generateInvoicePDF = (invoiceData: InvoiceData) => {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 15
  let yPosition = margin

  // Header
  doc.setFillColor(16, 185, 129) // Emerald
  doc.rect(0, 0, pageWidth, 40, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(24)
  doc.text('INVOICE', margin, yPosition + 20)

  doc.setTextColor(0, 0, 0)
  doc.setFontSize(10)
  yPosition = 50

  // Business Info
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text(invoiceData.businessName, margin, yPosition)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  yPosition += 6
  if (invoiceData.businessAddress) {
    doc.text(invoiceData.businessAddress, margin, yPosition)
    yPosition += 5
  }

  // Invoice Details
  doc.setFont('helvetica', 'bold')
  yPosition += 5
  doc.text(`Invoice No: ${invoiceData.invoiceNumber}`, margin, yPosition)
  yPosition += 5
  doc.text(`Date: ${new Date(invoiceData.date).toLocaleDateString()}`, margin, yPosition)

  // Customer Info
  yPosition += 10
  doc.setFont('helvetica', 'bold')
  doc.text('Bill To:', margin, yPosition)
  yPosition += 5
  doc.setFont('helvetica', 'normal')
  doc.text(invoiceData.customerName, margin, yPosition)

  // Table Header
  yPosition += 15
  doc.setFont('helvetica', 'bold')
  doc.setFillColor(240, 240, 240)
  doc.rect(margin, yPosition - 4, pageWidth - 2 * margin, 7, 'F')

  doc.text('Description', margin + 2, yPosition)
  doc.text('Qty', pageWidth - 80, yPosition)
  doc.text('Unit Price', pageWidth - 55, yPosition)
  doc.text('Total', pageWidth - 25, yPosition)

  // Table Items
  yPosition += 8
  doc.setFont('helvetica', 'normal')
  invoiceData.items.forEach((item) => {
    doc.text(item.productName, margin + 2, yPosition)
    doc.text(item.quantity.toString(), pageWidth - 80, yPosition)
    doc.text(formatCurrency(item.unitPrice, 'LKR'), pageWidth - 55, yPosition)
    doc.text(formatCurrency(item.total, 'LKR'), pageWidth - 25, yPosition)
    yPosition += 6
  })

  // Summary
  yPosition += 5
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)

  const summaryX = pageWidth - 50

  doc.text('Subtotal:', summaryX, yPosition)
  doc.text(formatCurrency(invoiceData.subtotal, 'LKR'), pageWidth - 15, yPosition, { align: 'right' })
  yPosition += 5

  if (invoiceData.discount > 0) {
    doc.text('Discount:', summaryX, yPosition)
    doc.text(formatCurrency(invoiceData.discount, 'LKR'), pageWidth - 15, yPosition, { align: 'right' })
    yPosition += 5
  }

  if (invoiceData.tax > 0) {
    doc.text('Tax:', summaryX, yPosition)
    doc.text(formatCurrency(invoiceData.tax, 'LKR'), pageWidth - 15, yPosition, { align: 'right' })
    yPosition += 5
  }

  // Grand Total
  doc.setFont('helvetica', 'bold')
  doc.setFillColor(240, 240, 240)
  doc.rect(summaryX - 5, yPosition - 3, pageWidth - summaryX + 5, 6, 'F')
  doc.text('Grand Total:', summaryX, yPosition)
  doc.text(formatCurrency(invoiceData.grandTotal, 'LKR'), pageWidth - 15, yPosition, { align: 'right' })

  // Payment Method
  yPosition += 10
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.text('Payment Method:', margin, yPosition)
  doc.setFont('helvetica', 'normal')
  yPosition += 5
  doc.text(invoiceData.paymentMethod, margin, yPosition)

  // Notes
  if (invoiceData.notes) {
    yPosition += 10
    doc.setFont('helvetica', 'bold')
    doc.text('Notes:', margin, yPosition)
    yPosition += 5
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    const noteLines = doc.splitTextToSize(invoiceData.notes, pageWidth - 2 * margin)
    doc.text(noteLines, margin, yPosition)
  }

  return doc
}

export const downloadInvoicePDF = (invoiceData: InvoiceData) => {
  const doc = generateInvoicePDF(invoiceData)
  doc.save(`Invoice-${invoiceData.invoiceNumber}.pdf`)
}
