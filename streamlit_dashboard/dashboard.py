"""
Telecom Customer Churn Intelligence Hub — Streamlit Dashboard
=============================================================
Best-in-class, fully interactive analytics dashboard for the IBM Telco Churn dataset.

Standalone file — does NOT touch any React/Vite portfolio files.

Run with:
    cd streamlit_dashboard
    pip install -r requirements.txt
    streamlit run dashboard.py

Data priority: uploaded CSV → IBM GitHub (auto-download) → synthetic fallback
All 7 pages work fully offline with the synthetic dataset.
"""

import warnings
warnings.filterwarnings("ignore")

import io
import numpy as np
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st
from sklearn.cluster import KMeans
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    confusion_matrix,
    f1_score,
    precision_recall_curve,
    precision_score,
    recall_score,
    roc_auc_score,
    roc_curve,
    classification_report,
)
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler

# ── Optional heavy dependencies ───────────────────────────────────────────────
try:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    MATPLOTLIB_OK = True
except ImportError:
    MATPLOTLIB_OK = False

try:
    import shap
    SHAP_OK = True
except ImportError:
    SHAP_OK = False

try:
    from xgboost import XGBClassifier
    XGB_OK = True
except ImportError:
    XGB_OK = False

try:
    from lifelines import KaplanMeierFitter
    LIFELINES_OK = True
except ImportError:
    LIFELINES_OK = False

# ═══════════════════════════════════════════════════════════════════════════════
#  PAGE CONFIG & GLOBAL CSS
# ═══════════════════════════════════════════════════════════════════════════════

st.set_page_config(
    page_title="Telecom Churn Intelligence Hub",
    page_icon="📡",
    layout="wide",
    initial_sidebar_state="expanded",
)

st.markdown("""
<style>
/* ── Globals ─────────────────────────────────── */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
html, body, [data-testid="stAppViewContainer"], [data-testid="stApp"] {
    font-family: 'Inter', sans-serif !important;
}

/* ── Sidebar toggle — EXPAND button (sidebar closed, left edge) ── */
[data-testid="stSidebarCollapsedControl"],
[data-testid="collapsedControl"],
button[data-testid="stSidebarCollapsedControl"],
div[class*="collapsedControl"] {
    background-color: #ffffff !important;
    border-radius: 0 12px 12px 0 !important;
    border: 2px solid #ffffff !important;
    border-left: none !important;
    box-shadow: 4px 0 24px rgba(255,255,255,0.45) !important;
    opacity: 1 !important;
    visibility: visible !important;
    z-index: 999999 !important;
}
[data-testid="stSidebarCollapsedControl"] svg,
[data-testid="collapsedControl"] svg,
div[class*="collapsedControl"] svg {
    color: #0a0b1e !important;
    fill: #0a0b1e !important;
    stroke: #0a0b1e !important;
    stroke-width: 2px !important;
    opacity: 1 !important;
}

/* ── Sidebar toggle — COLLAPSE button (sidebar open, inside sidebar) ── */
[data-testid="stSidebar"] button[kind="header"],
[data-testid="stSidebar"] [data-testid="stSidebarNavCollapseButton"],
[data-testid="stSidebarContent"] > div:first-child button,
[data-testid="stSidebar"] > div > div > div > button,
[data-testid="stSidebar"] button:first-of-type {
    background: rgba(255,255,255,0.18) !important;
    border: 1.5px solid rgba(255,255,255,0.5) !important;
    border-radius: 10px !important;
    color: #ffffff !important;
    opacity: 1 !important;
    visibility: visible !important;
    padding: 6px !important;
}
[data-testid="stSidebar"] button[kind="header"] svg,
[data-testid="stSidebarContent"] > div:first-child button svg,
[data-testid="stSidebar"] > div > div > div > button svg,
[data-testid="stSidebar"] button:first-of-type svg {
    color: #ffffff !important;
    fill: #ffffff !important;
    stroke: #ffffff !important;
    stroke-width: 2px !important;
    width: 18px !important;
    height: 18px !important;
    opacity: 1 !important;
}
[data-testid="stSidebarNavItems"] { display: none; }

/* ── Sidebar — deep violet-dark ──────────────── */
[data-testid="stSidebar"] {
    background: linear-gradient(160deg,#06061a 0%,#0b0926 55%,#130e38 100%) !important;
    border-right: 1px solid rgba(139,92,246,0.28) !important;
    box-shadow: 4px 0 48px rgba(139,92,246,0.12) !important;
}
[data-testid="stSidebar"] * { color: #c4b5fd !important; }
[data-testid="stSidebar"] h1,
[data-testid="stSidebar"] h2,
[data-testid="stSidebar"] h3 { color: #fff !important; font-weight: 800 !important; }

/* ── Hide "nav" widget label (Streamlit 1.35+) ── */
[data-testid="stSidebar"] [data-testid="stWidgetLabel"],
[data-testid="stSidebar"] .stRadio > label {
    display: none !important;
    height: 0 !important;
    overflow: hidden !important;
    margin: 0 !important;
    padding: 0 !important;
}

/* ── Hide the radio circle dot (role-based) ──── */
[data-testid="stSidebar"] .stRadio [role="radio"] {
    display: none !important;
}

/* ── Nav items as premium pills ──────────────── */
[data-testid="stSidebar"] .stRadio [role="radiogroup"] {
    display: flex !important;
    flex-direction: column !important;
    gap: 3px !important;
    padding: 0 4px !important;
}
[data-testid="stSidebar"] .stRadio label {
    display: flex !important;
    align-items: center !important;
    width: 100% !important;
    padding: 11px 16px !important;
    border-radius: 12px !important;
    border: 1px solid transparent !important;
    transition: all 0.22s ease !important;
    cursor: pointer !important;
    margin: 0 !important;
}
[data-testid="stSidebar"] .stRadio label:hover {
    background: rgba(139,92,246,0.18) !important;
    border-color: rgba(139,92,246,0.35) !important;
    transform: translateX(3px) !important;
}
/* Active nav item — uses aria-checked on the hidden role=radio element */
[data-testid="stSidebar"] .stRadio label:has([aria-checked="true"]) {
    background: linear-gradient(135deg,
        rgba(124,58,237,0.38) 0%,
        rgba(79,70,229,0.28) 100%) !important;
    border-color: rgba(139,92,246,0.6) !important;
    box-shadow: 0 4px 18px rgba(124,58,237,0.25),
                inset 0 1px 0 rgba(255,255,255,0.07) !important;
    transform: translateX(0) !important;
}
/* Nav text — bright and readable */
[data-testid="stSidebar"] .stRadio label p,
[data-testid="stSidebar"] .stRadio label span {
    font-size: 13px !important;
    font-weight: 600 !important;
    color: #b0a4e0 !important;
    margin: 0 !important;
    line-height: 1.3 !important;
}
[data-testid="stSidebar"] .stRadio label:has([aria-checked="true"]) p,
[data-testid="stSidebar"] .stRadio label:has([aria-checked="true"]) span {
    color: #ffffff !important;
    font-weight: 700 !important;
}
[data-testid="stSidebar"] .stRadio label:hover p,
[data-testid="stSidebar"] .stRadio label:hover span {
    color: #d4c8ff !important;
}

/* ── Filter section ──────────────────────────── */
[data-testid="stSidebar"] .stMultiSelect [data-baseweb="select"] {
    background: rgba(139,92,246,0.08) !important;
    border: 1px solid rgba(139,92,246,0.3) !important;
    border-radius: 10px !important;
}
[data-testid="stSidebar"] .stMultiSelect [data-baseweb="tag"] {
    background: rgba(139,92,246,0.35) !important;
    border-radius: 6px !important;
}
[data-testid="stSidebar"] .stToggle span { background: rgba(139,92,246,0.5) !important; }

/* only style non-radio markdown paragraphs */
[data-testid="stSidebar"] [data-testid="stMarkdownContainer"]:not(.stRadio *) p {
    font-size: 11px !important; color: #6060a0 !important;
}

/* ── Main content ────────────────────────────── */
.block-container { padding: 1.5rem 2rem 3rem !important; max-width: 1440px; }

/* ── KPI Cards — glassmorphism ───────────────── */
.kpi-card {
    background: linear-gradient(145deg,rgba(28,24,72,0.82) 0%,rgba(18,16,52,0.9) 100%);
    backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
    border-radius: 20px; padding: 22px 24px;
    border: 1px solid rgba(139,92,246,0.28);
    box-shadow: 0 8px 32px rgba(0,0,0,0.55),
                inset 0 1px 0 rgba(255,255,255,0.05);
    height: 100%;
    transition: transform 0.22s ease, box-shadow 0.22s ease;
}
.kpi-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 18px 52px rgba(139,92,246,0.28),
                inset 0 1px 0 rgba(255,255,255,0.07);
}
.kpi-card.alert   {
    border-left: 3px solid #fb7185;
    box-shadow: 0 8px 32px rgba(251,113,133,0.22), inset 0 1px 0 rgba(255,255,255,0.05);
}
.kpi-card.success {
    border-left: 3px solid #34d399;
    box-shadow: 0 8px 32px rgba(52,211,153,0.22), inset 0 1px 0 rgba(255,255,255,0.05);
}
.kpi-card.info    {
    border-left: 3px solid #818cf8;
    box-shadow: 0 8px 32px rgba(129,140,248,0.22), inset 0 1px 0 rgba(255,255,255,0.05);
}
.kpi-card.amber   {
    border-left: 3px solid #fbbf24;
    box-shadow: 0 8px 32px rgba(251,191,36,0.22), inset 0 1px 0 rgba(255,255,255,0.05);
}
.kpi-label {
    font-size: 10px; font-weight: 700; color: #6060a0;
    text-transform: uppercase; letter-spacing: 0.12em; margin-bottom: 10px;
}
.kpi-value { font-size: 34px; font-weight: 900; color: #f0efff; line-height: 1.05; }
.kpi-sub   { font-size: 11px; color: #50508a; margin-top: 9px; font-weight: 500; }

/* ── Section titles — gradient text ──────────── */
.section-title {
    font-size: 18px; font-weight: 800;
    background: linear-gradient(90deg,#a78bfa 0%,#38bdf8 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    background-clip: text; color: transparent;
    margin: 34px 0 18px; padding-left: 16px;
    border-left: 3px solid #8b5cf6; line-height: 1.3;
}
.page-title {
    font-size: 38px; font-weight: 900; letter-spacing: -0.03em;
    background: linear-gradient(135deg,#c4b5fd 0%,#67e8f9 60%,#a5f3fc 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    background-clip: text; color: transparent; margin-bottom: 6px;
}
.page-subtitle { font-size: 14px; color: #58588a; margin-bottom: 28px; font-weight: 400; }

/* ── Insight box ─────────────────────────────── */
.insight-box {
    background: linear-gradient(135deg,rgba(139,92,246,0.1) 0%,rgba(34,211,238,0.06) 100%);
    border: 1px solid rgba(139,92,246,0.32); border-radius: 14px;
    padding: 16px 20px; margin-bottom: 18px;
    box-shadow: 0 4px 24px rgba(139,92,246,0.1), inset 0 1px 0 rgba(255,255,255,0.04);
}
.insight-box p { font-size: 13px; color: #c4b5fd; font-weight: 500; margin: 0; line-height: 1.75; }

/* ── Tabs ────────────────────────────────────── */
.stTabs [data-baseweb="tab-list"] {
    background: rgba(18,16,50,0.88) !important;
    border-radius: 12px !important; padding: 4px !important; gap: 4px !important;
    border: 1px solid rgba(139,92,246,0.22) !important;
}
.stTabs [data-baseweb="tab"] {
    color: #6060a0 !important; border-radius: 9px !important;
    font-weight: 600; font-size: 13px; padding: 8px 18px !important;
    transition: all 0.2s ease;
}
.stTabs [aria-selected="true"] {
    background: linear-gradient(135deg,#7c3aed,#4f46e5) !important;
    color: #fff !important;
    box-shadow: 0 4px 18px rgba(124,58,237,0.45) !important;
}

/* ── Streamlit chrome ────────────────────────── */
#MainMenu, footer, header { visibility: hidden; }
.stPlotlyChart { border-radius: 16px; overflow: hidden; }
div[data-testid="column"] { gap: 0; }
.stDataFrame { border-radius: 12px !important; overflow: hidden; }

/* ── Keyframe animations ─────────────────────── */
@keyframes gradientFlow {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
}
@keyframes shimmerSlide {
    0%   { transform: translateX(-120%); }
    100% { transform: translateX(500%); }
}
@keyframes sidebarPulse {
    0%,100% { opacity: 0.6; }
    50%      { opacity: 1; }
}
@keyframes dotBlink {
    0%,100% { opacity: 1; transform: scale(1); }
    50%      { opacity: 0.4; transform: scale(0.75); }
}

/* Animated gradient on page title */
.page-title {
    background-size: 400% 400% !important;
    animation: gradientFlow 8s ease infinite !important;
}

/* KPI card shimmer sweep */
.kpi-card { position: relative; overflow: hidden; }
.kpi-card::after {
    content: '';
    position: absolute; top: 0; left: 0;
    width: 28%; height: 100%;
    background: linear-gradient(90deg,
        transparent,
        rgba(255,255,255,0.04),
        transparent);
    animation: shimmerSlide 5s ease-in-out infinite;
    pointer-events: none;
}

/* Live status dot in sidebar */
.live-dot {
    display: inline-block; width: 7px; height: 7px;
    background: #34d399; border-radius: 50%;
    animation: dotBlink 2s ease-in-out infinite;
    margin-right: 5px;
}
/* Gradient divider */
.g-divider {
    height: 1px; border: none;
    background: linear-gradient(90deg,
        transparent, rgba(139,92,246,0.5), rgba(34,211,238,0.3), transparent);
    margin: 16px 0;
}
</style>
""", unsafe_allow_html=True)


