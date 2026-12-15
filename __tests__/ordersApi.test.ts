import { buildOrderPayload } from '../src/services/ordersApi';

describe('buildOrderPayload', () => {
  it('turns an app order into the API payload', () => {
    const payload = buildOrderPayload({
      id: 'ORD-1',
      mode: 'pickup',
      total: 12.5,
      payment: 'Wallet',
      customer: { name: 'Andrew Ainsley', email: 'andrew@x.com', phone: '+1 111' },
      lines: [
        {
          lineId: 'l1',
          itemId: 'm1',
          qty: 2,
          temperature: 'iced',
          size: null,
          addOns: { milk: [], syrup: [], topping: [] },
          notes: ' less ice ',
        },
      ],
    });
    expect(payload.appOrderId).toBe('ORD-1');
    expect(payload.mode).toBe('pickup');
    expect(payload.items).toHaveLength(1);
    expect(payload.items[0]).toMatchObject({ name: 'Classic Brew', qty: 2 });
    expect(payload.items[0].unitPrice).toBeGreaterThan(0);
    expect(payload.items[0].options).toBe('Iced · note: less ice');
  });
});
