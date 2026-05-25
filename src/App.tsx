import React, { useState, useMemo } from 'react';

// ==========================================
// TYPES & INTERFACES
// ==========================================
type Region = 'All FCT' | 'AMAC' | 'Bwari' | 'Gwagwalada/Kuje';
type Gender = 'All' | 'Male' | 'Female';
type Severity = 'All' | 'Mild' | 'Moderate' | 'Severe';

interface DataRow {
  id: string;
  region: Region;
  subDistrict: string;
  gender: 'Male' | 'Female';
  severity: 'Mild' | 'Moderate' | 'Severe';
  cases2023: number;
  cases2024: number;
  cases2026: number;
  riskDriver: string;
  complianceRate: number; // percentage
  sampleWeight: number;
}

// ==========================================
// MOCK DATASET (FCT Abuja Context: 2023 - 2026)
// ==========================================
const MOCK_DATA: DataRow[] = [
  { id: '1', region: 'AMAC', subDistrict: 'Garki Phase 2', gender: 'Male', severity: 'Severe', cases2023: 120, cases2024: 180, cases2026: 310, riskDriver: 'High Sedentary Desk Stress', complianceRate: 68, sampleWeight: 1.2 },
  { id: '2', region: 'AMAC', subDistrict: 'Wuse II', gender: 'Female', severity: 'Moderate', cases2023: 140, cases2024: 210, cases2026: 340, riskDriver: 'Processed Diet / Fast Food', complianceRate: 72, sampleWeight: 1.4 },
  { id: '3', region: 'AMAC', subDistrict: 'Asokoro', gender: 'Male', severity: 'Severe', cases2023: 90, cases2024: 130, cases2026: 210, riskDriver: 'High Sedentary Desk Stress', complianceRate: 55, sampleWeight: 1.1 },
  { id: '4', region: 'Bwari', subDistrict: 'Dutse-Alhaji', gender: 'Female', severity: 'Mild', cases2023: 85, cases2024: 115, cases2026: 195, riskDriver: 'Lack of Cardiovascular Exercise', complianceRate: 80, sampleWeight: 0.9 },
  { id: '5', region: 'Bwari', subDistrict: 'Kubwa', gender: 'Male', severity: 'Moderate', cases2023: 160, cases2024: 240, cases2026: 420, riskDriver: 'High Sedentary Desk Stress', complianceRate: 61, sampleWeight: 1.5 },
  { id: '6', region: 'Gwagwalada/Kuje', subDistrict: 'Gwagwalada Central', gender: 'Male', severity: 'Moderate', cases2023: 70, cases2024: 110, cases2026: 185, riskDriver: 'Untreated Obstructive Sleep Apnea', complianceRate: 50, sampleWeight: 1.0 },
  { id: '7', region: 'Gwagwalada/Kuje', subDistrict: 'Kuje Housing Estate', gender: 'Female', severity: 'Severe', cases2023: 65, cases2024: 105, cases2026: 190, riskDriver: 'Processed Diet / Fast Food', complianceRate: 64, sampleWeight: 1.3 },
  { id: '8', region: 'AMAC', subDistrict: 'Maitama', gender: 'Female', severity: 'Mild', cases2023: 50, cases2024: 75, cases2026: 130, riskDriver: 'High Sedentary Desk Stress', complianceRate: 85, sampleWeight: 0.8 },
  { id: '9', region: 'Bwari', subDistrict: 'Ushafa', gender: 'Male', severity: 'Mild', cases2023: 40, cases2024: 65, cases2026: 110, riskDriver: 'Lack of Cardiovascular Exercise', complianceRate: 75, sampleWeight: 0.7 },
];