# ═══════════════════════════════════════════════════════════════════════════════
#  DATA LOADING & ENRICHMENT
# ═══════════════════════════════════════════════════════════════════════════════

@st.cache_data(show_spinner=False)
def _synthetic_telco(n: int = 7043, seed: int = 42) -> pd.DataFrame:
    """Reproduce IBM Telco statistical profile without any real data."""
    rng = np.random.default_rng(seed)
    tenure  = rng.integers(0, 73, n)
    monthly = np.round(rng.uniform(18, 119, n), 2)
    contract = rng.choice(["Month-to-month","One year","Two year"], n, p=[0.55,0.21,0.24])
    internet = rng.choice(["DSL","Fiber optic","No"], n, p=[0.34,0.44,0.22])
    payment  = rng.choice(
        ["Electronic check","Mailed check","Bank transfer (automatic)","Credit card (automatic)"],
        n, p=[0.34,0.23,0.22,0.21])
    gender   = rng.choice(["Male","Female"], n)
    senior   = rng.choice([0,1], n, p=[0.84,0.16]).astype(int)
    partner  = rng.choice(["Yes","No"], n)
    deps     = rng.choice(["Yes","No"], n)
    phone    = rng.choice(["Yes","No"], n, p=[0.91,0.09])
    no_inet  = internet == "No"

    def inet_svc():
        out = rng.choice(["Yes","No"], n)
        out[no_inet] = "No internet service"
        return out

    tech_sup   = inet_svc(); online_sec = inet_svc()
    online_bk  = inet_svc(); dev_prot   = inet_svc()
    stream_tv  = inet_svc(); stream_mv  = inet_svc()
    paperless  = rng.choice(["Yes","No"], n, p=[0.59,0.41])
    multi      = np.where(phone=="No","No phone service",rng.choice(["Yes","No"],n))
    total      = np.where(tenure==0, 0.0,
                          np.round(tenure * monthly * rng.uniform(0.97, 1.03, n), 2))

    logit = (
        -1.3
        + np.where(contract == "Month-to-month", 1.7, 0)
        + np.where(contract == "One year",       0.4, 0)
        + np.where(internet == "Fiber optic",    0.9, 0)
        + np.where(payment  == "Electronic check", 0.75, 0)
        + np.where(senior   == 1, 0.35, 0)
        - 0.055 * tenure
        + 0.012 * monthly
        + np.where(tech_sup == "No", 0.5, 0)
        + rng.normal(0, 0.45, n)
    )
    prob  = 1 / (1 + np.exp(-logit))
    churn = np.where(rng.random(n) < prob, "Yes", "No")

    return pd.DataFrame({
        "customerID":    [f"CUST-{i:05d}" for i in range(1, n+1)],
        "gender":        gender,   "SeniorCitizen": senior,
        "Partner":       partner,  "Dependents":    deps,
        "tenure":        tenure,   "PhoneService":  phone,
        "MultipleLines": multi,    "InternetService": internet,
        "OnlineSecurity": online_sec, "OnlineBackup":  online_bk,
        "DeviceProtection": dev_prot, "TechSupport":   tech_sup,
        "StreamingTV":   stream_tv, "StreamingMovies": stream_mv,
        "Contract":      contract, "PaperlessBilling": paperless,
        "PaymentMethod": payment,  "MonthlyCharges": monthly,
        "TotalCharges":  total,    "Churn":          churn,
    })


@st.cache_data(show_spinner=False)
def _load_raw(file_key: str, file_data: bytes | None) -> tuple[pd.DataFrame, str]:
    if file_data is not None:
        df = pd.read_csv(io.BytesIO(file_data))
        source = "uploaded CSV"
    else:
        try:
            url = ("https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d"
                   "/master/data/Telco-Customer-Churn.csv")
            df = pd.read_csv(url)
            source = "IBM GitHub"
        except Exception:
            df = _synthetic_telco()
            source = "synthetic (7 043 rows)"

    df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce").fillna(0)
    return df, source


