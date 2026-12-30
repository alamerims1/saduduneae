// يتريا آبل تجهز آخر نسخة، ويسوي مجموعة تجربة داخلية فيها صاحب الحساب بس
import { api, appId, fail } from './asc-api.mjs';

const app = (await api(`apps?filter[bundleId]=${appId}`)).find(a => a.attributes.bundleId === appId);
if (!app) fail('app page not found');

let build;
for (let i = 0; i < 40; i++) {
  [build] = await api(`builds?filter[app]=${app.id}&sort=-uploadedDate&limit=1`);
  const state = build?.attributes.processingState ?? 'NOT_VISIBLE';
  console.log('build', build?.attributes.version ?? '-', state);
  if (state === 'VALID') break;
  if (state === 'FAILED' || state === 'INVALID') fail('Apple rejected the build: ' + state);
  await new Promise(r => setTimeout(r, 30000));
}
if (build?.attributes.processingState !== 'VALID') fail('Apple is still processing the build');

let group = (await api(`betaGroups?filter[app]=${app.id}`)).find(g => g.attributes.isInternalGroup);
group ??= await api('betaGroups', { data: { type: 'betaGroups', attributes: { name: 'صاحب اللعبة', isInternalGroup: true, hasAccessToAllBuilds: true }, relationships: { app: { data: { type: 'apps', id: app.id } } } } });
console.log('internal group ready');

const owner = (await api('users?limit=50')).find(u => u.attributes.roles.includes('ACCOUNT_HOLDER'));
if (!owner) fail('account holder not found');
const inGroup = await api(`betaGroups/${group.id}/betaTesters?limit=50`);
if (inGroup.some(t => t.attributes.email === owner.attributes.username)) console.log('owner already in the group');
else {
  await api('betaTesters', { data: { type: 'betaTesters', attributes: { email: owner.attributes.username, firstName: owner.attributes.firstName, lastName: owner.attributes.lastName }, relationships: { betaGroups: { data: [{ type: 'betaGroups', id: group.id }] } } } });
  console.log('owner added; Apple sends the TestFlight invite');
}
