import { useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import GlowButton from '../common/GlowButton';

const PRIORITY_STYLE = {
  urgent: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  important: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  info: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
};

export default function AnnouncementsPanel({ announcements, onCreate, onDelete }) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('important');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await onCreate({ title, message, priority });
      setTitle('');
      setMessage('');
      setPriority('important');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <GlassCard hover={false} className="p-6 lg:col-span-5">
        <h2 className="font-display text-lg font-bold text-white">Broadcast Announcement</h2>
        <p className="mt-1 text-xs text-slate-400">
          Published notices appear immediately in every registered team&apos;s portal.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Title</label>
            <input
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Mentor Office Hours Schedule"
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#0b1024] px-3.5 py-2.5 text-sm text-white"
            >
              <option value="info">Info</option>
              <option value="important">Important</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Message</label>
            <textarea
              rows={4}
              required
              minLength={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your update for registered teams..."
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <GlowButton type="submit" className="w-full" loading={sending}>
            <Send className="h-4 w-4" /> Broadcast Announcement
          </GlowButton>
        </form>
      </GlassCard>

      <div className="space-y-4 lg:col-span-7">
        <h2 className="font-display text-lg font-bold text-white">
          Published Announcements ({announcements.length})
        </h2>
        {announcements.length === 0 ? (
          <GlassCard className="p-8 text-center text-sm text-slate-400">
            No announcements yet.
          </GlassCard>
        ) : (
          announcements.map((ann) => (
            <GlassCard key={ann.id} hover={false} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-display text-base font-bold text-white">{ann.title}</h3>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                        PRIORITY_STYLE[ann.priority] || PRIORITY_STYLE.info
                      }`}
                    >
                      {ann.priority}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-300">{ann.message}</p>
                  <p className="mt-2 font-mono text-[11px] text-slate-500">
                    {ann.createdBy} • {new Date(ann.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(ann.id)}
                  className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                  title="Delete announcement"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
}
