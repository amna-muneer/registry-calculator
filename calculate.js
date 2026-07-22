// calculate.js
// Generic calculation engine - reads fee_rules table, applies them to a transaction.

const mysql = require('mysql2/promise');

/**
 * @param {object} db - mysql2 promise pool/connection
 * @param {object} input - {
 *   transaction_type: 'sale'|'gift'|'poa',
 *   sub_type: 'heir'|'non_heir'|'tamleek'|null,
 *   property_type: 'plot'|'building',
 *   plot_value: number,
 *   building_value: number,
 *   building_map_approved: boolean,
 *   payer_a_status: 'filer'|'non_filer',   // buyer / donee / attorney
 *   payer_b_status: 'filer'|'non_filer'    // seller / donor / principal
 * }
 */
async function calculateExpenses(db, input) {
  const {
    transaction_type,
    sub_type = null,
    property_type,
    plot_value = 0,
    building_value = 0,
    building_map_approved = true,
    payer_a_status = 'non_filer',
    payer_b_status = 'non_filer'
  } = input;

  const total_valuation = Number(plot_value) + Number(building_value);

  // Fetch all rules matching this transaction_type + sub_type,
  // where property_type is either NULL (applies to all) or matches exactly.
  const [rules] = await db.query(
    `SELECT * FROM fee_rules
     WHERE transaction_type = ?
       AND (sub_type IS NULL OR sub_type = ?)
       AND (property_type IS NULL OR property_type = ?)`,
    [transaction_type, sub_type, property_type]
  );

  const roleGroupA = ['buyer', 'donee', 'attorney'];
  const roleGroupB = ['seller', 'donor', 'principal'];

  const lineItems = [];
  let totalA = 0;
  let totalB = 0;

  for (const rule of rules) {
    // Map Penalty only applies when the building map is NOT approved
    if (rule.fee_name === 'Map Penalty' && building_map_approved) continue;

    const isRoleA = roleGroupA.includes(rule.payer_role);
    const payerStatus = isRoleA ? payer_a_status : payer_b_status;

    let amount = 0;
    let exempt = !!rule.is_exempt;

    if (!exempt) {
      const base = rule.fee_name === 'Map Penalty' ? Number(plot_value) : total_valuation;

      if (rule.calc_type === 'flat') {
        amount = Number(rule.flat_amount) || 0;
      } else if (rule.calc_type === 'percentage') {
        const rate = payerStatus === 'filer' ? rule.rate_filer : rule.rate_non_filer;
        amount = base * (Number(rate) / 100);
      } else if (rule.calc_type === 'min_flat') {
        const rate = payerStatus === 'filer' ? rule.rate_filer : rule.rate_non_filer;
        const pctAmount = base * (Number(rate) / 100);
        amount = Math.max(pctAmount, Number(rule.min_amount) || 0);
      }
    }

    lineItems.push({
      fee_name: rule.fee_name,
      payer_role: rule.payer_role,
      amount: Math.round(amount),
      exempt,
      notes: rule.condition_notes
    });

    if (!exempt) {
      if (isRoleA) totalA += amount;
      else totalB += amount;
    }
  }

  return {
    transaction_type,
    sub_type,
    property_type,
    total_valuation,
    line_items: lineItems,
    total_a: Math.round(totalA),
    total_b: Math.round(totalB),
    grand_total: Math.round(totalA + totalB)
  };
}

module.exports = { calculateExpenses };
