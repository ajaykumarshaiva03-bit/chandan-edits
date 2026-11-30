import { useEffect, useState } from 'react';
import { Check, MailOpen, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatDate } from '../../lib/utils';
import { ContactMessage } from '../../types/database';
import { useToast } from '../Toast';

export function MessagesSection() {
  const { showToast } = useToast();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const loadMessages = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    setMessages((data || []) as ContactMessage[]);
    setLoading(false);
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const toggleRead = async (msg: ContactMessage) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('contact_messages')
      .update({ is_read: !msg.is_read })
      .eq('id', msg.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, is_read: !msg.is_read } : m))
    );
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('contact_messages').delete().eq('id', id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setMessages((prev) => prev.filter((m) => m.id !== id));
    showToast('Message deleted', 'success');
  };

  const displayed = filter === 'unread' ? messages.filter((m) => !m.is_read) : messages;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172033]">Contact Messages</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Messages submitted through the public Contact Me form.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
              filter === 'all' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B]'
            }`}
          >
            All ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
              filter === 'unread' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B]'
            }`}
          >
            Unread ({messages.filter((m) => !m.is_read).length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-sm text-[#64748B]">Loading messages...</div>
      ) : displayed.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-12 text-center">
          <p className="font-display text-base font-semibold text-[#172033]">
            No contact messages yet.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayed.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-2xl border p-6 space-y-3 ${
                msg.is_read ? 'bg-white border-[#E2E8F0]' : 'bg-[#F8FAFC] border-[#6366F1]/40'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <span className="font-semibold text-[#172033]">{msg.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{msg.email}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatDate(msg.created_at)}</span>
                    {!msg.is_read && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#6366F1]">Unread</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-base font-bold text-[#172033] mt-1">
                    {msg.subject}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleRead(msg)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#172033] hover:border-[#6366F1]"
                  >
                    {msg.is_read ? (
                      <>
                        <MailOpen className="h-3.5 w-3.5" />
                        <span>Mark Unread</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                        <span>Mark Read</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    aria-label="Delete message"
                    className="p-1.5 rounded-lg border border-[#E2E8F0] bg-white text-[#DC2626] hover:bg-[#DC2626]/5"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-[#172033] leading-relaxed whitespace-pre-line">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
