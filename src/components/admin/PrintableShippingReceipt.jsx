import React from 'react';
import { formatReceiptCurrency } from '../../utils/shippingReceiptData';

/**
 * Print-only A4/Letter Shipping Receipt & Dispatch Manifest rendered during window.print().
 */
const PrintableShippingReceipt = ({ receipt }) => {
  if (!receipt) return null;
  const currency = receipt.totals.currencyCode;

  return (
    <div className="hidden print:block bg-white text-[#111827] font-sans text-xs p-0 m-0" dir="ltr">
      {/* Header */}
      <div className="bg-[#111827] text-white p-5 flex items-start justify-between rounded-t-sm">
        <div>
          <h1 className="text-lg font-bold uppercase tracking-wide">{receipt.merchant.name}</h1>
          <p className="text-[10px] tracking-[0.18em] text-[#D4AF37] uppercase mt-0.5">
            Shipping Receipt &amp; Dispatch Manifest
          </p>
          {(receipt.merchant.phone || receipt.merchant.email) && (
            <p className="text-[10px] text-gray-300 mt-1.5">
              {[receipt.merchant.phone, receipt.merchant.email].filter(Boolean).join('  •  ')}
            </p>
          )}
        </div>
        <div className="text-right">
          <p className="text-sm font-bold tracking-wider">ORDER #{receipt.orderRef}</p>
          <p className="text-[10px] text-gray-300 mt-1">Date: {receipt.orderDate}</p>
          <p className="text-[10px] text-gray-300">Status: {receipt.status}</p>
        </div>
      </div>

      {/* Ship From & Ship To */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div className="border border-gray-200 bg-[#F8F8F7] p-3.5 rounded-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B5A2B] mb-1.5">
            Ship From (Origin)
          </p>
          <p className="font-semibold text-xs">{receipt.merchant.name}</p>
          <p className="text-[11px] text-gray-700 mt-0.5">{receipt.merchant.address}</p>
          {receipt.merchant.phone && <p className="text-[11px] text-gray-700">Tel: {receipt.merchant.phone}</p>}
          {receipt.merchant.email && <p className="text-[11px] text-gray-700">Email: {receipt.merchant.email}</p>}
        </div>

        <div className="border border-gray-200 bg-[#F8F8F7] p-3.5 rounded-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B5A2B] mb-1.5">
            Ship To (Recipient)
          </p>
          <p className="font-semibold text-xs">{receipt.recipient.fullName}</p>
          <p className="text-[11px] text-gray-700 mt-0.5">{receipt.recipient.address}</p>
          {receipt.recipient.city && <p className="text-[11px] text-gray-700">{receipt.recipient.city}</p>}
          <p className="text-[11px] text-gray-700">Tel: {receipt.recipient.phone}</p>
          <p className="text-[11px] text-gray-700">Email: {receipt.recipient.email}</p>
          {receipt.recipient.isGift && (
            <p className="text-[10px] font-bold text-[#8B5A2B] mt-1.5 uppercase">
              Gift Order: White-Glove Wrapping Requested
            </p>
          )}
        </div>
      </div>

      {/* Logistics Telemetry */}
      <div className="border border-gray-200 p-3.5 rounded-sm mt-4">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B5A2B] mb-2">
          Logistics &amp; Waybill Telemetry
        </p>
        <div className="grid grid-cols-2 gap-3 text-[11px]">
          <div>
            <span className="font-semibold">Courier Partner: </span>
            <span>{receipt.logistics.courierPartner}</span>
          </div>
          <div>
            <span className="font-semibold">Waybill / Tracking: </span>
            <span className="font-mono">{receipt.logistics.trackingNumber}</span>
          </div>
          {receipt.logistics.trackingUrl && (
            <div className="col-span-2 break-all">
              <span className="font-semibold">Tracking URL: </span>
              <span>{receipt.logistics.trackingUrl}</span>
            </div>
          )}
          {receipt.logistics.dispatchNotes && (
            <div className="col-span-2 text-gray-600">
              <span className="font-semibold text-gray-800">Dispatch Notes: </span>
              <span>{receipt.logistics.dispatchNotes}</span>
            </div>
          )}
        </div>
      </div>

      {/* Itemized Table */}
      <table className="w-full border-collapse mt-4 text-[11px]">
        <thead>
          <tr className="bg-[#111827] text-white text-left">
            <th className="py-2 px-2.5 font-bold">#</th>
            <th className="py-2 px-2.5 font-bold">Item &amp; Reference</th>
            <th className="py-2 px-2.5 font-bold text-right">Qty</th>
            <th className="py-2 px-2.5 font-bold text-right">Unit Price</th>
            <th className="py-2 px-2.5 font-bold text-right">Line Total</th>
          </tr>
        </thead>
        <tbody>
          {receipt.items.map((item) => (
            <tr key={`${item.index}-${item.sku}`} className="border-b border-gray-200 odd:bg-white even:bg-[#F8F8F7]">
              <td className="py-2 px-2.5 align-top">{item.index}</td>
              <td className="py-2 px-2.5 align-top">
                <p className="font-semibold text-gray-900">{item.name}</p>
                <p className="text-[10px] text-gray-600">
                  {[item.sku ? `Ref: ${item.sku}` : '', item.variant].filter(Boolean).join(' • ')}
                </p>
              </td>
              <td className="py-2 px-2.5 text-right align-top">{item.quantity}</td>
              <td className="py-2 px-2.5 text-right align-top">{formatReceiptCurrency(item.unitPrice, currency)}</td>
              <td className="py-2 px-2.5 text-right align-top font-semibold">
                {formatReceiptCurrency(item.lineTotal, currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Payment & Totals */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div className="border border-gray-200 bg-[#F8F8F7] p-3.5 rounded-sm text-[11px] space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B5A2B] mb-1">
            Payment &amp; Consignment Summary
          </p>
          <p>Total Units: <span className="font-semibold">{receipt.totals.totalUnits}</span></p>
          <p>Payment Method: <span className="font-semibold">{receipt.payment.method}</span></p>
          <p>Payment Status: <span className="font-semibold">{receipt.payment.status}</span></p>
          <p className="font-mono text-[10px] text-gray-600 break-all">Ref: {receipt.payment.paymentIntentId}</p>
        </div>

        <div className="border border-gray-200 p-3.5 rounded-sm text-[11px] space-y-1.5">
          <div className="flex justify-between">
            <span>Items Subtotal</span>
            <span>{formatReceiptCurrency(receipt.totals.subtotal, currency)}</span>
          </div>
          {receipt.totals.discount > 0 && (
            <div className="flex justify-between">
              <span>Discount {receipt.totals.couponCode ? `(${receipt.totals.couponCode})` : ''}</span>
              <span>- {formatReceiptCurrency(receipt.totals.discount, currency)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Insured Shipping</span>
            <span>{receipt.totals.shipping === 0 ? 'FREE' : formatReceiptCurrency(receipt.totals.shipping, currency)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax / VAT</span>
            <span>{formatReceiptCurrency(receipt.totals.vat, currency)}</span>
          </div>
          <div className="flex justify-between border-t border-gray-300 pt-1.5 font-bold text-xs">
            <span>Total Billed Amount</span>
            <span>{formatReceiptCurrency(receipt.totals.total, currency)}</span>
          </div>
        </div>
      </div>

      {/* Chain of Custody Sign-Off */}
      <div className="border-t border-gray-300 mt-6 pt-4">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B5A2B] mb-5">
          Dispatch Verification &amp; Chain of Custody
        </p>
        <div className="grid grid-cols-3 gap-6 text-[10px] text-gray-600">
          <div className="border-t border-gray-400 pt-1.5">Packed &amp; Verified By (Signature / Date)</div>
          <div className="border-t border-gray-400 pt-1.5">Courier Handoff Signature</div>
          <div className="border-t border-gray-400 pt-1.5">Recipient Delivery Signature</div>
        </div>
      </div>

      <p className="text-[9px] text-gray-500 mt-5">
        Generated {receipt.generatedAt} • {receipt.merchant.name} • Order #{receipt.orderRef}
      </p>
    </div>
  );
};

export default PrintableShippingReceipt;
