import { useState } from "react";
import { Play } from "lucide-react";
import { embedFor, videoPoster, videoStream } from "../../lib/media";

/* Nothing loads from YouTube/Vimeo until the visitor presses play. */
export default function VideoPlayer({ video, title }) {
  const [playing, setPlaying] = useState(false);
  const embed = embedFor(video);
  const label = title || video?.title || "Video";

  if (video?.source === "upload") {
    return (
      <video
        controls
        preload="none"
        poster={videoPoster(video) || undefined}
        className="aspect-video w-full rounded-md bg-deep"
        aria-label={label}
      >
        <source src={videoStream(video)} type="video/mp4" />
      </video>
    );
  }

  if (!embed) return null;

  if (playing) {
    return (
      <iframe
        src={embed.src}
        title={label}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="aspect-video w-full rounded-md border-0 bg-deep"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group relative block aspect-video w-full overflow-hidden rounded-md bg-navy-deep text-left"
      aria-label={`Play video: ${label}`}
    >
      {embed.thumb && (
        <img
          src={embed.thumb}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
        />
      )}
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-white/95 text-navy shadow-sm">
          <Play size={22} className="ml-0.5" fill="currentColor" aria-hidden="true" />
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-0 bg-deep/70 px-4 py-2 text-sm text-white">
        {label} <span className="text-white/70">· {embed.provider === "vimeo" ? "Vimeo" : "YouTube"}</span>
      </span>
    </button>
  );
}
