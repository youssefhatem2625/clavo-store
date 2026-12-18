async function request(url, options = {}) {
  const { body, headers = {}, isFormData = false, ...rest } = options;
  const finalHeaders = { ...headers };
  let finalBody = body;

  if (body !== undefined && !isFormData) {
    finalHeaders['Content-Type'] = 'application/json';
    finalBody = JSON.stringify(body);
  }

  const res = await fetch(url, {
    credentials: 'include',
    headers: finalHeaders,
    body: finalBody,
    ...rest,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const publicApi = {
  getStorefront: () => request('/api/storefront'),
  checkGate: (slug) => request(`/api/gate/${encodeURIComponent(slug)}`),
  validatePromo: (code, items) =>
    request('/api/promos/validate', { method: 'POST', body: { code, items } }),
  createOrder: (payload) => request('/api/orders', { method: 'POST', body: payload }),
};

export function createAdminApi(secretSlug) {
  const base = `/api/manage/${encodeURIComponent(secretSlug)}`;
  const adminHeaders = { 'X-Requested-With': 'CLAVO-Admin' };

  const adminRequest = (path, opts = {}) =>
    request(`${base}${path}`, {
      ...opts,
      headers: { ...adminHeaders, ...(opts.headers || {}) },
    });

  return {
    login: (email, password) =>
      adminRequest('/auth/login', { method: 'POST', body: { email, password } }),
    logout: () => adminRequest('/auth/logout', { method: 'POST' }),
    me: () => adminRequest('/auth/me'),
    changePassword: (currentPassword, newPassword) =>
      adminRequest('/auth/password', {
        method: 'PUT',
        body: { currentPassword, newPassword },
      }),
    overview: () => adminRequest('/overview'),
    getSettings: () => adminRequest('/settings'),
    updateSettings: (payload) =>
      adminRequest('/settings', { method: 'PUT', body: payload }),
    listProducts: () => adminRequest('/products'),
    createProduct: (payload) =>
      adminRequest('/products', { method: 'POST', body: payload }),
    updateProduct: (id, payload) =>
      adminRequest(`/products/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
    deleteProduct: (id) =>
      adminRequest(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    reorderProducts: (ids) =>
      adminRequest('/products/reorder', { method: 'POST', body: { ids } }),
    listComparisons: () => adminRequest('/comparisons'),
    createComparison: (payload) =>
      adminRequest('/comparisons', { method: 'POST', body: payload }),
    updateComparison: (id, payload) =>
      adminRequest(`/comparisons/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
    deleteComparison: (id) =>
      adminRequest(`/comparisons/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    listPromos: () => adminRequest('/promos'),
    createPromo: (payload) =>
      adminRequest('/promos', { method: 'POST', body: payload }),
    updatePromo: (id, payload) =>
      adminRequest(`/promos/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
    deletePromo: (id) =>
      adminRequest(`/promos/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    listOrders: (status = '') =>
      adminRequest(`/orders${status ? `?status=${encodeURIComponent(status)}` : ''}`),
    updateOrder: (id, payload) =>
      adminRequest(`/orders/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload }),
    deleteOrder: (id) =>
      adminRequest(`/orders/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    uploadImage: async (file, purpose = 'general') => {
      const compressed = await compressImageFile(file);
      const fd = new FormData();
      fd.append('file', compressed, compressed.name || 'image.jpg');
      fd.append('purpose', purpose);
      return adminRequest('/media', { method: 'POST', body: fd, isFormData: true });
    },
    exportUrl: `${base}/export`,
    resetDefaults: () =>
      adminRequest('/reset-defaults', {
        method: 'POST',
        body: { confirm: 'RESET_CLAVO' },
      }),
  };
}

/**
 * Resize & compress images client-side before upload so MongoDB stays fast & lean.
 */
async function compressImageFile(file) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1000;
      let { width: w, height: h } = img;
      if (w > maxDim || h > maxDim) {
        if (w >= h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) return resolve(file);
          const outName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
          return resolve(new File([blob], outName, { type: 'image/jpeg' }));
        },
        'image/jpeg',
        0.84
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}
