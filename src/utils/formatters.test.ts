import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatFCFA,
  cleanPhoneForWhatsApp,
  generateTicketId,
  calculateMonthlyApprovedRevenue,
  filterMarketplaceCards,
} from './formatters.ts';
import type { SubscriptionTicket, DigitalCard } from '../types/index.ts';

test('formatFCFA formats numbers with spaces and currency symbol', () => {
  assert.equal(formatFCFA(0), '0 FCFA');
  assert.equal(formatFCFA(5000), '5 000 FCFA');
  assert.equal(formatFCFA(10000), '10 000 FCFA');
  assert.equal(formatFCFA(1250000), '1 250 000 FCFA');
});

test('cleanPhoneForWhatsApp normalizes phone numbers for WhatsApp', () => {
  assert.equal(cleanPhoneForWhatsApp('+225 05 76 04 63 63'), '2250576046363');
  assert.equal(cleanPhoneForWhatsApp('0576046363'), '2250576046363');
  assert.equal(cleanPhoneForWhatsApp('2250576046363'), '2250576046363');
});

test('generateTicketId generates #NX- pattern', () => {
  assert.equal(generateTicketId(204), '#NX-204');
  const randomTicket = generateTicketId();
  assert.match(randomTicket, /^#NX-\d+$/);
});

test('calculateMonthlyApprovedRevenue correctly filters by month and year and sums FCFA', () => {
  const tickets: SubscriptionTicket[] = [
    {
      id: '#NX-101',
      userEmail: 'client1@gmail.com',
      businessName: 'Boutique 1',
      clientWhatsApp: '0501020304',
      plan: 'pro',
      amountFcfa: 5000,
      mobileMoneyOperator: 'Wave',
      payerPhone: '0501020304',
      paymentStatus: 'Paiement déjà effectué (J\'envoie la capture)',
      status: 'approuve',
      createdAt: '2026-10-01',
      month: 10,
      year: 2026,
    },
    {
      id: '#NX-102',
      userEmail: 'client2@gmail.com',
      businessName: 'Boutique 2',
      clientWhatsApp: '0708091011',
      plan: 'elite',
      amountFcfa: 10000,
      mobileMoneyOperator: 'MTN MoMo',
      payerPhone: '0708091011',
      paymentStatus: 'Paiement déjà effectué (J\'envoie la capture)',
      status: 'approuve',
      createdAt: '2026-10-05',
      month: 10,
      year: 2026,
    },
    {
      id: '#NX-103',
      userEmail: 'client3@gmail.com',
      businessName: 'Boutique 3',
      clientWhatsApp: '0102030405',
      plan: 'elite',
      amountFcfa: 10000,
      mobileMoneyOperator: 'MTN MoMo',
      payerPhone: '0102030405',
      paymentStatus: 'Je souhaite payer avec l\'aide de l\'administrateur',
      status: 'en_attente',
      createdAt: '2026-10-10',
      month: 10,
      year: 2026,
    },
    {
      id: '#NX-104',
      userEmail: 'client4@gmail.com',
      businessName: 'Boutique 4',
      clientWhatsApp: '0505050505',
      plan: 'pro',
      amountFcfa: 5000,
      mobileMoneyOperator: 'Wave',
      payerPhone: '0505050505',
      paymentStatus: 'Paiement déjà effectué (J\'envoie la capture)',
      status: 'approuve',
      createdAt: '2026-09-15',
      month: 9,
      year: 2026,
    },
  ];

  const oct2026 = calculateMonthlyApprovedRevenue(tickets, 10, 2026);
  assert.equal(oct2026.totalFcfa, 15000);
  assert.equal(oct2026.approvedCount, 2);
  assert.equal(oct2026.pendingCount, 1);

  const sep2026 = calculateMonthlyApprovedRevenue(tickets, 9, 2026);
  assert.equal(sep2026.totalFcfa, 5000);
  assert.equal(sep2026.approvedCount, 1);
});

test('filterMarketplaceCards only includes elite cards with active marketplace listing', () => {
  const cards: DigitalCard[] = [
    {
      id: 'card-1',
      ownerEmail: 'user1@gmail.com',
      cardType: 'entreprise',
      displayName: 'Joaillerie Prestige',
      titleSlogan: 'Montres & Bijoux',
      bio: 'Luxe',
      whatsappNumber: '22505000000',
      logoUrl: '',
      bannerTheme: '',
      socialLinks: [],
      products: [{ id: 'p1', title: 'Montre Or 18K', shortDescription: 'Montre suisse', fullDescription: '', price: 2500000, imageUrl: '', category: 'Mode', inStock: true }],
      subscriptionTier: 'elite',
      subscriptionExpiresAt: '2026-12-31',
      isMarketplaceListed: true,
      category: 'Mode & Accessoires',
      stats: { views: 10, clicks: 5, qrScans: 2 },
      createdAt: '2026-10-01',
    },
    {
      id: 'card-2',
      ownerEmail: 'user2@gmail.com',
      cardType: 'entreprise',
      displayName: 'Mode Express',
      titleSlogan: 'Vêtements',
      bio: '',
      whatsappNumber: '22507000000',
      logoUrl: '',
      bannerTheme: '',
      socialLinks: [],
      products: [],
      subscriptionTier: 'pro', // Not elite
      subscriptionExpiresAt: '2026-12-31',
      isMarketplaceListed: true,
      category: 'Mode & Accessoires',
      stats: { views: 5, clicks: 1, qrScans: 0 },
      createdAt: '2026-10-01',
    },
  ];

  const results = filterMarketplaceCards(cards, 'Montre', 'Tous');
  assert.equal(results.length, 1);
  assert.equal(results[0].displayName, 'Joaillerie Prestige');
});
