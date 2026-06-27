import { useState } from 'react';
import { CodeSection } from './CodeSection';
import { Rocket, LineChart, Code2, FileDigit, Github } from 'lucide-react';

const SURVIVAL_CODE = `import pandas as pd
import matplotlib.pyplot as plt
from lifelines import KaplanMeierFitter
from lifelines.statistics import multivariate_logrank_test

# --- 1. Prepare Data for Survival Analysis ---
# 'tenure' is the time variable (T), 'Churn' is the event observed (E)
T = df['tenure']
E = df['Churn'] 

# --- 2. Kaplan-Meier by Contract Type ---
plt.figure(figsize=(10, 6))
kmf = KaplanMeierFitter()

contract_types = df['Contract'].unique()
for contract in contract_types:
    mask = df['Contract'] == contract
    kmf.fit(T[mask], event_observed=E[mask], label=contract)
    kmf.plot_survival_function(ci_show=True) # ci_show adds 95% confidence intervals

plt.title("Customer Survival Curves by Contract Type (Kaplan-Meier)")
plt.xlabel("Tenure (Months)")
plt.ylabel("Probability of Survival (Retention)")
plt.ylim([0.0, 1.05])
plt.grid(True, alpha=0.3)
plt.show()

# --- 3. Log-Rank Test for Statistical Significance ---
results = multivariate_logrank_test(T, df['Contract'], E)
print("\\n--- Log-Rank Test (Contract Types) ---")
results.print_summary()
print(f"p-value: {results.p_value:.5e}")
print("Interpretation: A p-value near 0 indicates that the difference in survival (retention) curves between contract types is highly statistically significant. Month-to-month customers abandon service exponentially faster than 1- or 2-year contracted users.")

# --- 4. Median Survival Times ---
print("\\n--- Median Survival Times ---")
for contract in contract_types:
    mask = df['Contract'] == contract
    kmf.fit(T[mask], event_observed=E[mask])
    median_time = kmf.median_survival_time_
    print(f"{contract}: {median_time if str(median_time) != 'inf' else 'Has not reached 50% churn'}")

# --- 5. Kaplan-Meier by Internet Service ---
plt.figure(figsize=(10, 6))
services = df['InternetService'].unique()
for service in services:
    mask = df['InternetService'] == service
    kmf.fit(T[mask], event_observed=E[mask], label=service)
    kmf.plot_survival_function()

plt.title("Customer Survival Curves by Internet Service")
plt.xlabel("Tenure (Months)")
plt.ylabel("Probability of Survival")
plt.ylim([0.0, 1.05])
plt.grid(True, alpha=0.3)
plt.show()`;

