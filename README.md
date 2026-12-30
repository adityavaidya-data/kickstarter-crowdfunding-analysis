# Kickstarter Crowdfunding Analysis

**Only 38% of Kickstarter campaigns get funded.** This project uses 365,892 real campaigns (April 2009 to January 2019) to show which ones do, and why most don't get close.

### [Interactive story](https://adityavaidya-data.github.io/kickstarter-crowdfunding-analysis/) · [Live Tableau dashboard](https://public.tableau.com/views/KickstarterDashboard_17986557423090/Kickstarterdashboard) · [Report (PDF)](report/Kickstarter_Crowdfunding_Report.pdf)

[![365,892 campaigns, one point of light each](images/01_overview.jpg)](https://adityavaidya-data.github.io/kickstarter-crowdfunding-analysis/)

## What the data says

| Finding | Number |
|---|---|
| Campaigns that were funded | **38.35%** (140,313 of 365,892) |
| Money raised | **$3.86 billion** from 44.5 million backings |
| Funded when the goal is under $1K | **54.89%** |
| Funded when the goal is $50K or more | **13.43%** |
| Best and worst main category | Dance **61.60%**, Technology **22.10%** |
| Finished campaigns that reached 20% of goal | **81.69%** were funded |
| Share of all money taken by the top 1% | **47.3%** |

| | |
|---|---|
| ![Success by goal size](images/02_goal_size.jpg) | ![Success by category](images/03_categories.jpg) |
| ![Goal against money raised](images/04_goal_vs_raised.jpg) | ![Launches over time](images/05_timeline.jpg) |

## Dashboards

**Tableau** ([open it live](https://public.tableau.com/views/KickstarterDashboard_17986557423090/Kickstarterdashboard)): click any bar to filter everything else.

[![Tableau dashboard](images/dashboard_tableau.png)](https://public.tableau.com/views/KickstarterDashboard_17986557423090/Kickstarterdashboard)

**Power BI** ([download the `.pbix` file, 117 MB](https://drive.google.com/file/d/1nRhH5lhcrinFIRJhq-0oTIhJ99jc_h1u/view))

Page 1: overview

![Power BI overview page](images/dashboard_powerbi_overview.png)

Page 2: what funded campaigns have in common

![Power BI page on what wins](images/dashboard_powerbi_what_wins.png)

## What a creator can take from it

1. **Ask for what you need, not more.** The funded share drops at every step up in goal size.
2. **Keep it under 30 days.** Campaigns of 16 to 29 days were funded 53% of the time, against 21% for 60 days or more.
3. **Get to 20% early.** 83% of failed campaigns never reached it.

These are patterns, not proof of cause.

## What's in this repository

| Folder | Contents |
|---|---|
| [`sql/`](sql) | `01_setup.sql` builds the tables and one clean view. `02_analysis.sql` answers 14 questions with CTEs and window functions |
| [`docs/`](docs) | The interactive story, plain HTML and JavaScript with WebGL, no build step |
| [`powerbi/`](powerbi) | DAX measures used in the report. The `.pbix` file is over GitHub's size limit, so [download it from Google Drive](https://drive.google.com/file/d/1nRhH5lhcrinFIRJhq-0oTIhJ99jc_h1u/view) |
| [`report/`](report) | Written report with every query and result |

## How things are counted

- **Success rate** = funded campaigns / all campaigns, including canceled and live ones.
- **Money raised** = `usd_pledged`, the amount actually pledged. It is not the goal.
- **Goals** are converted to US dollars with each campaign's stored exchange rate.
- 2009 and 2019 are partial years.
- SQL and Tableau use the **launch** date. Power BI uses the date a campaign was **created**, so its yearly numbers differ slightly.
- Power BI groups goals in each campaign's own currency. SQL and Tableau convert them to US dollars first.
- Creator names and campaign descriptions are left out of the shared files.

## Tools

MySQL · Power BI · Tableau · Excel

---
**Aditya Vaidya**, data analyst · [Portfolio](https://adityavaidya-data.github.io) · [LinkedIn](https://www.linkedin.com/in/aaditya1305)
