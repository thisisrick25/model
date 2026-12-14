import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import {
  UPLOADS_DIR,
  addOwnerEra,
  addOwnerWork,
  createBookingInquiry,
  deleteOwnerInquiry,
  getOwnerProfile,
  getProfileByHandle,
  googlePreviewSignIn,
  listOwnerInquiries,
  listPublicProfiles,
  loginAccount,
  registerAccount,
  removeOwnerEra,
  removeOwnerWork,
  reorderOwnerWorks,
  saveUploadedImage,
  signSessionToken,
  toggleProfileFollow,
  toggleWorkLike,
  updateOwnerInquiryStatus,
  updateOwnerProfile,
  verifySessionToken,
} from './server/store.ts';
import type { AuthUser } from './src/types/portfolio.ts';

interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

function getBearerUser(req: Request): AuthUser | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return verifySessionToken(token);
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const user = getBearerUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  req.user = user;
  next();
}

async function startServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '7mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Auth routes
  app.post('/api/auth/register', (req, res) => {
    const result = registerAccount({
      email: String(req.body?.email || ''),
      password: String(req.body?.password || ''),
      displayName: String(req.body?.displayName || ''),
      handle: String(req.body?.handle || ''),
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    const token = signSessionToken(result.user);
    res.status(201).json({ token, user: result.user, profile: result.profile });
  });

  app.post('/api/auth/login', (req, res) => {
    const result = loginAccount(
      String(req.body?.email || ''),
      String(req.body?.password || '')
    );

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    const token = signSessionToken(result.user);
    res.json({ token, user: result.user, profile: result.profile });
  });

  app.post('/api/auth/google-preview', (req, res) => {
    const result = googlePreviewSignIn({
      email: String(req.body?.email || ''),
      displayName: String(req.body?.displayName || ''),
      handle: typeof req.body?.handle === 'string' ? req.body.handle : undefined,
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    const token = signSessionToken(result.user);
    res.json({ token, user: result.user, profile: result.profile });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const profile = getOwnerProfile(user.id);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }
    res.json({ user, profile });
  });

  // Public directory & tenant profile routes
  app.get('/api/profiles', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const profiles = listPublicProfiles(q);
    res.json({ profiles });
  });

  app.get('/api/profiles/:handle', (req, res) => {
    const viewer = getBearerUser(req);
    const profile = getProfileByHandle(req.params.handle, viewer?.id);
    if (!profile) {
      res.status(404).json({ error: 'Portfolio profile not found.' });
      return;
    }
    res.json({ profile });
  });

  app.post('/api/profiles/:handle/inquiries', (req, res) => {
    const result = createBookingInquiry(req.params.handle, {
      senderName: String(req.body?.senderName || ''),
      senderEmail: String(req.body?.senderEmail || ''),
      discipline: String(req.body?.discipline || 'Editorial Shoot'),
      preferredDates: String(req.body?.preferredDates || ''),
      location: String(req.body?.location || ''),
      notes: String(req.body?.notes || ''),
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ inquiry: result.inquiry });
  });

  app.post('/api/profiles/:handle/follow', (req, res) => {
    const action = req.body?.action === 'unfollow' ? 'unfollow' : 'follow';
    const result = toggleProfileFollow(req.params.handle, action);
    if (!result) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }
    res.json(result);
  });

  app.post('/api/profiles/:handle/works/:workId/like', (req, res) => {
    const action = req.body?.action === 'unlike' ? 'unlike' : 'like';
    const result = toggleWorkLike(req.params.handle, req.params.workId, action);
    if (!result) {
      res.status(404).json({ error: 'Work not found.' });
      return;
    }
    res.json(result);
  });

  // Device photo upload & confined static serving
  app.post('/api/uploads', requireAuth, (req, res) => {
    const result = saveUploadedImage({
      mimeType: String(req.body?.mimeType || ''),
      dataBase64: String(req.body?.dataBase64 || ''),
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json(result);
  });

  app.get('/api/uploads/:filename', (req, res) => {
    const filename = req.params.filename;
    if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(filename)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const resolvedPath = path.resolve(UPLOADS_DIR, filename);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
      res.status(404).json({ error: 'Image not found.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolvedPath);
  });

  // Authenticated Studio routes (strict ownership scoped to req.user.id)
  app.put('/api/studio/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const updated = updateOwnerProfile(req.user!.id, req.body || {});
    if (!updated) {
      res.status(404).json({ error: 'Studio profile not found.' });
      return;
    }
    res.json({ profile: updated });
  });

  app.post('/api/studio/eras', requireAuth, (req: AuthenticatedRequest, res) => {
    const updated = addOwnerEra(req.user!.id, req.body || {});
    if (!updated) {
      res.status(400).json({ error: 'Year and era title are required.' });
      return;
    }
    res.status(201).json({ profile: updated });
  });

  app.delete('/api/studio/eras/:eraId', requireAuth, (req: AuthenticatedRequest, res) => {
    const updated = removeOwnerEra(req.user!.id, String(req.params.eraId));
    if (!updated) {
      res.status(404).json({ error: 'Era not found.' });
      return;
    }
    res.json({ profile: updated });
  });

  app.post('/api/studio/works', requireAuth, (req: AuthenticatedRequest, res) => {
    const result = addOwnerWork(req.user!.id, req.body || {});
    if (!result) {
      res.status(404).json({ error: 'Studio profile not found.' });
      return;
    }
    if ('error' in result) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.status(201).json({ profile: result });
  });

  app.put('/api/studio/works/reorder', requireAuth, (req: AuthenticatedRequest, res) => {
    const workIds = Array.isArray(req.body?.workIds)
      ? req.body.workIds.map((id: unknown) => String(id))
      : [];
    const updated = reorderOwnerWorks(req.user!.id, workIds);
    if (!updated) {
      res.status(404).json({ error: 'Studio profile not found.' });
      return;
    }
    res.json({ profile: updated });
  });

  app.delete('/api/studio/works/:workId', requireAuth, (req: AuthenticatedRequest, res) => {
    const updated = removeOwnerWork(req.user!.id, String(req.params.workId));
    if (!updated) {
      res.status(404).json({ error: 'Work not found.' });
      return;
    }
    res.json({ profile: updated });
  });

  app.get('/api/studio/inquiries', requireAuth, (req: AuthenticatedRequest, res) => {
    const inquiries = listOwnerInquiries(req.user!.id);
    res.json({ inquiries });
  });

  app.patch('/api/studio/inquiries/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const updated = updateOwnerInquiryStatus(
      req.user!.id,
      String(req.params.id),
      req.body?.status
    );
    if (!updated) {
      res.status(404).json({ error: 'Inquiry not found or invalid status.' });
      return;
    }
    res.json({ inquiry: updated });
  });

  app.delete('/api/studio/inquiries/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const ok = deleteOwnerInquiry(req.user!.id, String(req.params.id));
    if (!ok) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Frontend serving (Vite dev middleware or production static build)
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Monograph server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
