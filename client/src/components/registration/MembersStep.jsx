import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Mail, Phone, Plus, Trash2, User } from 'lucide-react';
import GlowButton from '../common/GlowButton';

export default function MembersStep({
  members,
  errors,
  minMembers,
  maxMembers,
  leaderCollege,
  onAddMember,
  onRemoveMember,
  onUpdateMember,
}) {
  const canAdd = members.length < maxMembers;
  const canRemove = members.length > minMembers;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-white">Team Roster</h2>
          <p className="mt-1 text-sm text-slate-400">
            Team Leader is counted automatically. Add between{' '}
            <span className="font-semibold text-cyan-300">{minMembers}</span> and{' '}
            <span className="font-semibold text-cyan-300">{maxMembers}</span> additional member
            {maxMembers === 1 ? '' : 's'} (total team size {minMembers + 1}–{maxMembers + 1}).
          </p>
        </div>
        <GlowButton
          type="button"
          variant="secondary"
          size="sm"
          disabled={!canAdd}
          onClick={onAddMember}
        >
          <Plus className="h-4 w-4" />
          Add Member ({members.length}/{maxMembers})
        </GlowButton>
      </div>

      {errors.membersGeneral && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {errors.membersGeneral}
        </div>
      )}

      {members.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
          <p className="text-sm text-slate-400">
            No additional team members added yet. Click &ldquo;Add Member&rdquo; if you are
            competing with teammates.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {members.map((member, index) => {
              const mErrors = errors.members?.[index] || {};
              return (
                <motion.div
                  key={member.uid}
                  initial={{ opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/20 font-mono text-xs font-bold text-violet-300">
                        M{index + 1}
                      </span>
                      <h3 className="font-display text-sm font-bold text-white">
                        Team Member #{index + 1}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      {leaderCollege && member.collegeName !== leaderCollege && (
                        <button
                          type="button"
                          onClick={() => onUpdateMember(index, 'collegeName', leaderCollege)}
                          className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-300 transition hover:bg-cyan-500/20"
                        >
                          Use Leader&apos;s College
                        </button>
                      )}
                      {canRemove && (
                        <button
                          type="button"
                          onClick={() => onRemoveMember(index)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-300">
                        Full Name <span className="text-pink-400">*</span>
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={member.fullName}
                          onChange={(e) => onUpdateMember(index, 'fullName', e.target.value)}
                          placeholder="Member full name"
                          className={`w-full rounded-xl border bg-white/[0.04] py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                            mErrors.fullName
                              ? 'border-rose-500/70 focus:ring-rose-500/30'
                              : 'border-white/15 focus:border-cyan-400 focus:ring-cyan-400/25'
                          }`}
                        />
                      </div>
                      {mErrors.fullName && (
                        <p className="mt-1 text-xs text-rose-400">{mErrors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-300">
                        Email Address <span className="text-pink-400">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="email"
                          value={member.email}
                          onChange={(e) => onUpdateMember(index, 'email', e.target.value)}
                          placeholder="member@university.edu"
                          className={`w-full rounded-xl border bg-white/[0.04] py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                            mErrors.email
                              ? 'border-rose-500/70 focus:ring-rose-500/30'
                              : 'border-white/15 focus:border-cyan-400 focus:ring-cyan-400/25'
                          }`}
                        />
                      </div>
                      {mErrors.email && (
                        <p className="mt-1 text-xs text-rose-400">{mErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-300">
                        Phone Number <span className="text-pink-400">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="tel"
                          value={member.phone}
                          onChange={(e) => onUpdateMember(index, 'phone', e.target.value)}
                          placeholder="+91 98765 43210"
                          className={`w-full rounded-xl border bg-white/[0.04] py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                            mErrors.phone
                              ? 'border-rose-500/70 focus:ring-rose-500/30'
                              : 'border-white/15 focus:border-cyan-400 focus:ring-cyan-400/25'
                          }`}
                        />
                      </div>
                      {mErrors.phone && (
                        <p className="mt-1 text-xs text-rose-400">{mErrors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-300">
                        College / University <span className="text-pink-400">*</span>
                      </label>
                      <div className="relative">
                        <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={member.collegeName}
                          onChange={(e) => onUpdateMember(index, 'collegeName', e.target.value)}
                          placeholder="College or University"
                          className={`w-full rounded-xl border bg-white/[0.04] py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                            mErrors.collegeName
                              ? 'border-rose-500/70 focus:ring-rose-500/30'
                              : 'border-white/15 focus:border-cyan-400 focus:ring-cyan-400/25'
                          }`}
                        />
                      </div>
                      {mErrors.collegeName && (
                        <p className="mt-1 text-xs text-rose-400">{mErrors.collegeName}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
