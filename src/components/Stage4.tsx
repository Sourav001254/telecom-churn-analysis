import { useState } from 'react';
import { CodeSection } from './CodeSection';
import { LayoutDashboard, FileCode2, Package, PlayCircle } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

const DASHBOARD_CODE = `import dash
from dash import dcc, html, Input, Output, dash_table
import dash_bootstrap_components as dbc
import plotly.express as px
import plotly.graph_objects as go
import pandas as pd
import numpy as np

# --- 1. Load and Prep Data ---
load_error = None
try:
    df = pd.read_csv("clean_telco.csv")
    df = df.rename(columns={'customerID': 'CustomerID'}, errors='ignore')
except Exception as e:
    try:
        url = "https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/master/data/Telco-Customer-Churn.csv"
        df = pd.read_csv(url)
        df['TotalCharges'] = pd.to_numeric(df['TotalCharges'], errors='coerce').fillna(0)
        df = df.rename(columns={'customerID': 'CustomerID'}, errors='ignore')
    except Exception as e2:
        df = pd.DataFrame()
        load_error = f"CRITICAL: Failed to load both local and remote datasets. Error: {str(e2)}"

if not df.empty:
    # Standardize Churn Column
    if df['Churn'].dtype == 'O':
        df['Churn_Label'] = df['Churn']
        df['Churn'] = df['Churn'].apply(lambda x: 1 if x == 'Yes' else 0)
    else:
        df['Churn_Label'] = df['Churn'].apply(lambda x: 'Yes' if x == 1 else 'No')

    # Create Tenure Segments
    if 'tenure' in df.columns:
        conditions = [
            (df['tenure'] <= 12),
            (df['tenure'] > 12) & (df['tenure'] <= 36),
            (df['tenure'] > 36)
        ]
        choices = ['Early (0-12m)', 'Mid (13-36m)', 'Loyal (37m+)']
        df['Tenure_Segment'] = np.select(conditions, choices)

    # Calculate Risk Score (Heuristic based on Stage 3 EDA)
    df['Risk_Score'] = 0
    if 'Contract' in df.columns and df['Contract'].dtype == 'O':
        df.loc[df['Contract'] == 'Month-to-month', 'Risk_Score'] += 3
        df.loc[df['InternetService'] == 'Fiber optic', 'Risk_Score'] += 2
        df.loc[df['PaymentMethod'] == 'Electronic check', 'Risk_Score'] += 2
    if 'tenure' in df.columns:
        df.loc[df['tenure'] <= 12, 'Risk_Score'] += 2
    if 'MonthlyCharges' in df.columns:
        df.loc[df['MonthlyCharges'] > 70, 'Risk_Score'] += 1

# Professional Color Palette
CHURN_COLOR = "#E74C3C" # Red
RETAIN_COLOR = "#2ECC71" # Green
COLOR_MAP = {"Yes": CHURN_COLOR, "No": RETAIN_COLOR, 1: CHURN_COLOR, 0: RETAIN_COLOR}

# --- 2. Initialize App ---
app = dash.Dash(__name__, external_stylesheets=[dbc.themes.FLATLY])
app.title = "Telecom Churn Dashboard"

# --- 3. Layout ---
if load_error:
    app.layout = dbc.Container([
        dbc.Alert(load_error, color="danger", className="mt-5")
    ])
else:
    sidebar = html.Div(
        [
            html.H4("Filters", className="display-6"),
            html.Hr(),
            html.P("Contract Type", className="lead"),
            dcc.Dropdown(
                id='contract-filter',
                options=[{'label': i, 'value': i} for i in df['Contract'].unique()] if 'Contract' in df.columns else [],
                multi=True,
                placeholder="Select Contract(s)"
            ),
            html.Br(),
            html.P("Internet Service", className="lead"),
            dcc.Dropdown(
                id='internet-filter',
                options=[{'label': i, 'value': i} for i in df['InternetService'].unique()] if 'InternetService' in df.columns else [],
                multi=True,
                placeholder="Select Internet Service"
            ),
            html.Br(),
            dbc.Checklist(
                options=[{"label": "Senior Citizens Only", "value": 1}],
                value=[],
                id="senior-filter",
                switch=True,
            ),
        ],
        style={"padding": "2rem 1rem", "backgroundColor": "#f8f9fa", "minHeight": "100vh"}
    )

    content = html.Div(
        [
            html.H2("Telecom Customer Churn Analytics", className="text-primary mt-3"),
            html.P("Identify at-risk customers, revenue impact, and leading indicators of attrition.", className="text-muted"),
            html.Hr(),
            
            dcc.Loading(
                id="loading-1",
                type="default",
                children=[
                    # KPI Row
                    dbc.Row(id='kpi-cards', className="mb-4"),
                    
                    # Charts Row 1
                    dbc.Row([
                        dbc.Col(dbc.Card(dcc.Graph(id='contract-chart'), body=True, className="shadow-sm border-0"), md=6),
                        dbc.Col(dbc.Card(dcc.Graph(id='tenure-chart'), body=True, className="shadow-sm border-0"), md=6)
                    ], className="mb-4"),
                    
                    # Charts Row 2
                    dbc.Row([
                        dbc.Col(dbc.Card(dcc.Graph(id='violin-chart'), body=True, className="shadow-sm border-0"), md=6),
                        dbc.Col(dbc.Card(dcc.Graph(id='heatmap-chart'), body=True, className="shadow-sm border-0"), md=6)
                    ], className="mb-4"),
                    
                    # Table Row
                    html.H4("Top 50 At-Risk Customers", className="mt-5 mb-3"),
                    dbc.Card(
                        dbc.CardBody(html.Div(id='risk-table-container')),
                        className="shadow-sm border-0"
                    )
                ]
            )
        ],
        style={"padding": "2rem"}
    )

    app.layout = dbc.Container(
        [
            dbc.Row(
                [
                    dbc.Col(sidebar, md=3, className="border-end px-0"),
                    dbc.Col(content, md=9)
                ]
            )
        ],
        fluid=True
    )

    # --- 4. Callbacks ---
    @app.callback(
        [Output('kpi-cards', 'children'),
         Output('contract-chart', 'figure'),
         Output('tenure-chart', 'figure'),
         Output('violin-chart', 'figure'),
         Output('heatmap-chart', 'figure'),
         Output('risk-table-container', 'children')],
        [Input('contract-filter', 'value'),
         Input('internet-filter', 'value'),
         Input('senior-filter', 'value')]
    )
    def update_dashboard(contract, internet, senior):
        dff = df.copy()
        
        # 1. Apply Filters (Handle None gracefully)
        if contract and len(contract) > 0 and 'Contract' in dff.columns:
            dff = dff[dff['Contract'].isin(contract)]
        if internet and len(internet) > 0 and 'InternetService' in dff.columns:
            dff = dff[dff['InternetService'].isin(internet)]
        if senior and len(senior) > 0 and 1 in senior and 'SeniorCitizen' in dff.columns:
            dff = dff[dff['SeniorCitizen'] == 1]
        
        # 2. Compute KPIs
        total_cust = len(dff)
        churn_rate = (dff['Churn'].mean() * 100) if total_cust > 0 else 0
        rev_risk = dff[dff['Churn'] == 1]['MonthlyCharges'].sum() if 'MonthlyCharges' in dff.columns else 0
        avg_tenure_churn = dff[dff['Churn'] == 1]['tenure'].mean() if total_cust > 0 and 'tenure' in dff.columns else 0
        
        kpi_cards = [
            dbc.Col(dbc.Card(dbc.CardBody([html.H6("Total Customers", className="text-muted"), html.H3(f"{total_cust:,}")]), className="shadow-sm border-0"), md=3),
            dbc.Col(dbc.Card(dbc.CardBody([html.H6("Churn Rate", className="text-muted"), html.H3(f"{churn_rate:.1f}%", className="text-danger")]), className="shadow-sm border-0"), md=3),
            dbc.Col(dbc.Card(dbc.CardBody([html.H6("MRR at Risk", className="text-muted"), html.H3("$" + f"{rev_risk:,.2f}")]), color="danger", outline=True, className="shadow-sm border-0"), md=3),
            dbc.Col(dbc.Card(dbc.CardBody([html.H6("Avg Tenure (Churned)", className="text-muted"), html.H3(f"{avg_tenure_churn:.1f} mos")]), className="shadow-sm border-0"), md=3),
        ]
        
        # 3. Contract Chart (Grouped Bar)
        if 'Contract' in dff.columns and 'Churn_Label' in dff.columns:
            contract_df = dff.groupby(['Contract', 'Churn_Label']).size().reset_index(name='Count')
            fig_contract = px.bar(contract_df, x='Contract', y='Count', color='Churn_Label', barmode='group',
                                  color_discrete_map=COLOR_MAP, title="Churn by Contract Type")
            fig_contract.update_layout(plot_bgcolor='white', margin=dict(t=40, l=10, r=10, b=10))
        else:
            fig_contract = go.Figure()
        
        # 4. Tenure Donut Chart
        if 'Tenure_Segment' in dff.columns:
            tenure_churn = dff[dff['Churn'] == 1].groupby('Tenure_Segment').size().reset_index(name='Count')
            fig_tenure = px.pie(tenure_churn, names='Tenure_Segment', values='Count', hole=0.45,
                                title="Churned Customers by Tenure Segment")
            fig_tenure.update_layout(margin=dict(t=40, l=10, r=10, b=10))
        else:
            fig_tenure = go.Figure()
        
        # 5. Monthly Charges Violin Plot
        if 'MonthlyCharges' in dff.columns:
            fig_violin = px.violin(dff, x='Churn_Label', y='MonthlyCharges', color='Churn_Label', box=True, points="all",
                                   hover_data=dff.columns, color_discrete_map=COLOR_MAP, title="Monthly Charges Distribution")
            fig_violin.update_layout(plot_bgcolor='white', margin=dict(t=40, l=10, r=10, b=10))
        else:
            fig_violin = go.Figure()
        
        # 6. Heatmap: Internet Service x Payment Method
        if 'InternetService' in dff.columns and 'PaymentMethod' in dff.columns:
            heatmap_df = dff.pivot_table(values='Churn', index='InternetService', columns='PaymentMethod', aggfunc='mean').fillna(0)
            fig_heatmap = px.imshow(heatmap_df, text_auto=".1%", aspect="auto", color_continuous_scale="Reds",
                                    title="Churn Rate Heatmap (Internet Service x Payment)")
            fig_heatmap.update_layout(margin=dict(t=40, l=10, r=10, b=10))
        else:
            fig_heatmap = go.Figure()
            
        # 7. Table Generation
        risk_df = dff.sort_values(by='Risk_Score', ascending=False).head(50)
        cols = []
        for col in ['CustomerID', 'Contract', 'tenure', 'MonthlyCharges', 'Risk_Score']:
            if col in risk_df.columns:
                cols.append(col)
        
        table = dash_table.DataTable(
            data=risk_df.to_dict('records'),
            columns=[{'name': i, 'id': i} for i in cols],
            page_size=10,
            sort_action='native',
            filter_action='native',
            style_header={'backgroundColor': '#2C3E50', 'color': 'white', 'fontWeight': 'bold'},
            style_cell={'textAlign': 'left', 'padding': '12px', 'fontFamily': 'sans-serif'},
            style_data_conditional=[{
                'if': {'row_index': 'odd'},
                'backgroundColor': '#f8f9fa'
            }]
        )
        
        return kpi_cards, fig_contract, fig_tenure, fig_violin, fig_heatmap, table

if __name__ == '__main__':
    app.run_server(debug=True, port=8050)
`;

