# Telecom Customer Churn Analysis Portfolio

Interactive React portfolio that presents an end-to-end telecom churn analysis workflow across eight stages: data sourcing, preprocessing, EDA, dashboarding, business communication, predictive modeling, advanced analytics, and portfolio packaging.

## What this repo contains

- A Vite + React + TypeScript single-page portfolio app
- Reusable stage-based UI components under `src/components`
- Embedded code samples covering Python analysis, Dash, Streamlit, SHAP, CLV, and survival analysis
- Lightweight project metadata for deployment

## What this repo does not contain

- The raw telco dataset
- Trained model artifacts such as `.pkl` files
- A live Python backend or dashboard runtime inside this repository

This repository is best understood as a polished portfolio presentation layer for the churn project rather than the full analytics pipeline itself.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Quality checks

```bash
npm run lint
npm run build
```

## Project structure

```text
telecom-churn-analysis-portfolio/
|-- assets/
|-- src/
|   |-- components/
|   |-- App.tsx
|   |-- index.css
|   `-- main.tsx
|-- .env.example
|-- .gitignore
|-- index.html
|-- metadata.json
|-- package.json
|-- tsconfig.json
`-- vite.config.ts
```

## Notes

- The code snippets shown in the UI are educational portfolio artifacts and are not executed by the React app.
- If you later add the real dataset, notebooks, or deployment assets, update this README so the repository stays accurate.
