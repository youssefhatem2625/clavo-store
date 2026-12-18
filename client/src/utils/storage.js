const BAG_KEY = 'clavo_bag_v2';
const WISHLIST_KEY = 'clavo_wishlist_v2';

export function loadBag() {
  try {
    const raw = localStorage.getItem(BAG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBag(items) {
  try {
    localStorage.setItem(BAG_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWishlist(slugs) {
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(slugs));
  } catch {
    // Ignore storage quota errors
  }
}
