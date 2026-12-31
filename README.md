# Adidas US Sales Analysis

**Adidas sales grew four times in a year because the map grew.** This project looks at 9,648 rows of US sales from 2020 and 2021 to find out where the growth came from, and which sales keep the most profit.

### [Interactive story](https://adityavaidya-data.github.io/adidas-sales-analysis-powerbi/) · [Report (PDF)](report/Adidas_Sales_Report.pdf) · [Power BI file](powerbi/Adidas_sales_dashboard.pbix) · [SQL](sql/02_analysis.sql)

[![A US map filling up with Adidas sales](images/01_map.jpg)](https://adityavaidya-data.github.io/adidas-sales-analysis-powerbi/)

## What the data says

| Finding | Number |
|---|---|
| Sales, 2020 and 2021 | **$182M** and **$718M** |
| 2021 sales from states with none in 2020 | **81%**, from 41 states |
| Sales in the first nine states | From **$182M** down to **$134M** |
| Online share of sales | From **2.5%** in 2020 to **37%** in late 2021 |
| Kept as profit, online and in stores | **39.0%** and **35.8%** |
| Kept as profit, West and South | **33.2%** and **42.3%** |
| Profit from men's street footwear and women's apparel | **46%** of the total |

## What to do first

1. **Report growth for old and new states separately**, so new ground does not hide a fall.
2. **Find out why Colorado, Washington, Nevada and Minnesota have no sales in 2021.** They sold $76M the year before.
3. **Give online more room.** It keeps the most of every sale.
4. **Look at prices and costs in Hawaii, Washington, Massachusetts and Alaska.** They keep the least, although Hawaii and Washington have the highest prices of all.

The missing states could be a real stop or a gap in the data. That should be checked before anyone acts on it.

## The charts

| | |
|---|---|
| ![Old and new states](images/02_new_states.jpg) | ![Share of online sales](images/03_online.jpg) |
| ![Margin by region](images/04_regions.jpg) | ![Price and margin by state](images/05_price.jpg) |
| ![Profit by product](images/06_products.jpg) | |

## The Power BI dashboard

![Adidas sales dashboard in Power BI](dashboard.png)

Slicers for year, month and sales method change every chart on the page. [Download the file](powerbi/Adidas_sales_dashboard.pbix) and open it in Power BI Desktop.

## What's in this repository

| Folder | What it holds |
|---|---|
| [`sql`](sql) | Setup and 14 business questions in MySQL |
| [`report`](report) | Every question with its query, result and meaning |
| [`powerbi`](powerbi) | The Power BI dashboard with the data inside |
| [`docs`](docs) | The interactive story (plain HTML, CSS, JavaScript and WebGL) |
| [`images`](images) | Charts used on this page |

## About the data

- A practice dataset of Adidas sales in the US by six retailers, used for training. It is not from Adidas.
- **Sales** are the price multiplied by the units sold. **Margin** is operating profit divided by sales, 36.9% in total. The dashboard card shows 42.3%, the simple average of the margin in every row.
- The average price is $45.22 per row and $50.31 per unit sold.
- 41 rows in New Mexico have no region. They are counted in the West here and shown as blank in the dashboard.
- 2020 has sales from nine states and 2021 from 46, so the two years are always compared with old and new states apart.
- State borders come from the [US Census Bureau](https://www.census.gov/).

---

**Aditya Vaidya**, data analyst in Pune · [Portfolio](https://adityavaidya-data.github.io/) · [LinkedIn](https://www.linkedin.com/in/aaditya1305)