def _enrich(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["Churn_Num"] = (df["Churn"] == "Yes").astype(int)
    conds   = [df["tenure"] <= 12, (df["tenure"] > 12) & (df["tenure"] <= 36), df["tenure"] > 36]
    choices = ["Early (0-12m)", "Mid (13-36m)", "Loyal (37m+)"]
    df["Tenure_Segment"] = np.select(conds, choices, default="Unknown")

    risk = np.zeros(len(df), dtype=int)
    risk += np.where(df["Contract"]       == "Month-to-month",   3, 0)
    risk += np.where(df["InternetService"] == "Fiber optic",      2, 0)
    risk += np.where(df["PaymentMethod"]   == "Electronic check", 2, 0)
    risk += np.where(df["tenure"]          <= 12,                 2, 0)
    risk += np.where(df["MonthlyCharges"]  > 70,                  1, 0)
    if "TechSupport" in df.columns:
        risk += np.where(df["TechSupport"] == "No", 1, 0)
    df["Risk_Score"] = risk
    return df


@st.cache_data(show_spinner=False)
def _preprocess_ml(df_json: str) -> tuple:
    df = pd.read_json(io.StringIO(df_json))
    drop = ["customerID","Churn","Tenure_Segment","Risk_Score","Churn_Num"]
    X    = df.drop(columns=[c for c in drop if c in df.columns]).copy()
    bin_cols  = [c for c in X.columns if X[c].dtype == object and X[c].nunique() == 2]
    multi_cols = [c for c in X.columns if X[c].dtype == object and X[c].nunique() > 2]
    le = LabelEncoder()
    for c in bin_cols:
        X[c] = le.fit_transform(X[c].astype(str))
    X = pd.get_dummies(X, columns=multi_cols, drop_first=True)
    num = [c for c in ["tenure","MonthlyCharges","TotalCharges"] if c in X.columns]
    X[num] = StandardScaler().fit_transform(X[num])
    y = (df["Churn"] == "Yes").astype(int)
    return X.astype(float), y, X.columns.tolist()


# ═══════════════════════════════════════════════════════════════════════════════
#  SIDEBAR
# ═══════════════════════════════════════════════════════════════════════════════

with st.sidebar:
    # ── Branding header ────────────────────────────────────────────────────────
    st.markdown("""
    <div style="padding:28px 20px 16px;text-align:center;">
      <div style="position:relative;display:inline-block;margin-bottom:12px;">
        <div style="width:64px;height:64px;border-radius:20px;
                    background:linear-gradient(135deg,#7c3aed 0%,#2563eb 60%,#06b6d4 100%);
                    display:flex;align-items:center;justify-content:center;
                    margin:0 auto;font-size:30px;
                    box-shadow:0 10px 30px rgba(124,58,237,0.55),
                               0 0 0 1px rgba(255,255,255,0.08) inset;">📡</div>
        <div style="position:absolute;bottom:-2px;right:-2px;width:14px;height:14px;
                    background:#34d399;border-radius:50%;
                    border:2.5px solid #06061a;
                    box-shadow:0 0 8px rgba(52,211,153,0.7);
                    animation:dotBlink 2s ease-in-out infinite;"></div>
      </div>
      <div style="font-size:18px;font-weight:900;letter-spacing:-0.02em;
                  background:linear-gradient(90deg,#c4b5fd,#67e8f9);
                  -webkit-background-clip:text;-webkit-text-fill-color:transparent;
                  background-clip:text;margin-top:4px;line-height:1.2;">
        Churn Intelligence</div>
      <div style="font-size:9px;color:#40407a;margin-top:5px;
                  font-weight:700;letter-spacing:.15em;text-transform:uppercase;">
        Telecom Analytics Platform</div>
    </div>
    <div class="g-divider"></div>
    """, unsafe_allow_html=True)

    uploaded = st.file_uploader("⬆  Upload Telco CSV", type=["csv"],
                                 help="IBM Telco format. Leave empty to auto-load from IBM GitHub.")

    file_key  = uploaded.name if uploaded else "__auto__"
    file_data = uploaded.read() if uploaded else None
    df_raw, data_source = _load_raw(file_key, file_data)
    df_raw = _enrich(df_raw)

    # ── Live data badge + mini stats ───────────────────────────────────────────
    _cr  = (df_raw["Churn"] == "Yes").mean() * 100
    _mrr = df_raw["MonthlyCharges"].sum()
    st.markdown(f"""
    <div style="background:linear-gradient(135deg,rgba(52,211,153,0.1),rgba(6,182,212,0.07));
                border:1px solid rgba(52,211,153,0.28);border-radius:12px;
                padding:12px 16px;margin:8px 0 4px;">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:10px;">
        <span class="live-dot"></span>
        <span style="color:#34d399;font-weight:700;font-size:12px;">Live Data</span>
        <span style="color:#3a5a60;font-size:11px;margin-left:auto;">{data_source}</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
        <div style="background:rgba(0,0,0,0.25);border-radius:8px;padding:8px 6px;text-align:center;">
          <div style="font-size:15px;font-weight:800;color:#f0efff;">{len(df_raw):,}</div>
          <div style="font-size:9px;color:#50508a;font-weight:600;text-transform:uppercase;
                      letter-spacing:.06em;margin-top:2px;">Customers</div>
        </div>
        <div style="background:rgba(251,113,133,0.12);border:1px solid rgba(251,113,133,0.2);
                    border-radius:8px;padding:8px 6px;text-align:center;">
          <div style="font-size:15px;font-weight:800;color:#fb7185;">{_cr:.1f}%</div>
          <div style="font-size:9px;color:#50508a;font-weight:600;text-transform:uppercase;
                      letter-spacing:.06em;margin-top:2px;">Churn Rate</div>
        </div>
        <div style="background:rgba(139,92,246,0.12);border:1px solid rgba(139,92,246,0.2);
                    border-radius:8px;padding:8px 6px;text-align:center;">
          <div style="font-size:15px;font-weight:800;color:#a78bfa;">${_mrr/1e3:.0f}k</div>
          <div style="font-size:9px;color:#50508a;font-weight:600;text-transform:uppercase;
                      letter-spacing:.06em;margin-top:2px;">MRR</div>
        </div>
      </div>
    </div>
    """, unsafe_allow_html=True)

    # ── Navigation ─────────────────────────────────────────────────────────────
    st.markdown("""
    <div style="padding:16px 8px 6px;">
      <div style="font-size:9px;font-weight:800;color:#38387a;
                  letter-spacing:.14em;text-transform:uppercase;">Pages</div>
    </div>""", unsafe_allow_html=True)

    page = st.radio("nav", [
        "🏠  Executive Overview",
        "🔍  Exploratory Analysis",
        "📊  Churn Deep-Dive",
        "🤖  Predictive Model",
        "🧠  SHAP Explainability",
        "📈  Advanced Analytics",
        "🚨  Risk Intelligence Table",
    ], label_visibility="collapsed")

    # ── Filters ────────────────────────────────────────────────────────────────
    st.markdown("""
    <div class="g-divider"></div>
    <div style="padding:12px 8px 6px;">
      <div style="font-size:9px;font-weight:800;color:#38387a;
                  letter-spacing:.14em;text-transform:uppercase;">Global Filters</div>
    </div>""", unsafe_allow_html=True)

    f_contract = st.multiselect("Contract Type", df_raw["Contract"].unique().tolist(),
                                 default=df_raw["Contract"].unique().tolist(), key="fc")
    f_internet = st.multiselect("Internet Service", df_raw["InternetService"].unique().tolist(),
                                 default=df_raw["InternetService"].unique().tolist(), key="fi")
    f_payment  = st.multiselect("Payment Method", df_raw["PaymentMethod"].unique().tolist(),
                                 default=df_raw["PaymentMethod"].unique().tolist(), key="fp")
    senior_only = st.toggle("Senior Citizens Only", value=False)

    # ── Footer ─────────────────────────────────────────────────────────────────
    st.markdown("""
    <div class="g-divider"></div>
    <div style="padding:8px 12px 16px;text-align:center;">
      <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
        <span style="font-size:9px;background:rgba(139,92,246,0.18);color:#a78bfa;
                     padding:3px 8px;border-radius:20px;font-weight:700;
                     border:1px solid rgba(139,92,246,0.3);">scikit-learn</span>
        <span style="font-size:9px;background:rgba(34,211,238,0.12);color:#67e8f9;
                     padding:3px 8px;border-radius:20px;font-weight:700;
                     border:1px solid rgba(34,211,238,0.25);">XGBoost</span>
        <span style="font-size:9px;background:rgba(251,191,36,0.12);color:#fbbf24;
                     padding:3px 8px;border-radius:20px;font-weight:700;
                     border:1px solid rgba(251,191,36,0.25);">SHAP</span>
        <span style="font-size:9px;background:rgba(52,211,153,0.12);color:#34d399;
                     padding:3px 8px;border-radius:20px;font-weight:700;
                     border:1px solid rgba(52,211,153,0.25);">Plotly</span>
      </div>
      <div style="font-size:10px;color:#303060;font-weight:600;">IBM Telco Dataset</div>
    </div>""", unsafe_allow_html=True)

# ── Apply filters ─────────────────────────────────────────────────────────────
df = df_raw.copy()
if f_contract: df = df[df["Contract"].isin(f_contract)]
if f_internet: df = df[df["InternetService"].isin(f_internet)]
if f_payment:  df = df[df["PaymentMethod"].isin(f_payment)]
if senior_only: df = df[df["SeniorCitizen"] == 1]

# Guard: prevent division-by-zero on empty df
if len(df) == 0:
    st.warning("No customers match the current filters. Please broaden your selections.")
    st.stop()


# ═══════════════════════════════════════════════════════════════════════════════
#  SHARED HELPERS
# ═══════════════════════════════════════════════════════════════════════════════

CHURN_CLR   = {"Yes": "#fb7185", "No": "#34d399"}
PALETTE     = ["#8b5cf6","#22d3ee","#fbbf24","#fb7185","#34d399",
               "#a78bfa","#f472b6","#60a5fa","#f97316","#4ade80"]
BASE_LAYOUT = dict(
    template="plotly_dark",
    plot_bgcolor="rgba(10,10,28,0)",
    paper_bgcolor="rgba(10,10,28,0)",
    font=dict(family="Inter, sans-serif", size=12, color="#a5b4fc"),
    margin=dict(t=48, l=16, r=16, b=16),
    hoverlabel=dict(bgcolor="#1e1b4b", bordercolor="#8b5cf6",
                    font=dict(size=13, color="#f1f0ff")),
)
# Keys safe for non-cartesian charts (treemap, sankey, funnel, pie, 3D)
# hoverlabel and plot_bgcolor are rejected by Plotly for non-cartesian figure types
_BASE_NC = {k: v for k, v in BASE_LAYOUT.items()
            if k not in ("plot_bgcolor", "hoverlabel")}


def kpi(label: str, value: str, sub: str = "", variant: str = "") -> None:
    cls = {"alert":"alert","success":"success","info":"info","amber":"amber"}.get(variant,"")
    st.markdown(f"""
    <div class="kpi-card {cls}">
      <div class="kpi-label">{label}</div>
      <div class="kpi-value">{value}</div>
      <div class="kpi-sub">{sub}</div>
    </div>""", unsafe_allow_html=True)


def section(title: str) -> None:
    st.markdown(f'<div class="section-title">{title}</div>', unsafe_allow_html=True)


def page_header(title: str, subtitle: str = "") -> None:
    st.markdown(f'<div class="page-title">{title}</div>', unsafe_allow_html=True)
    if subtitle:
        st.markdown(f'<div class="page-subtitle">{subtitle}</div>', unsafe_allow_html=True)


def insight_box(text: str) -> None:
    st.markdown(f'<div class="insight-box"><p>💡 {text}</p></div>', unsafe_allow_html=True)


# ═══════════════════════════════════════════════════════════════════════════════
#  PAGE 1: EXECUTIVE OVERVIEW
# ═══════════════════════════════════════════════════════════════════════════════

if "Overview" in page:
    page_header(
        "Executive Overview",
        f"Real-time churn analytics · {len(df):,} customers shown · Source: {data_source}"
    )

    n_total    = len(df)
    n_churned  = int(df["Churn_Num"].sum())
    n_retained = n_total - n_churned
    churn_rate = n_churned / n_total * 100
    mrr_risk   = df[df["Churn_Num"] == 1]["MonthlyCharges"].sum()
    mrr_total  = df["MonthlyCharges"].sum()
    avg_t_ch   = df[df["Churn_Num"] == 1]["tenure"].mean()
    avg_t_all  = df["tenure"].mean()

    c1, c2, c3, c4, c5 = st.columns(5, gap="small")
    with c1: kpi("Total Customers",    f"{n_total:,}",    f"of {len(df_raw):,} in dataset")
    with c2: kpi("Churned Customers",  f"{n_churned:,}",  f"≈ {churn_rate:.1f}% churn rate", "alert")
    with c3: kpi("MRR at Risk",        f"${mrr_risk:,.0f}", f"{mrr_risk/mrr_total*100:.1f}% of total MRR", "alert")
    with c4: kpi("Retained Customers", f"{n_retained:,}", f"{100-churn_rate:.1f}% retention", "success")
    with c5: kpi("Avg Tenure Churned", f"{avg_t_ch:.1f} mo", f"overall avg {avg_t_all:.1f} mo")

    st.markdown("<br>", unsafe_allow_html=True)

    # ── Gauge + Sankey ─────────────────────────────────────────────────────────
    section("Churn Health Gauge & Customer Flow Intelligence")
    gx, gy = st.columns([1, 2.6], gap="medium")

    with gx:
        zones = [
            {"range": [0,  15], "color": "rgba(52,211,153,0.18)"},
            {"range": [15, 30], "color": "rgba(251,191,36,0.18)"},
            {"range": [30, 50], "color": "rgba(251,113,133,0.18)"},
        ]
        gauge_fig = go.Figure(go.Indicator(
            mode="gauge+number",
            value=round(churn_rate, 1),
            domain={"x": [0, 1], "y": [0.08, 1]},
            title={"text": "Overall Churn Rate",
                   "font": {"size": 14, "color": "#c4b5fd"}},
            number={"suffix": "%", "valueformat": ".1f",
                    "font": {"size": 48, "color": "#f1f0ff", "family": "Inter"}},
            gauge={
                "axis": {"range": [0, 50], "tickwidth": 1,
                         "tickcolor": "#3a3a6a", "tickfont": {"color": "#5050a0"}},
                "bar":  {"color": "#8b5cf6", "thickness": 0.28},
                "bgcolor": "rgba(0,0,0,0)",
                "borderwidth": 0,
                "steps": zones,
                "threshold": {
                    "line": {"color": "#fb7185", "width": 3},
                    "thickness": 0.82, "value": churn_rate,
                },
            },
        ))
        gauge_fig.update_layout(
            **{k: v for k, v in _BASE_NC.items() if k != "margin"},
            margin=dict(t=60, b=10, l=20, r=20), height=280,
        )
        st.plotly_chart(gauge_fig, use_container_width=True)
        # Zone legend
        st.markdown("""
        <div style="display:flex;gap:12px;justify-content:center;margin-top:-8px;">
          <span style="font-size:11px;color:#34d399;">● &lt;15% Healthy</span>
          <span style="font-size:11px;color:#fbbf24;">● 15–30% Warning</span>
          <span style="font-size:11px;color:#fb7185;">● &gt;30% Critical</span>
        </div>""", unsafe_allow_html=True)

    with gy:
        # Sankey: Contract → Internet Service → Churn Outcome
        contracts_u  = sorted(df["Contract"].unique().tolist())
        internet_u   = sorted(df["InternetService"].unique().tolist())
        outcome_u    = ["Retained", "Churned"]
        all_snk_nodes = contracts_u + internet_u + outcome_u
        nm = {n: i for i, n in enumerate(all_snk_nodes)}
        _cpal = ["#8b5cf6","#22d3ee","#fbbf24","#f472b6","#60a5fa","#4ade80"]
        src, tgt, val, lclr = [], [], [], []
        for ci, c in enumerate(contracts_u):
            for inet in internet_u:
                cnt = int(((df["Contract"] == c) & (df["InternetService"] == inet)).sum())
                if cnt:
                    src.append(nm[c]); tgt.append(nm[inet]); val.append(cnt)
                    lclr.append(_cpal[ci % len(_cpal)].replace("#","rgba(").rstrip(")")
                                 if False else f"rgba(139,92,246,0.22)")
        for ii, inet in enumerate(internet_u):
            for churn_lbl, state in [("No","Retained"), ("Yes","Churned")]:
                cnt = int(((df["InternetService"] == inet) & (df["Churn"] == churn_lbl)).sum())
                if cnt:
                    src.append(nm[inet]); tgt.append(nm[state]); val.append(cnt)
                    lclr.append("rgba(52,211,153,0.28)" if state == "Retained"
                                 else "rgba(251,113,133,0.28)")
        n_colors = (
            ["#8b5cf6","#22d3ee","#fbbf24"][:len(contracts_u)] +
            ["#f472b6","#60a5fa","#4ade80"][:len(internet_u)] +
            ["#34d399","#fb7185"]
        )
        sankey_fig = go.Figure(go.Sankey(
            node=dict(
                pad=15, thickness=20,
                line=dict(color="rgba(255,255,255,0.04)", width=0.5),
                label=all_snk_nodes, color=n_colors,
                hovertemplate="%{label}: %{value:,} customers<extra></extra>",
            ),
            link=dict(source=src, target=tgt, value=val, color=lclr,
                      hovertemplate="%{source.label} → %{target.label}: "
                                    "%{value:,}<extra></extra>"),
        ))
        sankey_fig.update_layout(
            title="Contract → Internet Service → Churn Outcome",
            **{k: v for k, v in _BASE_NC.items() if k != "margin"},
            margin=dict(t=52, b=10, l=10, r=10), height=310,
        )
        st.plotly_chart(sankey_fig, use_container_width=True)

    # ── Row 1: Contract | Tenure segment | Donut ──────────────────────────────
    section("Churn Distribution at a Glance")
    r1a, r1b, r1c = st.columns([2, 2, 1.3], gap="medium")

    with r1a:
        ct = df.groupby(["Contract","Churn"]).size().reset_index(name="Count")
        fig = px.bar(ct, x="Contract", y="Count", color="Churn", barmode="group",
                     color_discrete_map=CHURN_CLR,
                     title="Customer Count by Contract & Churn")
        fig.update_traces(marker_line_width=0, marker_cornerradius=4)
        fig.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig, use_container_width=True)

    with r1b:
        ts = (df.groupby("Tenure_Segment")["Churn_Num"].mean()
                .reset_index(name="Rate"))
        ts["Rate%"] = ts["Rate"] * 100
        ts["_ord"]  = ts["Tenure_Segment"].map(
            {"Early (0-12m)": 0, "Mid (13-36m)": 1, "Loyal (37m+)": 2})
        ts = ts.sort_values("_ord")
        fig2 = px.bar(ts, x="Tenure_Segment", y="Rate%",
                      color="Rate%", color_continuous_scale="Reds",
                      title="Churn Rate (%) by Tenure Segment")
        fig2.update_traces(text=ts["Rate%"].round(1),
                           texttemplate="%{text:.1f}%", textposition="outside",
                           marker_line_width=0, marker_cornerradius=4)
        fig2.update_layout(**BASE_LAYOUT, coloraxis_showscale=False,
                           yaxis_title="Churn Rate (%)")
        st.plotly_chart(fig2, use_container_width=True)

    with r1c:
        counts = df["Churn"].value_counts()
        _clr_order = [CHURN_CLR.get(l, "#8b5cf6") for l in counts.index]
        fig3   = go.Figure(go.Pie(
            labels=counts.index, values=counts.values, hole=0.65,
            marker=dict(colors=_clr_order,
                        line=dict(color="rgba(0,0,0,0)", width=0)),
            textinfo="percent", textfont=dict(color="#f1f0ff"),
            direction="clockwise", pull=[0.04 if l=="Yes" else 0 for l in counts.index],
        ))
        fig3.update_layout(
            title="Churn Split",
            annotations=[dict(
                text=f"<b style='font-size:18px'>{churn_rate:.1f}%</b><br>churn rate",
                x=0.5, y=0.5, font_size=13, showarrow=False,
                font_color="#c4b5fd")],
            **{k:v for k,v in _BASE_NC.items() if k != "margin"},
            margin=dict(t=48,l=0,r=0,b=0),
            legend=dict(orientation="h", y=-0.05, font=dict(color="#a5b4fc")),
        )
        st.plotly_chart(fig3, use_container_width=True)

    # ── Row 2: Revenue intelligence ───────────────────────────────────────────
    section("Revenue Intelligence")
    r2a, r2b = st.columns(2, gap="medium")

    with r2a:
        rev = (df[df["Churn_Num"] == 1]
               .groupby("Contract")["MonthlyCharges"].sum()
               .reset_index(name="MRR at Risk ($)"))
        fig4 = px.pie(rev, names="Contract", values="MRR at Risk ($)",
                      title="MRR at Risk by Contract Type",
                      color_discrete_sequence=["#6366f1","#f59e0b","#10b981"])
        fig4.update_layout(**{**BASE_LAYOUT, "margin": dict(t=48,l=0,r=0,b=0)})
        st.plotly_chart(fig4, use_container_width=True)

    with r2b:
        fig5 = px.violin(df, x="Churn", y="MonthlyCharges", color="Churn",
                         box=True, color_discrete_map=CHURN_CLR,
                         title="Monthly Charges Distribution: Retained vs Churned")
        fig5.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig5, use_container_width=True)

    # ── Row 3: Internet service breakdown ──────────────────────────────────────
    section("Internet Service Breakdown")
    r3a, r3b = st.columns(2, gap="medium")

    with r3a:
        ib = df.groupby(["InternetService","Churn"]).size().reset_index(name="Count")
        fig = px.bar(ib, x="InternetService", y="Count", color="Churn", barmode="group",
                     color_discrete_map=CHURN_CLR, title="Customers by Internet Service & Churn")
        fig.update_traces(marker_line_width=0, marker_cornerradius=4)
        fig.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig, use_container_width=True)

    with r3b:
        # Heatmap internet x contract
        hvt = df.pivot_table("Churn_Num","InternetService","Contract","mean").fillna(0)
        fig = px.imshow(hvt, text_auto=".1%", color_continuous_scale="RdYlGn_r",
                        aspect="auto", title="Churn Rate: Internet Service × Contract")
        fig.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig, use_container_width=True)

    # ── Dataset snapshot ───────────────────────────────────────────────────────
    section("Dataset Quality Snapshot")
    qa = pd.DataFrame({
        "Feature": df_raw.columns,
        "Dtype":   df_raw.dtypes.astype(str),
        "Missing": df_raw.isnull().sum(),
        "Unique":  df_raw.nunique(),
        "Sample":  [str(df_raw[c].dropna().iloc[0]) if df_raw[c].dropna().shape[0] > 0
                    else "" for c in df_raw.columns],
    }).reset_index(drop=True)
    st.dataframe(qa, use_container_width=True, hide_index=True, height=380)


