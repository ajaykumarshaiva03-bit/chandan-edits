import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { AIPrompt } from '../types/database';
import { formatDate, sanitizeExternalUrl } from '../lib/utils';
import { SafeImage } from './SafeImage';
import { useToast } from './Toast';

interface PromptCardProps {
  prompt: AIPrompt;
}

export function PromptCard({ prompt }: PromptCardProps) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();
  const safeTutorialUrl = sanitizeExternalUrl(prompt.tutorial_url);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt.prompt_text);
      setCopied(true);
      showToast('Prompt copied successfully', 'success');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('Unable to copy prompt automatically. Please select and copy manually.', 'error');
    }
  };

  const categoryName = prompt.category?.name;
  const dateText = formatDate(prompt.published_at || prompt.created_at);

  return (
    <article className="flex flex-col rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden transition-shadow duration-200 hover:shadow-md">
      {prompt.preview_image_url && (
        <div className="aspect-[4/3] w-full bg-[#F8FAFC] border-b border-[#E2E8F0] overflow-hidden">
          <SafeImage
            src={prompt.preview_image_url}
            alt={prompt.title}
            fallbackLabel={prompt.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="flex-1 flex flex-col p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs text-[#64748B] mb-2">
          {categoryName && <span>{categoryName}</span>}
          {categoryName && dateText && <span aria-hidden="true">·</span>}
          {dateText && <span className="tabular-nums">{dateText}</span>}
        </div>

        <h3 className="font-display text-lg font-semibold text-[#172033] leading-snug">
          {prompt.title}
        </h3>

        {prompt.short_description && (
          <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
            {prompt.short_description}
          </p>
        )}

        <div className="mt-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
          <p className="font-mono text-xs text-[#172033] leading-relaxed whitespace-pre-wrap break-words line-clamp-5">
            {prompt.prompt_text}
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ${
              copied
                ? 'bg-[#16A34A] text-white'
                : 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:opacity-95'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Prompt copied successfully</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Prompt</span>
              </>
            )}
          </button>

          {safeTutorialUrl && (
            <a
              href={safeTutorialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6366F1] hover:text-[#4F46E5] whitespace-nowrap shrink-0"
            >
              <span>View Tutorial</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
