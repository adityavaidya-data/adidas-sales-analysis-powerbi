-- Adidas US sales analysis
-- Aditya Vaidya
-- run 01_setup.sql before this

USE adidas;


-- 1. overall numbers
SELECT
    COUNT(*) AS sales_rows,
    COUNT(DISTINCT state) AS states,
    ROUND(SUM(sales) / 1000000, 1) AS sales_million,
    ROUND(SUM(profit) / 1000000, 1) AS profit_million,
    ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct,
    ROUND(SUM(sales) / SUM(units_sold), 2) AS avg_price
FROM v_sales;


-- 2. 2020 against 2021
SELECT
    sales_year,
    COUNT(DISTINCT state) AS states,
    ROUND(SUM(sales) / 1000000, 1) AS sales_million,
    ROUND(SUM(profit) / 1000000, 1) AS profit_million,
    ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct
FROM v_sales
GROUP BY sales_year
ORDER BY sales_year;


-- 3. where the growth came from
SELECT
    IF(is_first_state, 'First 9 states', '41 new states') AS state_group,
    ROUND(SUM(IF(sales_year = 2020, sales, 0)) / 1000000, 1) AS sales_2020_million,
    ROUND(SUM(IF(sales_year = 2021, sales, 0)) / 1000000, 1) AS sales_2021_million,
    ROUND(SUM(IF(sales_year = 2021, sales, 0)) * 100
        / SUM(SUM(IF(sales_year = 2021, sales, 0))) OVER (), 1) AS share_of_2021_pct
FROM v_sales
GROUP BY is_first_state
ORDER BY is_first_state DESC;


-- 4. the first 9 states one by one
SELECT
    state,
    ROUND(SUM(IF(sales_year = 2020, sales, 0)) / 1000000, 1) AS sales_2020_million,
    ROUND(SUM(IF(sales_year = 2021, sales, 0)) / 1000000, 1) AS sales_2021_million
FROM v_sales
WHERE is_first_state
GROUP BY state
ORDER BY sales_2020_million DESC;


-- 5. share of each sales method by quarter
SELECT
    sales_quarter,
    ROUND(SUM(sales) / 1000000, 1) AS sales_million,
    ROUND(SUM(IF(sales_method = 'In-store', sales, 0)) * 100 / SUM(sales), 1) AS in_store_pct,
    ROUND(SUM(IF(sales_method = 'Outlet', sales, 0)) * 100 / SUM(sales), 1) AS outlet_pct,
    ROUND(SUM(IF(sales_method = 'Online', sales, 0)) * 100 / SUM(sales), 1) AS online_pct
FROM v_sales
GROUP BY sales_quarter
ORDER BY sales_quarter;


-- 6. margin by sales method
SELECT
    sales_method,
    ROUND(SUM(sales) / 1000000, 1) AS sales_million,
    ROUND(SUM(profit) / 1000000, 1) AS profit_million,
    ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct
FROM v_sales
GROUP BY sales_method
ORDER BY margin_pct DESC;


-- 7. sales and margin by region
SELECT
    region,
    ROUND(SUM(sales) / 1000000, 1) AS sales_million,
    ROUND(SUM(sales) * 100 / SUM(SUM(sales)) OVER (), 1) AS sales_share_pct,
    ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct,
    ROUND(SUM(sales) / SUM(units_sold), 2) AS avg_price
FROM v_sales
GROUP BY region
ORDER BY SUM(sales) DESC;


-- 8. 5 states with the lowest margin and 5 with the highest
WITH ranked AS (
    SELECT
        state,
        ROUND(SUM(sales) / SUM(units_sold), 2) AS avg_price,
        ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct,
        ROW_NUMBER() OVER (ORDER BY SUM(profit) / SUM(sales)) AS from_bottom,
        ROW_NUMBER() OVER (ORDER BY SUM(profit) / SUM(sales) DESC) AS from_top
    FROM v_sales
    GROUP BY state
)
SELECT state, avg_price, margin_pct
FROM ranked
WHERE from_bottom <= 5 OR from_top <= 5
ORDER BY margin_pct;


-- 9. what if no state kept less than 35%
WITH states AS (
    SELECT state, SUM(sales) AS sales, SUM(profit) AS profit
    FROM v_sales
    GROUP BY state
)
SELECT
    SUM(profit / sales < 0.35) AS states_below_35,
    ROUND(SUM(profit) / 1000000, 1) AS profit_now_million,
    ROUND(SUM(GREATEST(profit, sales * 0.35)) / 1000000, 1) AS profit_with_floor_million,
    ROUND(SUM(GREATEST(profit, sales * 0.35) - profit) / 1000000, 1) AS extra_million
FROM states;


-- 10. products
SELECT
    product,
    ROUND(SUM(sales) / 1000000, 1) AS sales_million,
    ROUND(SUM(profit) / 1000000, 1) AS profit_million,
    ROUND(SUM(profit) * 100 / SUM(SUM(profit)) OVER (), 1) AS profit_share_pct,
    ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct
FROM v_sales
GROUP BY product
ORDER BY SUM(profit) DESC;


-- 11. retailers
SELECT
    retailer,
    ROUND(SUM(sales) / 1000000, 1) AS sales_million,
    ROUND(SUM(profit) / 1000000, 1) AS profit_million,
    ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct
FROM v_sales
GROUP BY retailer
ORDER BY SUM(sales) DESC;


-- 12. best and worst months of 2021
SELECT
    MONTHNAME(invoice_date) AS sales_month,
    ROUND(SUM(sales) / 1000000, 1) AS sales_million,
    RANK() OVER (ORDER BY SUM(sales) DESC) AS sales_rank
FROM v_sales
WHERE sales_year = 2021
GROUP BY MONTH(invoice_date), sales_month
ORDER BY MONTH(invoice_date);


-- 13. price band and margin
SELECT
    CASE
        WHEN price_per_unit < 30 THEN '1. Under $30'
        WHEN price_per_unit < 40 THEN '2. $30 to $39'
        WHEN price_per_unit < 50 THEN '3. $40 to $49'
        WHEN price_per_unit < 60 THEN '4. $50 to $59'
        ELSE '5. $60 or more'
    END AS price_band,
    ROUND(SUM(sales) / 1000000, 1) AS sales_million,
    ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct
FROM v_sales
GROUP BY price_band
ORDER BY price_band;


-- 14. top 5 cities
SELECT
    city,
    state,
    ROUND(SUM(sales) / 1000000, 1) AS sales_million,
    ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct
FROM v_sales
GROUP BY city, state
ORDER BY SUM(sales) DESC
LIMIT 5;