# ═══════════════════════════════════════════════════════════════════════════════
#  PAGE 2: EXPLORATORY ANALYSIS
# ═══════════════════════════════════════════════════════════════════════════════

elif "Exploratory" in page:
    page_header("Exploratory Data Analysis",
                "Univariate distributions · Bivariate comparisons · Correlation analysis")

    t1, t2, t3 = st.tabs(["📊 Distributions", "🔥 Heatmaps & Correlations", "📋 Feature Statistics"])

    with t1:
        section("Numerical Feature Distributions")
        nf = st.selectbox("Feature", ["tenure","MonthlyCharges","TotalCharges"], key="ef1")
        nc1, nc2 = st.columns(2, gap="medium")
        with nc1:
            fig = px.histogram(df, x=nf, color="Churn", marginal="box",
                               barmode="overlay", opacity=0.72,
                               color_discrete_map=CHURN_CLR,
                               title=f"Distribution of {nf}")
            fig.update_layout(**BASE_LAYOUT)
            st.plotly_chart(fig, use_container_width=True)
        with nc2:
            fig = px.box(df, x="Churn", y=nf, color="Churn", notched=True,
                         color_discrete_map=CHURN_CLR, title=f"{nf} — Box Plot by Churn")
            fig.update_layout(**BASE_LAYOUT)
            st.plotly_chart(fig, use_container_width=True)

        section("Categorical Feature Counts")
        cat_opts = [c for c in ["Contract","InternetService","PaymentMethod","gender",
                                 "SeniorCitizen","TechSupport","OnlineSecurity",
                                 "PaperlessBilling"] if c in df.columns]
        cf = st.selectbox("Feature", cat_opts, key="ef2")
        cdf = df.groupby([cf,"Churn"]).size().reset_index(name="Count")
        fig = px.bar(cdf, x=cf, y="Count", color="Churn", barmode="group",
                     color_discrete_map=CHURN_CLR, title=f"Customers by {cf}")
        fig.update_traces(marker_line_width=0, marker_cornerradius=4)
        fig.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig, use_container_width=True)

        section("Scatter: Tenure × Monthly Charges")
        fig = px.scatter(
            df.sample(min(2000, len(df)), random_state=1),
            x="tenure", y="MonthlyCharges", color="Churn",
            color_discrete_map=CHURN_CLR, opacity=0.55,
            title="Tenure vs Monthly Charges (coloured by Churn)",
        )
        fig.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig, use_container_width=True)

    with t2:
        section("Churn Rate Heatmap")
        hx = st.selectbox("X-axis", ["InternetService","Contract","PaymentMethod"], key="hx")
        hy = st.selectbox("Y-axis", ["PaymentMethod","Contract","InternetService","TechSupport"], key="hy")
        if hx != hy:
            pv = df.pivot_table("Churn_Num", index=hy, columns=hx, aggfunc="mean").fillna(0)
            fig = px.imshow(pv, text_auto=".1%", color_continuous_scale="RdYlGn_r",
                            aspect="auto", title=f"Churn Rate: {hy} × {hx}")
            fig.update_layout(**BASE_LAYOUT)
            st.plotly_chart(fig, use_container_width=True)
        else:
            st.info("Select different X and Y features.")

        section("Pearson Correlation Matrix")
        num_df = df[["tenure","MonthlyCharges","TotalCharges","Risk_Score","Churn_Num"]].copy()
        corr = num_df.corr()
        fig2 = px.imshow(corr, text_auto=".2f", color_continuous_scale="RdBu_r",
                         zmin=-1, zmax=1, title="Pearson Correlation (numeric features)")
        fig2.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig2, use_container_width=True)

        section("Stacked 100% Bar — Churn Composition")
        cat_list = [c for c in ["Contract","InternetService","PaymentMethod",
                                  "TechSupport","PaperlessBilling"] if c in df.columns]
        sb_feat = st.selectbox("Feature", cat_list, key="sb")
        ct2 = df.groupby([sb_feat,"Churn"]).size().unstack(fill_value=0)
        ct2p = (ct2.div(ct2.sum(axis=1), axis=0) * 100).reset_index()
        ct2m = ct2p.melt(id_vars=sb_feat, var_name="Churn", value_name="Pct")
        fig = px.bar(ct2m, x=sb_feat, y="Pct", color="Churn", barmode="stack",
                     color_discrete_map=CHURN_CLR, text_auto=".1f",
                     title=f"Churn Composition (%) by {sb_feat}")
        fig.update_traces(texttemplate="%{y:.1f}%", textposition="inside", marker_line_width=0)
        fig.update_layout(**BASE_LAYOUT, yaxis_title="% of Customers")
        st.plotly_chart(fig, use_container_width=True)

    with t3:
        section("Summary Statistics — Numerical Features")
        st.dataframe(
            df[["tenure","MonthlyCharges","TotalCharges","Risk_Score","Churn_Num"]].describe().round(3),
            use_container_width=True)

        section("Churn Rate by All Categorical Features")
        rows = []
        for col in ["Contract","InternetService","PaymentMethod","gender",
                    "TechSupport","OnlineSecurity","PaperlessBilling","Dependents"]:
            if col not in df.columns:
                continue
            for val, grp in df.groupby(col):
                rows.append({
                    "Feature":       col,
                    "Value":         str(val),
                    "Churn Rate (%)": round(grp["Churn_Num"].mean() * 100, 2),
                    "Count":         len(grp),
                })
        stat_df = pd.DataFrame(rows).sort_values("Churn Rate (%)", ascending=False)
        st.dataframe(stat_df, use_container_width=True, hide_index=True)


