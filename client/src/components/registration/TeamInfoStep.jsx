import { Building2, Eye, EyeOff, Lock, Mail, Phone, Sparkles, User, Users } from 'lucide-react';
import { useState } from 'react';

function InputField({
  label,
  name,
  value,
  onChange,
  error,
  icon: Icon,
  type = 'text',
  placeholder,
  required = true,
  rightSlot,
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
        {label} {required && <span className="text-pink-400">*</span>}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        )}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full rounded-xl border bg-white/[0.04] py-3 text-sm text-white placeholder-slate-500 transition focus:bg-white/[0.07] focus:outline-none focus:ring-2 ${
            Icon ? 'pl-10' : 'pl-4'
          } ${rightSlot ? 'pr-11' : 'pr-4'} ${
            error
              ? 'border-rose-500/70 focus:ring-rose-500/30'
              : 'border-white/15 focus:border-cyan-400 focus:ring-cyan-400/25'
          }`}
        />
        {rightSlot}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-rose-400">{error}</p>}
    </div>
  );
}

export default function TeamInfoStep({ data, errors, tracks, onChange }) {
  const [showPass, setShowPass] = useState(false);

  const handleField = (e) => {
    onChange(e.target.name, e.target.value);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-white">Team &amp; Leader Details</h2>
        <p className="mt-1 text-sm text-slate-400">
          Your Team Leader email and password will be used to sign into the Team Portal.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <InputField
          label="Team Name"
          name="teamName"
          value={data.teamName}
          onChange={handleField}
          error={errors.teamName}
          icon={Users}
          placeholder="e.g., Quantum Builders"
        />
        <InputField
          label="College / University Name"
          name="collegeName"
          value={data.collegeName}
          onChange={handleField}
          error={errors.collegeName}
          icon={Building2}
          placeholder="e.g., IIT Delhi / MIT"
        />
        <InputField
          label="Team Leader Name"
          name="leaderName"
          value={data.leaderName}
          onChange={handleField}
          error={errors.leaderName}
          icon={User}
          placeholder="Full legal name"
        />
        <InputField
          label="Team Leader Email"
          name="leaderEmail"
          type="email"
          value={data.leaderEmail}
          onChange={handleField}
          error={errors.leaderEmail}
          icon={Mail}
          placeholder="leader@university.edu"
        />
        <InputField
          label="Team Leader Phone"
          name="leaderPhone"
          type="tel"
          value={data.leaderPhone}
          onChange={handleField}
          error={errors.leaderPhone}
          icon={Phone}
          placeholder="+91 98765 43210"
        />
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Hackathon Track <span className="text-pink-400">*</span>
          </label>
          <div className="relative">
            <Sparkles className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              name="track"
              value={data.track}
              onChange={handleField}
              className="w-full rounded-xl border border-white/15 bg-[#0b1024] py-3 pl-10 pr-4 text-sm text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
            >
              {tracks.map((track) => (
                <option key={track} value={track}>
                  {track}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
          Project Concept / Idea <span className="text-slate-500">(Optional)</span>
        </label>
        <textarea
          name="projectIdea"
          rows={3}
          value={data.projectIdea}
          onChange={handleField}
          placeholder="Briefly describe what your team plans to build..."
          className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
        />
      </div>

      <div className="grid gap-5 border-t border-white/10 pt-5 sm:grid-cols-2">
        <InputField
          label="Team Portal Password"
          name="password"
          type={showPass ? 'text' : 'password'}
          value={data.password}
          onChange={handleField}
          error={errors.password}
          icon={Lock}
          placeholder="Minimum 8 characters"
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPass((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              aria-label="Toggle password visibility"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />
        <InputField
          label="Confirm Password"
          name="confirmPassword"
          type={showPass ? 'text' : 'password'}
          value={data.confirmPassword}
          onChange={handleField}
          error={errors.confirmPassword}
          icon={Lock}
          placeholder="Re-enter password"
        />
      </div>
    </div>
  );
}
