-- Kickstarter crowdfunding analysis: setup
-- Aditya Vaidya
-- MySQL 8
-- create the tables, import the csv files, then create the view
-- keep static_usd_rate as DECIMAL, with INT the usd goals come out wrong

CREATE DATABASE IF NOT EXISTS crowdfunding;
USE crowdfunding;

CREATE TABLE IF NOT EXISTS category1 (
    cid INT PRIMARY KEY,
    cname VARCHAR(100) NOT NULL,
    parent_id INT NULL,
    position INT
);

CREATE TABLE IF NOT EXISTS projects (
    ProjectID BIGINT PRIMARY KEY,
    state VARCHAR(20),
    name VARCHAR(255),
    country CHAR(2),
    category_id INT,
    created_at BIGINT, -- unix time
    launched_at BIGINT,
    deadline BIGINT,
    goal DECIMAL(18,2), -- local currency
    static_usd_rate DECIMAL(18,8),
    usd_pledged DECIMAL(18,2), -- amount raised
    backers_count INT,
    KEY ix_state (state),
    KEY ix_category (category_id)
) DEFAULT CHARSET = utf8mb4;

-- view used in all the queries
CREATE OR REPLACE VIEW v_campaigns AS
SELECT
    p.ProjectID AS project_id,
    p.name AS project_name,
    p.state,
    p.state = 'successful' AS is_successful,
    p.country,
    c.cname AS category,
    COALESCE(pc.cname, c.cname) AS main_category,
    p.goal * p.static_usd_rate AS goal_usd,
    p.usd_pledged AS raised_usd,
    p.backers_count AS backers,
    FROM_UNIXTIME(p.created_at) AS created_on,
    FROM_UNIXTIME(p.launched_at) AS launched_on,
    (p.deadline - p.launched_at) / 86400 AS days_live
FROM projects p
JOIN category1 c ON c.cid = p.category_id
LEFT JOIN category1 pc ON pc.cid = c.parent_id;
