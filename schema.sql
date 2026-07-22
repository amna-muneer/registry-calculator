-- ============================================
-- Registry Expense Calculator - Database Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS registry_calc;
USE registry_calc;

-- ------------------------------------------------
-- Table 1: fee_rules
-- One row = one fee rule for a given transaction/sub-type/property combo
-- ------------------------------------------------
CREATE TABLE fee_rules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_type ENUM('sale','gift','poa') NOT NULL,
    sub_type VARCHAR(20) DEFAULT NULL,        -- 'heir','non_heir','tamleek' (NULL for sale)
    property_type VARCHAR(20) DEFAULT NULL,   -- 'plot','building' (NULL = applies to both)
    fee_name VARCHAR(50) NOT NULL,            -- 'Stamp Duty','Registration Fee', etc.
    payer_role VARCHAR(20) NOT NULL,          -- 'buyer','seller','donee','donor','attorney','principal'
    calc_type ENUM('percentage','flat','min_flat') NOT NULL,
    rate_filer DECIMAL(6,3) DEFAULT NULL,     -- % rate if payer is filer
    rate_non_filer DECIMAL(6,3) DEFAULT NULL, -- % rate if payer is non-filer
    flat_amount DECIMAL(12,2) DEFAULT NULL,   -- used when calc_type = 'flat'
    min_amount DECIMAL(12,2) DEFAULT NULL,    -- used when calc_type = 'min_flat'
    is_exempt BOOLEAN DEFAULT FALSE,          -- true = always exempt for this combo
    condition_notes VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------
-- Table 2: transactions
-- Stores each user submission + the final computed result (JSON)
-- ------------------------------------------------
CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_type ENUM('sale','gift','poa') NOT NULL,
    sub_type VARCHAR(20) DEFAULT NULL,
    property_type VARCHAR(20) NOT NULL,       -- 'plot','building'
    plot_value DECIMAL(15,2) DEFAULT 0,
    building_value DECIMAL(15,2) DEFAULT 0,
    building_map_approved BOOLEAN DEFAULT TRUE,
    payer_a_status ENUM('filer','non_filer') DEFAULT NULL, -- buyer/donee/attorney
    payer_b_status ENUM('filer','non_filer') DEFAULT NULL, -- seller/donor/principal
    total_valuation DECIMAL(15,2) DEFAULT 0,
    result_json JSON NOT NULL,                -- full line-item breakdown + totals
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