# ═══════════════════════════════════════════════════════════════════════════════
#  PAGE 3: CHURN DEEP-DIVE
# ═══════════════════════════════════════════════════════════════════════════════

elif "Deep-Dive" in page:
    page_header("Churn Deep-Dive Analysis",
                "Business-critical patterns and impact gaps driving customer attrition")

    base_rate = df["Churn_Num"].mean() * 100
    insight_box(
        f"Baseline churn rate (current filter): **{base_rate:.1f}%**. "
        "Segments below this line are operating normally; segments above are intervention targets."
    )

    ra, rb = st.columns(2, gap="medium")
    with ra:
        ct = df.groupby(["Contract","Churn"]).size().unstack(fill_value=0)
        ct_pct = (ct.div(ct.sum(axis=1), axis=0) * 100).reset_index()
        melt = ct_pct.melt(id_vars="Contract", var_name="Churn", value_name="Pct")
        fig = px.bar(melt, x="Contract", y="Pct", color="Churn", barmode="stack",
                     color_discrete_map=CHURN_CLR, text_auto=".1f",
                     title="Churn Composition (%) by Contract Type")
        fig.update_traces(texttemplate="%{y:.1f}%", textposition="inside", marker_line_width=0)
        fig.update_layout(**BASE_LAYOUT, yaxis_title="% of Customers")
        st.plotly_chart(fig, use_container_width=True)

    with rb:
        pm = (df.groupby("PaymentMethod")["Churn_Num"].mean()
                .reset_index(name="Churn Rate"))
        pm["Churn Rate"] *= 100
        pm = pm.sort_values("Churn Rate", ascending=True)
        fig = px.bar(pm, x="Churn Rate", y="PaymentMethod", orientation="h",
                     text_auto=".1f", color="Churn Rate", color_continuous_scale="Reds",
                     title="Churn Rate (%) by Payment Method")
        fig.update_traces(marker_line_width=0, marker_cornerradius=4)
        fig.update_layout(**BASE_LAYOUT, coloraxis_showscale=False, xaxis_title="Churn Rate (%)")
        st.plotly_chart(fig, use_container_width=True)

    rc, rd = st.columns(2, gap="medium")
    with rc:
        it = df.groupby(["InternetService","Churn"]).size().reset_index(name="Count")
        fig = px.bar(it, x="InternetService", y="Count", color="Churn", barmode="group",
                     color_discrete_map=CHURN_CLR, title="Churn by Internet Service")
        fig.update_traces(marker_line_width=0, marker_cornerradius=4)
        fig.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig, use_container_width=True)

    with rd:
        svc_col = "TechSupport" if "TechSupport" in df.columns else "OnlineSecurity"
        ts2 = df.groupby([svc_col,"Churn"]).size().reset_index(name="Count")
        fig = px.bar(ts2, x=svc_col, y="Count", color="Churn", barmode="group",
                     color_discrete_map=CHURN_CLR, title=f"Churn by {svc_col}")
        fig.update_traces(marker_line_width=0, marker_cornerradius=4)
        fig.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig, use_container_width=True)

    section("Tenure × Monthly Charges — Churn Scatter")
    fig = px.scatter(
        df.sample(min(3000, len(df)), random_state=42),
        x="tenure", y="MonthlyCharges", color="Churn",
        size="Risk_Score", size_max=14, opacity=0.6,
        color_discrete_map=CHURN_CLR,
        title="Tenure vs Monthly Charges (size = Risk Score)",
    )
    fig.update_layout(**BASE_LAYOUT)
    st.plotly_chart(fig, use_container_width=True)

    section("Impact Gap Table — Top Churn Drivers vs Baseline")

    def _seg_stats(mask_df: pd.DataFrame) -> dict:
        n   = len(mask_df)
        rate = mask_df["Churn_Num"].mean() * 100 if n > 0 else 0
        mrr  = mask_df[mask_df["Churn_Num"]==1]["MonthlyCharges"].sum()
        return {"size": n, "rate": rate, "mrr": mrr}

    driver_defs = [
        ("Month-to-month Contract",    df[df["Contract"]       == "Month-to-month"]),
        ("Fiber Optic Internet",       df[df["InternetService"] == "Fiber optic"]),
        ("Tenure ≤ 12 months",        df[df["tenure"]          <= 12]),
        ("Electronic Check Payment",  df[df["PaymentMethod"]   == "Electronic check"]),
        ("No Tech Support",           df[df["TechSupport"]     == "No"] if "TechSupport" in df.columns else df.iloc[:0]),
        ("Senior Citizen",            df[df["SeniorCitizen"]   == 1]),
        ("M2M + Fiber combo",         df[(df["Contract"]=="Month-to-month")&(df["InternetService"]=="Fiber optic")]),
    ]

    drv_rows = []
    for label, seg in driver_defs:
        if len(seg) < 5:
            continue
        s = _seg_stats(seg)
        drv_rows.append({
            "Driver":              label,
            "Segment Size":        s["size"],
            "Segment Churn (%)":   round(s["rate"], 2),
            "Baseline (%)":        round(base_rate, 2),
            "Impact Gap (pp)":     round(s["rate"] - base_rate, 2),
            "MRR at Risk ($)":     round(s["mrr"], 2),
        })
    drv_df = pd.DataFrame(drv_rows).sort_values("Impact Gap (pp)", ascending=False)

    fig = px.bar(drv_df, x="Impact Gap (pp)", y="Driver", orientation="h",
                 text_auto=".1f", color="Impact Gap (pp)", color_continuous_scale="Reds",
                 title="Churn Impact Gap vs Baseline (percentage points above baseline)")
    fig.update_traces(marker_line_width=0, marker_cornerradius=4)
    fig.update_layout(**BASE_LAYOUT, coloraxis_showscale=False)
    st.plotly_chart(fig, use_container_width=True)
    st.dataframe(drv_df, use_container_width=True, hide_index=True)

    # ── Churn Risk Funnel ──────────────────────────────────────────────────────
    section("Churn Risk Funnel — Escalating Criteria")
    insight_box(
        "Each layer shows how many customers survive as progressively stricter "
        "risk criteria are applied. The final layer represents the highest-risk cohort."
    )
    total = len(df)
    m2m   = int((df["Contract"] == "Month-to-month").sum())
    m2m_fiber = int(((df["Contract"] == "Month-to-month") &
                     (df["InternetService"] == "Fiber optic")).sum())
    m2m_fiber_new = int(((df["Contract"] == "Month-to-month") &
                          (df["InternetService"] == "Fiber optic") &
                          (df["tenure"] <= 12)).sum())
    m2m_fiber_new_hi = int(((df["Contract"] == "Month-to-month") &
                             (df["InternetService"] == "Fiber optic") &
                             (df["tenure"] <= 12) &
                             (df["MonthlyCharges"] > 70)).sum())

    funnel_labels = [
        "All Customers",
        "Month-to-Month Contract",
        "M2M + Fiber Optic",
        "M2M + Fiber + Tenure ≤ 12m",
        "Full High-Risk Cohort (+ Charges >$70)",
    ]
    funnel_values = [total, m2m, m2m_fiber, m2m_fiber_new, m2m_fiber_new_hi]

    funnel_fig = go.Figure(go.Funnel(
        y=funnel_labels, x=funnel_values,
        textposition="inside",
        texttemplate="%{value:,}<br>(%{percentInitial:.1%} of all)",
        textfont=dict(color="#f1f0ff", size=13),
        marker=dict(
            color=["#8b5cf6","#a78bfa","#c084fc","#e879f9","#fb7185"],
            line=dict(color="rgba(255,255,255,0.05)", width=1),
        ),
        connector=dict(fillcolor="rgba(139,92,246,0.12)"),
        hovertemplate="<b>%{label}</b><br>%{value:,} customers<extra></extra>",
    ))
    funnel_fig.update_layout(
        title="Customer Attrition Funnel — Progressive Risk Filter",
        **{k: v for k, v in _BASE_NC.items() if k != "margin"},
        margin=dict(t=52, b=10, l=10, r=10),
    )
    st.plotly_chart(funnel_fig, use_container_width=True)


# ═══════════════════════════════════════════════════════════════════════════════
#  PAGE 4: PREDICTIVE MODEL
# ═══════════════════════════════════════════════════════════════════════════════

