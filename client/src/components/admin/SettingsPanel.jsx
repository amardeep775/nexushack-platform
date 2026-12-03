import { useEffect, useState } from 'react';
import { CheckCircle2, FileSpreadsheet, RefreshCw, Save } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import GlowButton from '../common/GlowButton';

export default function SettingsPanel({ settings, sheetsStatus, onSaveSettings, onTestSheets }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    if (settings) {
      setForm({
        hackathonName: settings.hackathonName,
        minTeamSize: settings.minTeamSize,
        maxTeamSize: settings.maxTeamSize,
        registrationOpen: settings.registrationOpen,
        registrationDeadline: settings.registrationDeadline.slice(0, 16),
        allowTeamEditsWhenApproved: settings.allowTeamEditsWhenApproved,
      });
    }
  }, [settings]);

  if (!form) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings({
        ...form,
        minTeamSize: Number(form.minTeamSize),
        maxTeamSize: Number(form.maxTeamSize),
        registrationDeadline: new Date(form.registrationDeadline).toISOString(),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await onTestSheets();
      setTestResult({ ok: true, message: res.message });
    } catch (err) {
      setTestResult({ ok: false, message: err.message });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <GlassCard hover={false} className="p-6 lg:col-span-7">
        <h2 className="font-display text-xl font-bold text-white">Hackathon Configuration</h2>
        <p className="mt-1 text-xs text-slate-400">
          Dynamically control team size rules, registration window, and portal policies.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Hackathon Name
            </label>
            <input
              type="text"
              required
              value={form.hackathonName}
              onChange={(e) => setForm({ ...form, hackathonName: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Min Team Size (incl. Leader)
              </label>
              <input
                type="number"
                min={1}
                max={6}
                value={form.minTeamSize}
                onChange={(e) => setForm({ ...form, minTeamSize: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Max Team Size (incl. Leader)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={form.maxTeamSize}
                onChange={(e) => setForm({ ...form, maxTeamSize: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Registration Deadline
            </label>
            <input
              type="datetime-local"
              required
              value={form.registrationDeadline}
              onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="space-y-2.5 pt-2">
            <label className="flex items-center gap-3 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={form.registrationOpen}
                onChange={(e) => setForm({ ...form, registrationOpen: e.target.checked })}
                className="h-4 w-4 rounded accent-cyan-500"
              />
              <span>Accept new team registrations</span>
            </label>
            <label className="flex items-center gap-3 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={form.allowTeamEditsWhenApproved}
                onChange={(e) =>
                  setForm({ ...form, allowTeamEditsWhenApproved: e.target.checked })
                }
                className="h-4 w-4 rounded accent-cyan-500"
              />
              <span>Allow approved teams to edit roster</span>
            </label>
          </div>

          <GlowButton type="submit" loading={saving}>
            <Save className="h-4 w-4" /> Save Configuration
          </GlowButton>
        </form>
      </GlassCard>

      <GlassCard hover={false} className="p-6 lg:col-span-5">
        <div className="flex items-center gap-2.5">
          <FileSpreadsheet className="h-5 w-5 text-emerald-400" />
          <h2 className="font-display text-lg font-bold text-white">Google Sheets Integration</h2>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Configured via secure server environment variables. Credentials are never exposed to the
          browser.
        </p>

        <div className="mt-5 space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Sync Mode</span>
            <span className="font-mono font-semibold text-cyan-300">{sheetsStatus?.mode}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Target Sheet Tab</span>
            <span className="font-mono text-white">{sheetsStatus?.sheetName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Credentials Status</span>
            <span className="text-emerald-300">
              {sheetsStatus?.configured ? 'Ready' : 'Incomplete'}
            </span>
          </div>
          {sheetsStatus?.spreadsheetIdMasked && (
            <div className="flex justify-between">
              <span className="text-slate-400">Spreadsheet ID</span>
              <span className="font-mono text-slate-200">{sheetsStatus.spreadsheetIdMasked}</span>
            </div>
          )}
        </div>

        <GlowButton
          type="button"
          variant="secondary"
          className="mt-5 w-full"
          loading={testing}
          onClick={handleTest}
        >
          <RefreshCw className="h-4 w-4" /> Verify Sheets Connection
        </GlowButton>

        {testResult && (
          <div
            className={`mt-4 flex items-start gap-2 rounded-xl border p-3 text-xs ${
              testResult.ok
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{testResult.message}</span>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
