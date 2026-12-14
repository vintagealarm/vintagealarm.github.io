import ownerPhotos from '../data/owner-photo-allowlist.json';

const site = 'https://vintagealarm.github.io/';
const allowed = new Map(Object.entries(ownerPhotos));
const usageInfo = new URL('image-use.txt', site).href;
type Gallery = readonly { image?: string }[] | undefined;

export function indexedOwnerPhotos(slug: string, gallery: Gallery): string[] {
  const current = new Set((gallery ?? []).map((photo) => photo.image));
  return (allowed.get(slug) ?? [])
    .filter((path) => current.has(path))
    .map((path) => new URL(path, site).href);
}

export function ownerPhotoSchema(slug: string, gallery: Gallery, fallback: string, publicWatch: boolean) {
  const photos = publicWatch ? indexedOwnerPhotos(slug, gallery) : [];
  return photos.length ? photos.map((contentUrl) => ({
    '@type': 'ImageObject',
    contentUrl,
    creditText: 'VINTAGE ALARM',
    usageInfo
  })) : fallback;
}
