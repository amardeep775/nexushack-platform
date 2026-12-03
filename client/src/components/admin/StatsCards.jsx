import { Building2, CheckCircle2, Clock, Users, UsersRound } from 'lucide-react';
import GlassCard from '../common/GlassCard';

export default function StatsCards({ stats }) {
  const cards = [
    {
      label: 'Total Registrations',
      value: stats?.totalTeams ?? 0,
      icon: UsersRound,
      accent: 'text-violet-300 bg-violet-500/15 border-violet-500/30',
    },
    {
      label: 'Total Participants',
      value: stats?.totalParticipants ?? 0,
      icon: Users,
      accent: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30',
    },
    {
      label: 'Total Colleges',
      value: stats?.totalColleges ?? 0,
      icon: Building2,
      accent: 'text-pink-300 bg-pink-500/15 border-pink-500/30',
    },
    {
      label: 'Approved Teams',
      value: stats?.approvedCount ?? 0,
      icon: CheckCircle2,
      accent: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
    },
    {
      label: 'Pending Review',
      value: stats?.pendingCount ?? 0,
      icon: Clock,
      accent: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <GlassCard key={card.label} className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{card.label}</span>
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl border ${card.accent}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 font-display text-3xl font-bold text-white">{card.value}</div>
          </GlassCard>
        );
      })}
    </div>
  );
}
