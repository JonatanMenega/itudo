import { useState } from 'react';
import { Play } from 'lucide-react';
import type { ListingVideo } from '@/types/marketplace';

interface VideoPlayerProps {
  video: ListingVideo;
  className?: string;
}

function getYouTubeId(url: string): string | null {
  const regex = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regex);
  return match?.[1] || null;
}

function getTikTokId(url: string): string | null {
  const regex = /tiktok\.com\/@[^/]+\/video\/(\d+)/;
  const match = url.match(regex);
  return match?.[1] || null;
}

export function VideoPlayer({ video, className = '' }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  if (video.video_type === 'external') {
    const youtubeId = getYouTubeId(video.url);
    const tiktokId = getTikTokId(video.url);
    
    if (youtubeId) {
      return (
        <div className={`relative aspect-video rounded-lg overflow-hidden bg-muted ${className}`}>
          {isPlaying ? (
            <iframe
              src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1`}
              className="w-full h-full"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          ) : (
            <button
              onClick={() => setIsPlaying(true)}
              className="w-full h-full relative group"
            >
              <img
                src={`https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`}
                alt="Video thumbnail"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
                <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center">
                  <Play className="h-8 w-8 text-primary-foreground ml-1" />
                </div>
              </div>
            </button>
          )}
        </div>
      );
    }
    
    if (tiktokId) {
      return (
        <div className={`relative aspect-[9/16] max-h-[500px] rounded-lg overflow-hidden bg-muted ${className}`}>
          <iframe
            src={`https://www.tiktok.com/embed/v2/${tiktokId}`}
            className="w-full h-full"
            allowFullScreen
          />
        </div>
      );
    }
    
    // Generic external link
    return (
      <a
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex items-center justify-center aspect-video rounded-lg bg-muted hover:bg-muted/80 transition-colors ${className}`}
      >
        <div className="text-center">
          <Play className="h-12 w-12 text-primary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Abrir vídeo externo</p>
        </div>
      </a>
    );
  }

  // Upload type - direct video
  return (
    <div className={`relative aspect-video rounded-lg overflow-hidden bg-muted ${className}`}>
      <video
        src={video.url}
        controls
        className="w-full h-full object-contain"
        poster={video.thumbnail_url || undefined}
        preload="metadata"
      />
    </div>
  );
}
