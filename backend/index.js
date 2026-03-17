const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const { createClient } = require('@supabase/supabase-js');
const nodemailer = require('nodemailer');
const fs = require('fs');
const fsp = require('fs/promises');

const PORT = Number(process.env.PORT) || 5000;
const IS_PROD = process.env.NODE_ENV === 'production';

const WAITLIST_STORE = String(process.env.WAITLIST_STORE || '').trim().toLowerCase();
const WAITLIST_TABLE = String(process.env.WAITLIST_TABLE || 'waitlist').trim();

const WAITLIST_PATH = path.resolve(__dirname, 'waitlist.json');

const app = express();
app.disable('x-powered-by');

app.use(express.json({ limit: '10kb' }));

{
  const allowedOrigin = process.env.CLIENT_ORIGIN || (!IS_PROD ? 'http://localhost:5173' : '');
  if (allowedOrigin) {
    app.use(
      cors({
        origin: allowedOrigin,
        methods: ['GET', 'POST'],
      }),
    );
  }
}

function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

function isValidEmail(email) {
  if (email.length < 3 || email.length > 320) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function parseBoolean(value, defaultValue) {
  if (value === undefined || value === null || value === '') return defaultValue;
  const normalized = String(value).trim().toLowerCase();
  if (['1', 'true', 'yes', 'y', 'on'].includes(normalized)) return true;
  if (['0', 'false', 'no', 'n', 'off'].includes(normalized)) return false;
  return defaultValue;
}

function createWaitlistMailer() {
  const smtpHost = String(process.env.SMTP_HOST || '').trim();
  const smtpPortRaw = String(process.env.SMTP_PORT || '').trim();
  const smtpPort = smtpPortRaw ? Number(smtpPortRaw) : 587;
  const smtpUser = String(process.env.SMTP_USER || '').trim();
  const smtpPass = String(process.env.SMTP_PASS || '').trim();
  const emailFrom = String(process.env.EMAIL_FROM || '').trim();

  if (!smtpHost || !smtpPort || !smtpUser || !smtpPass || !emailFrom) {
    return null;
  }

  const smtpSecure = parseBoolean(process.env.SMTP_SECURE, smtpPort === 465);
  const replyTo = String(process.env.EMAIL_REPLY_TO || '').trim() || undefined;
  const subject =
    String(process.env.WAITLIST_EMAIL_SUBJECT || '').trim() ||
    'Thanks for joining the ApplyHuman waitlist';

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  async function sendWaitlistThankYou(to) {
    const text =
      'Thanks for joining the ApplyHuman waitlist.\n\n' +
      'We\'ll keep you posted.\n\n' +
      '— ApplyHuman\n';

    const html =
      '<p>Thanks for joining the ApplyHuman waitlist.</p>' +
      '<p>We\'ll keep you posted.</p>' +
      '<p>— ApplyHuman</p>';

    const info = await transporter.sendMail({
      from: emailFrom,
      to,
      subject,
      text,
      html,
      ...(replyTo ? { replyTo } : {}),
    });

    if (!IS_PROD) {
      // eslint-disable-next-line no-console
      console.log('waitlist email sent', { to, messageId: info?.messageId });
    }
  }

  return { sendWaitlistThankYou };
}

function createSupabaseWaitlistStore() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return null;
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  async function count() {
    const { count: total, error } = await supabase
      .from(WAITLIST_TABLE)
      .select('id', { count: 'exact', head: true });

    if (error) throw error;
    return total ?? 0;
  }

  async function join(email) {
    let alreadyOnList = false;

    const { error } = await supabase.from(WAITLIST_TABLE).insert({ email });

    if (error) {
      // Postgres unique_violation
      if (error.code === '23505') {
        alreadyOnList = true;
      } else {
        throw error;
      }
    }

    const total = await count();
    return { alreadyOnList, count: total };
  }

  return { type: 'supabase', count, join };
}

