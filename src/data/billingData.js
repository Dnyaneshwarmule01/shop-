export const INITIAL_BILLS = [
  {
    id: 'BILL-2026-0001',
    billNumber: 'INV-2026-0001',
    customerName: 'Neha Kapoor',
    customerPhone: '+91 99001 11223',
    items: [
      {
        productId: 'PRD-1001',
        name: 'Organic Basmati Rice (5kg)',
        sellingPrice: 540,
        quantity: 2,
      },
      {
        productId: 'PRD-1003',
        name: 'Arabica Roast Coffee (250g)',
        sellingPrice: 349,
        quantity: 1,
      },
    ],
    discountType: 'flat',
    discountValue: 49,
    subtotal: 1429,
    discountAmount: 49,
    grandTotal: 1380,
    createdAt: '2026-12-10T11:30:00.000Z',
  },
];