elif "Predictive" in page:
    page_header("Predictive Churn Modeling",
                "Train · Compare · Evaluate · Feature importance — full ML pipeline")

    pc1, _ = st.columns([1, 4])
    with pc1:
        test_pct = st.slider("Test set %", 10, 35, 20, 5, key="ts")

    with st.spinner("Preprocessing data and training models…"):
        X_full, y_full, feat_names = _preprocess_ml(df_raw.to_json())
        X_tr, X_te, y_tr, y_te = train_test_split(
            X_full, y_full, test_size=test_pct/100, random_state=42, stratify=y_full)

        model_defs: dict = {
            "Logistic Regression": LogisticRegression(
                class_weight="balanced", max_iter=1000, random_state=42),
            "Random Forest": RandomForestClassifier(
                n_estimators=150, class_weight="balanced", random_state=42, n_jobs=-1),
            "Gradient Boosting": GradientBoostingClassifier(
                n_estimators=150, learning_rate=0.08, max_depth=4, random_state=42),
        }
        if XGB_OK:
            neg, pos = int((y_tr==0).sum()), int((y_tr==1).sum())
            model_defs["XGBoost"] = XGBClassifier(
                scale_pos_weight=neg/pos, eval_metric="logloss",
                n_estimators=150, learning_rate=0.08, max_depth=5,
                random_state=42, n_jobs=-1)

        results: list = []
        trained: dict = {}
        roc_pts: dict = {}
        pr_pts:  dict = {}

        for name, mdl in model_defs.items():
            mdl.fit(X_tr, y_tr)
            yp  = mdl.predict(X_te)
            ypr = mdl.predict_proba(X_te)[:, 1]
            fpr, tpr, _ = roc_curve(y_te, ypr)
            pr,  rc,  _ = precision_recall_curve(y_te, ypr)
            trained[name] = (mdl, yp, ypr)
            roc_pts[name] = (fpr, tpr, roc_auc_score(y_te, ypr))
            pr_pts[name]  = (rc, pr, average_precision_score(y_te, ypr))
            results.append({
                "Model":     name,
                "Accuracy":  round(accuracy_score(y_te, yp) * 100, 2),
                "Precision": round(precision_score(y_te, yp) * 100, 2),
                "Recall":    round(recall_score(y_te, yp) * 100, 2),
                "F1":        round(f1_score(y_te, yp) * 100, 2),
                "ROC-AUC":   round(roc_auc_score(y_te, ypr) * 100, 2),
                "PR-AUC":    round(average_precision_score(y_te, ypr) * 100, 2),
            })

    res_df    = pd.DataFrame(results)
    best_name = res_df.loc[res_df["ROC-AUC"].idxmax(), "Model"]

    section("Model Comparison — All Metrics")
    insight_box(
        "Green cells = best value per metric. Business priority: **Recall** (catching churners) "
        "and **ROC-AUC** (overall discrimination power). Accuracy alone is misleading on "
        "imbalanced classes (73.5% retained)."
    )
    st.dataframe(
        res_df.style.highlight_max(
            subset=["Accuracy","Precision","Recall","F1","ROC-AUC","PR-AUC"],
            color="#d1fae5"),
        use_container_width=True, hide_index=True)

    st.success(f"**Best model: {best_name}** (highest ROC-AUC)")

    section("ROC & Precision-Recall Curves")
    c_roc, c_pr = st.columns(2, gap="medium")
    pal = ["#6366f1","#f59e0b","#10b981","#e11d48"]

    with c_roc:
        fig_roc = go.Figure()
        for (nm, (fpr,tpr,auc)), cl in zip(roc_pts.items(), pal):
            fig_roc.add_trace(go.Scatter(x=fpr, y=tpr, name=f"{nm} (AUC={auc:.3f})",
                                          line=dict(color=cl, width=2.5), mode="lines"))
        fig_roc.add_trace(go.Scatter(x=[0,1], y=[0,1], showlegend=False,
                                      line=dict(dash="dash",color="#94a3b8",width=1.5)))
        fig_roc.update_layout(title="ROC Curves — All Models",
                               xaxis_title="False Positive Rate",
                               yaxis_title="True Positive Rate",
                               legend=dict(x=0.45, y=0.05,
                                           bgcolor="rgba(255,255,255,0.9)"),
                               **BASE_LAYOUT)
        st.plotly_chart(fig_roc, use_container_width=True)

    with c_pr:
        fig_pr = go.Figure()
        for (nm, (rc, pr, ap)), cl in zip(pr_pts.items(), pal):
            fig_pr.add_trace(go.Scatter(x=rc, y=pr, name=f"{nm} (AP={ap:.3f})",
                                         line=dict(color=cl, width=2.5), mode="lines"))
        fig_pr.update_layout(title="Precision-Recall Curves",
                              xaxis_title="Recall", yaxis_title="Precision",
                              legend=dict(x=0.0, y=0.05,
                                          bgcolor="rgba(255,255,255,0.9)"),
                              **BASE_LAYOUT)
        st.plotly_chart(fig_pr, use_container_width=True)

    section(f"Best Model Detail — {best_name}")
    best_mdl, best_yp, best_ypr = trained[best_name]
    cm_col, fi_col = st.columns(2, gap="medium")

    with cm_col:
        cm = confusion_matrix(y_te, best_yp)
        fig_cm = px.imshow(cm, text_auto=True, color_continuous_scale="Blues",
                           x=["Pred: Retained","Pred: Churned"],
                           y=["Actual: Retained","Actual: Churned"],
                           title=f"Confusion Matrix — {best_name}")
        fig_cm.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig_cm, use_container_width=True)

    with fi_col:
        if hasattr(best_mdl, "feature_importances_"):
            imp = best_mdl.feature_importances_
        else:
            imp = np.abs(best_mdl.coef_[0])
        fi = (pd.DataFrame({"Feature": feat_names, "Importance": imp})
                .sort_values("Importance", ascending=False).head(15))
        fig_fi = px.bar(fi, x="Importance", y="Feature", orientation="h",
                        color="Importance", color_continuous_scale="Purples",
                        title=f"Top 15 Feature Importances — {best_name}")
        fig_fi.update_traces(marker_line_width=0)
        fig_fi.update_layout(**BASE_LAYOUT, coloraxis_showscale=False,
                              yaxis={"categoryorder": "total ascending"})
        st.plotly_chart(fig_fi, use_container_width=True)

    section("Classification Report")
    rpt = classification_report(y_te, best_yp,
                                 target_names=["Retained","Churned"],
                                 output_dict=True)
    st.dataframe(pd.DataFrame(rpt).T.round(3), use_container_width=True)


# ═══════════════════════════════════════════════════════════════════════════════
#  PAGE 5: SHAP EXPLAINABILITY
# ═══════════════════════════════════════════════════════════════════════════════

elif "SHAP" in page:
    page_header("SHAP Explainability (XAI)",
                "SHapley Additive exPlanations — turn black-box predictions into business logic")

    with st.spinner("Training model for SHAP analysis…"):
        X_full, y_full, feat_names = _preprocess_ml(df_raw.to_json())
        X_tr, X_te, y_tr, y_te = train_test_split(
            X_full, y_full, test_size=0.2, random_state=42, stratify=y_full)

        if XGB_OK:
            neg, pos = int((y_tr==0).sum()), int((y_tr==1).sum())
            xai_mdl = XGBClassifier(
                scale_pos_weight=neg/pos, eval_metric="logloss",
                n_estimators=150, random_state=42, n_jobs=-1)
        else:
            xai_mdl = GradientBoostingClassifier(n_estimators=150, random_state=42)
        xai_mdl.fit(X_tr, y_tr)

    # ── SHAP path ─────────────────────────────────────────────────────────────
    if SHAP_OK and MATPLOTLIB_OK:
        with st.spinner("Computing SHAP values for 300 test samples…"):
            X_small = X_te.iloc[:300]
            # tree_path_dependent avoids the categorical-split error in XGBoost
            explainer = shap.TreeExplainer(
                xai_mdl, feature_perturbation="tree_path_dependent")
            shap_raw  = explainer.shap_values(X_small)
            base_val  = explainer.expected_value
            if hasattr(base_val, "__len__"):
                base_val = float(base_val[-1])
            else:
                base_val = float(base_val)
            shap_exp = shap.Explanation(
                values=shap_raw,
                base_values=np.full(len(X_small), base_val),
                data=X_small.values,
                feature_names=feat_names,
            )

        section("Global Feature Importance — SHAP Beeswarm")
        insight_box(
            "Each dot = one customer. X-position = SHAP value (positive pushes toward churn). "
            "Color = feature value (red=high, blue=low). Width = density of observations at that value."
        )
        fig_bees, _ = plt.subplots(figsize=(10, 7))
        shap.plots.beeswarm(shap_exp, max_display=18, show=False)
        st.pyplot(plt.gcf(), use_container_width=True)
        plt.close("all")

        section("SHAP Bar — Mean |SHAP| per Feature")
        plt.figure(figsize=(10, 6))
        shap.plots.bar(shap_exp, max_display=15, show=False)
        st.pyplot(plt.gcf(), use_container_width=True)
        plt.close("all")

        section("Individual Customer Waterfall Plot")
        insight_box(
            "The waterfall shows how each feature pushes the base prediction up (red) or "
            "down (blue) for a single customer, leading to the final churn probability."
        )
        ia, ib = st.columns([1, 3])
        with ia:
            cust_idx = st.slider("Customer index", 0, min(299, len(X_te)-1), 0, key="ci")
            pred_prob = float(xai_mdl.predict_proba(X_te.iloc[[cust_idx]])[0, 1])
            color = "#e11d48" if pred_prob > 0.5 else "#10b981"
            risk  = "HIGH RISK" if pred_prob > 0.5 else "LOW RISK"
            st.markdown(f"""
            <div style="background:white;border-radius:14px;padding:24px 20px;
                        text-align:center;border:2px solid {color};margin-top:20px;">
              <div style="font-size:11px;color:#64748b;font-weight:700;
                          text-transform:uppercase;letter-spacing:.06em;">Churn Probability</div>
              <div style="font-size:48px;font-weight:800;color:{color};
                          line-height:1.1;margin:10px 0;">{pred_prob:.1%}</div>
              <div style="display:inline-block;background:{color}20;color:{color};
                          padding:5px 14px;border-radius:999px;
                          font-size:12px;font-weight:700;">{risk}</div>
            </div>""", unsafe_allow_html=True)
        with ib:
            plt.figure(figsize=(9, 5))
            shap.plots.waterfall(shap_exp[cust_idx], max_display=12, show=False)
            st.pyplot(plt.gcf(), use_container_width=True)
            plt.close("all")

    # ── Fallback: model importance ─────────────────────────────────────────────
    else:
        missing = []
        if not SHAP_OK:      missing.append("`pip install shap`")
        if not MATPLOTLIB_OK: missing.append("`pip install matplotlib`")
        st.warning(
            "**SHAP / Matplotlib not installed.** "
            "Showing model-based feature importance as a substitute.\n\n"
            "To unlock full SHAP waterfall + beeswarm plots, run:\n" + " and ".join(missing)
        )

        section("Feature Importance (Model-Based)")
        fi = (pd.DataFrame({"Feature": feat_names,
                             "Importance": xai_mdl.feature_importances_})
                .sort_values("Importance", ascending=False).head(20))
        fig = px.bar(fi, x="Importance", y="Feature", orientation="h",
                     color="Importance", color_continuous_scale="Purples",
                     title="Top 20 Feature Importances (Model-Based)")
        fig.update_traces(marker_line_width=0)
        fig.update_layout(**BASE_LAYOUT, coloraxis_showscale=False,
                          yaxis={"categoryorder": "total ascending"})
        st.plotly_chart(fig, use_container_width=True)

        # Churn probability distribution
        section("Churn Probability Distribution — Test Set")
        probs = xai_mdl.predict_proba(X_te)[:, 1]
        prob_df = pd.DataFrame({"Churn Prob": probs, "Actual": y_te.values})
        prob_df["Actual Label"] = prob_df["Actual"].map({1:"Churned",0:"Retained"})
        fig = px.histogram(prob_df, x="Churn Prob", color="Actual Label",
                           barmode="overlay", nbins=50, opacity=0.75,
                           color_discrete_map={"Churned":"#e11d48","Retained":"#10b981"},
                           title="Predicted Churn Probability by Actual Outcome")
        fig.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig, use_container_width=True)

    # ── Business interpretation (always shown) ─────────────────────────────────
    section("Business Interpretation — Top SHAP Drivers")
    drivers_biz = [
        ("Contract: Month-to-month", "Billing",
         "Largest positive SHAP driver. No lock-in penalty means zero switching friction. "
         "**Action:** Proactive upgrade offers (month 3 & 6 triggers)."),
        ("Tenure", "Lifecycle",
         "Non-linear inverse relationship. Low tenure (<12 mo) → large positive SHAP. "
         "**Action:** Redesign 90-day onboarding to anchor early-stage customers."),
        ("InternetService: Fiber optic", "Service",
         "Despite being premium, Fiber customers churn more — likely pricing/reliability friction. "
         "**Action:** Quality audit + price-to-value realignment on Fiber plans."),
        ("TotalCharges", "Financial",
         "Low accumulated spend mirrors the tenure effect — customers without sunk-cost inertia leave easily. "
         "**Action:** Loyalty credits after $500 cumulative spend milestone."),
        ("PaymentMethod: Electronic check", "Billing",
         "Manual payment = cognitive friction = attrition. "
         "**Action:** $5/mo auto-pay incentive to migrate to Credit Card or Bank Transfer."),
    ]
    for feat, cat, text in drivers_biz:
        with st.expander(f"**{feat}** — _{cat}_"):
            st.markdown(text)


