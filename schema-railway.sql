-- ============================================
-- Registry Expense Calculator - Database Schema
-- (Trimmed for Railway: no CREATE DATABASE/USE - 
--  run this against the existing 'railway' database)
-- ============================================

CREATE TABLE fee_rules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_type ENUM('sale','gift','poa') NOT NULL,
    sub_type VARCHAR(20) DEFAULT NULL,
    property_type VARCHAR(20) DEFAULT NULL,
    fee_name VARCHAR(50) NOT NULL,
    payer_role VARCHAR(20) NOT NULL,
    calc_type ENUM('percentage','flat','min_flat') NOT NULL,
    rate_filer DECIMAL(6,3) DEFAULT NULL,
    rate_non_filer DECIMAL(6,3) DEFAULT NULL,
    flat_amount DECIMAL(12,2) DEFAULT NULL,
    min_amount DECIMAL(12,2) DEFAULT NULL,
    is_exempt BOOLEAN DEFAULT FALSE,
    condition_notes VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_type ENUM('sale','gift','poa') NOT NULL,
    sub_type VARCHAR(20) DEFAULT NULL,
    property_type VARCHAR(20) NOT NULL,
    plot_value DECIMAL(15,2) DEFAULT 0,
    building_value DECIMAL(15,2) DEFAULT 0,
    building_map_approved BOOLEAN DEFAULT TRUE,
    payer_a_status ENUM('filer','non_filer') DEFAULT NULL,
    payer_b_status ENUM('filer','non_filer') DEFAULT NULL,
    total_valuation DECIMAL(15,2) DEFAULT 0,
    result_json JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