const STREAMLIT_CODE = `import streamlit as st
import pandas as pd
import joblib
import plotly.graph_objects as go

# --- 1. Config ---
st.set_page_config(page_title="Telecom Churn Risk Analyzer", page_icon="📶", layout="wide")
st.title("📶 Telecom Churn Risk Analyzer")
st.markdown("Instantly evaluate customer attrition risk based on real-time demographic and service profiles.")

# --- 2. Load Model & Preprocessor ---
@st.cache_resource
def load_pipeline():
    model = joblib.load('models/churn_model.pkl') # XGBoost Best Model
    preprocessor = joblib.load('models/preprocessor.pkl') # StandardScaler + OHE
    return model, preprocessor

model, preprocessor = load_pipeline()

# --- 3. Sidebar User Inputs ---
st.sidebar.header("Customer Profile")
tenure = st.sidebar.slider("Tenure (Months)", 0, 72, 12)
monthly_charges = st.sidebar.number_input("Monthly Charges ($)", min_value=15.0, max_value=120.0, value=70.0)
contract = st.sidebar.selectbox("Contract Type", ["Month-to-month", "One year", "Two year"])
internet = st.sidebar.selectbox("Internet Service", ["Fiber optic", "DSL", "No"])
payment = st.sidebar.selectbox("Payment Method", ["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"])

st.sidebar.subheader("Add-on Services")
paperless = st.sidebar.radio("Paperless Billing", ["Yes", "No"])
senior = st.sidebar.checkbox("Senior Citizen (1 = Yes, 0 = No)", value=False)
tech_support = st.sidebar.checkbox("Tech Support", value=False)
online_security = st.sidebar.checkbox("Online Security", value=False)

# --- 4. Prediction Engine ---
if st.sidebar.button("Analyze Customer Risk", use_container_width=True):
    # Construct DataFrame from inputs
    input_data = pd.DataFrame({
        'tenure': [tenure],
        'MonthlyCharges': [monthly_charges],
        'Contract': [contract],
        'InternetService': [internet],
        'PaymentMethod': [payment],
        'PaperlessBilling': [paperless],
        'SeniorCitizen': [1 if senior else 0],
        'TechSupport': ['Yes' if tech_support else 'No'],
        'OnlineSecurity': ['Yes' if online_security else 'No'],
        # Dummy fill for variables not dynamically linked in this basic demo, but needed by pipeline
        'TotalCharges': [tenure * monthly_charges],
        'gender': ['Male'], 'Partner': ['No'], 'Dependents': ['No'],
        'PhoneService': ['Yes'], 'MultipleLines': ['No'],
        'OnlineBackup': ['No'], 'DeviceProtection': ['No'],
        'StreamingTV': ['No'], 'StreamingMovies': ['No']
    })
    
    # Preprocess & Predict
    X_processed = preprocessor.transform(input_data)
    churn_prob = model.predict_proba(X_processed)[0][1]
    
    # --- 5. Visualization Panel ---
    col1, col2 = st.columns([1, 1])
    
    with col1:
        st.subheader("Risk Assessment")
        # Gauge Chart
        fig = go.Figure(go.Indicator(
            mode = "gauge+number",
            value = churn_prob * 100,
            domain = {'x': [0, 1], 'y': [0, 1]},
            title = {'text': "Churn Probability (%)", 'font': {'size': 24}},
            gauge = {
                'axis': {'range': [None, 100], 'tickwidth': 1, 'tickcolor': "darkblue"},
                'bar': {'color': "rgba(0,0,0,0)"},
                'bgcolor': "white",
                'borderwidth': 2,
                'bordercolor': "gray",
                'steps': [
                    {'range': [0, 30], 'color': "#2ecc71"}, # Low - Green
                    {'range': [30, 60], 'color': "#f1c40f"}, # Med - Yellow
                    {'range': [60, 100], 'color': "#e74c3c"} # High - Red
                ],
                'threshold': {
                    'line': {'color': "black", 'width': 4},
                    'thickness': 0.75,
                    'value': churn_prob * 100
                }
            }
        ))
        fig.update_layout(height=350)
        st.plotly_chart(fig, use_container_width=True)
        
        # Risk Badge
        if churn_prob < 0.3:
            st.success("🟢 LOW RISK: Customer exhibits stable retention characteristics.")
        elif churn_prob < 0.6:
            st.warning("🟡 MEDIUM RISK: Monitor customer. Vulnerable to competitor offers.")
        else:
            st.error("🔴 HIGH RISK: Intervention required immediately.")

    with col2:
        st.subheader("Primary Risk Drivers")
        st.write("Comparing this profile against the global churn baseline:")
        if contract == "Month-to-month":
            st.error("⚠️ The Month-to-Month contract is the leading indicator of flight risk globally.")
        if internet == "Fiber optic":
            st.warning("⚠️ Fiber Optic users suffer historically higher churn rates (Pricing/Reliability friction).")
        if not tech_support:
            st.info("💡 Lacking Tech Support reduces overall service stickiness.")
        if tenure < 12:
            st.error("⚠️ Customer is in the high-danger Year-1 onboarding window.")
`;

