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

test('escapa HTML no titulo do brinde e gera bloco de fidelidade sem emojis', () => {
  const rewardHtml = renderLoyaltyRewardHtml({
    loyaltyRedemption: { rewardType: 'FREE_PRODUCT', rewardTitle: '<script>x</script>' },
  });
  assert.ok(rewardHtml.includes('&lt;script&gt;x&lt;/script&gt;'));
  assert.ok(rewardHtml.includes('GRATIS'));

  const statusHtml = renderLoyaltyStatusHtml({
    loyaltyStatus: { programType: 'CASHBACK', cashbackBalance: 12 },
  });
  assert.ok(statusHtml.includes('FIDELIDADE'));
  assert.ok(statusHtml.includes('Cashback: R$ 12,00'));
});
