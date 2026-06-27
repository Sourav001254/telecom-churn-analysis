import { useState } from 'react';
import { Target, Presentation, Mail, Linkedin, Lightbulb, FileText } from 'lucide-react';

export function Stage5() {
  const [activeTab, setActiveTab] = useState<'exec' | 'strategy' | 'deck' | 'comms'>('exec');

  return (
    <div className="animate-in fade-in duration-500 relative">
      <header className="mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-100 text-amber-600 text-xs font-semibold mb-4 tracking-wide uppercase shadow-sm">
          Phase 05
        </div>
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4">
          Insights & Communication
        </h2>
        <p className="text-slate-500 text-base md:text-lg leading-relaxed max-w-2xl font-light">
          Translating complex statistical models into actionable business intelligence. Here we bridge the gap between data science and executive decision-making.
        </p>
      </header>

      <div className="flex gap-2 border-b border-slate-200/60 mb-8 overflow-x-auto pb-4">
        {[
          { id: 'exec', label: 'Executive Summary', icon: Target },
          { id: 'strategy', label: 'Retention Playbook', icon: Lightbulb },
          { id: 'deck', label: 'Deck Outline', icon: Presentation },
          { id: 'comms', label: 'Outreach & Portfolio', icon: Mail }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-2.5 flex items-center gap-2 text-sm font-medium whitespace-nowrap transition-all rounded-xl ${
                activeTab === tab.id 
                  ? 'bg-white text-amber-600 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-slate-200/60 font-semibold' 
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
        
        {/* Executive Summary & Drivers */}
        {activeTab === 'exec' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            
            {/* Executive Summary Card */}
            <div className="p-8 rounded-[2rem] bg-white border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 transition-transform duration-300">
              <div className="flex items-center gap-4 mb-8 border-b border-slate-100 pb-6">
                <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center p-2.5">
                  <FileText className="w-full h-full text-amber-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Executive Summary</h3>
                  <p className="text-slate-500 font-medium">30-second brief for C-Suite Leadership</p>
                </div>
              </div>
              
              <ul className="space-y-6">
                <li className="flex gap-4">
                  <div className="w-2 h-2 rounded-full bg-amber-500 mt-2 shrink-0 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>
                  <p className="text-slate-700 leading-relaxed font-medium text-lg">
                    <strong className="text-slate-900 block mb-1">High Attrition in Early Lifecycle:</strong> 
                    Nearly half (47%) of our customer losses occur within the first 12 months, signaling a critical failure in our onboarding and early-stage engagement processes.
                  </p>
                </li>
                <li className="flex gap-4">
                  <div className="w-2 h-2 rounded-full bg-amber-500 mt-2 shrink-0 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>
                  <p className="text-slate-700 leading-relaxed font-medium text-lg">
                    <strong className="text-slate-900 block mb-1">Contract Structure is the Primary Lever:</strong> 
                    Customers on Month-to-Month contracts are abandoning service at an unsustainable rate (42%), whereas those locked into 1-year or 2-year contracts show remarkable stability.
                  </p>
                </li>
                <li className="flex gap-4">
                  <div className="w-2 h-2 rounded-full bg-amber-500 mt-2 shrink-0 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>
                  <p className="text-slate-700 leading-relaxed font-medium text-lg">
                    <strong className="text-slate-900 block mb-1">Fiber Optic Dissatisfaction:</strong> 
                    Our premium Fiber Optic service suffers from a disproportionately high churn rate (41%), suggesting systemic service reliability issues or a stark misalignment between pricing and customer perceived value.
                  </p>
                </li>
              </ul>
            </div>

            {/* Top 5 Drivers Table */}
            <div className="bg-white rounded-[2rem] border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden hover:-translate-y-1 transition-transform duration-300">
              <div className="p-8 border-b border-slate-100 bg-slate-50 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center p-2.5 shadow-sm">
                  <Target className="w-full h-full text-red-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Top 5 Primary Churn Drivers</h3>
                  <p className="text-sm text-slate-500 font-medium">Ranked by volumetric risk and immediate business impact.</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-white border-b border-slate-200 uppercase text-[10px] tracking-widest text-slate-400">
                    <tr>
                      <th className="px-8 py-4 font-bold">Driver Name</th>
                      <th className="px-4 py-4 font-bold text-right">Segment Churn</th>
                      <th className="px-4 py-4 font-bold text-right">Est. MRR Risk</th>
                      <th className="px-8 py-4 font-bold">Recommended Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600 font-medium">
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-4 font-bold text-slate-900">Tenure &lt; 12 Months</td>
                      <td className="px-4 py-4 text-right font-mono text-red-600 font-bold">47%</td>
                      <td className="px-4 py-4 text-right font-mono text-slate-500">$1.2M</td>
                      <td className="px-8 py-4">Revamp 90-day onboarding sequence.</td>
                    </tr>
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-4 font-bold text-slate-900">Electronic Check Users</td>
                      <td className="px-4 py-4 text-right font-mono text-red-600 font-bold">45%</td>
                      <td className="px-4 py-4 text-right font-mono text-slate-500">$850K</td>
                      <td className="px-8 py-4">Incentivize auto-pay (credit card/bank) migration.</td>
                    </tr>
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-4 font-bold text-slate-900">Month-to-Month Contract</td>
                      <td className="px-4 py-4 text-right font-mono text-red-600 font-bold">42%</td>
                      <td className="px-4 py-4 text-right font-mono text-slate-500">$2.1M</td>
                      <td className="px-8 py-4">Offer proactive discounts for 1-year upgrades.</td>
                    </tr>
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-4 font-bold text-slate-900">Fiber Optic Internet</td>
                      <td className="px-4 py-4 text-right font-mono text-red-600 font-bold">41%</td>
                      <td className="px-4 py-4 text-right font-mono text-slate-500">$1.8M</td>
                      <td className="px-8 py-4">Audit local network outages & pricing parity.</td>
                    </tr>
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-4 font-bold text-slate-900">No Tech Support</td>
                      <td className="px-4 py-4 text-right font-mono text-red-600 font-bold">41%</td>
                      <td className="px-4 py-4 text-right font-mono text-slate-500">$920K</td>
                      <td className="px-8 py-4">Bundle basic tech support into default plans.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Retention Strategy Playbook */}
        {activeTab === 'strategy' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-500">
            {/* Quick Wins */}
            <div className="p-8 rounded-[2rem] bg-white border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 transition-transform">
              <div className="inline-block px-3 py-1 bg-green-50 text-green-600 text-[10px] font-bold uppercase tracking-widest rounded-lg border border-green-100 mb-6">Immediate (&lt;1 Month)</div>
              <h3 className="text-xl font-bold text-slate-900 mb-6">Quick Wins</h3>
              <ul className="space-y-5">
                <li className="flex gap-3 text-sm text-slate-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0"></span>
                  <span><strong className="text-slate-900 block mb-0.5">Auto-Pay Incentive:</strong> Offer a $5/month discount for users switching from Electronic Check to Credit Card Auto-Pay to immediately reduce payment-friction churn.</span>
                </li>
                <li className="flex gap-3 text-sm text-slate-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0"></span>
                  <span><strong className="text-slate-900 block mb-0.5">M2M Proactive Promotion:</strong> Send targeted email campaigns to Month-to-Month users approaching month 6, offering a free hardware upgrade if they sign a 1-year contract.</span>
                </li>
                <li className="flex gap-3 text-sm text-slate-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0"></span>
                  <span><strong className="text-slate-900 block mb-0.5">At-Risk Rescue Team:</strong> Route the Top 50 High-Risk customers (identified in Phase 4) directly to our senior customer retention specialists for proactive "check-in" calls.</span>
                </li>
              </ul>
            </div>

            {/* Medium Term */}
            <div className="p-8 rounded-[2rem] bg-white border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 transition-transform">
              <div className="inline-block px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-widest rounded-lg border border-blue-100 mb-6">Medium Term (1-6 Mos)</div>
              <h3 className="text-xl font-bold text-slate-900 mb-6">Tactical Shifts</h3>
              <ul className="space-y-5">
                <li className="flex gap-3 text-sm text-slate-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></span>
                  <span><strong className="text-slate-900 block mb-0.5">Onboarding Overhaul:</strong> Redesign the first 90-day customer journey. Implement weekly usage summaries, automated tutorials, and an accelerated support tier for new users.</span>
                </li>
                <li className="flex gap-3 text-sm text-slate-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></span>
                  <span><strong className="text-slate-900 block mb-0.5">Service Bundling:</strong> Revamp packages so that "Tech Support" and "Online Security" are included by default in premium Fiber Optic plans, as lacking these drives massive churn.</span>
                </li>
              </ul>
            </div>

            {/* Long Term */}
            <div className="p-8 rounded-[2rem] bg-slate-900 border border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.1)] text-white hover:-translate-y-1 transition-transform">
              <div className="inline-block px-3 py-1 bg-white/10 text-white text-[10px] font-bold uppercase tracking-widest rounded-lg border border-white/20 mb-6">Long Term (&gt;6 Mos)</div>
              <h3 className="text-xl font-bold text-white mb-6">Structural Change</h3>
              <ul className="space-y-5">
                <li className="flex gap-3 text-sm text-slate-300 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0"></span>
                  <span><strong className="text-white block mb-0.5">Fiber Optic Infrastructure Audit:</strong> Initiate an enterprise-wide technical and pricing audit of our Fiber Optic service. We must determine if the 41% churn is due to network instability (requiring Capex investment) or extreme price sensitivity (requiring a structural pricing adjustment).</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Deck Outline */}
        {activeTab === 'deck' && (
          <div className="bg-white rounded-[2rem] border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden animate-in fade-in duration-500">
            <div className="p-8 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
               <div>
                  <h3 className="text-xl font-bold text-slate-900">PowerPoint Deck Outline</h3>
                  <p className="text-sm text-slate-500 font-medium mt-1">Suggested flow for final stakeholder presentation.</p>
               </div>
            </div>
            <div className="divide-y divide-slate-100">
              {[
                { n: 1, title: "Executive Overview", desc: "A high-level view of our current 26.5% unified churn rate over the last year. Focus on the total estimated monthly recurring revenue currently at risk." },
                { n: 2, title: "The At-Risk Landscape", desc: "A demographic and geographic breakdown of who is leaving. Establishes that this is primarily a structural contract and service issue, not just a demographic shift." },
                { n: 3, title: "Core Driver: The Month-to-Month Trap", desc: "Deep dive into the 42% M2M churn statistic vs the stability of 2-year contracts. Include the MRR bridge demonstrating losses." },
                { n: 4, title: "Core Driver: The 90-Day Danger Zone", desc: "Examine the survival curve showing massive drop-offs before month 12. Emphasize the failure points in our current onboarding workflow." },
                { n: 5, title: "Product Focus: Fiber Optic Instability", desc: "Address the elephant in the room: our premium product has a 41% churn rate. Cross-tabulate this with the lack of tech support adoption." },
                { n: 6, title: "Predictive Analytics Engine", desc: "Introduce the machine learning model briefly. Explain how we can now predict a customer's exit likelihood with 82% precision before they actually leave." },
                { n: 7, title: "Live Dashboard Walkthrough", desc: "A screenshot or embedded video of the interactive Plotly Dash application. Show executives how the Customer Success team can export the daily top 50 high-risk lists." },
                { n: 8, title: "Strategic Roadmap", desc: "Present the 3-tier action plan: quick wins (auto-pay incentives), medium-term (bundling), and long-term (Fiber audit). Conclude with expected ROI on retention." },
              ].map((slide) => (
                <div key={slide.n} className="p-6 flex gap-6 hover:bg-slate-50 transition-colors">
                  <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-mono font-bold text-slate-400 shrink-0">
                    {slide.n.toString().padStart(2, '0')}
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900 mb-1">{slide.title}</h4>
                    <p className="text-sm text-slate-600 font-medium leading-relaxed">{slide.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Comms & Portfolio */}
        {activeTab === 'comms' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-500">
            
            {/* Email Draft */}
            <div className="rounded-[2rem] border border-slate-200/60 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4">
                <Mail className="w-5 h-5 text-slate-400" />
                <h3 className="font-bold text-slate-900">Stakeholder Email Template</h3>
              </div>
              <div className="bg-slate-50 rounded-xl border border-slate-100 p-6 font-sans text-sm text-slate-700 leading-relaxed space-y-4">
                <p><span className="text-slate-400 font-mono text-xs uppercase">To:</span> vp.customersuccess@telco.com</p>
                <p><span className="text-slate-400 font-mono text-xs uppercase">Subject:</span> Action Required: Addressing $2.1M MRR Risk in M2M Contracts</p>
                <hr className="border-slate-200" />
                <p>Hi [Name],</p>
                <p>I recently completed a comprehensive attrition analysis on our Q3 customer churn data. The model isolated several critical weak points, most notably that <strong>42% of Month-to-Month customers are churning</strong>, placing approximately $2.1M in MRR at risk.</p>
                <p>Furthermore, nearly half of our total churn occurs within the first 12 months, pointing toward structural gaps in onboarding and the "Electronic Check" payment flow.</p>
                <p>I have built an interactive dashboard surfacing the Top 50 At-Risk customers for your team to intervene immediately, alongside a 3-tier retention strategy playbook.</p>
                <p>Could we schedule 15 minutes next Tuesday to review the dashboard and align on deploying the auto-pay incentive campaign?</p>
                <p>Best regards,<br/>[Your Name]<br/>Senior Data Analyst</p>
              </div>
            </div>

            {/* LinkedIn Post */}
            <div className="rounded-[2rem] border border-slate-200/60 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4">
                <Linkedin className="w-5 h-5 text-[#0A66C2]" />
                <h3 className="font-bold text-slate-900">LinkedIn Project Post</h3>
              </div>
              <div className="bg-slate-50 rounded-xl border border-slate-100 p-6 font-sans text-sm text-slate-700 leading-relaxed shadow-sm">
                <p>
                  🚀 Just wrapped up an end-to-end Telecom Customer Churn Analysis project! 
                </p>
                <p className="mt-4">
                  Customer retention is the lifeblood of subscription businesses. I analyzed over 7,000+ customer records from the IBM Telco dataset to uncover why users leave and how to proactively stop them.
                </p>
                <p className="mt-4">
                  📊 <strong>Key Findings:</strong><br/>
                  • Month-to-Month contracts drive the vast majority of volume (42% churn).<br/>
                  • Critical risk window: 47% of churn happens in the first 12 months.<br/>
                  • Unintuitive signals: Fiber Optic users churned significantly higher than standard DSL, pointing to pricing/reliability friction.
                </p>
                <p className="mt-4">
                  🛠 <strong>Tech Stack:</strong> Python, Pandas, Scikit-Learn for ML (SMOTE + XGBoost), and Plotly Dash to build a live, interactive risk dashboard.
                </p>
                <p className="mt-4">
                  I developed a 3-tier retention playbook proposing immediate auto-pay incentives and an overhaul of the 90-day onboarding journey to rescue MRR at risk.
                </p>
                <p className="mt-4 text-blue-600 font-medium">
                  #DataAnalytics #MachineLearning #CustomerSuccess #Plotly #Python #DataSciencePortfolio
                </p>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
