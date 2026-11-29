// Turns a pasted video link into something we can play in a modal.
export type VideoSource =
  | { kind: "embed"; src: string; thumbnail?: string }
  | { kind: "file"; src: string }
  | null;

export function parseVideoUrl(raw?: string): VideoSource {
  if (!raw) return null;
  let url: URL;
  try { url = new URL(raw.trim()); } catch { return null; }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.replace(/^www\.|^m\./, "");

  // YouTube: watch?v=, youtu.be/, shorts/, embed/
  let yt: string | null = null;
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    yt = url.searchParams.get("v") || url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/)?.[1] || null;
  } else if (host === "youtu.be") {
    yt = url.pathname.slice(1, 12);
  }
  if (yt && /^[\w-]{11}$/.test(yt)) {
    return { kind: "embed", src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`, thumbnail: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` };
  }

  // Vimeo: vimeo.com/123456
  const vimeo = host === "vimeo.com" ? url.pathname.match(/^\/(\d+)/)?.[1] : host === "player.vimeo.com" ? url.pathname.match(/^\/video\/(\d+)/)?.[1] : null;
  if (vimeo) return { kind: "embed", src: `https://player.vimeo.com/video/${vimeo}?autoplay=1` };

  // Direct video files (e.g. Cloudinary video uploads)
  if (/\.(mp4|webm|mov)$/i.test(url.pathname) || (host === "res.cloudinary.com" && url.pathname.includes("/video/upload/"))) {
    return { kind: "file", src: url.href };
  }
  return null;
}
