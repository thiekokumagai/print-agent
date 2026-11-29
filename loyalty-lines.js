function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatBRL(value) {
  const num = Number(value || 0);
  const safe = Number.isFinite(num) ? num : 0;
  return 'R$ ' + safe.toFixed(2).replace('.', ',');
}

function isPhysicalLoyaltyReward(redemption) {
  if (!redemption || !redemption.rewardTitle) return false;
  return (
    redemption.rewardType === 'FREE_PRODUCT' ||
    redemption.rewardType === 'HYBRID'
  );
}

function getLoyaltyRewardPrintLine(pedido) {
  const redemption = pedido && pedido.loyaltyRedemption;
  if (!isPhysicalLoyaltyReward(redemption)) return null;
  const title = String(redemption.rewardTitle).trim();
  if (!title) return null;
  return {
    label: '1x BRINDE: ' + title,
    value: 'GRATIS',
  };
}

function getLoyaltyStatusPrintLines(pedido) {
  const status = pedido && pedido.loyaltyStatus;
  if (!status || !status.programType) return [];

  const type = status.programType;
  const currentStamps = Math.max(0, Number(status.currentStamps || 0));
  const stampsRequired = Math.max(1, Number(status.stampsRequired || 10));
  const pointsBalance = Math.max(0, Math.round(Number(status.pointsBalance || 0)));
  const cashbackBalance = Math.max(0, Number(status.cashbackBalance || 0));
  const currentTierPercent = Math.max(0, Number(status.currentTierPercent || 0));

  if (type === 'FREE_PRODUCT') {
    const remaining = Math.max(0, stampsRequired - currentStamps);
    const suffix =
      remaining === 0
        ? '(Cartao completo!)'
        : '(faltam ' + remaining + ')';
    return ['Selos: ' + currentStamps + '/' + stampsRequired + ' ' + suffix];
  }

  if (type === 'POINTS_DISCOUNT') {
    return ['Pontos: ' + pointsBalance + ' pts'];
  }

  if (type === 'CASHBACK') {
    return ['Cashback: ' + formatBRL(cashbackBalance)];
  }

  if (type === 'PROGRESSIVE_DISCOUNT') {
    const tierSuffix =
      currentTierPercent > 0 ? ' (' + currentTierPercent + '% desc.)' : '';
    return ['Pedidos: ' + currentStamps + tierSuffix];
  }

  if (type === 'HYBRID') {
    const remaining = Math.max(0, stampsRequired - currentStamps);
    const stampSuffix = remaining === 0 ? ' (Completo!)' : '';
    return [
      'Selos: ' +
        currentStamps +
        '/' +
        stampsRequired +
        stampSuffix +
        ' | Pontos: ' +
        pointsBalance +
        ' pts',
    ];
  }

  return [];
}

function renderLoyaltyRewardHtml(pedido) {
  const line = getLoyaltyRewardPrintLine(pedido);
  if (!line) return '';
  return (
    '<div class="item-row bold">' +
    '<div class="item-name">' +
    escapeHtml(line.label) +
    '</div>' +
    '<div class="item-price">' +
    escapeHtml(line.value) +
    '</div>' +
    '</div>'
  );
}

function renderLoyaltyStatusHtml(pedido) {
  const lines = getLoyaltyStatusPrintLines(pedido);
  if (lines.length === 0) return '';
  const body = lines.map((l) => '<div>' + escapeHtml(l) + '</div>').join('');
  return (
    '<div class="info-block" style="border-top: 1px dashed #000; padding-top: 6px;">' +
    '<div class="bold">FIDELIDADE</div>' +
    body +
    '</div>'
  );
}

module.exports = {
  escapeHtml,
  isPhysicalLoyaltyReward,
  getLoyaltyRewardPrintLine,
  getLoyaltyStatusPrintLines,
  renderLoyaltyRewardHtml,
  renderLoyaltyStatusHtml,
};
