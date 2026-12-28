# Ticket Analysis Dashboard

An Arabic web dashboard that turns support ticket Excel files into charts and recommendations.

**Live demo:** https://rililil.github.io/ticket-analysis-dashboard/

Click **جرّب ببيانات وهمية** to try it with 400 random tickets. No file is needed.

I built the original version during my co-op training at Hail Health Cluster. This is a separate copy, and it does not contain any real data.

## Problem

Support teams export their tickets as large Excel files. It takes time to find out how many tickets are still open, which problems repeat the most, and whether tickets are solved on time.

## What It Shows

- Total, closed, and open tickets, with the closure rate
- Average resolution time and its distribution
- Tickets by status, priority, and team
- Monthly trend
- SLA compliance
- The 10 most repeated problems, with details for each one
- Automatic recommendations based on the results

It can also combine several files and filter by date, status, priority, and team.

## Privacy

The files are read inside the browser and are not uploaded to a server.

## Expected Columns

| Column | Example |
|---|---|
| Subject | Printer not working |
| Status | Open, Closed |
| Priority | Critical, High, Medium, Low |
| Main Team | IT Support |
| Created At | 2026-01-05 10:00 |
| Solved At | 2026-01-06 14:30 |
| SLA TimeStamp | A due date, or a number of hours |

If the SLA column is empty, the dashboard uses 72 hours.

## Technologies Used

- **HTML, CSS, and JavaScript**
- **Chart.js:** Charts
- **SheetJS:** Reading Excel files

## Limitations

- Only the first sheet in each file is read.
- The recommendations use fixed rules, not a prediction model.
