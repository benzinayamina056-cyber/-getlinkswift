
import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend
} from 'recharts';
import { ChartBarIcon } from './Icons';

const Skeleton = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-slate-200 rounded ${className}`}></div>
);

const getMockDataForId = (id?: string) => {
  const seed = id ? id.length : 10;
  // Add some randomness for "real-time" effect
  const randomFactor = Math.floor(Math.random() * 20);
  
  const clickHistory = [
    { date: '2024-05-10', clicks: 400 + (seed * 5) },
    { date: '2024-05-11', clicks: 300 + (seed * 12) },
    { date: '2024-05-12', clicks: 500 + (seed * 8) },
    { date: '2024-05-13', clicks: 800 + (seed * 2) },
    { date: '2024-05-14', clicks: 700 + (seed * 15) },
    { date: '2024-05-15', clicks: 900 + (seed * 10) },
    { date: '2024-05-16', clicks: 1100 + (seed * 5) + randomFactor },
  ];

  const deviceData = [
    { name: 'Mobile', value: 40 + (seed % 30) + randomFactor, color: '#3b82f6' },
    { name: 'Desktop', value: 30 + (seed % 20), color: '#10b981' },
    { name: 'Tablet', value: 10 + (seed % 10), color: '#f59e0b' },
  ];

  const referrerData = [
    { source: 'Twitter / X', count: 2000 + (seed * 40) + (randomFactor * 5) },
    { source: 'LinkedIn', count: 1500 + (seed * 30) },
    { source: 'Direct', count: 1000 + (seed * 20) },
    { source: 'Newsletter', count: 800 + (seed * 15) },
    { source: 'Google', count: 300 + (seed * 10) },
  ];

  const countryData = [
    { country: 'United States', clicks: 4000 + (seed * 50) + (randomFactor * 10), color: '#3b82f6' },
    { country: 'United Kingdom', clicks: 2000 + (seed * 25), color: '#60a5fa' },
    { country: 'Germany', clicks: 1000 + (seed * 15), color: '#93c5fd' },
    { country: 'France', clicks: 700 + (seed * 10), color: '#bfdbfe' },
  ];

  return { clickHistory, deviceData, referrerData, countryData, seed, randomFactor };
};

const Analytics: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState<ReturnType<typeof getMockDataForId> | null>(null);
  const refreshIntervalRef = useRef<number | null>(null);

  const fetchData = async (isInitial = false) => {
    if (isInitial) setLoading(true);
    else setRefreshing(true);
    
    // Simulate API delay
    await new Promise(r => setTimeout(r, isInitial ? 1200 : 600)); 
    setData(getMockDataForId(id));
    
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    // Initial fetch
    fetchData(true);

    // Setup polling every 30 seconds
    refreshIntervalRef.current = window.setInterval(() => {
      fetchData(false);
    }, 30000);

    return () => {
      if (refreshIntervalRef.current) {
        window.clearInterval(refreshIntervalRef.current);
      }
    };
  }, [id]);

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">
              {loading ? <Skeleton className="h-8 w-48" /> : (id ? 'Link Performance' : 'Global Analytics')}
            </h1>
            {!loading && id && (
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold uppercase tracking-tight">
                ID: {id}
              </span>
            )}
            {!loading && (
              <div className="flex items-center gap-2 ml-2">
                <div className={`w-2 h-2 rounded-full ${refreshing ? 'bg-blue-400 animate-ping' : 'bg-green-500'}`}></div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {refreshing ? 'Syncing...' : 'Live'}
                </span>
              </div>
            )}
          </div>
          <div className="mt-2">
            {loading ? <Skeleton className="h-4 w-64" /> : (
              <p className="text-slate-500">
                {id 
                  ? `Real-time engagement metrics for lsw.ft/${id}`
                  : 'Aggregated performance across all your shortened links.'}
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => fetchData(false)}
            disabled={refreshing}
            className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <svg className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualiser
          </button>
        </div>
      </header>

      {/* Summary Stats Skeletons/Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {loading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <Skeleton className="h-4 w-24 mb-4" />
              <div className="flex justify-between items-end">
                <Skeleton className="h-10 w-20" />
                <Skeleton className="h-6 w-12 rounded-full" />
              </div>
            </div>
          ))
        ) : (
          <>
            <StatCard label="Total Clicks" value={(12000 + data!.seed * 100 + (data!.randomFactor * 5)).toLocaleString()} delta="+12.5%" trend="up" />
            <StatCard label="Unique Visitors" value={(8000 + data!.seed * 50 + data!.randomFactor).toLocaleString()} delta="+5.2%" trend="up" />
            <StatCard label="Avg. Redirection" value={`${15 + (data!.seed % 10)}ms`} delta="-2ms" trend="down" isGood />
            <StatCard label="QR Scans" value={(1000 + data!.seed * 20).toLocaleString()} delta="+22%" trend="up" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Traffic Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <ChartBarIcon className="text-blue-500" />
              Traffic Trends
            </h3>
            {!loading && <span className="text-[10px] text-slate-400 font-bold uppercase">Mise à jour automatique (30s)</span>}
          </div>
          <div className="h-[350px]">
            {loading ? (
              <div className="w-full h-full flex flex-col gap-4">
                <Skeleton className="flex-1 w-full" />
                <div className="flex justify-between">
                   <Skeleton className="h-4 w-12" />
                   <Skeleton className="h-4 w-12" />
                   <Skeleton className="h-4 w-12" />
                   <Skeleton className="h-4 w-12" />
                </div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data!.clickHistory}>
                  <defs>
                    <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#94a3b8', fontSize: 11}} 
                    tickFormatter={(val) => val.split('-').slice(1).join('/')}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontWeight: 'bold', color: '#3b82f6' }}
                  />
                  <Area type="monotone" dataKey="clicks" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorClicks)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Device Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">Device Split</h3>
          <div className="h-[250px] relative flex flex-col items-center justify-center">
            {loading ? (
              <div className="w-40 h-40 rounded-full border-[12px] border-slate-100 animate-pulse flex items-center justify-center">
                 <div className="w-20 h-20 rounded-full border-4 border-slate-200"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data!.deviceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {data!.deviceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Referrers */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">Top Referrers</h3>
          <div className="space-y-5">
            {loading ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i}>
                  <div className="flex justify-between mb-2">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3 w-10" />
                  </div>
                  <Skeleton className="h-1.5 w-full rounded-full" />
                </div>
              ))
            ) : (
              data!.referrerData.map((ref) => (
                <div key={ref.source}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-700">{ref.source}</span>
                    <span className="text-slate-400">{ref.count.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div 
                      className="bg-blue-500 h-1.5 rounded-full transition-all duration-1000" 
                      style={{ width: `${(ref.count / data!.referrerData[0].count) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Geographic Distribution */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">Geographic Distribution</h3>
          <div className="h-[300px]">
             {loading ? (
               <div className="space-y-6">
                 {Array(4).fill(0).map((_, i) => (
                    <div key={i} className="flex gap-4 items-center">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-6 flex-1 rounded-lg" />
                    </div>
                 ))}
               </div>
             ) : (
               <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data!.countryData} layout="vertical" margin={{ left: 20 }}>
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="country" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 12}} 
                    width={100} 
                  />
                  <Tooltip cursor={{fill: '#f8fafc'}} />
                  <Bar dataKey="clicks" radius={[0, 6, 6, 0]} barSize={24}>
                    {data!.countryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: string;
  delta: string;
  trend: 'up' | 'down';
  isGood?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, delta, trend, isGood }) => {
  const isTrendUp = trend === 'up';
  const isPositiveChange = isGood ? (trend === 'down') : (trend === 'up');
  const colorClass = isPositiveChange ? 'text-green-600 bg-green-50' : 'text-blue-600 bg-blue-50';
  
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-default">
      <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
      <div className="flex items-end justify-between mt-3">
        <h2 className="text-3xl font-bold text-slate-900">{value}</h2>
        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${colorClass}`}>
          {trend === 'up' ? '↑' : '↓'} {delta}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
