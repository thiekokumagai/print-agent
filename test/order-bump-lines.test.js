const test = require('node:test');
const assert = require('node:assert/strict');
const { isOrderBumpItem, getOrderBumpPrefix } = require('../combo-lines');

test('identifica item de Order Bump por isOrderBump ou orderBumpId e formata prefixo [PEÇA TAMBÉM]', () => {
  assert.equal(isOrderBumpItem({ isOrderBump: true }), true);
  assert.equal(isOrderBumpItem({ orderBumpId: 'bump-1' }), true);
  assert.equal(isOrderBumpItem({ productName: 'Item normal' }), false);

  assert.equal(getOrderBumpPrefix({ isOrderBump: true }), '[PEÇA TAMBÉM] ');
  assert.equal(getOrderBumpPrefix({ orderBumpId: 'bump-1' }), '[PEÇA TAMBÉM] ');
  assert.equal(getOrderBumpPrefix({ productName: 'Item normal' }), '');
});
