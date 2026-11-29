import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Star, MapPin, Award, Quote, GraduationCap, Play, X } from "lucide-react";
import { OptimizedImage } from "../OptimizedImage";
import { parseVideoUrl, type VideoSource } from "../../services/video";

export type Story = {
  _id?: string; id?: string;
  name: string; country?: string; program?: string; university?: string; scholarship?: string;
  feedback?: string; image?: string; coverImage?: string; videoUrl?: string; rating?: number; featured?: boolean;
  status?: string; year?: string;
};

const BRAND = "#500000";

const statusStyle = (s?: string) =>
  s === "Enrolled" ? "bg-emerald-500 text-white" :
  s === "Visa Approved" ? "bg-sky-500 text-white" :
  s === "Selected" ? "bg-violet-500 text-white" :
  "bg-amber-400 text-amber-950";

function Avatar({ story, size }: { story: Story; size: number }) {
  return story.image ? (
    <OptimizedImage src={story.image} alt={story.name} className="rounded-full object-cover object-top ring-4 ring-white shadow-md" style={{ width: size, height: size }} />
  ) : (
    <span
      className="rounded-full ring-4 ring-white shadow-md flex items-center justify-center text-white font-bold"
      style={{ width: size, height: size, fontSize: size * 0.4, background: `linear-gradient(135deg, ${BRAND}, #39000D)` }}
    >
      {story.name.charAt(0)}
    </span>
  );
}

function VideoModal({ video, title, onClose }: { video: NonNullable<VideoSource>; title: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  // Portal to <body>: the card's hover transform would otherwise trap this "fixed" overlay inside the card.
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="relative w-full max-w-3xl" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute -top-11 right-0 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center" aria-label="Close video"><X size={18} /></button>
        <div className="aspect-video rounded-2xl overflow-hidden bg-black shadow-2xl">
          {video.kind === "embed" ? (
            <iframe src={video.src} title={title} className="w-full h-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          ) : (
            <video src={video.src} controls autoPlay playsInline className="w-full h-full" />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

/** Photo-led success story card. Top photo = campus/celebration photo (or video thumbnail), else the student's portrait. */
export function StoryCard({ story }: { story: Story }) {
  const [expanded, setExpanded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const video = parseVideoUrl(story.videoUrl);
  const cover = story.coverImage || (video?.kind === "embed" ? video.thumbnail : undefined);
  const media = cover || story.image;
  const showAvatar = Boolean(cover);
  const rating = Math.min(5, Math.max(1, Math.round(story.rating || 5)));
  const long = (story.feedback || "").length > 180;

  return (
    <article className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-[#500000]/10 shadow-[0_2px_8px_rgba(80,0,0,0.05)] hover:shadow-[0_20px_40px_-20px_rgba(80,0,0,0.35)] hover:-translate-y-1 transition-all duration-300">
      {/* Photo */}
      <div className="relative h-52 overflow-hidden">
        {cover ? (
          <OptimizedImage
            src={cover}
            alt={`${story.name} at ${story.university || "university"}`}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          // Portrait only (or no photo): a large round portrait on the brand background, so small portraits stay sharp.
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden" style={{ background: `radial-gradient(circle at 30% 20%, #7A1A2E 0%, ${BRAND} 45%, #2A0008 100%)` }}>
            <GraduationCap size={180} className="absolute -right-8 -bottom-10 text-white/[0.06] rotate-[-12deg]" />
            <div className="-mt-4 transition-transform duration-500 group-hover:scale-105">
              {media ? (
                <OptimizedImage src={media} alt={story.name} className="w-28 h-28 rounded-full object-cover object-top ring-4 ring-white/80 shadow-2xl" />
              ) : (
                <span className="w-28 h-28 rounded-full ring-4 ring-white/40 flex items-center justify-center text-white text-4xl font-bold bg-white/10">{story.name.charAt(0)}</span>
              )}
            </div>
          </div>
        )}
        {cover && <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />}
        {video && (
          <button
            onClick={() => setPlaying(true)}
            className="absolute inset-0 flex items-center justify-center group/play"
            aria-label={`Play ${story.name}'s video story`}
          >
            <span className="flex items-center gap-2 pl-3 pr-4 py-2 rounded-full bg-white/95 text-[#500000] text-sm font-bold shadow-xl transition-transform group-hover/play:scale-105">
              <span className="w-8 h-8 rounded-full bg-[#500000] text-white flex items-center justify-center"><Play size={14} fill="#fff" className="ml-0.5" /></span>
              Watch story
            </span>
          </button>
        )}
        {story.status && (
          <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold shadow ${statusStyle(story.status)}`}>{story.status}</span>
        )}
        {story.featured && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/90 text-[#500000] shadow">★ Featured</span>
        )}
        {story.scholarship && (
          <span className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5 text-white text-[13px] font-semibold drop-shadow">
            <Award size={15} className="flex-shrink-0" /> <span className="truncate">{story.scholarship}</span>
          </span>
        )}
      </div>

      {/* Body */}
      <div className="relative flex flex-col flex-1 px-5 pb-5 pt-4">
        {showAvatar && (
          <div className="absolute -top-8 right-5">
            <Avatar story={story} size={60} />
          </div>
        )}

        <div className="flex gap-0.5 mb-3" aria-label={`${rating} out of 5 stars`}>
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={14} fill={i < rating ? "#F5A524" : "none"} color={i < rating ? "#F5A524" : "#D0D5DD"} />
          ))}
        </div>

        <div className="relative flex-1">
          <Quote size={22} className="absolute -left-1 -top-1 text-[#500000]/10" />
          <p className={`relative text-[14px] text-gray-700 leading-relaxed pl-5 ${expanded ? "" : "line-clamp-4"}`}>{story.feedback}</p>
          {long && (
            <button onClick={() => setExpanded(e => !e)} className="pl-5 mt-1 text-xs font-semibold" style={{ color: BRAND }}>
              {expanded ? "Show less" : "Read more"}
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 pt-4 mt-4 border-t border-gray-100">
          <div className="min-w-0 flex-1">
            <h4 className="font-bold text-gray-900 text-[15px] truncate" style={{ fontFamily: "Poppins, Inter, sans-serif" }}>{story.name}</h4>
            <p className="text-xs text-gray-500 truncate">{[story.program, story.university].filter(Boolean).join(" · ")}</p>
          </div>
          {(story.country || story.year) && (
            <span className="flex items-center gap-1 text-[11px] text-gray-400 flex-shrink-0">
              <MapPin size={11} />{[story.country, story.year].filter(Boolean).join(" · ")}
            </span>
          )}
        </div>
      </div>
      {playing && video && <VideoModal video={video} title={`${story.name}'s success story`} onClose={() => setPlaying(false)} />}
    </article>
  );
}
