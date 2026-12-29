// يتأكد من مفتاح آبل، ويسجل معرف التطبيق إذا ما كان مسجل، ويشوف إذا صفحة اللعبة موجودة في App Store Connect
import fs from 'node:fs';
import { api, appId } from './asc-api.mjs';

let id = (await api(`bundleIds?filter[identifier]=${appId}`)).find(b => b.attributes.identifier === appId);
console.log('key works; bundle id', id ? 'already registered' : 'not registered yet');
if (!id) {
  id = await api('bundleIds', { data: { type: 'bundleIds', attributes: { identifier: appId, name: 'Raee Alboosh', platform: 'IOS' } } });
  console.log('bundle id registered');
}
console.log('team id matches:', id.attributes.seedId === process.env.APPLE_TEAM_ID.trim());
const app = (await api(`apps?filter[bundleId]=${appId}`)).find(a => a.attributes.bundleId === appId);
console.log('app page:', app ? `${app.attributes.name} (${app.attributes.primaryLocale})` : 'not created yet');
fs.appendFileSync(process.env.GITHUB_OUTPUT, `app=${app ? 'yes' : 'no'}\n`);
