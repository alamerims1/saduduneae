// يتأكد من مفتاح آبل، ويسجل معرف التطبيق إذا ما كان مسجل، ويشوف إذا صفحة اللعبة موجودة في App Store Connect
import crypto from 'node:crypto';
import fs from 'node:fs';

const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_PRIVATE_KEY, APPLE_TEAM_ID, GITHUB_OUTPUT } = process.env;
const { appId } = JSON.parse(fs.readFileSync(new URL('../capacitor.config.json', import.meta.url)));
const fail = m => { console.log('::error::' + m); process.exit(1); };
for (const [k, v] of Object.entries({ ASC_KEY_ID, ASC_ISSUER_ID, ASC_PRIVATE_KEY, APPLE_TEAM_ID })) if (!v) fail(`Secret ${k} is missing`);

let key;
try { key = crypto.createPrivateKey(ASC_PRIVATE_KEY.trim()); } catch { fail('ASC_PRIVATE_KEY is not a complete .p8 key (BEGIN and END lines are needed)'); }
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url'), now = Math.floor(Date.now() / 1000);
const head = b64({ alg: 'ES256', kid: ASC_KEY_ID.trim(), typ: 'JWT' }) + '.' + b64({ iss: ASC_ISSUER_ID.trim(), iat: now, exp: now + 600, aud: 'appstoreconnect-v1' });
const token = head + '.' + crypto.sign('sha256', Buffer.from(head), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');

async function api(path, body) {
  const r = await fetch('https://api.appstoreconnect.apple.com/v1/' + path, { method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) fail(`Apple ${r.status} on ${path.split('?')[0]}: ${(j.errors || []).map(e => `${e.title}. ${e.detail}`).join(' ')}`);
  return j.data;
}

// معرفات ما اعتمدها صاحب اللعبة: تنشال من آبل إذا هالملف هو اللي سجلها، وما نبني عليها
const REJECTED = ['ae.sadudune.alboosh'];
for (const r of REJECTED) {
  const b = (await api(`bundleIds?filter[identifier]=${r}`)).find(b => b.attributes.identifier === r && b.attributes.name === 'Raee Alboosh');
  if (!b) { console.log(r, 'is not registered'); continue; }
  const d = await fetch('https://api.appstoreconnect.apple.com/v1/bundleIds/' + b.id, { method: 'DELETE', headers: { authorization: 'Bearer ' + token } });
  console.log(r, d.ok ? 'removed from Apple' : `could not be removed (${d.status})`);
}
if (REJECTED.includes(appId)) { console.log('waiting for the new bundle id'); process.exit(0); }

let id = (await api(`bundleIds?filter[identifier]=${appId}`)).find(b => b.attributes.identifier === appId);
console.log('key works; bundle id', id ? 'already registered' : 'not registered yet');
if (!id) {
  id = await api('bundleIds', { data: { type: 'bundleIds', attributes: { identifier: appId, name: 'Raee Alboosh', platform: 'IOS' } } });
  console.log('bundle id registered');
}
console.log('team id matches:', id.attributes.seedId === APPLE_TEAM_ID.trim());
const app = (await api(`apps?filter[bundleId]=${appId}`)).find(a => a.attributes.bundleId === appId);
console.log('app page:', app ? `${app.attributes.name} (${app.attributes.primaryLocale})` : 'not created yet');
fs.appendFileSync(GITHUB_OUTPUT, `app=${app ? 'yes' : 'no'}\n`);
