import localImages from "../data/webp-images.json";

const localVariants: Record<string, string> = localImages;

export function getWebpImageUrl(src: string) {
  if (src.startsWith("/") && !src.startsWith("//")) {
    const path = src.split(/[?#]/, 1)[0];
    return localVariants[path] || src;
  }

  try {
    const url = new URL(src);
    if (url.protocol !== "https:") return src;

    if (url.hostname === "images.unsplash.com") {
      // An explicit format takes precedence when automatic format selection is removed.
      const automatic = url.searchParams.get("auto")?.split(",").filter(value => value !== "format");
      if (automatic?.length) url.searchParams.set("auto", automatic.join(","));
      else url.searchParams.delete("auto");
      url.searchParams.set("fm", "webp");
      return url.href;
    }

    // Convert unsigned public Cloudinary originals at delivery time.
    const cloudinaryImage = /^\/[^/]+\/image\/upload\/(v\d+\/[^?#]+)\.(jpe?g|png|gif)$/i;
    if (url.hostname === "res.cloudinary.com" && !url.search && cloudinaryImage.test(url.pathname)) {
      const transform = /\.gif$/i.test(url.pathname) ? "f_webp,fl_awebp,q_auto:good" : "f_webp,q_auto:good";
      url.pathname = url.pathname.replace("/image/upload/", `/image/upload/${transform}/`);
      return url.href;
    }
  } catch {
    // Relative, temporary, and opaque URLs are used as supplied.
  }
  return src;
}
