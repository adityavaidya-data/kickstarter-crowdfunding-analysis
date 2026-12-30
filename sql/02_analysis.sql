-- Kickstarter crowdfunding analysis
-- Aditya Vaidya
-- run 01_setup.sql before this

USE crowdfunding;


-- 1. overall numbers
SELECT
    COUNT(*) AS campaigns,
    ROUND(AVG(is_successful) * 100, 2) AS success_pct,
    ROUND(SUM(raised_usd) / 1000000000, 2) AS raised_usd_billion,
    ROUND(SUM(backers) / 1000000, 2) AS backers_million
FROM v_campaigns;


-- 2. campaigns by outcome
SELECT
    state,
    COUNT(*) AS campaigns,
    ROUND(COUNT(*) * 100 / SUM(COUNT(*)) OVER (), 2) AS share_pct
FROM v_campaigns
GROUP BY state
ORDER BY campaigns DESC;


-- 3. campaigns by country
SELECT
    country,
    COUNT(*) AS campaigns,
    ROUND(AVG(is_successful) * 100, 2) AS success_pct,
    ROUND(SUM(raised_usd) / 1000000, 1) AS raised_usd_million
FROM v_campaigns
GROUP BY country
ORDER BY campaigns DESC;


-- 4. success rate by main category
SELECT
    main_category,
    COUNT(*) AS campaigns,
    ROUND(AVG(is_successful) * 100, 2) AS success_pct,
    ROUND(SUM(raised_usd) / 1000000, 1) AS raised_usd_million
FROM v_campaigns
GROUP BY main_category
ORDER BY success_pct DESC;


-- 5. top 5 and bottom 5 sub categories (only the ones with 1500+ campaigns)
WITH ranked AS (
    SELECT
        category,
        main_category,
        COUNT(*) AS campaigns,
        ROUND(AVG(is_successful) * 100, 2) AS success_pct,
        ROW_NUMBER() OVER (ORDER BY AVG(is_successful) DESC) AS best_rank,
        ROW_NUMBER() OVER (ORDER BY AVG(is_successful)) AS worst_rank
    FROM v_campaigns
    GROUP BY category, main_category
    HAVING COUNT(*) >= 1500
)
SELECT category, main_category, campaigns, success_pct
FROM ranked
WHERE best_rank <= 5 OR worst_rank <= 5
ORDER BY success_pct DESC;


-- 6. success rate by goal size
SELECT
    CASE
        WHEN goal_usd < 1000 THEN '1. Under $1K'
        WHEN goal_usd < 5000 THEN '2. $1K to $5K'
        WHEN goal_usd < 10000 THEN '3. $5K to $10K'
        WHEN goal_usd < 50000 THEN '4. $10K to $50K'
        ELSE '5. $50K and over'
    END AS goal_range,
    COUNT(*) AS campaigns,
    ROUND(AVG(is_successful) * 100, 2) AS success_pct
FROM v_campaigns
GROUP BY goal_range
ORDER BY goal_range;


-- 7. success rate by campaign length
SELECT
    CASE
        WHEN days_live <= 15 THEN '1. Up to 15 days'
        WHEN days_live <= 29 THEN '2. 16 to 29 days'
        WHEN days_live <= 31 THEN '3. 30 to 31 days'
        WHEN days_live <= 45 THEN '4. 32 to 45 days'
        WHEN days_live <= 59 THEN '5. 46 to 59 days'
        ELSE '6. 60 days or more'
    END AS length_of_campaign,
    COUNT(*) AS campaigns,
    ROUND(AVG(is_successful) * 100, 2) AS success_pct
FROM v_campaigns
GROUP BY length_of_campaign
ORDER BY length_of_campaign;


-- 8. year on year growth
WITH yearly AS (
    SELECT
        YEAR(launched_on) AS launch_year,
        COUNT(*) AS campaigns,
        ROUND(AVG(is_successful) * 100, 2) AS success_pct,
        SUM(raised_usd) AS raised
    FROM v_campaigns
    GROUP BY YEAR(launched_on)
)
SELECT
    launch_year,
    campaigns,
    ROUND((campaigns / LAG(campaigns) OVER (ORDER BY launch_year) - 1) * 100, 1) AS growth_pct,
    success_pct,
    ROUND(raised / 1000000, 1) AS raised_usd_million
FROM yearly
ORDER BY launch_year;


-- 9. campaigns by quarter and month
SELECT
    QUARTER(launched_on) AS launch_quarter,
    MONTH(launched_on) AS month_no,
    MONTHNAME(MIN(launched_on)) AS launch_month,
    COUNT(*) AS campaigns,
    ROUND(AVG(is_successful) * 100, 2) AS success_pct
FROM v_campaigns
GROUP BY launch_quarter, month_no
ORDER BY month_no;


-- 10. top 10 successful campaigns by amount raised
SELECT project_name, category,
       ROUND(goal_usd) AS goal_usd,
       ROUND(raised_usd) AS raised_usd,
       backers
FROM v_campaigns
WHERE is_successful
ORDER BY raised_usd DESC
LIMIT 10;


-- 11. top 10 successful campaigns by backers
SELECT project_name, category, backers, ROUND(raised_usd) AS raised_usd
FROM v_campaigns
WHERE is_successful
ORDER BY backers DESC
LIMIT 10;


-- 12. averages for successful campaigns only
SELECT
    COUNT(*) AS successful_campaigns,
    ROUND(SUM(raised_usd) / 1000000000, 2) AS raised_usd_billion,
    ROUND(SUM(backers) / 1000000, 2) AS backers_million,
    ROUND(SUM(raised_usd) / SUM(backers), 2) AS avg_pledge_usd,
    ROUND(AVG(days_live), 1) AS avg_days_live
FROM v_campaigns
WHERE is_successful;


-- 13. share of money going to the top 1% and top 10%
WITH ranked AS (
    SELECT
        raised_usd,
        ROW_NUMBER() OVER (ORDER BY raised_usd DESC) AS rn,
        COUNT(*) OVER () AS total
    FROM v_campaigns
)
SELECT
    ROUND(SUM(CASE WHEN rn <= total * 0.01 THEN raised_usd END) * 100 / SUM(raised_usd), 1) AS top_1_pct_share,
    ROUND(SUM(CASE WHEN rn <= total * 0.10 THEN raised_usd END) * 100 / SUM(raised_usd), 1) AS top_10_pct_share
FROM ranked;


-- 14. finished campaigns: reached 20% of goal vs did not
SELECT
    CASE WHEN raised_usd >= goal_usd * 0.2
         THEN 'Reached 20% of goal'
         ELSE 'Never reached 20%' END AS momentum,
    COUNT(*) AS campaigns,
    ROUND(AVG(is_successful) * 100, 2) AS success_pct
FROM v_campaigns
WHERE state IN ('successful', 'failed')
GROUP BY momentum
ORDER BY success_pct DESC;
