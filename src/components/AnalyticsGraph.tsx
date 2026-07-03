import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  AreaChart,
  Area
} from 'recharts';

interface AnalyticsGraphProps {
  type?: 'bar' | 'area';
  data?: any[];
  title?: string;
  subtitle?: string;
}

const defaultData = [
  { name: 'Instagram', reports: 420, risk: 85 },
  { name: 'Facebook', reports: 380, risk: 78 },
  { name: 'WhatsApp', reports: 510, risk: 92 },
  { name: 'Telegram', reports: 290, risk: 65 },
  { name: 'TikTok', reports: 150, risk: 45 },
  { name: 'X (Twitter)', reports: 210, risk: 55 },
];

const trendData = [
  { date: 'Jan', reports: 120 },
  { date: 'Feb', reports: 180 },
  { date: 'Mar', reports: 150 },
  { date: 'Apr', reports: 220 },
  { date: 'May', reports: 310 },
  { date: 'Jun', reports: 280 },
  { date: 'Jul', reports: 350 },
];

const COLORS = ['#00F0FF', '#9D00FF', '#FF00E5', '#00F0FF', '#9D00FF', '#FF00E5'];

export const AnalyticsGraph: React.FC<AnalyticsGraphProps> = ({ 
  type = 'bar', 
  data = defaultData,
  title = "Scam Reports by Platform",
  subtitle = "Real-time threat intelligence data"
}) => {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card p-4 border-primary/20 shadow-2xl">
          <p className="font-bold text-white mb-1">{label}</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <p className="text-sm text-slate-300">
              Reports: <span className="text-primary font-bold">{payload[0].value}</span>
            </p>
          </div>
          {payload[1] && (
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 rounded-full bg-accent" />
              <p className="text-sm text-slate-300">
                Risk Level: <span className="text-accent font-bold">{payload[1].value}%</span>
              </p>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card p-6 h-full flex flex-col">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-white">{title}</h3>
        <p className="text-sm text-slate-400">{subtitle}</p>
      </div>
      
      <div className="flex-1 min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          {type === 'bar' ? (
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#64748b" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false}
                dy={10}
              />
              <YAxis 
                stroke="#64748b" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
              <Bar dataKey="reports" radius={[4, 4, 0, 0]} barSize={32}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
              <Bar dataKey="risk" fill="rgba(255,255,255,0.1)" radius={[4, 4, 0, 0]} barSize={32} />
            </BarChart>
          ) : (
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00F0FF" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis 
                dataKey="date" 
                stroke="#64748b" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false}
                dy={10}
              />
              <YAxis 
                stroke="#64748b" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="reports" 
                stroke="#00F0FF" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorReports)" 
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
