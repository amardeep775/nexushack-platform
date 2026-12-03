import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import GlassCard from '../common/GlassCard';

const tooltipStyle = {
  backgroundColor: '#0b1024',
  borderColor: 'rgba(255,255,255,0.15)',
  borderRadius: '12px',
  color: '#f8fafc',
  fontSize: '12px',
};

export default function AnalyticsCharts({ analytics }) {
  const byDay = analytics?.registrationsByDay || [];
  const statusData = (analytics?.statusBreakdown || []).filter((s) => s.value > 0);
  const colleges = analytics?.topColleges || [];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Registrations Over Time */}
      <GlassCard hover={false} className="p-6 lg:col-span-5">
        <h3 className="font-display text-base font-bold text-white">Registration Velocity</h3>
        <p className="mb-4 text-xs text-slate-400">Daily team submissions</p>
        <div className="h-64">
          {byDay.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-500">
              No registration timeline data yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={byDay}>
                <defs>
                  <linearGradient id="nexusArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="registrations"
                  stroke="#06b6d4"
                  strokeWidth={2.5}
                  fill="url(#nexusArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </GlassCard>

      {/* Status Distribution */}
      <GlassCard hover={false} className="p-6 lg:col-span-3">
        <h3 className="font-display text-base font-bold text-white">Status Breakdown</h3>
        <p className="mb-4 text-xs text-slate-400">Approval pipeline</p>
        <div className="h-52">
          {statusData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-500">
              No teams registered yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={4}
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="mt-2 flex justify-center gap-4 text-xs">
          {(analytics?.statusBreakdown || []).map((s) => (
            <div key={s.name} className="flex items-center gap-1.5 text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span>
                {s.name}: {s.value}
              </span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Top Colleges */}
      <GlassCard hover={false} className="p-6 lg:col-span-4">
        <h3 className="font-display text-base font-bold text-white">Top Colleges</h3>
        <p className="mb-4 text-xs text-slate-400">Teams per institution</p>
        <div className="h-64">
          {colleges.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-500">
              No college data yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={colleges} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
                  stroke="#cbd5e1"
                  fontSize={11}
                  tickFormatter={(v) => (v.length > 14 ? `${v.slice(0, 14)}…` : v)}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