const EDA_REPORT_CODE = `# This script automatically profiles the raw Telco dataset and generates shareable HTML artifacts.
import pandas as pd

# Load raw dataset
df = pd.read_csv("clean_telco.csv")

# ==========================================
# 1. Sweetviz Comparative Profiling
# ==========================================
import sweetviz as sv

print("Generating Sweetviz Comparison Report...")
# Compare explicitly retained vs churned profiles
report_sv = sv.compare(
    source=[df[df['Churn'] == 0], "Retained (0)"], 
    compare=[df[df['Churn'] == 1], "Churned (1)"],
    target_feat=None # Already separating by target
)
report_sv.show_html("reports/telco_sweetviz_report.html", open_browser=False)
print("-> Saved: reports/telco_sweetviz_report.html")

# ==========================================
# 2. YData-Profiling Extensive EDA
# ==========================================
from ydata_profiling import ProfileReport

print("Generating YData-Profiling Exact Report...")
# Generates deep interactions, missing value matrices, and correlation structures
profile = ProfileReport(df, title="Telco Churn Dataset Profiling", explorative=True)
profile.to_file("reports/telco_profile_report.html")
print("-> Saved: reports/telco_profile_report.html")

"""
INSTRUCTIONS FOR PORTFOLIO INCLUSION:
- Commit both HTML files (telco_sweetviz_report.html, telco_profile_report.html) to your repository.
- Use a service like 'htmlpreview.github.io' to link these HTML files directly in your README so recruiters can view them live without cloning the repo.
- These tools demonstrate an understanding of automated pipeline generation, saving hundreds of hours of manual matplotlib scripting.
"""
`;

const REPO_DOCS = `**Project Directory Architecture:**
\`\`\`text
telecom-churn-analysis/
│
├── data/                  # Immutable data stores
│   ├── raw/               # Original Telco-Customer-Churn.csv
│   └── processed/         # Cleaned/Encoded datasets for modeling
│
├── notebooks/             # Order of execution notebooks
│   ├── 01_EDA.ipynb
│   ├── 02_preprocessing.ipynb
│   ├── 03_modeling_and_xai.ipynb
│   ├── 04_dashboarding.ipynb
│   ├── 05_advanced_analytics.ipynb
│
├── src/                   # Helper functions / Python modules
│   ├── data_cleaner.py
│   └── evaluate_models.py
│
├── models/                # Serialized model artifacts
│   ├── churn_model.pkl
│   └── preprocessor.pkl
│
├── dashboard/             # Plotly Dash assets
│   ├── app.py 
│   └── requirements.txt
│
├── app/                   # Streamlit Cloud deployment assets
│   └── streamlit_app.py
│
├── reports/               # Automated EDA / Executive summaries
│   ├── telco_sweetviz_report.html
│   ├── telco_profile_report.html
│
├── .gitignore
├── requirements.txt
└── README.md
\`\`\`

---

**Professional \`.gitignore\` Format:**
\`\`\`text
# Byte-compiled / optimized / DLL files
__pycache__/
*.py[cod]

# C extensions
*.so

# Environment
.env
.venv
env/
venv/

# Jupyter Notebook
.ipynb_checkpoints

# OS generated files
.DS_Store
Thumbs.db
\`\`\`

---

**Repository Topics/Tags:**
\`\`\`text
machine-learning, churn-prediction, xgboost, streamlit, data-visualization, predictive-analytics, customer-success
\`\`\`

**Short Repo Description (160 chars):**
"End-to-End Telecom Churn Analysis Pipeline. Features XGBoost prediction models, SHAP explainability, automated EDA generation, and a live Streamlit Web App."`;

