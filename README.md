# Telecom Customer Churn Analysis

> End-to-end churn analytics — interactive React portfolio site **+** a live 7-page Streamlit intelligence dashboard.

[![Live Dashboard](https://img.shields.io/badge/Live%20Dashboard-Streamlit-8b5cf6?style=for-the-badge&logo=streamlit&logoColor=white)](https://telecom-churn-analysis-wptefhpcaclxu5wwflumpr.streamlit.app/)
[![GitHub](https://img.shields.io/badge/GitHub-Sourav001254-181717?style=for-the-badge&logo=github)](https://github.com/Sourav001254/telecom-churn-analysis)

---

## Live Dashboard

**[telecom-churn-analysis-wptefhpcaclxu5wwflumpr.streamlit.app](https://telecom-churn-analysis-wptefhpcaclxu5wwflumpr.streamlit.app/)**

---

## Dashboard Pages

| # | Page | What it shows |
|---|------|--------------|
| 1 | Executive Overview | KPI cards, churn gauge, revenue Sankey, contract & tenure charts |
| 2 | Exploratory Analysis | Distributions, correlation heatmap, monthly charges breakdown |
| 3 | Churn Deep-Dive | Impact gap table, funnel risk chart, stacked churn bars |
| 4 | Predictive Model | LogReg / RF / GBT / XGBoost comparison, ROC, PR curve, confusion matrix |
| 5 | SHAP Explainability | Beeswarm, waterfall, and bar importance plots |
| 6 | Advanced Analytics | CLV model, K-Means segmentation, Kaplan-Meier survival, cohort heatmap |
| 7 | Risk Intelligence Table | Filterable customer table with churn risk scores, CSV export |

---

## Tech Stack

**Dashboard** — Python · Streamlit · Plotly · scikit-learn · XGBoost · SHAP · lifelines

**Portfolio Site** — React 18 · TypeScript · Vite · Tailwind CSS

**Data** — IBM Telco Customer Churn dataset · 7,043 customers · 21 features

---

## Run Locally

### Streamlit Dashboard
```bash
cd streamlit_dashboard
pip install -r requirements.txt
streamlit run dashboard.py
```

### React Portfolio
```bash
npm install
npm run dev
```

---

## Project Structure

```text
telecom-churn-analysis/
├── src/                        # React portfolio (Vite + TypeScript)
│   └── components/
├── streamlit_dashboard/        # Python dashboard
│   ├── .streamlit/config.toml
│   ├── dashboard.py
│   ├── requirements.txt
│   └── packages.txt
├── assets/
└── index.html
```

---

## Dataset

IBM Telco Customer Churn — [IBM GitHub](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/master/data/Telco-Customer-Churn.csv)
Features include demographics, account info, services subscribed, and a binary `Churn` label.