async function readWaitlist() {
  try {
    const raw = await fsp.readFile(WAITLIST_PATH, 'utf8');
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((entry) => typeof entry === 'string')
      .map((email) => normalizeEmail(email))
      .filter((email) => isValidEmail(email));
  } catch (err) {
    if (err && err.code === 'ENOENT') return [];
    return [];
  }
}

async function writeWaitlist(emails) {
  const unique = Array.from(new Set(emails.map((e) => normalizeEmail(e)))).filter(
    (e) => isValidEmail(e),
  );
  const json = JSON.stringify(unique, null, 2) + '\n';
  await fsp.writeFile(WAITLIST_PATH, json, 'utf8');
  return unique;
}

let waitlistWriteChain = Promise.resolve();
function serializeWaitlistWrite(task) {
  const next = waitlistWriteChain.then(task, task);
  waitlistWriteChain = next.catch(() => undefined);
  return next;
}

function createFileWaitlistStore() {
  async function count() {
    const emails = await readWaitlist();
    return emails.length;
  }

  async function join(email) {
    const result = await serializeWaitlistWrite(async () => {
      const current = await readWaitlist();
      const alreadyOnList = current.includes(email);

      if (!alreadyOnList) {
        current.push(email);
        const updated = await writeWaitlist(current);
        return { alreadyOnList: false, count: updated.length };
      }

      return { alreadyOnList: true, count: current.length };
    });

    return result;
  }

  return { type: 'file', count, join };
}

function resolveWaitlistStore() {
  const supabaseStore = createSupabaseWaitlistStore();

  if (WAITLIST_STORE === 'supabase') {
    if (!supabaseStore) {
      throw new Error(
        'WAITLIST_STORE is set to supabase, but SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_ANON_KEY) are missing.',
      );
    }
    return supabaseStore;
  }

  if (WAITLIST_STORE === 'file') {
    return createFileWaitlistStore();
  }

  return supabaseStore || createFileWaitlistStore();
}

const waitlistStore = resolveWaitlistStore();
const waitlistMailer = createWaitlistMailer();

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, waitlistStore: waitlistStore.type });
});

app.get('/api/waitlist/count', async (_req, res) => {
  try {
    const count = await waitlistStore.count();
    res.json({ count });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('waitlist count failed', err);
    res
      .status(500)
      .json({
        ok: false,
        error: 'Failed to read waitlist.',
        ...(IS_PROD ? {} : { details: err?.message || String(err) }),
      });
  }
});

app.post('/api/waitlist/join', async (req, res) => {
  const email = normalizeEmail(req.body?.email);

  if (!isValidEmail(email)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email.' });
  }

  try {
    const result = await waitlistStore.join(email);

    if (!result.alreadyOnList && waitlistMailer) {
      waitlistMailer.sendWaitlistThankYou(email).catch((err) => {
        // eslint-disable-next-line no-console
        console.error('waitlist email failed', err);
      });
    }

    return res.status(result.alreadyOnList ? 200 : 201).json({ ok: true, ...result });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('waitlist join failed', err);
    return res
      .status(500)
      .json({
        ok: false,
        error: 'Failed to join waitlist.',
        ...(IS_PROD ? {} : { details: err?.message || String(err) }),
      });
  }
});

// Serve the built React app when present
const distPath = path.resolve(__dirname, '..', 'applyhuman-react', 'dist');
const distIndexPath = path.join(distPath, 'index.html');
const hasBuiltFrontend = fs.existsSync(distIndexPath);

if (hasBuiltFrontend) {
  app.use(express.static(distPath));

  const nonApiRoute = /^(?!\/api(?:\/|$)).*/;

  app.get(nonApiRoute, (_req, res) => res.sendFile(distIndexPath));
}

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(
    `API listening on http://localhost:${PORT} (waitlist store: ${waitlistStore.type}, email: ${waitlistMailer ? 'smtp' : 'disabled'})`,
  );
});
