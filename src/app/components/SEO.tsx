import { Helmet } from "react-helmet-async";

export const SITE_URL = "https://rizqaraglobaleducation.vercel.app";

export function siteAssetUrl(path: string) {
  try {
    const url = new URL(path || "/mainlogo.png", SITE_URL);
    if (url.protocol === "https:") return url.href;
  } catch {
    // Invalid or unsupported media URLs use the public brand image.
  }
  return `${SITE_URL}/mainlogo.png`;
}

interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  schema?: object | object[];
  noIndex?: boolean;
  ogImageAlt?: string;
}

export const SEO = ({
  title,
  description,
  keywords,
  canonical,
  ogImage = "/mainlogo.png",
  ogType = "website",
  schema,
  noIndex = false,
  ogImageAlt = "RizQara Global Education",
}: SEOProps) => {
  const fullCanonical = new URL(canonical || "/", SITE_URL).href;
  const imageUrl = siteAssetUrl(ogImage);

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      {!noIndex && <link rel="canonical" href={fullCanonical} />}
      <meta name="robots" content={noIndex ? "noindex" : "max-image-preview:large"} />

      {/* Open Graph / Facebook */}
      <meta property="og:site_name" content="RizQara Global Education" />
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content={ogImageAlt} />
      <meta property="og:url" content={fullCanonical} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:image:alt" content={ogImageAlt} />

      {/* Structured Data (Schema) */}
      {schema && (
        <script type="application/ld+json">
          {JSON.stringify(schema).replace(/</g, "\\u003c")}
        </script>
      )}
    </Helmet>
  );
};
