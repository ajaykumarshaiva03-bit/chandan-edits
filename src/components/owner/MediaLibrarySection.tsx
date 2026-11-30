import React, { useEffect, useState } from 'react';
import { Upload, Copy, Trash2, Loader2, Film, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../Toast';
import { formatBytes, formatDate } from '../../lib/utils';
import { MediaItem } from '../../types/database';
import { SafeImage } from '../SafeImage';

export function MediaLibrarySection() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const loadMedia = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('media')
      .select('*')
      .order('created_at', { ascending: false });
    setItems((data || []) as MediaItem[]);
    setLoading(false);
  };

  useEffect(() => {
    loadMedia();
  }, []);

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !supabase) return;

    setUploading(true);
    try {
      for (const file of files) {
        const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const filePath = `uploads/${Date.now()}-${cleanName}`;

        const { error: uploadErr } = await supabase.storage
          .from('media')
          .upload(filePath, file, { upsert: false, contentType: file.type });

        if (uploadErr) {
          showToast(`${file.name}: ${uploadErr.message}`, 'error');
          continue;
        }

        const { data: urlData } = supabase.storage.from('media').getPublicUrl(filePath);
        const mediaType = file.type.startsWith('video/') ? 'video' : 'image';

        await supabase.from('media').insert({
          uploaded_by: user?.id || null,
          file_name: file.name,
          file_path: filePath,
          public_url: urlData.publicUrl,
          mime_type: file.type || 'application/octet-stream',
          file_size: file.size,
          media_type: mediaType,
          alt_text: file.name.replace(/\.[^/.]+$/, ''),
        });
      }
      showToast('Media uploaded successfully', 'success');
      await loadMedia();
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (item: MediaItem) => {
    if (!supabase) return;
    await supabase.storage.from('media').remove([item.file_path]);
    const { error } = await supabase.from('media').delete().eq('id', item.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setItems((prev) => prev.filter((m) => m.id !== item.id));
    showToast('Media deleted', 'success');
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast('Media URL copied', 'success');
    } catch {
      showToast('Unable to copy URL', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172033]">Media Library</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Upload images, thumbnails, and supported videos to reuse across your site.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer hover:opacity-95 w-fit">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          <span>{uploading ? 'Uploading...' : 'Upload Media'}</span>
          <input
            type="file"
            multiple
            accept="image/*,video/mp4,video/webm,video/quicktime"
            disabled={uploading}
            onChange={handleUploadFiles}
            className="hidden"
          />
        </label>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-52 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-12 text-center">
          <p className="font-display text-base font-semibold text-[#172033]">
            No media files uploaded yet.
          </p>
          <p className="mt-1 text-sm text-[#64748B]">
            Upload images or videos above to store them in Supabase Storage.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden flex flex-col"
            >
              <div className="aspect-video w-full bg-[#F8FAFC] border-b border-[#E2E8F0] overflow-hidden relative">
                {item.media_type === 'video' ? (
                  <video
                    src={item.public_url}
                    controls
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <SafeImage
                    src={item.public_url}
                    alt={item.alt_text || item.file_name}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs text-[#64748B] mb-1">
                    {item.media_type === 'video' ? (
                      <Film className="h-3.5 w-3.5" />
                    ) : (
                      <ImageIcon className="h-3.5 w-3.5" />
                    )}
                    <span className="tabular-nums">{formatBytes(item.file_size)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatDate(item.created_at)}</span>
                  </div>
                  <p className="text-sm font-medium text-[#172033] truncate">{item.file_name}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(item.public_url)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6366F1] hover:text-[#4F46E5]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy URL</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    aria-label={`Delete ${item.file_name}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
