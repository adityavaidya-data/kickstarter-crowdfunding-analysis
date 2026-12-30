-- Author: Aditya Vaidya
/* =====================================================================
   KICKSTARTER CROWDFUNDING ANALYSIS  |  Step 2: the questions
   Run 01_setup.sql first.
   ===================================================================== */
USE crowdfunding;

-- Q1. How big is the dataset, and what happened overall?
SELECT
    COUNT(*)                                        AS campaigns,
    ROUND(AVG(is_successful) * 100, 2)              AS success_pct,
    ROUND(SUM(raised_usd) / 1e9, 2)                 AS raised_usd_billion,
    ROUND(SUM(backers) / 1e6, 2)                    AS backers_million
FROM v_campaigns;

-- Q2. How do campaigns end?
SELECT
    state,
    COUNT(*)                                             AS campaigns,
    ROUND(COUNT(*) * 100 / SUM(COUNT(*)) OVER (), 2)     AS share_pct
FROM v_campaigns
GROUP BY state
ORDER BY campaigns DESC;

-- Q3. Where do campaigns come from, and where do they succeed?
SELECT
    country,
    COUNT(*)                              AS campaigns,
    ROUND(AVG(is_successful) * 100, 2)    AS success_pct,
    ROUND(SUM(raised_usd) / 1e6, 1)       AS raised_usd_million
FROM v_campaigns
GROUP BY country
ORDER BY campaigns DESC;

-- Q4. Which main categories have the best odds?
SELECT
    main_category,
    COUNT(*)                              AS campaigns,
    ROUND(AVG(is_successful) * 100, 2)    AS success_pct,
    ROUND(SUM(raised_usd) / 1e6, 1)       AS raised_usd_million
FROM v_campaigns
GROUP BY main_category
ORDER BY success_pct DESC;

-- Q5. Best and worst sub-categories (at least 1,500 campaigns each)
WITH ranked AS (
    SELECT
        category,
        main_category,
        COUNT(*)                                         AS campaigns,
        ROUND(AVG(is_successful) * 100, 2)               AS success_pct,
        ROW_NUMBER() OVER (ORDER BY AVG(is_successful) DESC) AS best_rank,
        ROW_NUMBER() OVER (ORDER BY AVG(is_successful))      AS worst_rank
    FROM v_campaigns
    GROUP BY category, main_category
    HAVING COUNT(*) >= 1500
)
SELECT category, main_category, campaigns, success_pct
FROM ranked
WHERE best_rank <= 5 OR worst_rank <= 5
ORDER BY success_pct DESC;

-- Q6. Does asking for less money help?
SELECT
    CASE
        WHEN goal_usd <  1000 THEN '1. Under $1K'
        WHEN goal_usd <  5000 THEN '2. $1K to $5K'
        WHEN goal_usd < 10000 THEN '3. $5K to $10K'
        WHEN goal_usd < 50000 THEN '4. $10K to $50K'
        ELSE                       '5. $50K and over'
    END                                   AS goal_range,
    COUNT(*)                              AS campaigns,
    ROUND(AVG(is_successful) * 100, 2)    AS success_pct
FROM v_campaigns
GROUP BY goal_range
ORDER BY goal_range;

-- Q7. Does a longer campaign help?
SELECT
    CASE
        WHEN days_live <= 15 THEN '1. Up to 15 days'
        WHEN days_live <= 29 THEN '2. 16 to 29 days'
        WHEN days_live <= 31 THEN '3. 30 to 31 days'
        WHEN days_live <= 45 THEN '4. 32 to 45 days'
        WHEN days_live <= 59 THEN '5. 46 to 59 days'
        ELSE                      '6. 60 days or more'
    END                                   AS length_of_campaign,
    COUNT(*)                              AS campaigns,
    ROUND(AVG(is_successful) * 100, 2)    AS success_pct
FROM v_campaigns
GROUP BY length_of_campaign
ORDER BY length_of_campaign;

-- Q8. How did each year compare with the one before?
WITH yearly AS (
    SELECT
        YEAR(launched_on)                     AS launch_year,
        COUNT(*)                              AS campaigns,
        ROUND(AVG(is_successful) * 100, 2)    AS success_pct,
        SUM(raised_usd)                       AS raised
    FROM v_campaigns
    GROUP BY YEAR(launched_on)
)
SELECT
    launch_year,
    campaigns,
    ROUND((campaigns / LAG(campaigns) OVER (ORDER BY launch_year) - 1) * 100, 1) AS growth_pct,
    success_pct,
    ROUND(raised / 1e6, 1)                    AS raised_usd_million
FROM yearly
ORDER BY launch_year;

-- Q9. Seasonality: campaigns by quarter and month
SELECT
    QUARTER(launched_on)                  AS launch_quarter,
    MONTH(launched_on)                    AS month_no,
    MONTHNAME(MIN(launched_on))           AS launch_month,
    COUNT(*)                              AS campaigns,
    ROUND(AVG(is_successful) * 100, 2)    AS success_pct
FROM v_campaigns
GROUP BY launch_quarter, month_no
ORDER BY month_no;

-- Q10. Which successful campaigns raised the most?
SELECT project_name, category,
       ROUND(goal_usd)   AS goal_usd,
       ROUND(raised_usd) AS raised_usd,
       backers
FROM v_campaigns
WHERE is_successful
ORDER BY raised_usd DESC
LIMIT 10;

-- Q11. Which successful campaigns had the most backers?
SELECT project_name, category, backers, ROUND(raised_usd) AS raised_usd
FROM v_campaigns
WHERE is_successful
ORDER BY backers DESC
LIMIT 10;

-- Q12. What does a successful campaign look like?
SELECT
    COUNT(*)                                       AS successful_campaigns,
    ROUND(SUM(raised_usd) / 1e9, 2)                AS raised_usd_billion,
    ROUND(SUM(backers) / 1e6, 2)                   AS backers_million,
    ROUND(SUM(raised_usd) / SUM(backers), 2)       AS avg_pledge_usd,
    ROUND(AVG(days_live), 1)                       AS avg_days_live
FROM v_campaigns
WHERE is_successful;

-- Q13. How much of the money goes to the top 1% of campaigns?
WITH ranked AS (
    SELECT
        raised_usd,
        ROW_NUMBER() OVER (ORDER BY raised_usd DESC) AS rn,
        COUNT(*)     OVER ()                         AS total
    FROM v_campaigns
)
SELECT
    ROUND(SUM(CASE WHEN rn <= total * 0.01 THEN raised_usd END) * 100 / SUM(raised_usd), 1) AS top_1_pct_share,
    ROUND(SUM(CASE WHEN rn <= total * 0.10 THEN raised_usd END) * 100 / SUM(raised_usd), 1) AS top_10_pct_share
FROM ranked;

-- Q14. Is there a point of no return? Finished campaigns that reached 20% of goal
SELECT
    CASE WHEN raised_usd >= goal_usd * 0.2
         THEN 'Reached 20% of goal'
         ELSE 'Never reached 20%' END     AS momentum,
    COUNT(*)                              AS campaigns,
    ROUND(AVG(is_successful) * 100, 2)    AS success_pct
FROM v_campaigns
WHERE state IN ('successful', 'failed')
GROUP BY momentum
ORDER BY success_pct DESC;
