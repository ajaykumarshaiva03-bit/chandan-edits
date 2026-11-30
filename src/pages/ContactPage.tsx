import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Send, Mail, MapPin, Instagram, Youtube } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { sanitizeExternalUrl } from '../lib/utils';
import { SeoHead } from '../components/SeoHead';

export function ContactPage() {
  const { settings, ownerProfile } = useSite();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot spam trap
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const contactEmail =
    (ownerProfile?.show_contact_email ? ownerProfile.contact_email?.trim() : '') ||
    settings.contact_email?.trim() ||
    '';
  const location = ownerProfile?.location?.trim() || '';
  const instagramUrl = sanitizeExternalUrl(ownerProfile?.instagram_url || settings.instagram_url);
  const youtubeUrl = sanitizeExternalUrl(ownerProfile?.youtube_url || settings.youtube_url);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setStatus({ type: 'error', text: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (trimmedSubject.length < 2) {
      setStatus({ type: 'error', text: 'Please enter a subject for your message.' });
      return;
    }
    if (trimmedMessage.length < 5) {
      setStatus({ type: 'error', text: 'Please enter a message (at least 5 characters).' });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: trimmedSubject,
          message: trimmedMessage,
          website,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus({
          type: 'error',
          text: payload.error || 'Unable to send your message right now.',
        });
        return;
      }

      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setStatus({
        type: 'success',
        text: 'Your message has been sent successfully. Thank you for reaching out.',
      });
    } catch {
      setStatus({
        type: 'error',
        text: 'Network error while sending your message. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact Me"
        description="Send a message, collaboration inquiry, or editing request to CHANDAN EDITS."
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Contact Me', path: '/contact' },
        ]}
      />

      <section className="bg-white border-b border-[#E2E8F0] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-[#6366F1] uppercase mb-2">
            Get In Touch
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172033]">
            Contact Me
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#64748B] max-w-2xl">
            For creative collaborations, brand reels, or questions about prompts and templates, send a message below.
          </p>
        </div>
      </section>

      <section className="bg-[#F8FAFC] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-8 space-y-5"
            >
              {status && (
                <div
                  role="alert"
                  className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
                    status.type === 'success'
                      ? 'bg-[#16A34A]/5 border-[#16A34A]/30 text-[#16A34A]'
                      : 'bg-[#DC2626]/5 border-[#DC2626]/30 text-[#DC2626]'
                  }`}
                >
                  {status.type === 'success' ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <p className="font-medium">{status.text}</p>
                </div>
              )}

              {/* Honeypot field for spam protection */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-[#172033] mb-1.5">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#172033] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[#172033] mb-1.5">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#172033] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-sm font-medium text-[#172033] mb-1.5">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="What is this regarding?"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#172033] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-[#172033] mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#172033] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-6 py-3 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 transition-opacity"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-xl font-bold text-[#172033]">Direct Channels</h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                Messages submitted through the form go directly to the CHANDAN EDITS owner inbox.
              </p>

              <div className="space-y-3 pt-2">
                {contactEmail ? (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#172033] hover:border-[#6366F1]"
                  >
                    <Mail className="h-4 w-4 text-[#6366F1] shrink-0" aria-hidden="true" />
                    <span className="truncate">{contactEmail}</span>
                  </a>
                ) : (
                  <p className="text-xs text-[#64748B]">
                    No direct email published yet. Please use the contact form to get in touch.
                  </p>
                )}

                {location && (
                  <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#172033]">
                    <MapPin className="h-4 w-4 text-[#6366F1] shrink-0" aria-hidden="true" />
                    <span>{location}</span>
                  </div>
                )}

                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#172033] hover:border-[#6366F1]"
                  >
                    <Instagram className="h-4 w-4 text-[#6366F1] shrink-0" aria-hidden="true" />
                    <span>Follow on Instagram</span>
                  </a>
                )}

                {youtubeUrl && (
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#172033] hover:border-[#6366F1]"
                  >
                    <Youtube className="h-4 w-4 text-[#DC2626] shrink-0" aria-hidden="true" />
                    <span>Subscribe on YouTube</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