const REQUIREMENTS_CODE = `dash==2.14.2
dash-bootstrap-components==1.5.0
plotly==5.18.0
pandas==2.1.4
numpy==1.26.2`;

export function Stage4() {
  const [activeTab, setActiveTab] = useState<'app' | 'requirements' | 'instructions'>('instructions');

  return (
    <div className="animate-in fade-in duration-500 relative">
      <header className="mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-50 border border-rose-100 text-rose-600 text-xs font-semibold mb-4 tracking-wide uppercase shadow-sm">
          Phase 04
        </div>
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4">
          Interactive Dashboarding
        </h2>
        <p className="text-slate-500 text-base md:text-lg leading-relaxed max-w-2xl font-light">
          Transitioning from static notebook charts to a complete, production-ready interactive dashboard using Plotly Dash and Dash Bootstrap Components.
        </p>
      </header>

      <div className="flex gap-2 border-b border-slate-200/60 mb-8 overflow-x-auto pb-4">
        {[
          { id: 'instructions', label: 'Deployment Guide', icon: PlayCircle },
          { id: 'app', label: 'app.py Component', icon: FileCode2 },
          { id: 'requirements', label: 'requirements.txt', icon: Package }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-2.5 flex items-center gap-2 text-sm font-medium whitespace-nowrap transition-all rounded-xl ${
                activeTab === tab.id 
                  ? 'bg-white text-rose-600 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-200/60 font-semibold' 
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
        
        {activeTab === 'instructions' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-8 rounded-[2rem] bg-white border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] h-fit">
              <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center mb-6 shadow-sm">
                <PlayCircle className="w-6 h-6 text-orange-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-6">How to Run Locally</h3>
              
              <ol className="space-y-6 relative border-l border-slate-100 ml-3">
                <li className="pl-6 relative">
                  <span className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">1</span>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">Set up environment</h4>
                  <p className="text-sm font-medium text-slate-500">Create a virtual environment and activate it.</p>
                  <code className="block mt-2 bg-slate-50 border border-slate-100 p-2 rounded-lg text-[11px] font-mono text-slate-600">
                    python -m venv venv<br/>source venv/bin/activate
                  </code>
                </li>
                
                <li className="pl-6 relative">
                  <span className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">2</span>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">Install Dependencies</h4>
                  <p className="text-sm font-medium text-slate-500">Copy the code from the requirements tab into <code className="text-orange-600">requirements.txt</code>.</p>
                  <code className="block mt-2 bg-slate-50 border border-slate-100 p-2 rounded-lg text-[11px] font-mono text-slate-600">
                    pip install -r requirements.txt
                  </code>
                </li>

                <li className="pl-6 relative">
                  <span className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">3</span>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">Launch Application</h4>
                  <p className="text-sm font-medium text-slate-500">Ensure <code className="text-orange-600">clean_telco.csv</code> and <code className="text-orange-600">app.py</code> are in the same folder.</p>
                  <code className="block mt-2 bg-slate-50 border border-slate-100 p-2 rounded-lg text-[11px] font-mono text-slate-600">
                    python app.py
                  </code>
                </li>
              </ol>
            </div>

            <div className="p-8 rounded-[2rem] bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-[0_15px_40px_rgb(0,0,0,0.15)] relative overflow-hidden group h-fit">
              <div className="absolute top-0 right-0 w-48 h-48 bg-rose-500/10 blur-[40px] rounded-full pointer-events-none group-hover:opacity-100 opacity-50 transition-opacity"></div>
              
              <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center mb-6 shadow-sm relative z-10">
                <LayoutDashboard className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-6 relative z-10">Dashboard Features Built</h3>
              
              <ul className="space-y-4 relative z-10 mb-8">
                <li className="flex gap-3 text-sm text-slate-300 leading-relaxed font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0"></span>
                  <span><strong className="text-white">KPI Top Bar:</strong> Real-time aggregation of Total Cohort size, At-Risk Monthly Revenue ($), and global Churn Rate.</span>
                </li>
                <li className="flex gap-3 text-sm text-slate-300 leading-relaxed font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0"></span>
                  <span><strong className="text-white">Interactive Charts:</strong> Violin plots for precise distribution tracking, Tenure donuts, and Cross-tabular heatmaps.</span>
                </li>
                <li className="flex gap-3 text-sm text-slate-300 leading-relaxed font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0"></span>
                  <span><strong className="text-white">Dynamic Filters:</strong> Sidebar populated with reactive multi-select dropdowns that instantly re-render both charts and datatables.</span>
                </li>
                <li className="flex gap-3 text-sm text-slate-300 leading-relaxed font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0"></span>
                  <span><strong className="text-white">Risk Engine Table:</strong> A searchable, sortable <code className="bg-white/10 px-1 py-0.5 rounded font-mono text-[10px]">dash_table.DataTable</code> displaying the Top 50 highest-risk customers.</span>
                </li>
              </ul>
              
              <div className="relative z-10 p-5 bg-white/5 border border-white/10 rounded-2xl">
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-3 flex items-center justify-between">
                  <span>Live KPI Demo (Recharts)</span>
                  <span className="text-rose-400 border border-rose-400/30 bg-rose-400/10 px-2 py-0.5 rounded">Interactive</span>
                </p>
                <div className="h-[200px] w-full" role="img" aria-label="Pie chart showing contract type distribution">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Month-to-month', value: 3875, color: '#f43f5e' },
                          { name: 'Two year', value: 1695, color: '#10b981' },
                          { name: 'One year', value: 1473, color: '#3b82f6' },
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {[
                          { name: 'Month-to-month', value: 3875, color: '#f43f5e' },
                          { name: 'Two year', value: 1695, color: '#10b981' },
                          { name: 'One year', value: 1473, color: '#3b82f6' },
                        ].map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc', fontSize: '12px' }}
                        itemStyle={{ color: '#f8fafc' }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'app' && (
          <div className="space-y-6 animate-in fade-in duration-500">
             <div className="mb-6 p-5 rounded-2xl bg-white border border-slate-200/60 shadow-sm">
              <p className="text-slate-600 text-sm leading-relaxed font-medium mt-1">
                <strong className="text-slate-900 block mb-1 uppercase text-xs tracking-wider">Dash Application Core</strong>
                This script declares the layout using Dash Bootstrap Components (`dbc.themes.FLATLY`) and hooks up dynamic callbacks to re-render Plotly Express charts dynamically based on sidebar filter context.
              </p>
            </div>
            <CodeSection code={DASHBOARD_CODE} filename="app.py" />
          </div>
        )}

        {activeTab === 'requirements' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="mb-6 p-5 rounded-2xl bg-white border border-slate-200/60 shadow-sm">
              <p className="text-slate-600 text-sm leading-relaxed font-medium">
                Standard strict dependency locking to guarantee visual consistency and identical API signatures for Plotly Express mappings.
              </p>
            </div>
            <CodeSection code={REQUIREMENTS_CODE} filename="requirements.txt" />
          </div>
        )}
      </div>
    </div>
  );
}
