import { Check } from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Team & Leader', subtitle: 'Core info & credentials' },
  { id: 2, title: 'Team Members', subtitle: 'Dynamic roster' },
  { id: 3, title: 'Review & Submit', subtitle: 'Verify & sync to Sheets' },
];

export default function StepIndicator({ currentStep }) {
  return (
    <div className="mb-8">
      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        {STEPS.map((step) => {
          const completed = currentStep > step.id;
          const active = currentStep === step.id;

          return (
            <div
              key={step.id}
              className={`relative rounded-2xl border p-3.5 transition-all sm:p-4 ${
                active
                  ? 'border-cyan-400/60 bg-cyan-500/10 shadow-[0_0_24px_-8px_rgba(6,182,212,0.75)]'
                  : completed
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-white/10 bg-white/[0.03]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                    completed
                      ? 'bg-emerald-500 text-slate-950'
                      : active
                        ? 'bg-gradient-to-br from-violet-500 to-cyan-400 text-white'
                        : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {completed ? <Check className="h-4 w-4" /> : `0${step.id}`}
                </div>
                <div className="min-w-0">
                  <div className="truncate font-display text-xs font-bold text-white sm:text-sm">
                    {step.title}
                  </div>
                  <div className="hidden truncate text-[11px] text-slate-400 sm:block">
                    {step.subtitle}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
