import React from 'react';
import { FolderOpen } from 'lucide-react';

interface EmptyStateProps {
  message: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function EmptyState({ message, subtitle, action }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-6 py-14 text-center flex flex-col items-center justify-center">
      <div className="h-12 w-12 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center mb-4">
        <FolderOpen className="h-5 w-5 text-[#64748B]" aria-hidden="true" />
      </div>
      <p className="font-display text-lg font-semibold text-[#172033]">{message}</p>
      {subtitle && (
        <p className="mt-1.5 text-sm text-[#64748B] max-w-md">{subtitle}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
