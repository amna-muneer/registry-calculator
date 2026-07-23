-- Seed data (trimmed for Railway - no USE statement needed)

-- ================= SALE =================
INSERT INTO fee_rules (transaction_type, sub_type, property_type, fee_name, payer_role, calc_type, rate_filer, rate_non_filer, flat_amount, min_amount, is_exempt) VALUES
('sale', NULL, NULL, 'Stamp Duty',        'buyer',  'percentage', 1.00,  1.00,   NULL, NULL, FALSE),
('sale', NULL, NULL, 'Registration Fee',  'buyer',  'flat',       NULL,  NULL,   1000, NULL, FALSE),
('sale', NULL, NULL, 'Baldia/TMA',        'buyer',  'percentage', 1.00,  1.00,   NULL, NULL, FALSE),
('sale', NULL, NULL, 'PLRA',              'buyer',  'min_flat',   0.10,  0.10,   NULL, 3600, FALSE),
('sale', NULL, NULL, 'Misc Charges',      'buyer',  'flat',       NULL,  NULL,   800,  NULL, FALSE),
('sale', NULL, NULL, 'FBR 236K',          'buyer',  'percentage', 1.25,  10.50,  NULL, NULL, FALSE),
('sale', NULL, NULL, 'FBR 236C',          'seller', 'percentage', 2.75,  11.50,  NULL, NULL, FALSE);

-- ================= GIFT: NON-HEIR =================
INSERT INTO fee_rules (transaction_type, sub_type, property_type, fee_name, payer_role, calc_type, rate_filer, rate_non_filer, flat_amount, min_amount, is_exempt) VALUES
('gift', 'non_heir', NULL, 'Stamp Duty',       'donee', 'percentage', 1.00,  1.00,   NULL, NULL, FALSE),
('gift', 'non_heir', NULL, 'Registration Fee', 'donee', 'flat',       NULL,  NULL,   500,  NULL, FALSE),
('gift', 'non_heir', NULL, 'Baldia/TMA',       'donee', 'percentage', 1.00,  1.00,   NULL, NULL, FALSE),
('gift', 'non_heir', NULL, 'PLRA',             'donee', 'min_flat',   0.10,  0.10,   NULL, 3600, FALSE),
('gift', 'non_heir', NULL, 'Misc Charges',     'donee', 'flat',       NULL,  NULL,   800,  NULL, FALSE),
('gift', 'non_heir', NULL, 'FBR 236K',         'donee', 'percentage', 1.25,  10.50,  NULL, NULL, FALSE),
('gift', 'non_heir', NULL, 'FBR 236C',         'donor', 'percentage', 2.75,  11.50,  NULL, NULL, FALSE);

-- ================= GIFT: HEIR (FBR exempt, map penalty if unapproved building) =================
INSERT INTO fee_rules (transaction_type, sub_type, property_type, fee_name, payer_role, calc_type, rate_filer, rate_non_filer, flat_amount, min_amount, is_exempt, condition_notes) VALUES
('gift', 'heir', NULL, 'Stamp Duty',       'donee', 'percentage', 1.00, 1.00, NULL, NULL, FALSE, NULL),
('gift', 'heir', NULL, 'Registration Fee', 'donee', 'flat',       NULL, NULL, 500,  NULL, FALSE, NULL),
('gift', 'heir', NULL, 'Baldia/TMA',       'donee', 'percentage', 1.00, 1.00, NULL, NULL, FALSE, NULL),
('gift', 'heir', NULL, 'PLRA',             'donee', 'min_flat',   0.10, 0.10, NULL, 3600, FALSE, NULL),
('gift', 'heir', NULL, 'Misc Charges',     'donee', 'flat',       NULL, NULL, 800,  NULL, FALSE, NULL),
('gift', 'heir', NULL, 'FBR 236K',         'donee', 'percentage', NULL, NULL, NULL, NULL, TRUE,  'Exempt for legal heir transfers'),
('gift', 'heir', NULL, 'FBR 236C',         'donor', 'percentage', NULL, NULL, NULL, NULL, TRUE,  'Exempt for legal heir transfers');

