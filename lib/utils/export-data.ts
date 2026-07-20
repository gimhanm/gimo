import { formatCurrency } from './calculations'

interface ExportDataItem {
  [key: string]: string | number | boolean | null | undefined
}

/**
 * Generate CSV content from data array
 */
export const generateCSV = (data: ExportDataItem[], filename: string) => {
  if (data.length === 0) return

  // Get headers from first object
  const headers = Object.keys(data[0])

  // Create CSV content
  const csvContent = [
    headers.join(','),
    ...data.map((row) =>
      headers
        .map((header) => {
          const value = row[header]
          // Escape quotes and wrap in quotes if contains comma
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`
          }
          return value ?? ''
        })
        .join(',')
    ),
  ].join('\n')

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)

  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}.csv`)
  link.style.visibility = 'hidden'

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * Generate Excel-compatible CSV (with BOM for proper encoding)
 */
export const generateExcelCSV = (data: ExportDataItem[], filename: string) => {
  if (data.length === 0) return

  const headers = Object.keys(data[0])

  const csvContent = [
    headers.join(','),
    ...data.map((row) =>
      headers
        .map((header) => {
          const value = row[header]
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`
          }
          return value ?? ''
        })
        .join(',')
    ),
  ].join('\n')

  // Add UTF-8 BOM for proper Excel encoding
  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)

  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}.xlsx`)
  link.style.visibility = 'hidden'

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * Generate sales report data
 */
export const generateSalesReport = (
  sales: Array<{
    id: string
    customer_name: string
    total_amount: number
    payment_method: string
    sale_date: string
  }>
) => {
  return sales.map((sale) => ({
    'Invoice ID': sale.id,
    'Customer Name': sale.customer_name,
    'Amount (LKR)': sale.total_amount,
    'Payment Method': sale.payment_method,
    'Date': new Date(sale.sale_date).toLocaleDateString(),
  }))
}

/**
 * Generate product report data
 */
export const generateProductReport = (
  products: Array<{
    id: string
    name: string
    quantity_in_stock: number
    cost_price: number
    selling_price: number
  }>
) => {
  return products.map((product) => ({
    'Product ID': product.id,
    'Product Name': product.name,
    'Quantity in Stock': product.quantity_in_stock,
    'Cost Price (LKR)': product.cost_price.toFixed(2),
    'Selling Price (LKR)': product.selling_price.toFixed(2),
    'Profit Margin (%)': (
      ((product.selling_price - product.cost_price) / product.selling_price) *
      100
    ).toFixed(2),
    'Inventory Value (LKR)': (product.quantity_in_stock * product.cost_price).toFixed(2),
  }))
}

/**
 * Generate customer report data
 */
export const generateCustomerReport = (
  customers: Array<{
    id: string
    name: string
    email: string
    phone: string
    total_purchases: number
  }>
) => {
  return customers.map((customer) => ({
    'Customer ID': customer.id,
    'Name': customer.name,
    'Email': customer.email,
    'Phone': customer.phone,
    'Total Purchases': customer.total_purchases,
  }))
}

/**
 * Generate expense report data
 */
export const generateExpenseReport = (
  expenses: Array<{
    id: string
    category: string
    amount: number
    description: string
    date: string
  }>
) => {
  return expenses.map((expense) => ({
    'Expense ID': expense.id,
    'Category': expense.category,
    'Description': expense.description,
    'Amount (LKR)': expense.amount.toFixed(2),
    'Date': new Date(expense.date).toLocaleDateString(),
  }))
}

/**
 * Generate financial summary report
 */
export const generateFinancialSummary = (
  period: string,
  metrics: {
    totalSales: number
    totalExpenses: number
    totalCOGS: number
    grossProfit: number
    netProfit: number
    profitMargin: number
  }
) => {
  return [
    {
      'Metric': 'Total Sales',
      'Amount': metrics.totalSales.toFixed(2),
    },
    {
      'Metric': 'Cost of Goods Sold',
      'Amount': metrics.totalCOGS.toFixed(2),
    },
    {
      'Metric': 'Gross Profit',
      'Amount': metrics.grossProfit.toFixed(2),
    },
    {
      'Metric': 'Total Expenses',
      'Amount': metrics.totalExpenses.toFixed(2),
    },
    {
      'Metric': 'Net Profit',
      'Amount': metrics.netProfit.toFixed(2),
    },
    {
      'Metric': 'Profit Margin (%)',
      'Amount': metrics.profitMargin.toFixed(2),
    },
  ]
}

/**
 * Print a report
 */
export const printReport = (title: string, htmlContent: string) => {
  const printWindow = window.open('', '', 'height=600,width=800')
  if (!printWindow) return

  printWindow.document.write(`
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #333; border-bottom: 2px solid #10b981; padding-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th { background-color: #f0f0f0; padding: 10px; text-align: left; border: 1px solid #ddd; }
          td { padding: 10px; border: 1px solid #ddd; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .summary { background-color: #f0fdf4; padding: 15px; border-left: 4px solid #10b981; margin: 20px 0; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <p>Generated on: ${new Date().toLocaleString()}</p>
        ${htmlContent}
        <script>
          window.print();
          window.close();
        </script>
      </body>
    </html>
  `)
  printWindow.document.close()
}