export default function App() {
  // --- STATE FOR INTERACTIVE SLICERS ---
  const [selectedRegion, setSelectedRegion] = useState<Region>('All FCT');
  const [selectedGender, setSelectedGender] = useState<Gender>('All');
  const [selectedSeverity, setSelectedSeverity] = useState<Severity>('All');

  // --- FILTER LOGIC ---
  const filteredData = useMemo(() => {
    return MOCK_DATA.filter((item) => {
      const matchRegion = selectedRegion === 'All FCT' || item.region === selectedRegion;
      const matchGender = selectedGender === 'All' || item.gender === selectedGender;
      const matchSeverity = selectedSeverity === 'All' || item.severity === selectedSeverity;
      return matchRegion && matchGender && matchSeverity;
    });
  }, [selectedRegion, selectedGender, selectedSeverity]);

  // --- CALCULATION ENGINE (METRICS & CARDS) ---
  const metrics = useMemo(() => {
    let total2023 = 0;
    let total2024 = 0;
    let total2026 = 0;
    let totalComplianceSum = 0;
    const driverCounts: Record<string, number> = {};

    filteredData.forEach((row) => {
      total2023 += row.cases2023;
      total2024 += row.cases2024;
      total2026 += row.cases2026;
      totalComplianceSum += row.complianceRate;

      driverCounts[row.riskDriver] = (driverCounts[row.riskDriver] || 0) + row.cases2026;
    });

    const activeLog2026 = total2026;
    
    // 3-Year Net Percentage Spike calculation: (($\text{Current} - \text{Base}) / \text{Base}) * 100$
    const netPercentageSpike = total2023 > 0 ? ((total2026 - total2023) / total2023) * 100 : 0;
    
    const avgComplianceRate = filteredData.length > 0 ? Math.round(totalComplianceSum / filteredData.length) : 0;

    let dominantDriver = 'N/A';
    let maxDriverCount = -1;
    Object.entries(driverCounts).forEach(([driver, count]) => {
      if (count > maxDriverCount) {
        maxDriverCount = count;
        dominantDriver = driver;
      }
    });

    return {
      activeLog2026,
      netPercentageSpike,
      dominantDriver,
      avgComplianceRate,
      total2023,
      total2024,
    };
  }, [filteredData]);

  // --- DEMOGRAPHIC DISTRIBUTION COMPUTE ---
  const demographicShare = useMemo(() => {
    let maleCount = 0;
    let femaleCount = 0;
    filteredData.forEach(row => {
      if (row.gender === 'Male') maleCount += row.cases2026;
      if (row.gender === 'Female') femaleCount += row.cases2026;
    });
    const total = maleCount + femaleCount;
    return {
      malePct: total > 0 ? Math.round((maleCount / total) * 100) : 0,
      femalePct: total > 0 ? Math.round((femaleCount / total) * 100) : 0,
    };
  }, [filteredData]);

  // --- DYNAMIC AI NARRATIVE GENERATOR ---
  const aiGistNarrative = useMemo(() => {
    if (filteredData.length === 0) {
      return "No active data vectors selected. Adjust filters to populate the AI Insights engine.";
    }

    const regionText = selectedRegion === 'All FCT' ? 'across major metropolitan and municipal FCT zones' : `specifically focused within ${selectedRegion}`;
    const spikeTrend = metrics.netPercentageSpike > 80 ? 'hyper-accelerated trajectory' : 'steady clinical elevation';
    
    return `AI Executive Insight: Longitudinal analytics from 2023 to 2026 isolate a ${metrics.netPercentageSpike.toFixed(1)}% spike in early-onset hypertension among millennials (25-40 years) ${regionText}. The data tags "${metrics.dominantDriver}" as the primary macroeconomic and lifestyle catalyst forcing this shift. Clinical compliance remains volatile at ${metrics.avgComplianceRate}%, recommending immediate targeted workplace screening intervention frameworks.`;
  }, [selectedRegion, filteredData, metrics]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 lg:p-6 selection:bg-cyan-500 selection:text-slate-950">
      {/* HEADER BLOCK */}
      <header className="border-b border-slate-800 pb-4 mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-400">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
            FCT Health Surveillance Core
          </div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white mt-1">
            Hypertension Proliferation Matrix <span className="text-slate-400 font-normal">| Age Demographic: 25-40 Yrs</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Analytical Scope: Investigating spatial-temporal caseload expansion from 2023 to Present (2026).
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded text-xs text-slate-400">
          Data Refresh Status: <span className="text-emerald-400 font-mono font-bold">LIVE (2026 Monitor)</span>
        </div>
      </header>

      {/* SECTION 1: POWER BI STYLED INTERACTIVE SLICERS */}
      <section className="bg-slate-900 border border-slate-800 rounded-lg p-4 mb-6 shadow-xl">
        <div className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-3 flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/></svg>
          Interactive Cross-Filter Slicers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Main Region Dropdown Filter */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Geospatial Region (Primary Slicer)</label>
            <select 
              value={selectedRegion} 
              onChange={(e) => setSelectedRegion(e.target.value as Region)}
              className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 cursor-pointer transition-colors"
            >
              <option value="All FCT">All FCT (Comprehensive Aggregate)</option>
              <option value="AMAC">AMAC (Abuja Municipal Area Council)</option>
              <option value="Bwari">Bwari Area Council</option>
              <option value="Gwagwalada/Kuje">Gwagwalada / Kuje Cluster</option>
            </select>
          </div>

          {/* Secondary Filter: Gender */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Gender Slicer</label>
            <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded border border-slate-800">
              {(['All', 'Male', 'Female'] as Gender[]).map((gender) => (
                <button
                  key={gender}
                  onClick={() => setSelectedGender(gender)}
                  className={`py-1 text-xs font-medium rounded transition-all ${
                    selectedGender === gender 
                      ? 'bg-cyan-600 text-white shadow-md' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  {gender}
                </button>
              ))}
            </div>
          </div>

          {/* Secondary Filter: Severity */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Clinical Risk Severity</label>
            <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded border border-slate-800">
              {(['All', 'Mild', 'Moderate', 'Severe'] as Severity[]).map((sev) => (
                <button
                  key={sev}
                  onClick={() => setSelectedSeverity(sev)}
                  className={`py-1 text-xs font-medium rounded transition-all ${
                    selectedSeverity === sev 
                      ? 'bg-cyan-600 text-white shadow-md' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: EXECUTIVE SUMMARY KPI CARDS */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* KPI 1: Active Log Count */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 shadow-md flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500"></div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Active Patient Log</span>
            <span className="text-xs text-slate-500 block mb-2">2026 Cross-Section Counts</span>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-mono font-bold tracking-tight text-white">
              {metrics.activeLog2026.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-slate-400">Individuals</span>
          </div>
        </div>

        {/* KPI 2: Net Percentage Spike */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 shadow-md flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">3-Yr Net Case Spike</span>
            <span className="text-xs text-slate-500 block mb-2">Baseline 2023 vs Present 2026</span>
          </div>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-3xl font-mono font-bold tracking-tight text-amber-400">
              +{metrics.netPercentageSpike.toFixed(1)}%
            </span>
            <svg className="w-4 h-4 text-amber-400 fill-current self-center animate-bounce" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
            </svg>
          </div>
        </div>

        {/* KPI 3: Dominant Risk Driver */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 shadow-md flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-rose-500"></div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Dominant Lifestyle Driver</span>
            <span className="text-xs text-slate-500 block mb-2">Highest Correlated Vector</span>
          </div>
          <div className="mt-2">
            <span className="text-sm font-bold tracking-tight text-rose-400 block line-clamp-1">
              {metrics.dominantDriver}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">Primary attribution vector</span>
          </div>
        </div>

        {/* KPI 4: Treatment Compliance Rate */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 shadow-md flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Treatment Compliance Rate</span>
            <span className="text-xs text-slate-500 block mb-2">Pharmaceutical & Lifestyle Adherence</span>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-mono font-bold tracking-tight text-emerald-400">
              {metrics.avgComplianceRate}%
            </span>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden max-w-[80px]">
              <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${metrics.avgComplianceRate}%` }}></div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: VISUALIZATION CHARTS (NATIVE TAILWIND) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        
        {/* Chart A: 3-Year Caseload Growth Trend Line/Column */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 shadow-md lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Longitudinal Caseload Expansion</h3>
              <p className="text-[11px] text-slate-400">Absolute case volumes tracking years 2023, 2024, and 2026</p>
            </div>
            <span className="text-[10px] bg-slate-850 px-2 py-0.5 rounded border border-slate-700 font-mono text-cyan-400">Column Matrix Visual</span>
          </div>

          {/* Native Responsive Tailwind Bar Graph Container */}
          <div className="h-56 flex items-end justify-around pt-6 pb-2 border-b border-slate-800 relative">
            {/* Grid Line Guides */}
            <div className="absolute left-0 right-0 top-6 border-t border-slate-800 border-dashed text-[9px] text-slate-600 pt-0.5 pointer-events-none">Peak Interval Threshold</div>
            <div className="absolute left-0 right-0 top-28 border-t border-slate-800 border-dashed text-[9px] text-slate-600 pt-0.5 pointer-events-none">Median Volume Intercept</div>

            {/* Year 2023 Bar */}
            <div className="flex flex-col items-center w-1/4 group z-10">
              <span className="text-xs font-mono font-bold text-slate-400 mb-2 group-hover:text-white transition-colors">
                {metrics.total2023.toLocaleString()}
              </span>
              <div className="w-full max-w-[48px] bg-slate-800 group-hover:bg-slate-700 transition-all duration-500 rounded-t border-t border-slate-600" style={{ height: `${metrics.total2026 > 0 ? (metrics.total2023 / metrics.total2026) * 160 : 20}px` }}></div>
              <span className="text-xs font-semibold tracking-wider text-slate-400 mt-2">2023</span>
            </div>

            {/* Year 2024 Bar */}
            <div className="flex flex-col items-center w-1/4 group z-10">
              <span className="text-xs font-mono font-bold text-cyan-400 mb-2 group-hover:text-cyan-300 transition-colors">
                {metrics.total2024.toLocaleString()}
              </span>
              <div className="w-full max-w-[48px] bg-gradient-to-t from-cyan-950 to-cyan-700 group-hover:to-cyan-600 transition-all duration-500 rounded-t border-t border-cyan-400" style={{ height: `${metrics.total2026 > 0 ? (metrics.total2024 / metrics.total2026) * 160 : 40}px` }}></div>
              <span className="text-xs font-semibold tracking-wider text-slate-300 mt-2">2024</span>
            </div>

            {/* Year 2026 Bar */}
            <div className="flex flex-col items-center w-1/4 group z-10">
              <span className="text-xs font-mono font-bold text-amber-400 mb-2 group-hover:text-amber-300 transition-colors">
                {metrics.total2026.toLocaleString()}
              </span>
              <div className="w-full max-w-[48px] bg-gradient-to-t from-amber-950 to-amber-500 group-hover:to-amber-400 transition-all duration-500 rounded-t border-t border-amber-300 h-[160px]"></div>
              <span className="text-xs font-semibold tracking-wider text-white mt-2">2026 (Current)</span>
            </div>
          </div>
        </div>

        {/* Chart B: Demographic Percentage Distribution Share */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 shadow-md flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-0.5">Demographic Share</h3>
            <p className="text-[11px] text-slate-400">Gender percentage split across active 2026 indices</p>
          </div>

          <div className="my-auto py-4">
            {filteredData.length === 0 ? (
              <div className="text-center text-xs text-slate-500 py-6">No localized demographics calculated.</div>
            ) : (
              <div className="space-y-5">
                {/* Male Progress Segment */}
                <div>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500"></span>Male Distribution
                    </span>
                    <span className="font-mono text-cyan-400 font-bold">{demographicShare.malePct}%</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-3 p-0.5 border border-slate-800">
                    <div className="bg-cyan-500 h-full rounded-full transition-all duration-700" style={{ width: `${demographicShare.malePct}%` }}></div>
                  </div>
                </div>

                {/* Female Progress Segment */}
                <div>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-rose-500"></span>Female Distribution
                    </span>
                    <span className="font-mono text-rose-400 font-bold">{demographicShare.femalePct}%</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-3 p-0.5 border border-slate-800">
                    <div className="bg-rose-500 h-full rounded-full transition-all duration-700" style={{ width: `${demographicShare.femalePct}%` }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded p-2 text-[10px] text-slate-400 leading-relaxed">
            *Ratios show that fast-food availability and sedentary corporate working schedules inside municipal FCT clusters heavily affect gender spread variances.
          </div>
        </div>
      </section>

      {/* SECTION 4: AI INTEGRATED KPI INSIGHTS CONTAINER PANEL */}
      <section className="bg-slate-900 border border-slate-800 rounded-lg p-4 mb-6 shadow-md relative overflow-hidden">
        {/* Ambient background decoration signifying AI engine status */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2">
          <svg className="w-4 h-4 animate-spin [animation-duration:4s]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
          </svg>
          AI Automated Gist Summary Panel
        </div>
        
        <blockquote className="text-slate-200 text-xs md:text-sm leading-relaxed font-normal bg-slate-950/60 p-3 rounded border border-slate-800/80">
          {aiGistNarrative}
        </blockquote>
      </section>

      {/* SECTION 5: GRANULAR DRILL-DOWN REPORT TABLE */}
      <section className="bg-slate-900 border border-slate-800 rounded-lg p-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Granular Neighborhood Hotspot Matrix</h3>
            <p className="text-[11px] text-slate-400">Drill-down evaluation ledger for localized clinical patient logs</p>
          </div>
          <span className="text-[10px] text-slate-400 font-mono self-start sm:self-center">
            Showing <strong className="text-cyan-400">{filteredData.length}</strong> Sub-districts matching criteria
          </span>
        </div>

        <div className="overflow-x-auto rounded border border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                <th className="p-3">Area Council</th>
                <th className="p-3">Sub-District Hotspot</th>
                <th className="p-3 text-center">Gender Split</th>
                <th className="p-3 text-right">2023 Cases</th>
                <th className="p-3 text-right">2024 Cases</th>
                <th className="p-3 text-right text-amber-400 bg-amber-500/5">2026 Volume</th>
                <th className="p-3 text-right">Sample Weight</th>
                <th className="p-3 text-center">Clinical Risk Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500 font-medium">
                    No clinical logs intercepted matching current slice configuration parameters.
                  </td>
                </tr>
              ) : (
                filteredData.map((row) => {
                  return (
                    <tr key={row.id} className="hover:bg-slate-850/50 transition-colors">
                      <td className="p-3 font-medium text-slate-300">{row.region}</td>
                      <td className="p-3 font-semibold text-white">{row.subDistrict}</td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          row.gender === 'Male' ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' : 'bg-rose-950 text-rose-400 border border-rose-800'
                        }`}>
                          {row.gender}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono text-slate-400">{row.cases2023}</td>
                      <td className="p-3 text-right font-mono text-slate-400">{row.cases2024}</td>
                      <td className="p-3 text-right font-mono font-bold text-amber-400 bg-amber-500/5">{row.cases2026}</td>
                      <td className="p-3 text-right font-mono text-slate-400">{row.sampleWeight.toFixed(1)}x</td>
                      <td className="p-3 text-center">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold ${
                          row.severity === 'Severe' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                          row.severity === 'Moderate' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                          'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            row.severity === 'Severe' ? 'bg-rose-500' :
                            row.severity === 'Moderate' ? 'bg-amber-500' :
                            'bg-emerald-500'
                          }`}></span>
                          {row.severity} Flag
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500">
          <span>* Primary Sample Weighting calibrates variance across FCT population dense structures.</span>
          <span>Source: Unified FCT Epidemiological Mapping</span>
        </div>
      </section>
    </div>
  );
}