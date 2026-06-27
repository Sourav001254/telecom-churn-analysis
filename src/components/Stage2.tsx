import { useState } from 'react';
import { CodeSection } from './CodeSection';
import { Scissors, Box, Hash, Save } from 'lucide-react';

const STAGE_2_CODE = `import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder, MinMaxScaler, StandardScaler

# Assume df is already loaded from Stage 1: df = pd.read_csv('telco.csv')

# 1. Handle Structural Errors (TotalCharges)
# TotalCharges is stored as object/string because 0-tenure customers have " " (space)
df['TotalCharges'] = pd.to_numeric(df['TotalCharges'], errors='coerce')

# 2. Missing Value Imputation
# 11 records have nulls in TotalCharges. Since their tenure is 0, they haven't paid yet.
df['TotalCharges'] = df['TotalCharges'].fillna(0)

# 3. Duplicate Removal & ID Dropping
df = df.drop_duplicates()

# --- 4. Generate Data Quality Report (BEFORE ENCODING) ---
def determine_action(col):
    if col == 'customerID':
        return 'Dropped (ID column)'
    elif df[col].isnull().sum() > 0:
        return 'Filled 11 nulls with 0'
    elif df[col].nunique() == 2 and df[col].dtype == 'O':
        return 'Label Encoded (binary)'
    elif df[col].nunique() > 2 and df[col].dtype == 'O':
        return 'One-Hot Encoded (multi-class)'
    elif col == 'TotalCharges':
        return 'Converted to float (was string)'
    else:
        return 'No action needed'

quality_report = pd.DataFrame({
    'Feature': df.columns,
    'Original Dtype': df.dtypes.astype(str),
    'Null Count': df.isnull().sum(),
    'Unique Values': df.nunique(),
    'Action Taken': [determine_action(col) for col in df.columns]
}).reset_index(drop=True)

print("\\n--- Data Quality & Preprocessing Report ---")
display(quality_report)

# Drop customerID (irrelevant unique identifier for predictive modeling)
df.drop('customerID', axis=1, inplace=True)

# 5. Categorical Encoding
# Binary Columns (2 unique categorical values) -> Label Encoding (0/1)
binary_cols = [col for col in df.columns if df[col].nunique() == 2 and df[col].dtype == 'O']
le = LabelEncoder()
for col in binary_cols:
    df[col] = le.fit_transform(df[col])

# Multi-class Categorical Columns -> One-Hot Encoding (creates dummy features)
multiclass_cols = [col for col in df.columns if df[col].nunique() > 2 and df[col].dtype == 'O']
df = pd.get_dummies(df, columns=multiclass_cols, drop_first=True)

# 6. Feature Scaling
num_cols = ['tenure', 'MonthlyCharges', 'TotalCharges']

# StandardScaler (mean=0, std=1): Centralizes data. 
# WHY WE USE THIS FOR MODELING: Models like Logistic Regression, SVM, and Neural Networks 
# use gradient descent and distance calculations. StandardScaler ensures features with 
# larger scales (like TotalCharges) don't disproportionately skew the model's weights 
# compared to smaller scale features (like tenure).
std_scaler = StandardScaler()
df_std = df.copy()
df_std[num_cols] = std_scaler.fit_transform(df[num_cols])

# MinMaxScaler (0 to 1 scaling): Included for reference, but df_std is preferred 
# as it minimizes the impact of marginal outliers on gradient convergence.
minmax_scaler = MinMaxScaler()
df_minmax = df.copy()
df_minmax[num_cols] = minmax_scaler.fit_transform(df[num_cols])

# 7. Save the Cleaned, Encoded & Scaled Dataset 
df_std.to_csv('clean_telco.csv', index=False)
print("\\nSUCCESS: Saved preprocessed dataset to 'clean_telco.csv'")`;

