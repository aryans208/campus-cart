const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const formatPrice = (n) => (Number(n) === 0 ? 'Free' : inr.format(n));

export const timeAgo = (iso) => {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [name, size] of units) {
    const v = Math.floor(seconds / size);
    if (v >= 1) return `${v} ${name}${v > 1 ? 's' : ''} ago`;
  }
  return 'Just now';
};

export const formatDate = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

// Ask the image CDN for a resized version so cards download ~40 KB instead of a multi-MB original.
// Cloudinary uploads (real listings) and Unsplash photos (demo listings) both support on-the-fly resizing.
export const thumb = (url, width = 600) => {
  if (!url) return url;
  if (url.includes('/image/upload/')) return url.replace('/image/upload/', `/image/upload/c_fill,w_${width},q_auto,f_auto/`);
  if (url.startsWith('https://images.unsplash.com/')) {
    try {
      const u = new URL(url);
      u.searchParams.set('w', String(width));
      return u.toString();
    } catch {
      return url;
    }
  }
  return url;
};

export const firstName = (name = '') => name.trim().split(' ')[0] || name;
