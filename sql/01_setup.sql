-- Adidas US sales analysis: setup
-- Aditya Vaidya
-- MySQL 8, import the sales sheet first as table sales_raw

USE adidas;

-- 41 rows of New Mexico have no region, the rest of the state is West
-- first_states = states that already had sales in 2020
CREATE OR REPLACE VIEW v_sales AS
SELECT
    invoice_date,
    YEAR(invoice_date) AS sales_year,
    CONCAT(YEAR(invoice_date), ' Q', QUARTER(invoice_date)) AS sales_quarter,
    retailer,
    COALESCE(region, 'West') AS region,
    state,
    city,
    product,
    sales_method,
    price_per_unit,
    units_sold,
    price_per_unit * units_sold AS sales,
    operating_profit AS profit,
    state IN (SELECT state FROM sales_raw WHERE YEAR(invoice_date) = 2020) AS is_first_state
FROM sales_raw;
