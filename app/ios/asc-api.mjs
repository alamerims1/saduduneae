// الاتصال بـ App Store Connect. المفتاح يوصل من أسرار GitHub بس
import crypto from 'node:crypto';
import fs from 'node:fs';

const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_PRIVATE_KEY, APPLE_TEAM_ID } = process.env;
export const { appId } = JSON.parse(fs.readFileSync(new URL('../capacitor.config.json', import.meta.url)));
export const fail = m => { console.log('::error::' + m); process.exit(1); };
for (const [k, v] of Object.entries({ ASC_KEY_ID, ASC_ISSUER_ID, ASC_PRIVATE_KEY, APPLE_TEAM_ID })) if (!v) fail(`Secret ${k} is missing`);

let key;
try { key = crypto.createPrivateKey(ASC_PRIVATE_KEY.trim()); } catch { fail('ASC_PRIVATE_KEY is not a complete .p8 key (BEGIN and END lines are needed)'); }
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = () => {
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: 'ES256', kid: ASC_KEY_ID.trim(), typ: 'JWT' }) + '.' + b64({ iss: ASC_ISSUER_ID.trim(), iat: now, exp: now + 600, aud: 'appstoreconnect-v1' });
  return head + '.' + crypto.sign('sha256', Buffer.from(head), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
};
// السجل مفتوح للكل، فما نطبع فيه أي إيميل
const hide = t => t.replace(/[^\s"']+@[^\s"']+/g, '***');

// يرد النتيجة حتى لو رفضت آبل، عشان نكمل باقي الخانات
export async function ask(method, path, body) {
  const url = 'https://api.appstoreconnect.apple.com/' + (/^v\d\//.test(path) ? '' : 'v1/') + path;
  const r = await fetch(url, { method, headers: { authorization: 'Bearer ' + token(), 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = r.status === 204 ? {} : await r.json().catch(() => ({}));
  return { ok: r.ok, data: j.data, error: r.ok ? '' : hide(`Apple ${r.status} on ${method} ${path.split('?')[0]}: ${(j.errors || []).map(e => `${e.title}. ${e.detail} ${e.source?.pointer ?? ''}`).join(' | ')}`) };
}
export async function api(path, body) {
  const r = await ask(body ? 'POST' : 'GET', path, body);
  if (!r.ok) fail(r.error);
  return r.data;
}
