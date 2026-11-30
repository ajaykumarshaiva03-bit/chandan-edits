import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { formatDate } from '../../lib/utils';

interface DashboardStats {
  publishedTotal: number;
  portfolioCount: number;
  promptsCount: number;
  tipsCount: number;
  templatesCount: number;
  unreadMessages: number;
}

interface ActivityItem {
  id: string;
  title: string;
  section: string;
  status: string;
  updatedAt: string;
}

export function OverviewSection({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [stats, setStats] = useState<DashboardStats>({
    publishedTotal: 0,
    portfolioCount: 0,
    promptsCount: 0,
    tipsCount: 0,
    templatesCount: 0,
    unreadMessages: 0,
  });
  const [recent, setRecent] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    (async () => {
      try {
        const [proj, ig, prompts, tips, tutorials, templates, unreadMsg] = await Promise.all([
          supabase.from('portfolio_projects').select('id, title, status, updated_at'),
          supabase.from('instagram_posts').select('id, title, status, updated_at'),
          supabase.from('ai_prompts').select('id, title, status, updated_at'),
          supabase.from('editing_tips').select('id, title, status, updated_at'),
          supabase.from('tutorials').select('id, title, status, updated_at'),
          supabase.from('templates').select('id, title, status, updated_at'),
          supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('is_read', false),
        ]);

        if (!mounted) return;

        const projRows = proj.data || [];
        const igRows = ig.data || [];
        const promptRows = prompts.data || [];
        const tipRows = tips.data || [];
        const tutRows = tutorials.data || [];
        const tplRows = templates.data || [];

        const allContent = [
          ...projRows.map((r) => ({ ...r, section: 'Portfolio' })),
          ...igRows.map((r) => ({ ...r, section: 'Instagram' })),
          ...promptRows.map((r) => ({ ...r, section: 'AI Prompts' })),
          ...tipRows.map((r) => ({ ...r, section: 'Editing Tips' })),
          ...tutRows.map((r) => ({ ...r, section: 'Tutorials' })),
          ...tplRows.map((r) => ({ ...r, section: 'Templates' })),
        ];

        const publishedTotal = allContent.filter((r) => r.status === 'published').length;

        setStats({
          publishedTotal,
          portfolioCount: projRows.length,
          promptsCount: promptRows.length,
          tipsCount: tipRows.length,
          templatesCount: tplRows.length,
          unreadMessages: unreadMsg.count || 0,
        });

        setRecent(
          allContent
            .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
            .slice(0, 8)
            .map((r) => ({
              id: `${r.section}-${r.id}`,
              title: r.title,
              section: r.section,
              status: r.status,
              updatedAt: r.updated_at,
            }))
        );
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const cards = [
    { label: 'Total Published Posts', value: stats.publishedTotal, tab: 'portfolio' },
    { label: 'Portfolio Projects', value: stats.portfolioCount, tab: 'portfolio' },
    { label: 'AI Prompts', value: stats.promptsCount, tab: 'prompts' },
    { label: 'Editing Tips', value: stats.tipsCount, tab: 'tips' },
    { label: 'CapCut & VN Templates', value: stats.templatesCount, tab: 'capcut' },
    { label: 'Unread Contact Messages', value: stats.unreadMessages, tab: 'messages' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#172033]">Overview</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Live counts and recent activity directly from your Supabase database.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onNavigate(card.tab)}
            className="text-left rounded-2xl bg-white border border-[#E2E8F0] p-5 hover:border-[#6366F1]/50 transition-colors"
          >
            <p className="text-xs font-medium text-[#64748B]">{card.label}</p>
            <p className="mt-2 font-display text-3xl font-extrabold text-[#172033] tabular-nums">
              {loading ? '—' : card.value}
            </p>
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0]">
          <h2 className="font-display text-base font-bold text-[#172033]">Recent Activity</h2>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-[#64748B]">Loading recent activity...</div>
        ) : recent.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            No content created yet. Use the sidebar managers to publish your first work.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="px-6 py-3 font-semibold">Title</th>
                  <th className="px-6 py-3 font-semibold">Section</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {recent.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-6 py-3.5 font-medium text-[#172033]">{item.title}</td>
                    <td className="px-6 py-3.5 text-[#64748B]">{item.section}</td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`text-xs font-semibold ${
                          item.status === 'published' ? 'text-[#16A34A]' : 'text-[#64748B]'
                        }`}
                      >
                        {item.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right text-xs text-[#64748B] tabular-nums">
                      {formatDate(item.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
