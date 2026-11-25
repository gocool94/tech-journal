// Converts any video link from the CSV (YouTube watch URL, youtu.be,
// playlist, shorts, Google Drive, Vimeo, Loom, or direct .mp4/.webm)
// into an embedded player that plays directly inside the website.

export type ResolvedVideo =
  | { kind: 'iframe'; embedUrl: string; provider: string }
  | { kind: 'video'; src: string }
  | { kind: 'empty' };

export function resolveVideoUrl(rawUrl?: string): ResolvedVideo {
  const input = (rawUrl ?? '').trim();
  if (!input) return { kind: 'empty' };

  // 1. Direct video file (.mp4, .webm, .ogg, .mov)
  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(input)) {
    return { kind: 'video', src: input };
  }

  // 2. Bare 11-character YouTube Video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
    return {
      kind: 'iframe',
      provider: 'YouTube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${input}?rel=0&modestbranding=1&playsinline=1`,
    };
  }

  // 3. YouTube URLs (watch?v=, youtu.be/, embed/, shorts/, playlist?list=)
  try {
    const url = new URL(input);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const v = url.searchParams.get('v');
      const list = url.searchParams.get('list');

      if (v) {
        const listParam = list ? `&list=${encodeURIComponent(list)}` : '';
        return {
          kind: 'iframe',
          provider: 'YouTube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v)}?rel=0&modestbranding=1&playsinline=1${listParam}`,
        };
      }

      if (url.pathname.startsWith('/embed/')) {
        return {
          kind: 'iframe',
          provider: 'YouTube',
          embedUrl: input,
        };
      }

      if (url.pathname.startsWith('/shorts/') || url.pathname.startsWith('/live/')) {
        const id = url.pathname.split('/')[2];
        if (id) {
          return {
            kind: 'iframe',
            provider: 'YouTube',
            embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1&playsinline=1`,
          };
        }
      }

      if (list) {
        return {
          kind: 'iframe',
          provider: 'YouTube Playlist',
          embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(list)}&rel=0`,
        };
      }
    }

    if (host === 'youtu.be') {
      const id = url.pathname.slice(1).split('/')[0];
      if (id) {
        return {
          kind: 'iframe',
          provider: 'YouTube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1&playsinline=1`,
        };
      }
    }

    // 4. Vimeo URLs
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = url.pathname.match(/\/(\d+)/);
      if (match) {
        return {
          kind: 'iframe',
          provider: 'Vimeo',
          embedUrl: `https://player.vimeo.com/video/${match[1]}`,
        };
      }
    }

    // 5. Loom share URLs
    if (host === 'loom.com' && url.pathname.startsWith('/share/')) {
      const id = url.pathname.replace('/share/', '').split('/')[0];
      if (id) {
        return {
          kind: 'iframe',
          provider: 'Loom',
          embedUrl: `https://www.loom.com/embed/${id}`,
        };
      }
    }

    // 6. Google Drive video links (/file/d/<ID>/view -> /file/d/<ID>/preview)
    if (host === 'drive.google.com') {
      const match = url.pathname.match(/\/file\/d\/([^/]+)/);
      if (match) {
        return {
          kind: 'iframe',
          provider: 'Google Drive',
          embedUrl: `https://drive.google.com/file/d/${match[1]}/preview`,
        };
      }
    }

    // 7. Generic embeddable URL fallback
    return {
      kind: 'iframe',
      provider: 'Embedded Video',
      embedUrl: input,
    };
  } catch {
    return { kind: 'empty' };
  }
}

export default function VideoPlayer({
  url,
  title,
  onOpenCsvModal,
}: {
  url?: string;
  title: string;
  onOpenCsvModal?: () => void;
}) {
  const resolved = resolveVideoUrl(url);

  if (resolved.kind === 'video') {
    return (
      <div className="overflow-hidden rounded-2xl bg-black shadow-lg">
        <video
          key={resolved.src}
          src={resolved.src}
          controls
          playsInline
          className="aspect-video w-full bg-black"
        >
          Your browser does not support HTML5 video playback.
        </video>
      </div>
    );
  }

  if (resolved.kind === 'iframe') {
    return (
      <div className="overflow-hidden rounded-2xl bg-black shadow-lg ring-1 ring-black/10">
        <iframe
          key={resolved.embedUrl}
          className="aspect-video w-full"
          src={resolved.embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center rounded-2xl bg-[#141417] p-8 text-center text-white">
      <p className="text-lg font-semibold">No video URL set for this lesson in videos.csv yet</p>
      <p className="mt-1 max-w-md text-xs text-white/60">
        Add a video link for this lesson in <code>public/videos.csv</code> or upload your CSV file to play it right here.
      </p>
      {onOpenCsvModal && (
        <button onClick={onOpenCsvModal} className="btn btn-primary mt-4 !py-2 text-xs">
          Upload Videos CSV
        </button>
      )}
    </div>
  );
}
