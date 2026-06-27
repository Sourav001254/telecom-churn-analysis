import { useState } from 'react';
import { DatasetCard } from './DatasetCard';
import { CodeSection } from './CodeSection';
import { InsightsPanel } from './InsightsPanel';

const PYTHON_CODE = `import pandas as pd
import numpy as np

# 1. Load the IBM Telco Dataset
df = pd.read_csv('WA_Fn-UseC_-Telco-Customer-Churn.csv')

# 2. Display initial rows
print("--- First 10 Rows ---")
display(df.head(10))

# 3. Shape and Info Printout
print(f"\\nDataset Shape: {df.shape}")
print("\\n--- Data Types & Non-Null Counts ---")
df.info()

# 4. Summary Statistics (Numerical)
print("\\n--- Summary Statistics ---")
display(df.describe())

# 5. Feature Categorization Map
column_map = {
    "Demographic": ["gender", "SeniorCitizen", "Partner", "Dependents"],
    "Service": ["tenure", "PhoneService", "MultipleLines", "InternetService", 
               "OnlineSecurity", "OnlineBackup", "DeviceProtection", 
               "TechSupport", "StreamingTV", "StreamingMovies"],
    "Billing": ["Contract", "PaperlessBilling", "PaymentMethod", 
               "MonthlyCharges", "TotalCharges"],
    "Target Label": ["Churn"]
}

print("\\n--- Feature Categories ---")
for category, cols in column_map.items():
    print(f"{category} ({len(cols)} features): {', '.join(cols)}")`;

export function Stage1() {
  const [activeTab, setActiveTab] = useState<'datasets' | 'code' | 'insights'>('datasets');

  return (
    <div className="animate-in fade-in duration-500 relative">
      <header className="mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-semibold mb-4 tracking-wide uppercase shadow-sm">
          Phase 01
        </div>
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4">
          Raw Data Source
        </h2>
        <p className="text-slate-500 text-base md:text-lg leading-relaxed max-w-2xl font-light">
          Establishing a strong foundation by selecting the right dataset, loading it into our Pandas environment, and identifying preliminary data quality red flags before deep cleaning.
        </p>
      </header>

      <div className="flex gap-2 border-b border-slate-200/60 mb-8 overflow-x-auto pb-4">
        {[
          { id: 'datasets', label: 'Dataset Recommendations' },
          { id: 'code', label: 'Data Loading & Setup' },
          { id: 'insights', label: 'Quality & Distribution' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-5 py-2.5 text-sm font-medium whitespace-nowrap transition-all rounded-xl ${
              activeTab === tab.id 
                ? 'bg-white text-blue-600 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-200/60 font-semibold' 
                : 'bg-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="min-h-[500px] mb-20">
        {activeTab === 'datasets' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <DatasetCard 
                isPrimary
                title="IBM Telco Customer Churn"
                source="Kaggle / IBM"
                url="https://www.kaggle.com/datasets/blastchar/telco-customer-churn"
                rows="7,043"
                cols="21"
                features="Demographics, Account Information, Core Services, Monthly/Total Charges."
                reason="The gold standard for Churn Analysis portfolios. It offers a perfect balance of categorical and numerical features, and requires exactly the right amount of preprocessing (handling types, encoding) without being overwhelmingly dirty."
              />
            </div>
            <div className="flex flex-col gap-6">
              <DatasetCard 
                title="Cell2Cell Telecom Churn"
                source="Duke University / Kaggle"
                url="https://www.kaggle.com/datasets/jpacse/datasets-for-churn-telecom"
                rows="71,047"
                cols="58"
                features="Extensive usage metrics, dropped calls."
                reason="Excellent if you want to demonstrate advanced feature selection and dimensionality reduction."
              />
              <DatasetCard 
                title="Orange S.A. Telecom Churn"
                source="KDD Cup 2009"
                url="https://www.kdd.org/kdd-cup/view/kdd-cup-2009"
                rows="50,000"
                cols="230"
                features="Anonymized numerical features, sparse."
                reason="Best used if you want to focus heavily on machine learning hyperparameter tuning."
              />
            </div>
          </div>
        )}

        {activeTab === 'code' && (
          <div className="space-y-6 animate-in fade-in duration-500">
             <div className="mb-6 p-5 rounded-2xl bg-white border border-slate-200/60 shadow-sm">
              <p className="text-slate-600 text-sm leading-relaxed font-medium">
                Below is the required Pandas setup code for loading the recommended IBM Telco Dataset. This script loads the data, outputs initial structure mappings, and categorizes the feature space.
              </p>
            </div>
            <CodeSection code={PYTHON_CODE} filename="data_loading.py" />
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="animate-in fade-in duration-500">
            <InsightsPanel />
          </div>
        )}
      </div>
    </div>
  );
}
