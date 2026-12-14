import type {
  AuthUser,
  BookingInquiry,
  CareerEra,
  PortfolioWork,
  TenantProfile,
} from '../types/portfolio';

async function apiJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchProfiles(query?: string): Promise<TenantProfile[]> {
  const qs = query && query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
  const data = await apiJson<{ profiles: TenantProfile[] }>(`/api/profiles${qs}`);
  return data.profiles;
}

export async function fetchProfileByHandle(
  handle: string,
  token?: string | null
): Promise<TenantProfile> {
  const clean = encodeURIComponent(handle.replace(/^@/, ''));
  const data = await apiJson<{ profile: TenantProfile }>(`/api/profiles/${clean}`, {}, token);
  return data.profile;
}

export async function registerUser(payload: {
  email: string;
  password: string;
  displayName: string;
  handle: string;
}): Promise<{ token: string; user: AuthUser; profile: TenantProfile }> {
  return apiJson('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<{ token: string; user: AuthUser; profile: TenantProfile }> {
  return apiJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function googlePreviewLogin(payload: {
  email: string;
  displayName: string;
  handle?: string;
}): Promise<{ token: string; user: AuthUser; profile: TenantProfile }> {
  return apiJson('/api/auth/google-preview', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function submitBookingInquiry(
  handle: string,
  payload: {
    senderName: string;
    senderEmail: string;
    discipline: string;
    preferredDates: string;
    location: string;
    notes: string;
  }
): Promise<BookingInquiry> {
  const clean = encodeURIComponent(handle.replace(/^@/, ''));
  const data = await apiJson<{ inquiry: BookingInquiry }>(
    `/api/profiles/${clean}/inquiries`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return data.inquiry;
}

export async function prepareImageForUpload(file: File): Promise<{
  mimeType: string;
  dataBase64: string;
}> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPEG, PNG, or WebP).');
  }

  // Downscale oversized mobile camera photos cleanly to <= 1600px while preserving aspect ratio
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = bitmapUrl;
    });

    const maxEdge = 1600;
    const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is unavailable in this browser.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const outputMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(outputMime, 0.86);
    return {
      mimeType: outputMime,
      dataBase64: dataUrl,
    };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export async function uploadDeviceImage(
  file: File,
  token: string
): Promise<string> {
  const prepared = await prepareImageForUpload(file);
  const data = await apiJson<{ url: string }>(
    '/api/uploads',
    {
      method: 'POST',
      body: JSON.stringify(prepared),
    },
    token
  );
  return data.url;
}

export async function updateStudioProfile(
  patch: Partial<TenantProfile>,
  token: string
): Promise<TenantProfile> {
  const data = await apiJson<{ profile: TenantProfile }>(
    '/api/studio/profile',
    {
      method: 'PUT',
      body: JSON.stringify(patch),
    },
    token
  );
  return data.profile;
}

export async function addStudioEra(
  era: Omit<CareerEra, 'id'>,
  token: string
): Promise<TenantProfile> {
  const data = await apiJson<{ profile: TenantProfile }>(
    '/api/studio/eras',
    {
      method: 'POST',
      body: JSON.stringify(era),
    },
    token
  );
  return data.profile;
}

export async function removeStudioEra(
  eraId: string,
  token: string
): Promise<TenantProfile> {
  const data = await apiJson<{ profile: TenantProfile }>(
    `/api/studio/eras/${encodeURIComponent(eraId)}`,
    { method: 'DELETE' },
    token
  );
  return data.profile;
}

export async function addStudioWork(
  work: {
    title: string;
    eraId: string;
    year: string;
    discipline: PortfolioWork['discipline'];
    client: string;
    photographer: string;
    location: string;
    credits: string;
    note: string;
    gridVariant: PortfolioWork['gridVariant'];
    imageSrc: string;
  },
  token: string
): Promise<TenantProfile> {
  const data = await apiJson<{ profile: TenantProfile }>(
    '/api/studio/works',
    {
      method: 'POST',
      body: JSON.stringify(work),
    },
    token
  );
  return data.profile;
}

export async function removeStudioWork(
  workId: string,
  token: string
): Promise<TenantProfile> {
  const data = await apiJson<{ profile: TenantProfile }>(
    `/api/studio/works/${encodeURIComponent(workId)}`,
    { method: 'DELETE' },
    token
  );
  return data.profile;
}

export async function reorderStudioWorks(
  workIds: string[],
  token: string
): Promise<TenantProfile> {
  const data = await apiJson<{ profile: TenantProfile }>(
    '/api/studio/works/reorder',
    {
      method: 'PUT',
      body: JSON.stringify({ workIds }),
    },
    token
  );
  return data.profile;
}

export async function fetchStudioInquiries(token: string): Promise<BookingInquiry[]> {
  const data = await apiJson<{ inquiries: BookingInquiry[] }>(
    '/api/studio/inquiries',
    {},
    token
  );
  return data.inquiries;
}

export async function updateStudioInquiryStatus(
  id: string,
  status: BookingInquiry['status'],
  token: string
): Promise<BookingInquiry> {
  const data = await apiJson<{ inquiry: BookingInquiry }>(
    `/api/studio/inquiries/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
    token
  );
  return data.inquiry;
}

export async function deleteStudioInquiry(id: string, token: string): Promise<void> {
  await apiJson<{ ok: boolean }>(
    `/api/studio/inquiries/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
}

export async function toggleFollow(
  handle: string,
  action: 'follow' | 'unfollow'
): Promise<{ handle: string; followersCount: number }> {
  const clean = encodeURIComponent(handle.replace(/^@/, ''));
  return apiJson(`/api/profiles/${clean}/follow`, {
    method: 'POST',
    body: JSON.stringify({ action }),
  });
}

export async function toggleLike(
  handle: string,
  workId: string,
  action: 'like' | 'unlike'
): Promise<{ handle: string; workId: string; likesCount: number }> {
  const clean = encodeURIComponent(handle.replace(/^@/, ''));
  return apiJson(
    `/api/profiles/${clean}/works/${encodeURIComponent(workId)}/like`,
    {
      method: 'POST',
      body: JSON.stringify({ action }),
    }
  );
}

