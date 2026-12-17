const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb';

/**
 * Normalizes Unsplash photography URLs to WebP with explicit target dimensions
 * so cards and hero frames do not download oversized assets.
 */
export function optimizeImageUrl(
  url: string | null | undefined,
  width = 640,
  quality = 75
): string {
  const target = url?.trim() || FALLBACK_IMAGE;
  if (!target.includes('images.unsplash.com')) {
    return target;
  }
  const base = target.split('?')[0];
  return `${base}?auto=format&fit=crop&w=${width}&q=${quality}&fm=webp`;
}