# ═══════════════════════════════════════════════════════════════════════════════
#  PAGE 6: ADVANCED ANALYTICS
# ═══════════════════════════════════════════════════════════════════════════════

elif "Advanced" in page:
    page_header("Advanced Business Analytics",
                "CLV modeling · K-Means segmentation · Survival curves · Cohort retention heatmap")

    ta, tb, tc, td = st.tabs([
        "💰 Customer Lifetime Value",
        "🔵 Customer Segmentation",
        "⏳ Survival Analysis",
        "📅 Cohort Retention",
    ])

    # ── CLV ───────────────────────────────────────────────────────────────────
    with ta:
        section("Customer Lifetime Value (CLV) Model")
        insight_box(
            "Formula (Berger & Nasr): **CLV = (Monthly Margin × Retention Rate) "
            "÷ (1 + Monthly Discount Rate − Retention Rate)**. "
            "Retention Rate is estimated from each customer's heuristic Risk Score."
        )
        ac1, ac2, ac3 = st.columns(3)
        with ac1: margin_pct  = st.slider("Gross Margin (%)", 10, 80, 35, 5) / 100
        with ac2: discount_yr = st.slider("Annual Discount (%)", 5, 30, 10, 1) / 100
        with ac3: base_churn  = st.slider("Base Monthly Churn (%)", 1, 10, 4, 1) / 100

        df_clv = df.copy()
        max_rs = df_clv["Risk_Score"].max() or 1
        df_clv["Monthly_Churn"] = (df_clv["Risk_Score"] / max_rs * 0.40 + base_churn).clip(0.01, 0.99)
        df_clv["Retention"]     = 1 - df_clv["Monthly_Churn"]
        df_clv["Margin"]        = df_clv["MonthlyCharges"] * margin_pct
        denom                   = (1 + discount_yr/12 - df_clv["Retention"]).clip(0.001)
        df_clv["CLV"]           = (df_clv["Margin"] * df_clv["Retention"] / denom).clip(0, 12_000)

        k1, k2, k3, k4 = st.columns(4, gap="small")
        with k1: kpi("Avg CLV (Retained)", f"${df_clv[df_clv['Churn_Num']==0]['CLV'].mean():,.0f}", "",            "success")
        with k2: kpi("Avg CLV (Churned)",  f"${df_clv[df_clv['Churn_Num']==1]['CLV'].mean():,.0f}", "value lost",  "alert")
        with k3: kpi("Total Portfolio CLV", f"${df_clv['CLV'].sum()/1e6:.2f}M", "all customers",                  "info")
        with k4: kpi("CLV Lost to Churn",  f"${df_clv[df_clv['Churn_Num']==1]['CLV'].sum()/1e6:.2f}M","",         "alert")

        cl1, cl2 = st.columns(2, gap="medium")
        with cl1:
            fig = px.histogram(df_clv, x="CLV", color="Churn", nbins=60,
                               barmode="overlay", opacity=0.72,
                               color_discrete_map=CHURN_CLR,
                               title="CLV Distribution by Churn Status")
            fig.update_layout(**BASE_LAYOUT, xaxis_title="Customer Lifetime Value ($)")
            st.plotly_chart(fig, use_container_width=True)
        with cl2:
            cs = df_clv.groupby("Tenure_Segment")["CLV"].mean().reset_index()
            fig = px.bar(cs, x="Tenure_Segment", y="CLV", text_auto="$.0f",
                         color="CLV", color_continuous_scale="Greens",
                         title="Avg CLV by Tenure Segment")
            fig.update_traces(marker_line_width=0, marker_cornerradius=4)
            fig.update_layout(**BASE_LAYOUT, coloraxis_showscale=False, yaxis_title="Avg CLV ($)")
            st.plotly_chart(fig, use_container_width=True)

        section("Revenue Concentration Treemap")
        insight_box(
            "Area = total MRR per segment. Hover for exact values. "
            "Red-tinted cells indicate higher churn within that contract × internet group."
        )
        tm_df = (df_clv.groupby(["Contract", "InternetService"])
                       .agg(MRR=("MonthlyCharges","sum"),
                            AvgCLV=("CLV","mean"),
                            ChurnRate=("Churn_Num","mean"))
                       .reset_index())
        tm_df["ChurnPct"] = (tm_df["ChurnRate"] * 100).round(1)
        fig_tm = px.treemap(
            tm_df,
            path=[px.Constant("All Customers"), "Contract", "InternetService"],
            values="MRR",
            color="ChurnPct",
            color_continuous_scale=["#1e1b4b","#7c3aed","#db2777","#fb7185"],
            hover_data={"AvgCLV": ":.0f", "ChurnPct": True},
            title="Monthly Revenue by Contract & Internet Service (color = Churn %)",
        )
        fig_tm.update_traces(
            texttemplate="<b>%{label}</b><br>$%{value:,.0f} MRR",
            textfont_size=13,
            marker_line_width=2,
            marker_line_color="rgba(0,0,0,0.4)",
        )
        fig_tm.update_layout(
            **{k: v for k, v in _BASE_NC.items() if k != "margin"},
            margin=dict(t=52, b=10, l=10, r=10),
            coloraxis_colorbar=dict(
                title="Churn %",
                tickfont=dict(color="#a5b4fc"),
                titlefont=dict(color="#a5b4fc"),
            ),
        )
        st.plotly_chart(fig_tm, use_container_width=True)

        section("Revenue Recovery Potential")
        lost_clv = df_clv[df_clv["Churn_Num"]==1]["CLV"].sum()
        rec_df = pd.DataFrame({
            "Scenario":  ["10% Recovery","20% Recovery","30% Recovery","50% Recovery"],
            "Value ($)": [round(lost_clv * r, 2) for r in [0.10, 0.20, 0.30, 0.50]],
        })
        fig = px.bar(rec_df, x="Scenario", y="Value ($)", text_auto="$.0f",
                     color="Value ($)", color_continuous_scale="Greens",
                     title="CLV Recovery Potential by Churn Reduction Scenario")
        fig.update_traces(marker_line_width=0, marker_cornerradius=4)
        fig.update_layout(**BASE_LAYOUT, coloraxis_showscale=False)
        st.plotly_chart(fig, use_container_width=True)

    # ── K-Means ────────────────────────────────────────────────────────────────
    with tb:
        section("K-Means Customer Persona Segmentation")
        insight_box(
            "RFM-style clustering on: **Tenure** (Recency proxy), "
            "**Service Count** (Frequency proxy), **Monthly Charges** (Monetary). "
            "StandardScaler applied; use the Elbow chart to choose k."
        )
        df_km = df.copy()
        svc_bins = [c for c in ["OnlineSecurity","OnlineBackup","DeviceProtection",
                                  "TechSupport","StreamingTV","StreamingMovies"]
                    if c in df_km.columns]
        for c in svc_bins:
            df_km[c+"_b"] = (df_km[c] == "Yes").astype(int)
        df_km["Service_Count"] = df_km[[c+"_b" for c in svc_bins]].sum(axis=1) if svc_bins else 0

        X_km  = df_km[["tenure","Service_Count","MonthlyCharges"]].values
        X_kms = StandardScaler().fit_transform(X_km)

        bc1, _ = st.columns([1,3])
        with bc1: n_clusters = st.slider("Clusters (k)", 2, 6, 3, key="kk")

        # Elbow
        inertias = [KMeans(n_clusters=k, random_state=42, n_init=10).fit(X_kms).inertia_
                    for k in range(2,8)]
        fig_elb = px.line(x=list(range(2,8)), y=inertias, markers=True,
                           title="Elbow Method for Optimal K",
                           labels={"x":"Number of Clusters (k)","y":"Inertia (WCSS)"})
        fig_elb.update_traces(line_color="#6366f1", marker_color="#6366f1", marker_size=8)
        fig_elb.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig_elb, use_container_width=True)

        km = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        df_km["Cluster"] = [f"Cluster {c+1}" for c in km.fit_predict(X_kms)]

        kk1, kk2 = st.columns(2, gap="medium")
        with kk1:
            fig = px.scatter(
                df_km.sample(min(2000, len(df_km)), random_state=1),
                x="tenure", y="MonthlyCharges", color="Cluster",
                opacity=0.65, title="Customer Segments: Tenure × Monthly Charges",
                color_discrete_sequence=PALETTE)
            fig.update_layout(**BASE_LAYOUT)
            st.plotly_chart(fig, use_container_width=True)
        with kk2:
            cr = (df_km.groupby("Cluster")["Churn_Num"]
                        .agg(["mean","count"]).reset_index())
            cr.columns = ["Cluster","Churn Rate","Size"]
            cr["Churn Rate %"] = cr["Churn Rate"] * 100
            fig = px.bar(cr, x="Cluster", y="Churn Rate %", text_auto=".1f",
                         color="Churn Rate %", color_continuous_scale="Reds",
                         title="Churn Rate (%) by Customer Cluster")
            fig.update_traces(marker_line_width=0, marker_cornerradius=4)
            fig.update_layout(**BASE_LAYOUT, coloraxis_showscale=False)
            st.plotly_chart(fig, use_container_width=True)

        section("3D Cluster Explorer — Tenure × Charges × Services")
        insight_box(
            "Rotate the 3D plot by clicking and dragging. "
            "Each axis represents a RFM proxy dimension used in clustering."
        )
        df_3d = df_km.sample(min(2500, len(df_km)), random_state=7)
        fig_3d = px.scatter_3d(
            df_3d, x="tenure", y="MonthlyCharges", z="Service_Count",
            color="Cluster", opacity=0.72,
            color_discrete_sequence=PALETTE,
            labels={"tenure": "Tenure (months)",
                    "MonthlyCharges": "Monthly Charges ($)",
                    "Service_Count": "Services Subscribed"},
            title="3D Customer Segmentation",
        )
        fig_3d.update_traces(marker=dict(size=3.5))
        fig_3d.update_layout(
            **{k: v for k, v in _BASE_NC.items() if k != "margin"},
            margin=dict(t=52, b=0, l=0, r=0), height=500,
            scene=dict(
                xaxis=dict(backgroundcolor="rgba(10,10,28,0)",
                           gridcolor="rgba(139,92,246,0.2)",
                           zerolinecolor="rgba(139,92,246,0.3)"),
                yaxis=dict(backgroundcolor="rgba(10,10,28,0)",
                           gridcolor="rgba(34,211,238,0.15)",
                           zerolinecolor="rgba(34,211,238,0.2)"),
                zaxis=dict(backgroundcolor="rgba(10,10,28,0)",
                           gridcolor="rgba(251,191,36,0.15)",
                           zerolinecolor="rgba(251,191,36,0.2)"),
                bgcolor="rgba(10,10,28,0)",
            ),
        )
        st.plotly_chart(fig_3d, use_container_width=True)

        section("Cluster Profile Summary")
        profile = (df_km.groupby("Cluster").agg(
            Size=("tenure","count"),
            Avg_Tenure=("tenure","mean"),
            Avg_Monthly=("MonthlyCharges","mean"),
            Avg_Services=("Service_Count","mean"),
            Churn_Rate=("Churn_Num","mean"),
        ).reset_index())
        profile["Churn_Rate %"]  = (profile["Churn_Rate"] * 100).round(1)
        profile["Avg_Tenure"]    = profile["Avg_Tenure"].round(1)
        profile["Avg_Monthly"]   = profile["Avg_Monthly"].round(2)
        profile["Avg_Services"]  = profile["Avg_Services"].round(2)
        st.dataframe(profile.drop(columns="Churn_Rate"), use_container_width=True, hide_index=True)

    # ── Survival Analysis ──────────────────────────────────────────────────────
    with tc:
        section("Kaplan-Meier Survival Analysis")
        insight_box(
            "Survival probability P(T > t) = probability a customer is still active "
            "after t months. Steeper descent = faster churn. "
            "Shaded bands = 95% confidence intervals (available with lifelines)."
        )
        surv_by = st.selectbox("Stratify by", ["Contract","InternetService","TechSupport"], key="sv")
        fig_km  = go.Figure()
        pal_km  = ["#6366f1","#f59e0b","#10b981","#e11d48"]

        if LIFELINES_OK:
            kmf = KaplanMeierFitter()
            for (grp_name, grp), cl in zip(df.groupby(surv_by), pal_km):
                if len(grp) < 10:
                    continue
                kmf.fit(grp["tenure"], event_observed=(grp["Churn_Num"]==1), label=str(grp_name))
                sf  = kmf.survival_function_
                ci  = kmf.confidence_interval_survival_function_
                col = str(grp_name)
                xs  = sf.index.tolist()
                fig_km.add_trace(go.Scatter(
                    x=xs, y=sf[col].tolist(), name=col,
                    line=dict(color=cl, width=2.5), mode="lines"))
                fig_km.add_trace(go.Scatter(
                    x=xs + xs[::-1],
                    y=ci.iloc[:,0].tolist() + ci.iloc[:,1].tolist()[::-1],
                    fill="toself", fillcolor=cl, opacity=0.12,
                    line=dict(color="rgba(0,0,0,0)"), showlegend=False))
        else:
            for (grp_name, grp), cl in zip(df.groupby(surv_by), pal_km):
                if len(grp) < 10:
                    continue
                t_sorted = np.sort(grp["tenure"].unique())
                sf_vals  = []
                for t in t_sorted:
                    at_risk = (grp["tenure"] >= t).sum()
                    events  = ((grp["tenure"] == t) & (grp["Churn_Num"] == 1)).sum()
                    sf_vals.append(1 - events/at_risk if at_risk > 0 else 1.0)
                cum_sf = np.cumprod(sf_vals)
                fig_km.add_trace(go.Scatter(
                    x=t_sorted.tolist(), y=cum_sf.tolist(), name=str(grp_name),
                    line=dict(color=cl, width=2.5), mode="lines"))

        fig_km.update_layout(
            title=f"Kaplan-Meier Survival Curves by {surv_by}",
            xaxis_title="Tenure (months)",
            yaxis_title="Survival Probability P(T > t)",
            yaxis_range=[0, 1.05],
            legend=dict(x=0.6, y=0.95, bgcolor="rgba(255,255,255,0.9)"),
            **BASE_LAYOUT)
        st.plotly_chart(fig_km, use_container_width=True)

        if not LIFELINES_OK:
            st.info("For exact KM curves with CI bands, run: `pip install lifelines`")

        section("Median Tenure at Churn — by Group")
        med_rows = []
        for grp_name, grp in df.groupby(surv_by):
            churned = grp[grp["Churn_Num"] == 1]["tenure"]
            med_rows.append({
                "Group":    str(grp_name),
                "Count":    len(grp),
                "Churned":  len(churned),
                "Churn Rate (%)": round(grp["Churn_Num"].mean()*100, 1),
                "Median Tenure at Churn (mo)": round(churned.median(), 1) if len(churned) > 0 else "N/A",
            })
        st.dataframe(pd.DataFrame(med_rows), use_container_width=True, hide_index=True)

    # ── Cohort Retention ───────────────────────────────────────────────────────
    with td:
        section("SaaS Cohort Retention Heatmap")
        insight_box(
            "Customers are grouped into acquisition year cohorts by inverting tenure "
            "(join_month = max_tenure − tenure). Each cell = % of cohort still active at that period. "
            "NaN = cohort has not yet reached that time horizon."
        )
        df_ch = df.copy()
        cur   = int(df_ch["tenure"].max()) + 1
        df_ch["Join_Month"] = cur - df_ch["tenure"]
        df_ch["Cohort"] = pd.cut(
            df_ch["Join_Month"],
            bins=[0,12,24,36,48,60,80],
            labels=["Year 1","Year 2","Year 3","Year 4","Year 5","Year 6"])
        df_ch = df_ch.dropna(subset=["Cohort"])

        periods = [0, 6, 12, 18, 24, 36, 48, 60]
        matrix  = {}
        for cohort, grp in df_ch.groupby("Cohort", observed=True):
            total = len(grp)
            rates = []
            for p in periods:
                if p == 0:
                    rates.append(100.0)
                else:
                    max_poss = cur - int(grp["Join_Month"].min())
                    rates.append(
                        round(100 * (grp["tenure"] >= p).sum() / total, 1)
                        if max_poss >= p else np.nan
                    )
            matrix[str(cohort)] = rates

        cohort_df = pd.DataFrame.from_dict(
            matrix, orient="index",
            columns=[f"M{p}" for p in periods])
        cohort_df.index.name = "Acquisition Cohort"

        fig_ch = px.imshow(cohort_df, text_auto=True,
                           color_continuous_scale="YlGnBu",
                           title="Cohort Retention Matrix (%)",
                           aspect="auto")
        fig_ch.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig_ch, use_container_width=True)
        st.caption(
            "Simulation note: Cohorts are derived from inverted tenure since the raw dataset "
            "lacks explicit signup timestamps. Diagonal decay pattern is characteristic of real SaaS data.")


