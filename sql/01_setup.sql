/* =====================================================================
   KICKSTARTER CROWDFUNDING ANALYSIS  |  Step 1: setup
   Author : Aditya Vaidya
   Engine : MySQL 8.0 (also runs on MariaDB 10.5+)

   Import the raw CSV files into `projects` and `category1` first.
   IMPORTANT: static_usd_rate must be DECIMAL. If the import wizard makes
   it INT, 1.6019 becomes 2 and 0.0089 becomes 0, and every converted
   goal outside the US is wrong.
   ===================================================================== */
CREATE DATABASE IF NOT EXISTS crowdfunding;
USE crowdfunding;

CREATE TABLE IF NOT EXISTS category1 (
    cid        INT PRIMARY KEY,
    cname      VARCHAR(100) NOT NULL,
    parent_id  INT NULL,
    position   INT
);

CREATE TABLE IF NOT EXISTS projects (
    ProjectID       BIGINT PRIMARY KEY,
    state           VARCHAR(20),
    name            VARCHAR(255),
    country         CHAR(2),
    category_id     INT,
    created_at      BIGINT,          -- Unix seconds
    launched_at     BIGINT,
    deadline        BIGINT,
    goal            DECIMAL(18,2),   -- in the campaign's own currency
    static_usd_rate DECIMAL(18,8),
    usd_pledged     DECIMAL(18,2),   -- money actually raised, in USD
    backers_count   INT,
    KEY ix_state (state),
    KEY ix_category (category_id)
) DEFAULT CHARSET = utf8mb4;

/* One clean view, so every question below uses the same definitions. */
CREATE OR REPLACE VIEW v_campaigns AS
SELECT
    p.ProjectID                                   AS project_id,
    p.name                                        AS project_name,
    p.state,
    p.state = 'successful'                        AS is_successful,
    p.country,
    c.cname                                       AS category,
    COALESCE(pc.cname, c.cname)                   AS main_category,
    p.goal * p.static_usd_rate                    AS goal_usd,
    p.usd_pledged                                 AS raised_usd,
    p.backers_count                               AS backers,
    FROM_UNIXTIME(p.created_at)                   AS created_on,
    FROM_UNIXTIME(p.launched_at)                  AS launched_on,
    (p.deadline - p.launched_at) / 86400          AS days_live
FROM projects p
JOIN category1 c       ON c.cid  = p.category_id
LEFT JOIN category1 pc ON pc.cid = c.parent_id;