export function Stage2() {
  const [activeTab, setActiveTab] = useState<'strategy' | 'code'>('strategy');

  return (
    <div className="animate-in fade-in duration-500 relative">
      <header className="mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-semibold mb-4 tracking-wide uppercase shadow-sm">
          Phase 02
        </div>
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4">
          Data Cleaning & Preprocessing
        </h2>
        <p className="text-slate-500 text-base md:text-lg leading-relaxed max-w-2xl font-light">
          Transforming raw, noisy records into a statistically robust structured dataset. We handle missing data, fix type mismatches, execute feature encodings, and apply scaling.
        </p>
      </header>

      <div className="flex gap-2 border-b border-slate-200/60 mb-8 overflow-x-auto pb-4">
        {[
          { id: 'strategy', label: 'Cleaning Tactics' },
          { id: 'code', label: 'Preprocessing Script' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-5 py-2.5 text-sm font-medium whitespace-nowrap transition-all rounded-xl ${
              activeTab === tab.id 
                ? 'bg-white text-indigo-600 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-200/60 font-semibold' 
                : 'bg-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="min-h-[500px] mb-20">
        {activeTab === 'strategy' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="p-8 rounded-[2rem] bg-white border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-6 shadow-sm">
                <Scissors className="w-6 h-6 text-indigo-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Imputation & Types</h3>
              <p className="text-sm text-slate-600 leading-relaxed font-medium mb-4">
                <strong className="text-slate-800">TotalCharges Mismatch:</strong> We explicitly coercing empty strings <code className="bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded-md text-indigo-600 font-mono text-[11px]">" "</code> to NaN using <code className="bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded-md text-indigo-600 font-mono text-[11px]">pd.to_numeric()</code>.
              </p>
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                <strong className="text-slate-800">Missing Value Strategy:</strong> 11 rows (<span className="text-indigo-600 font-bold">0.15%</span>) have 0 tenure and null TotalCharges. We fill these conservatively with 0.
              </p>
            </div>

            <div className="p-8 rounded-[2rem] bg-white border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-emerald-50/50 border border-emerald-100 flex items-center justify-center mb-6 shadow-sm">
                <Box className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Categorical Encoding</h3>
              <ul className="space-y-4">
                <li className="flex gap-3 text-sm text-slate-600 leading-relaxed font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0"></span>
                  <span><strong className="text-slate-800">Label Encoding (Binary):</strong> Used for 2-class variables (e.g., Male/Female, Yes/No) mapping them cleanly to 0 and 1.</span>
                </li>
                <li className="flex gap-3 text-sm text-slate-600 leading-relaxed font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0"></span>
                  <span><strong className="text-slate-800">One-Hot Encoding (OHE):</strong> Decouples multi-class inputs (e.g., InternetService). We map distinct binary dummy columns utilizing <code className="bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded-md text-emerald-600 font-mono text-[11px]">drop_first=True</code> to prevent multicollinearity.</span>
                </li>
              </ul>
            </div>

            <div className="p-8 rounded-[2rem] bg-white border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center mb-6 shadow-sm">
                <Hash className="w-6 h-6 text-orange-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Feature Scaling</h3>
              <ul className="space-y-4">
                <li className="flex gap-3 text-sm text-slate-600 leading-relaxed font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 shrink-0"></span>
                  <span><strong className="text-slate-800">MinMaxScaler:</strong> Binds continuous data to a <code className="bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded-md text-orange-600 font-mono text-[11px]">[0, 1]</code> range. Ideal for EDA and distance-immune algorithms (Neural Networks).</span>
                </li>
                <li className="flex gap-3 text-sm text-slate-600 leading-relaxed font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 shrink-0"></span>
                  <span><strong className="text-slate-800">StandardScaler:</strong> Standardizes data to zero-mean (<code className="bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded-md text-orange-600 font-mono text-[11px]">μ=0, σ=1</code>). Crucial for distance-based learners (Logistic Regression, SVM).</span>
                </li>
              </ul>
            </div>

             <div className="p-8 rounded-[2rem] bg-gradient-to-br from-slate-900 to-slate-800 text-white border border-slate-800 shadow-[0_15px_40px_rgb(0,0,0,0.15)] hover:-translate-y-1 hover:shadow-[0_25px_50px_rgb(0,0,0,0.2)] transition-all duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 blur-[40px] rounded-full pointer-events-none group-hover:opacity-100 opacity-50 transition-opacity"></div>
              <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center mb-6 shadow-sm relative z-10">
                <Save className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3 relative z-10">Output Artifacts</h3>
              <p className="text-sm text-slate-300 leading-relaxed font-medium mb-4 relative z-10">
                The pipeline builds and verifies a comprehensive Data Quality report, dropping zero-value IDs, before securely exporting the production-ready <code className="bg-white/10 border border-white/20 px-1.5 py-0.5 rounded font-mono text-white text-[11px]">clean_telco.csv</code> format for modeling stages.
              </p>
            </div>

          </div>
        )}

        {activeTab === 'code' && (
          <div className="space-y-6 animate-in fade-in duration-500">
             <div className="mb-6 p-5 rounded-2xl bg-white border border-slate-200/60 shadow-sm">
              <p className="text-slate-600 text-sm leading-relaxed font-medium">
                Execute this Pandas preprocessing block to scrub anomalies, standardize numeric structures, inject one-hot dummy arrays, and save our fully analysis-ready dataset.
              </p>
            </div>
            <CodeSection code={STAGE_2_CODE} filename="data_preprocessing.py" />
          </div>
        )}
      </div>
    </div>
  );
}