# ═══════════════════════════════════════════════════════════════════════════════
#  PAGE 7: RISK INTELLIGENCE TABLE
# ═══════════════════════════════════════════════════════════════════════════════

elif "Risk" in page:
    page_header("Risk Intelligence Table",
                "Identify, prioritise, and export at-risk customers for retention outreach")

    fc1, fc2, fc3 = st.columns([1,1,2])
    with fc1: min_risk = st.slider("Min Risk Score", 0, 11, 5, key="mr")
    with fc2: n_show   = st.selectbox("Rows to show", [25, 50, 100, 250, "All"], index=1)
    with fc3: search_q = st.text_input("Search Customer ID", placeholder="e.g. CUST-00042 or any partial ID")

    cols_show = ["customerID","Contract","InternetService","PaymentMethod",
                 "tenure","MonthlyCharges","TotalCharges","TechSupport",
                 "Tenure_Segment","Risk_Score","Churn"]
    cols_show = [c for c in cols_show if c in df.columns]

    risk_df = df[cols_show].sort_values("Risk_Score", ascending=False)
    risk_df = risk_df[risk_df["Risk_Score"] >= min_risk]
    if search_q.strip() and "customerID" in risk_df.columns:
        risk_df = risk_df[
            risk_df["customerID"].str.contains(search_q.strip(), case=False, na=False)]
    if n_show != "All":
        risk_df = risk_df.head(int(n_show))

    n_at_risk  = len(df[df["Risk_Score"] >= min_risk])
    n_churned  = len(df[(df["Risk_Score"] >= min_risk) & (df["Churn_Num"] == 1)])
    mrr_seg    = df[df["Risk_Score"] >= min_risk]["MonthlyCharges"].sum()
    max_score  = int(df["Risk_Score"].max())

    rk1,rk2,rk3,rk4 = st.columns(4, gap="small")
    with rk1: kpi("At-Risk Customers", f"{n_at_risk:,}",  f"Risk Score ≥ {min_risk}")
    with rk2: kpi("Confirmed Churned", f"{n_churned:,}",
                  f"{n_churned/n_at_risk*100:.1f}% of segment", "alert")
    with rk3: kpi("MRR at Risk",       f"${mrr_seg:,.0f}", "monthly revenue at risk", "alert")
    with rk4: kpi("Max Risk Score",    f"{max_score}",     "out of 11", "amber")

    st.markdown("<br>", unsafe_allow_html=True)

    # Styled dataframe
    def _col_churn(v):
        return "color:#e11d48;font-weight:700" if v == "Yes" else "color:#059669;font-weight:600"
    def _col_risk(v):
        if v >= 8:  return "background:#fee2e2;color:#dc2626;font-weight:800"
        if v >= 5:  return "background:#fef3c7;color:#d97706;font-weight:700"
        return ""

    styled = risk_df.style
    if "Churn"      in risk_df.columns: styled = styled.applymap(_col_churn, subset=["Churn"])
    if "Risk_Score" in risk_df.columns: styled = styled.applymap(_col_risk,  subset=["Risk_Score"])

    st.dataframe(styled, use_container_width=True, hide_index=True, height=440)

    dl_col, *_ = st.columns([1, 4])
    with dl_col:
        csv_bytes = risk_df.to_csv(index=False).encode()
        st.download_button("⬇  Download Risk Table CSV", data=csv_bytes,
                            file_name="churn_risk_table.csv", mime="text/csv")

    # ── Charts ─────────────────────────────────────────────────────────────────
    section("Risk Score Analytics")
    rc1, rc2 = st.columns(2, gap="medium")

    with rc1:
        fig = px.histogram(df[df["Risk_Score"] >= min_risk], x="Risk_Score",
                           color="Churn", barmode="overlay", nbins=12,
                           color_discrete_map=CHURN_CLR,
                           title="Risk Score Distribution — Filtered Segment")
        fig.update_layout(**BASE_LAYOUT)
        st.plotly_chart(fig, use_container_width=True)

    with rc2:
        rs_cr = (df.groupby("Risk_Score")["Churn_Num"]
                   .agg(["mean","count"]).reset_index())
        rs_cr.columns = ["Risk_Score","Churn_Rate","Count"]
        rs_cr["Churn_Rate %"] = rs_cr["Churn_Rate"] * 100
        fig = px.bar(rs_cr, x="Risk_Score", y="Churn_Rate %", text_auto=".1f",
                     color="Churn_Rate %", color_continuous_scale="Reds",
                     hover_data={"Count": True},
                     title="Actual Churn Rate (%) by Risk Score Level")
        fig.update_traces(marker_line_width=0, marker_cornerradius=4)
        fig.update_layout(**BASE_LAYOUT, coloraxis_showscale=False, yaxis_title="Churn Rate (%)")
        st.plotly_chart(fig, use_container_width=True)

    section("Risk Score — Component Breakdown")
    sc_df = pd.DataFrame([
        {"Risk Factor": "Month-to-month Contract",  "Points": 3},
        {"Risk Factor": "Fiber Optic Internet",     "Points": 2},
        {"Risk Factor": "Electronic Check Payment", "Points": 2},
        {"Risk Factor": "Tenure ≤ 12 months",       "Points": 2},
        {"Risk Factor": "Monthly Charges > $70",    "Points": 1},
        {"Risk Factor": "No Tech Support",          "Points": 1},
    ]).sort_values("Points")
    fig = px.bar(sc_df, x="Points", y="Risk Factor", orientation="h",
                 color="Points", color_continuous_scale="Oranges",
                 title="Heuristic Risk Score Components (Max Score = 11)")
    fig.update_traces(marker_line_width=0, marker_cornerradius=4)
    fig.update_layout(**BASE_LAYOUT, coloraxis_showscale=False)
    st.plotly_chart(fig, use_container_width=True)