export function Stage8() {
  const [activeTab, setActiveTab] = useState<'survival' | 'streamlit' | 'eda' | 'repo'>('survival');

  return (
    <div className="animate-in fade-in duration-500 relative">
      <header className="mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-semibold mb-4 tracking-wide uppercase shadow-sm">
          Phase 08
        </div>
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4">
          Portfolio Differentiators
        </h2>
        <p className="text-slate-500 text-base md:text-lg leading-relaxed max-w-2xl font-light">
          Graduate-level techniques and production integrations designed specifically to elevate your placement portfolio from "class project" to "industry standard."
        </p>
      </header>

      <div className="flex gap-2 border-b border-slate-200/60 mb-8 overflow-x-auto pb-4">
        {[
          { id: 'survival', label: 'Survival Analysis', icon: LineChart },
          { id: 'streamlit', label: 'Live Streamlit App', icon: Rocket },
          { id: 'eda', label: 'Automated EDA', icon: FileDigit },
          { id: 'repo', label: 'GitHub Architecture', icon: Github }
        ].map(tab => {
          const Icon = tab.icon;
          return (
             <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-2.5 flex items-center gap-2 text-sm font-medium whitespace-nowrap transition-all rounded-xl ${
                activeTab === tab.id 
                  ? 'bg-white text-blue-600 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-200/60 font-semibold' 
                  : 'bg-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      <div className="min-h-[500px] mb-20">
        
        {activeTab === 'survival' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="mb-6 p-5 rounded-2xl bg-white border border-slate-200/60 shadow-sm flex items-start gap-4">
              <div className="p-2 bg-blue-50 rounded-lg shrink-0">
                <LineChart className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-slate-600 text-sm leading-relaxed font-medium pt-1">
                <strong className="text-slate-900 block mb-1 uppercase text-xs tracking-wider">Kaplan-Meier Survival Curves</strong>
                A sophisticated statistical technique heavily utilized in healthcare and actuarial sciences. By mapping customer retention using true time-to-event equations, you immediately demonstrate advanced mathematical maturity beyond standard classification loops.
              </p>
            </div>
            <CodeSection code={SURVIVAL_CODE} filename="kaplan_meier_analysis.ipynb" />
          </div>
        )}

        {activeTab === 'streamlit' && (
          <div className="space-y-12 animate-in fade-in duration-500">
             <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                 <div className="lg:col-span-2 space-y-6">
                    <div className="p-8 rounded-[2rem] bg-gradient-to-br from-[#FF4B4B]/10 to-[#FF4B4B]/5 border border-[#FF4B4B]/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] h-fit">
                        <div className="w-12 h-12 rounded-xl bg-white border border-[#FF4B4B]/20 flex items-center justify-center mb-6 shadow-sm">
                            <Rocket className="w-6 h-6 text-[#FF4B4B]" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-4">Streamlit Cloud Deployment</h3>
                        <p className="text-slate-600 text-sm leading-relaxed font-medium mb-6">
                            Data science without deployment is just theory. This code converts the XGBoost artifact into an interactive, live-hosted web application that recruiters and technical managers can directly interact with via an open URL.
                        </p>
                        <div className="bg-white rounded-xl p-5 border border-slate-200">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Features Included</p>
                            <ul className="space-y-2">
                               <li className="text-sm font-medium text-slate-700 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#FF4B4B]"></span> Dynamic inference pipelines</li>
                               <li className="text-sm font-medium text-slate-700 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#FF4B4B]"></span> Plotly animated risk gauges</li>
                               <li className="text-sm font-medium text-slate-700 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#FF4B4B]"></span> Automated action-mapping rules</li>
                            </ul>
                        </div>
                    </div>
                 </div>
                 <div className="lg:col-span-3">
                     <CodeSection code={STREAMLIT_CODE} filename="streamlit_app.py" />
                 </div>
             </div>

             {/* Deployment Guide */}
             <div className="rounded-[2rem] bg-white border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                    <Rocket className="w-5 h-5 text-slate-700" />
                    <h3 className="font-bold text-slate-900">Streamlit Cloud Zero-Cost Deployment Guide</h3>
                </div>
                <div className="p-8 space-y-8">
                    <p className="text-slate-600 text-sm leading-relaxed max-w-3xl">
                        To differentiate your portfolio, the app must be live. Follow these exact steps to deploy the dashboard for free on Streamlit Cloud so recruiters can interact with your model instantly.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <ol className="space-y-6">
                            <li className="flex gap-4">
                                <span className="w-7 h-7 shrink-0 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs ring-4 ring-white shadow-sm mt-0.5">1</span>
                                <div>
                                    <h4 className="font-semibold text-slate-900 text-sm mb-1">GitHub Prep</h4>
                                    <p className="text-sm text-slate-600">Ensure <code className="bg-slate-100 px-1 py-0.5 rounded text-xs text-slate-800">app.py</code> and <code className="bg-slate-100 px-1 py-0.5 rounded text-xs text-slate-800">requirements.txt</code> are in your repo's root or a specific folder. Commit your <code className="bg-slate-100 px-1 py-0.5 rounded text-xs text-slate-800">.pkl</code> model files via Git LFS or direct commit if under 50MB.</p>
                                </div>
                            </li>
                            <li className="flex gap-4">
                                <span className="w-7 h-7 shrink-0 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs ring-4 ring-white shadow-sm mt-0.5">2</span>
                                <div>
                                    <h4 className="font-semibold text-slate-900 text-sm mb-1">Streamlit Account</h4>
                                    <p className="text-sm text-slate-600">Go to <a href="https://share.streamlit.io" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">share.streamlit.io</a> and sign in with your GitHub account.</p>
                                </div>
                            </li>
                            <li className="flex gap-4">
                                <span className="w-7 h-7 shrink-0 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs ring-4 ring-white shadow-sm mt-0.5">3</span>
                                <div>
                                    <h4 className="font-semibold text-slate-900 text-sm mb-1">Deploy App</h4>
                                    <p className="text-sm text-slate-600">Click <strong>"New app"</strong>. Select your repository, branch, and strictly point the "Main file path" to your <code className="bg-slate-100 px-1 py-0.5 rounded text-xs text-slate-800">app.py</code> (e.g., <code className="bg-slate-100 px-1 py-0.5 rounded text-xs text-slate-800">dashboard/app.py</code>).</p>
                                </div>
                            </li>
                            <li className="flex gap-4">
                                <span className="w-7 h-7 shrink-0 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs ring-4 ring-white shadow-sm mt-0.5">4</span>
                                <div>
                                    <h4 className="font-semibold text-slate-900 text-sm mb-1">Advanced Settings (Secrets)</h4>
                                    <p className="text-sm text-slate-600">If your app eventually uses APIs (like OpenAI for chat), click "Advanced settings" before deploying and paste them into the <strong>Secrets</strong> toml block.</p>
                                </div>
                            </li>
                        </ol>

                        <div className="space-y-6">
                            <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 shadow-inner">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                    <FileDigit className="w-4 h-4" /> requirements.txt
                                </h4>
                                <pre className="text-sm text-green-400 font-mono leading-relaxed">
{`streamlit>=1.35.0
pandas>=2.2.0,<3.0.0
scikit-learn>=1.5.0,<2.0.0
xgboost>=2.0.0
plotly>=5.20.0
joblib>=1.3.0
shap>=0.45.0
imbalanced-learn>=0.12.0
lifelines>=0.29.0`}
                                </pre>
                            </div>

                            <div className="bg-red-50 border border-red-100 rounded-xl p-5">
                                <h4 className="text-sm font-bold text-red-900 mb-2">Common Deployment Crashes</h4>
                                <ul className="text-sm text-red-800 space-y-2 list-disc pl-4 marker:text-red-300">
                                    <li><strong>ModuleNotFoundError:</strong> You forgot to include a library (like <code className="font-mono text-xs bg-red-100 px-1 py-0.5">xgboost</code>) in your <code className="font-mono text-xs bg-red-100 px-1 py-0.5">requirements.txt</code>.</li>
                                    <li><strong>FileNotFoundError:</strong> Ensure the path to <code className="font-mono text-xs bg-red-100 px-1 py-0.5">churn_model.pkl</code> in your script is relative to the repo root, not your local machine.</li>
                                    <li><strong>Scikit-Learn Version Mismatch:</strong> If deployed on a different sklearn version than used to train, joblib might fail to load the scaler. Lock versions exactly as shown above.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
             </div>
          </div>
        )}

        {activeTab === 'eda' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="mb-6 p-5 rounded-2xl bg-white border border-slate-200/60 shadow-sm flex items-start gap-4">
              <div className="p-2 bg-blue-50 rounded-lg shrink-0">
                <FileDigit className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-slate-600 text-sm leading-relaxed font-medium pt-1">
                <strong className="text-slate-900 block mb-1 uppercase text-xs tracking-wider">Automated Intelligence Generation</strong>
                While custom Matplotlib charts are necessary for storytelling, professional data teams use tools like Sweetviz and YData-Profiling to establish a vast, automated baseline. This snippet generates complete, exhaustive HTML EDA dashboards instantly.
              </p>
            </div>
            <CodeSection code={EDA_REPORT_CODE} filename="generate_html_eda.py" />
          </div>
        )}

        {activeTab === 'repo' && (
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-500">
             
             <div className="rounded-[2rem] bg-white border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                    <Github className="w-5 h-5 text-slate-700" />
                    <h3 className="font-bold text-slate-900">Repository Structure</h3>
                </div>
                <div className="p-6 font-mono text-xs text-slate-600 overflow-x-auto whitespace-pre-wrap">
                    {REPO_DOCS}
                </div>
             </div>

             <div className="space-y-6">
                <div className="rounded-[2rem] bg-slate-900 border border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.1)] p-8 text-white relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-[40px] rounded-full pointer-events-none"></div>
                   <h3 className="text-xl font-bold mb-4 relative z-10">The README Blueprint</h3>
                   <p className="text-slate-400 text-sm leading-relaxed mb-6 relative z-10">
                       A messy repo kills a great project. Organize your README.md with intense precision.
                   </p>
                   <ul className="space-y-4 relative z-10">
                       <li className="flex gap-3">
                           <span className="w-5 h-5 rounded bg-white/10 text-white flex items-center justify-center font-bold text-xs shrink-0">1</span>
                           <p className="text-sm text-slate-300"><strong className="text-white block mb-0.5">The Banner & Links</strong> Put the live Streamlit URL at the absolute top alongside status badges.</p>
                       </li>
                       <li className="flex gap-3">
                           <span className="w-5 h-5 rounded bg-white/10 text-white flex items-center justify-center font-bold text-xs shrink-0">2</span>
                           <p className="text-sm text-slate-300"><strong className="text-white block mb-0.5">Business Statement</strong> Summarize the $2.1M MRR risk discovery from Stage 5.</p>
                       </li>
                       <li className="flex gap-3">
                           <span className="w-5 h-5 rounded bg-white/10 text-white flex items-center justify-center font-bold text-xs shrink-0">3</span>
                           <p className="text-sm text-slate-300"><strong className="text-white block mb-0.5">Visual Proof</strong> Embed 1 animated GIF of your Plotly Dashboard, and 1 static image of your SHAP Waterfall output.</p>
                       </li>
                       <li className="flex gap-3">
                           <span className="w-5 h-5 rounded bg-white/10 text-white flex items-center justify-center font-bold text-xs shrink-0">4</span>
                           <p className="text-sm text-slate-300"><strong className="text-white block mb-0.5">Installation</strong> Provide bulletproof <code className="bg-white/10 px-1 py-0.5 rounded textxs font-mono">pip install -r requirements.txt</code> instructions.</p>
                       </li>
                   </ul>
                </div>
             </div>

           </div>
        )}

      </div>
    </div>
  );
}
