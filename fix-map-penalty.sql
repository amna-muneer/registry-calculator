USE registry_calc;

-- Remove the old rule that only applied Map Penalty to Gift+Heir
DELETE FROM fee_rules WHERE transaction_type='gift' AND sub_type='heir' AND fee_name='Map Penalty';

-- Add Map Penalty for SALE transactions (was missing entirely - this was the bug)
-- Applies to seller when property_type = building AND building_map_approved = false
INSERT INTO fee_rules (transaction_type, sub_type, property_type, fee_name, payer_role, calc_type, rate_filer, rate_non_filer, flat_amount, min_amount, is_exempt, condition_notes)
VALUES ('sale', NULL, 'building', 'Map Penalty', 'seller', 'percentage', 2.00, 2.00, NULL, NULL, FALSE,
        'Applies only if building_map_approved = false; % of plot value');

-- Add Map Penalty for GIFT transactions - now applies to BOTH Heir and Non-Heir
-- (sub_type = NULL means "any sub_type", now that calculate.js treats NULL as wildcard)
INSERT INTO fee_rules (transaction_type, sub_type, property_type, fee_name, payer_role, calc_type, rate_filer, rate_non_filer, flat_amount, min_amount, is_exempt, condition_notes)
VALUES ('gift', NULL, 'building', 'Map Penalty', 'donor', 'percentage', 2.00, 2.00, NULL, NULL, FALSE,
        'Applies only if building_map_approved = false; % of plot value. Does not apply to Tamleek (uses land, not building).');
