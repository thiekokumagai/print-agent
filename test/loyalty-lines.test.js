const test = require('node:test');
const assert = require('node:assert/strict');
const {
  getLoyaltyRewardPrintLine,
  getLoyaltyStatusPrintLines,
  renderLoyaltyRewardHtml,
  renderLoyaltyStatusHtml,
} = require('../loyalty-lines');

test('imprime linha de brinde para FREE_PRODUCT e HYBRID e ignora cashback/pontos', () => {
  assert.deepEqual(
    getLoyaltyRewardPrintLine({
      loyaltyRedemption: { rewardType: 'FREE_PRODUCT', rewardTitle: 'Pod Ignite V80' },
    }),
    { label: '1x BRINDE: Pod Ignite V80', value: 'GRATIS' },
  );

  assert.deepEqual(
    getLoyaltyRewardPrintLine({
      loyaltyRedemption: { rewardType: 'HYBRID', rewardTitle: 'Brinde Especial' },
    }),
    { label: '1x BRINDE: Brinde Especial', value: 'GRATIS' },
  );

  assert.equal(
    getLoyaltyRewardPrintLine({
      loyaltyRedemption: { rewardType: 'CASHBACK', rewardTitle: 'R$ 15,00' },
    }),
    null,
  );
});

test('formata estado atual da fidelidade para os 5 tipos de programa', () => {
  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'FREE_PRODUCT', currentStamps: 4, stampsRequired: 10 },
    }),
    ['Selos: 4/10 (faltam 6)'],
  );

  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'FREE_PRODUCT', currentStamps: 10, stampsRequired: 10 },
    }),
    ['Selos: 10/10 (Cartao completo!)'],
  );

  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'POINTS_DISCOUNT', pointsBalance: 320 },
    }),
    ['Pontos: 320 pts'],
  );

  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'CASHBACK', cashbackBalance: 18.5 },
    }),
    ['Cashback: R$ 18,50'],
  );

  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'PROGRESSIVE_DISCOUNT', currentStamps: 5, currentTierPercent: 5 },
    }),
    ['Pedidos: 5 (5% desc.)'],
  );

  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'HYBRID', currentStamps: 7, stampsRequired: 10, pointsBalance: 250 },
    }),
    ['Selos: 7/10 | Pontos: 250 pts'],
  );
});

test('mostra quanto o pedido vai render (pendente) para os 5 tipos', () => {
  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'FREE_PRODUCT', status: 'ACTIVE', currentStamps: 3, stampsRequired: 10, pendingStamps: 1 },
    }),
    ['Selos: 3/10 (faltam 7)', 'Ao pagar: +1 selo (fica 4/10)'],
  );

  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'FREE_PRODUCT', status: 'ACTIVE', currentStamps: 9, stampsRequired: 10, pendingStamps: 1 },
    }),
    ['Selos: 9/10 (faltam 1)', 'Ao pagar: +1 selo (Cartao completo!)'],
  );

  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'POINTS_DISCOUNT', status: 'ACTIVE', pointsBalance: 120, pendingStamps: 1, pendingPoints: 35 },
    }),
    ['Pontos: 120 pts', 'Ao pagar: +35 pts (fica 155 pts)'],
  );

  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'CASHBACK', status: 'ACTIVE', cashbackBalance: 10, pendingStamps: 1, pendingCashback: 2.5 },
    }),
    ['Cashback: R$ 10,00', 'Ao pagar: +R$ 2,50 (fica R$ 12,50)'],
  );

  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'PROGRESSIVE_DISCOUNT', status: 'ACTIVE', currentStamps: 4, pendingStamps: 1 },
    }),
    ['Pedidos: 4', 'Ao pagar: +1 pedido (fica 5)'],
  );

  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'HYBRID', status: 'ACTIVE', currentStamps: 2, stampsRequired: 10, pointsBalance: 50, pendingStamps: 1, pendingPoints: 40 },
    }),
    ['Selos: 2/10 | Pontos: 50 pts', 'Ao pagar: +1 selo | +40 pts'],
  );
});

test('cliente novo nao imprime saldo 0', () => {
  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'POINTS_DISCOUNT', status: 'NEW', pointsBalance: 0, pendingStamps: 1, pendingPoints: 35 },
    }),
    ['Cliente novo no programa', 'Ao pagar: +35 pts (fica 35 pts)'],
  );
});

test('pedido ja pago usa "Este pedido" e sem pendente nao imprime linha extra', () => {
  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      paymentStatus: 'PAID',
      loyaltyStatus: { programType: 'POINTS_DISCOUNT', status: 'ACTIVE', pointsBalance: 10, pendingStamps: 1, pendingPoints: 5 },
    }),
    ['Pontos: 10 pts', 'Este pedido: +5 pts (fica 15 pts)'],
  );

  // reimpressao de pedido ja creditado / abaixo do minimo / com brinde: API manda pendente 0
  assert.deepEqual(
    getLoyaltyStatusPrintLines({
      loyaltyStatus: { programType: 'POINTS_DISCOUNT', status: 'ACTIVE', pointsBalance: 155, pendingStamps: 0, pendingPoints: 0 },
    }),
    ['Pontos: 155 pts'],
  );
});

test('escapa HTML no titulo do brinde e gera bloco de fidelidade sem emojis', () => {
  const rewardHtml = renderLoyaltyRewardHtml({
    loyaltyRedemption: { rewardType: 'FREE_PRODUCT', rewardTitle: '<script>x</script>' },
  });
  assert.ok(rewardHtml.includes('&lt;script&gt;x&lt;/script&gt;'));
  assert.ok(rewardHtml.includes('GRATIS'));

  const statusHtml = renderLoyaltyStatusHtml({
    loyaltyStatus: { programType: 'CASHBACK', cashbackBalance: 12, pendingCashback: 1.5 },
  });
  assert.ok(statusHtml.includes('FIDELIDADE'));
  assert.ok(statusHtml.includes('Cashback: R$ 12,00'));
});

test('cupom da impressora so mostra fidelidade quando o pedido pontua', () => {
  // vai pontuar ao pagar
  assert.ok(
    renderLoyaltyStatusHtml({
      loyaltyStatus: { programType: 'FREE_PRODUCT', status: 'ACTIVE', currentStamps: 3, stampsRequired: 10, pendingStamps: 1 },
    }).includes('Ao pagar: +1 selo (fica 4/10)'),
  );
  // ja pontuou (reimpressao de pedido creditado)
  assert.ok(
    renderLoyaltyStatusHtml({
      paymentStatus: 'PAID',
      loyaltyStatus: { programType: 'FREE_PRODUCT', status: 'ACTIVE', currentStamps: 4, stampsRequired: 10, pendingStamps: 0, orderEarned: true },
    }).includes('Selos: 4/10 (faltam 6)'),
  );
  // nao pontua (abaixo do minimo, brinde, cancelado): sem bloco
  assert.equal(
    renderLoyaltyStatusHtml({
      loyaltyStatus: { programType: 'FREE_PRODUCT', status: 'ACTIVE', currentStamps: 4, stampsRequired: 10, pendingStamps: 0, orderEarned: false },
    }),
    '',
  );
  assert.equal(
    renderLoyaltyStatusHtml({
      loyaltyStatus: { programType: 'POINTS_DISCOUNT', status: 'NEW', pointsBalance: 0, pendingPoints: 0 },
    }),
    '',
  );
  assert.equal(renderLoyaltyStatusHtml({ loyaltyStatus: null }), '');
});
