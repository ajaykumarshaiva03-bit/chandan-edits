import React, { useState } from 'react';
import { Upload, FolderOpen, X, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../Toast';
import { MediaItem } from '../../types/database';
import { SafeImage } from '../SafeImage';

interface MediaUploadInputProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  accept?: string;
  placeholder?: string;
}

export function MediaUploadInput({
  label,
  value,
  onChange,
  accept = 'image/*,video/mp4,video/webm',
  placeholder = 'https://... or upload below',
}: MediaUploadInputProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [libraryItems, setLibraryItems] = useState<MediaItem[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !supabase) return;

    setUploading(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
      const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filePath = `uploads/${Date.now()}-${cleanName}`;

      const { error: uploadErr } = await supabase.storage
        .from('media')
        .upload(filePath, file, { upsert: false, contentType: file.type });

      if (uploadErr) {
        showToast(uploadErr.message, 'error');
        return;
      }

      const { data: urlData } = supabase.storage.from('media').getPublicUrl(filePath);
      const publicUrl = urlData.publicUrl;
      const mediaType = file.type.startsWith('video/') ? 'video' : 'image';

      await supabase.from('media').insert({
        uploaded_by: user?.id || null,
        file_name: file.name,
        file_path: filePath,
        public_url: publicUrl,
        mime_type: file.type || `application/${ext}`,
        file_size: file.size,
        media_type: mediaType,
        alt_text: file.name.replace(/\.[^/.]+$/, ''),
      });

      onChange(publicUrl);
      showToast('Media uploaded successfully', 'success');
    } catch {
      showToast('Failed to upload file.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const openLibraryPicker = async () => {
    setPickerOpen(true);
    if (!supabase) return;
    setLoadingLibrary(true);
    const { data } = await supabase
      .from('media')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(40);
    setLibraryItems((data || []) as MediaItem[]);
    setLoadingLibrary(false);
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#172033]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#172033] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
        />
        <div className="flex items-center gap-2 shrink-0">
          <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#172033] hover:border-[#6366F1] cursor-pointer whitespace-nowrap">
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6366F1]" />
            ) : (
              <Upload className="h-3.5 w-3.5 text-[#6366F1]" />
            )}
            <span>{uploading ? 'Uploading...' : 'Upload'}</span>
            <input
              type="file"
              accept={accept}
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={openLibraryPicker}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#172033] hover:border-[#6366F1] whitespace-nowrap"
          >
            <FolderOpen className="h-3.5 w-3.5 text-[#64748B]" />
            <span>Library</span>
          </button>
        </div>
      </div>

      {value && (
        <div className="flex items-center gap-3 pt-1">
          <div className="h-14 w-20 rounded-lg overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] shrink-0">
            <SafeImage src={value} alt={label} className="w-full h-full object-cover" />
          </div>
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-xs font-medium text-[#DC2626] hover:underline"
          >
            Remove
          </button>
        </div>
      )}

      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#172033]/40 p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[80vh] flex flex-col rounded-2xl bg-white border border-[#E2E8F0] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
              <h3 className="font-display text-base font-bold text-[#172033]">
                Select from Media Library
              </h3>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto">
              {loadingLibrary ? (
                <p className="text-sm text-[#64748B] text-center py-8">Loading media...</p>
              ) : libraryItems.length === 0 ? (
                <p className="text-sm text-[#64748B] text-center py-8">
                  No uploaded media in your library yet.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {libraryItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onChange(item.public_url);
                        setPickerOpen(false);
                      }}
                      className="rounded-xl border border-[#E2E8F0] overflow-hidden text-left hover:border-[#6366F1] transition-colors bg-[#F8FAFC]"
                    >
                      <div className="aspect-video w-full bg-white overflow-hidden">
                        <SafeImage
                          src={item.public_url}
                          alt={item.alt_text || item.file_name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="px-2.5 py-2 text-xs text-[#172033] truncate">{item.file_name}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
