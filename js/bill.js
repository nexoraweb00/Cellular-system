import { DB } from './storage.js';

const money = (value) =>
  Number(value || 0).toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

export async function printBill(sale) {
  const settings = await DB.getSettings();

  const itemRows = (sale.items || []).map((item) => {
    const qty = Number(item.qty) || 0;
    const price = Number(item.price) || 0;
    const amount = qty * price;

    return `
      <tr>
        <td class="item-name">${item.name ?? ''}</td>
        <td class="right qty-cell">${qty} x ${money(price)}</td>
        <td class="right amount-cell">${money(amount)}</td>
      </tr>
    `;
  }).join('');

  const receipt = document.getElementById('receipt');
  receipt.innerHTML = `
    <div class="center">
      <div class="shop-name">${settings.shopName || ''}</div>
      <div class="shop-sub">${settings.address || ''}</div>
      <div class="shop-sub">Tel: ${settings.phone || ''}</div>
    </div>

    <div class="divider"></div>
    <div>Invoice: <b>${sale.invoiceNo || ''}</b></div>
    <div>Date: ${new Date(sale.date).toLocaleString()}</div>
    <div>Customer: ${sale.customer || 'Walk-in Customer'}</div>
    <div class="divider"></div>

    <table class="items-table">
      <colgroup>
        <col class="item-col">
        <col class="qty-col">
        <col class="amount-col">
      </colgroup>
      <thead>
        <tr>
          <th>Item</th>
          <th class="right">Qty</th>
          <th class="right">Amount</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>

    <div class="divider"></div>
    <table class="totals-table">
      <tr><td>Subtotal</td><td class="right">${money(sale.subtotal)}</td></tr>
      <tr><td>Discount</td><td class="right">-${money(sale.discount)}</td></tr>
      <tr class="total-row"><td>TOTAL</td><td class="right">Rs. ${money(sale.total)}</td></tr>
      <tr><td>Payment</td><td class="right">${sale.payment || ''}</td></tr>
    </table>

    <div class="divider-solid"></div>
    <div class="barcode">*${sale.invoiceNo || ''}*</div>
    <div class="footer">${settings.footer || ''}</div>
    <div class="footer">Warranty valid with this bill</div>
  `;

  // Wait until the receipt is rendered before opening the print dialog.
  requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
}
