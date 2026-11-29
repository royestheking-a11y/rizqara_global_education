import { OptimizedImage } from "../OptimizedImage";
import photos from "../../data/country-photos.json";

type Country = { slug?: string; id?: string; name: string; image?: string };
type CountryPhoto = (typeof photos)[keyof typeof photos];

export function getCountryPhoto(country: Country): CountryPhoto | undefined {
  const key = country.slug || country.name.toLowerCase().trim().replace(/\s+/g, "-");
  return (photos as Record<string, CountryPhoto>)[key];
}

export function getCountryCover(country: Country) {
  const photo = getCountryPhoto(country);
  return photo ? `/countries/covers/${photo.slug}.webp` : country.image;
}

export function CountryCover({ country, hero = false, sizes }: { country: Country; hero?: boolean; sizes: string }) {
  const photo = getCountryPhoto(country);
  const src = getCountryCover(country);
  if (!src) return null;

  return (
    <OptimizedImage
      key={src}
      src={src}
      srcSet={photo ? `/countries/covers/${photo.slug}-480.webp 480w, /countries/covers/${photo.slug}-800.webp 800w, ${src} 1280w` : undefined}
      sizes={photo ? sizes : undefined}
      alt={photo?.alt || `Landscape in ${country.name}`}
      loading={hero ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={hero ? "high" : undefined}
      style={{ objectPosition: photo?.position || "center" }}
      onError={event => { event.currentTarget.hidden = true; }}
      className={hero
        ? "absolute inset-0 size-full object-cover"
        : "size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"}
    />
  );
}