-- ================= GIFT: TAMLEEK (exempt from reg fee, baldia, FBR) =================
INSERT INTO fee_rules (transaction_type, sub_type, property_type, fee_name, payer_role, calc_type, rate_filer, rate_non_filer, flat_amount, min_amount, is_exempt, condition_notes) VALUES
('gift', 'tamleek', NULL, 'Stamp Duty',       'donee', 'flat', NULL, NULL, 1000, NULL, FALSE, NULL),
('gift', 'tamleek', NULL, 'Registration Fee', 'donee', 'flat', NULL, NULL, NULL, NULL, TRUE,  'Exempt for Tamleek transfers'),
('gift', 'tamleek', NULL, 'Baldia/TMA',       'donee', 'flat', NULL, NULL, NULL, NULL, TRUE,  'Exempt for Tamleek transfers'),
('gift', 'tamleek', NULL, 'PLRA',             'donee', 'min_flat', NULL, NULL, NULL, 3600, FALSE, NULL),
('gift', 'tamleek', NULL, 'Misc Charges',     'donee', 'flat', NULL, NULL, 800, NULL, FALSE, NULL),
('gift', 'tamleek', NULL, 'FBR 236K',         'donee', 'flat', NULL, NULL, NULL, NULL, TRUE, 'Exempt for Tamleek transfers'),
('gift', 'tamleek', NULL, 'FBR 236C',         'donor', 'flat', NULL, NULL, NULL, NULL, TRUE, 'Exempt for Tamleek transfers');

-- ================= POA: HEIR (FBR/reg fee/baldia exempt) =================
INSERT INTO fee_rules (transaction_type, sub_type, property_type, fee_name, payer_role, calc_type, rate_filer, rate_non_filer, flat_amount, min_amount, is_exempt, condition_notes) VALUES
('poa', 'heir', NULL, 'Stamp Duty',       'attorney', 'flat', NULL, NULL, 3025, NULL, FALSE, 'CONFIRM: verify actual official rule'),
('poa', 'heir', NULL, 'Registration Fee', 'attorney', 'flat', NULL, NULL, NULL, NULL, TRUE, 'Exempt for PoA-Heir'),
('poa', 'heir', NULL, 'Baldia/TMA',       'attorney', 'flat', NULL, NULL, NULL, NULL, TRUE, 'Exempt for PoA-Heir'),
('poa', 'heir', NULL, 'PLRA',             'attorney', 'min_flat', NULL, NULL, NULL, 3600, FALSE, NULL),
('poa', 'heir', NULL, 'Misc Charges',     'attorney', 'flat', NULL, NULL, 500, NULL, FALSE, NULL),
('poa', 'heir', NULL, 'FBR 236K',         'attorney', 'flat', NULL, NULL, NULL, NULL, TRUE, 'Exempt for PoA-Heir'),
('poa', 'heir', NULL, 'FBR 236C',         'principal','flat', NULL, NULL, NULL, NULL, TRUE, 'Exempt for PoA-Heir');

-- ================= POA: NON-HEIR (2% stamp duty, reg fee/baldia/FBR exempt) =================
INSERT INTO fee_rules (transaction_type, sub_type, property_type, fee_name, payer_role, calc_type, rate_filer, rate_non_filer, flat_amount, min_amount, is_exempt, condition_notes) VALUES
('poa', 'non_heir', NULL, 'Stamp Duty',       'attorney', 'percentage', 2.00, 2.00, NULL, NULL, FALSE, NULL),
('poa', 'non_heir', NULL, 'Registration Fee', 'attorney', 'flat', NULL, NULL, NULL, NULL, TRUE, 'Exempt for PoA-Non-Heir'),
('poa', 'non_heir', NULL, 'Baldia/TMA',       'attorney', 'flat', NULL, NULL, NULL, NULL, TRUE, 'Exempt for PoA-Non-Heir'),
('poa', 'non_heir', NULL, 'PLRA',             'attorney', 'min_flat', NULL, NULL, NULL, 3600, FALSE, NULL),
('poa', 'non_heir', NULL, 'Misc Charges',     'attorney', 'flat', NULL, NULL, 1000, NULL, FALSE, NULL),
('poa', 'non_heir', NULL, 'FBR 236K',         'attorney', 'flat', NULL, NULL, NULL, NULL, TRUE, 'Exempt for PoA-Non-Heir'),
('poa', 'non_heir', NULL, 'FBR 236C',         'principal','flat', NULL, NULL, NULL, NULL, TRUE, 'Exempt for PoA-Non-Heir');

-- ================= MAP PENALTY FIX (universal, applies to any sub_type) =================
INSERT INTO fee_rules (transaction_type, sub_type, property_type, fee_name, payer_role, calc_type, rate_filer, rate_non_filer, flat_amount, min_amount, is_exempt, condition_notes)
VALUES ('sale', NULL, 'building', 'Map Penalty', 'seller', 'percentage', 2.00, 2.00, NULL, NULL, FALSE,
        'Applies only if building_map_approved = false; % of plot value');

INSERT INTO fee_rules (transaction_type, sub_type, property_type, fee_name, payer_role, calc_type, rate_filer, rate_non_filer, flat_amount, min_amount, is_exempt, condition_notes)
VALUES ('gift', NULL, 'building', 'Map Penalty', 'donor', 'percentage', 2.00, 2.00, NULL, NULL, FALSE,
        'Applies only if building_map_approved = false; % of plot value. Does not apply to Tamleek (uses land, not building).');
