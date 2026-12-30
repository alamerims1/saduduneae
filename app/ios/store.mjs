// يعبي مسودة صفحة المتجر من app/store/listing.json. ما يرسل شي للمراجعة أبد
import crypto from 'node:crypto';
import fs from 'node:fs';
import { api, ask, appId, fail } from './asc-api.mjs';

const dir = new URL('../store/', import.meta.url), L = JSON.parse(fs.readFileSync(new URL('listing.json', dir)));
let bad = 0;
const step = (name, r) => { if (!r.ok) bad++; console.log(r.ok ? 'OK  ' : 'FAIL', name, r.error); return r.data; };
const patch = (type, id, attributes, relationships) => ask('PATCH', `${type}/${id}`, { data: { type, id, attributes, relationships } });
const post = (type, attributes, relationships, path = type) => ask('POST', path, { data: { type, attributes, relationships } });
const rel = (type, id) => ({ data: { type, id } });

const app = (await api(`apps?filter[bundleId]=${appId}`)).find(a => a.attributes.bundleId === appId);
if (!app) fail('app page not found');
const EDIT = ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED'];
const info = (await api(`apps/${app.id}/appInfos`)).find(i => EDIT.includes(i.attributes.appStoreState ?? i.attributes.state));
const ver = (await api(`apps/${app.id}/appStoreVersions?filter[platform]=IOS`)).find(v => EDIT.includes(v.attributes.appStoreState));
if (!info || !ver) fail('no editable version');
console.log('version', ver.attributes.versionString, ver.attributes.appStoreState);

const infoLocs = await api(`appInfos/${info.id}/appInfoLocalizations`);
for (const [locale, t] of Object.entries(L.locales)) {
  const a = { name: t.name, subtitle: t.subtitle, ...(L.pageUrl && { privacyPolicyUrl: L.pageUrl }) }, il = infoLocs.find(x => x.attributes.locale === locale);
  step(`${locale} name`, il ? await patch('appInfoLocalizations', il.id, a) : await post('appInfoLocalizations', { locale, ...a }, { appInfo: rel('appInfos', info.id) }));
  const b = { description: t.description, keywords: t.keywords, promotionalText: t.promotionalText, ...(L.pageUrl && { supportUrl: L.pageUrl }) };
  // آبل تسوي اللغة في النسخة بروحها يوم نضيفها في الاسم، فنقراها عقبها
  let vl = (await api(`appStoreVersions/${ver.id}/appStoreVersionLocalizations`)).find(x => x.attributes.locale === locale);
  const saved = step(`${locale} text`, vl ? await patch('appStoreVersionLocalizations', vl.id, b) : await post('appStoreVersionLocalizations', { locale, ...b }, { appStoreVersion: rel('appStoreVersions', ver.id) }));
  vl ??= saved;
  if (vl) await shots(locale, vl.id, t.shots);
}

async function shots(locale, id, folder) {
  const names = fs.readdirSync(new URL(folder + '/', dir)).sort();
  let set = (await api(`appStoreVersionLocalizations/${id}/appScreenshotSets`)).find(s => s.attributes.screenshotDisplayType === 'APP_IPHONE_67');
  set ??= step(`${locale} screenshot set`, await post('appScreenshotSets', { screenshotDisplayType: 'APP_IPHONE_67' }, { appStoreVersionLocalization: rel('appStoreVersionLocalizations', id) }));
  if (!set) return;
  const have = await api(`appScreenshotSets/${set.id}/appScreenshots?limit=50`);
  const sum = f => crypto.createHash('md5').update(f).digest('hex');
  const files = names.map(n => ({ n, f: fs.readFileSync(new URL(`${folder}/${n}`, dir)) }));
  if (have.length === files.length && files.every(({ n, f }, i) => have[i].attributes.fileName === n && have[i].attributes.sourceFileChecksum === sum(f))) return console.log('OK  ', locale, 'screenshots already there');
  // نشيل بس الصور اللي رفعناها نحن قبل
  if (have.some(h => !names.includes(h.attributes.fileName))) return console.log('SKIP', locale, 'someone else put screenshots here');
  for (const h of have) step(`${locale} remove old ${h.attributes.fileName}`, await ask('DELETE', `appScreenshots/${h.id}`));
  for (const { n, f } of files) {
    const s = step(`${locale} reserve ${n}`, await post('appScreenshots', { fileName: n, fileSize: f.length }, { appScreenshotSet: rel('appScreenshotSets', set.id) }));
    if (!s) continue;
    let up = true;
    for (const o of s.attributes.uploadOperations) up &&= (await fetch(o.url, { method: o.method, headers: Object.fromEntries(o.requestHeaders.map(h => [h.name, h.value])), body: f.subarray(o.offset, o.offset + o.length) })).ok;
    if (!up) { bad++; console.log('FAIL', locale, n, 'upload'); continue; }
    step(`${locale} upload ${n}`, await patch('appScreenshots', s.id, { uploaded: true, sourceFileChecksum: sum(f) }));
  }
}

const cat = id => rel('appCategories', id);
step('category', await patch('appInfos', info.id, undefined, { primaryCategory: cat('GAMES'), primarySubcategoryOne: cat('GAMES_SIMULATION'), primarySubcategoryTwo: cat('GAMES_RACING') }));

// خط Handjet ومؤثرات pixelfx والأصوات مب من رسمنا، ورخصها تسمح
step('content rights', await patch('apps', app.id, { contentRightsDeclaration: 'USES_THIRD_PARTY_CONTENT' }));

const age = await api(`appInfos/${info.id}/ageRatingDeclaration`), none = {}, no = {};
for (const k of ['contests', 'gamblingSimulated', 'gunsOrOtherWeapons', 'medicalOrTreatmentInformation', 'profanityOrCrudeHumor', 'sexualContentGraphicAndNudity', 'sexualContentOrNudity', 'matureOrSuggestiveThemes', 'violenceCartoonOrFantasy', 'violenceRealisticProlongedGraphicOrSadistic', 'violenceRealistic']) none[k] = 'NONE';
for (const k of ['advertising', 'gambling', 'healthOrWellnessTopics', 'lootBox', 'messagingAndChat', 'parentalControls', 'ageAssurance', 'unrestrictedWebAccess', 'userGeneratedContent', 'socialMedia', 'socialMediaAgeRestricted', 'datingAndRelationships', 'sharedLocation']) no[k] = false;
console.log('age rating fields not answered here:', Object.keys(age.attributes).filter(k => !(k in none) && !(k in no) && !['horrorOrFearThemes', 'alcoholTobaccoOrDrugUseOrReferences'].includes(k)).join(' '));
// قصة الشنطة: غريب يعرض شي يسرّع المطية، واللجنة تعاقب عليه
step('age rating', await patch('ageRatingDeclarations', age.id, { ...none, ...no, horrorOrFearThemes: 'INFREQUENT_OR_MILD', alcoholTobaccoOrDrugUseOrReferences: 'INFREQUENT_OR_MILD' }));

const owner = (await api('users?limit=50')).find(u => u.attributes.roles.includes('ACCOUNT_HOLDER')).attributes;
step('version settings', await patch('appStoreVersions', ver.id, { copyright: `2026 ${owner.firstName} ${owner.lastName}`, releaseType: 'MANUAL' }));
const [build] = await api(`builds?filter[app]=${app.id}&filter[processingState]=VALID&sort=-uploadedDate&limit=1`);
step(`build ${build?.attributes.version}`, await patch('appStoreVersions', ver.id, undefined, { build: rel('builds', build.id) }));

// آبل ما تقبل الملاحظة بدون رقم تلفون صاحب الحساب، وهو اللي يكتبه بنفسه في حسابه
const rd = (await ask('GET', `appStoreVersions/${ver.id}/appStoreReviewDetail`)).data;
if (rd?.attributes.contactPhone) step('review notes', await patch('appStoreReviewDetails', rd.id, { notes: L.reviewNotes, demoAccountRequired: false }));
else console.log('WAIT review contact: the owner has to add the phone number');

const free = (await api(`apps/${app.id}/appPricePoints?filter[territory]=ARE&limit=200`)).find(p => +p.attributes.customerPrice === 0);
if (!free) { bad++; console.log('FAIL no free price point'); }
else step('price free', await ask('POST', 'appPriceSchedules', { data: { type: 'appPriceSchedules', relationships: { app: rel('apps', app.id), baseTerritory: rel('territories', 'ARE'), manualPrices: { data: [{ type: 'appPrices', id: '${free}' }] } } }, included: [{ type: 'appPrices', id: '${free}', attributes: { startDate: null }, relationships: { appPricePoint: rel('appPricePoints', free.id) } }] }));

const av = await ask('GET', `apps/${app.id}/appAvailabilityV2`);
if (av.data) console.log('OK   countries were set before, left as they are');
else {
  const all = (await api('territories?limit=200')).map(t => t.id);
  step(`countries ${L.territories.join(' ')} of ${all.length}`, await ask('POST', 'v2/appAvailabilities', { data: { type: 'appAvailabilities', attributes: { availableInNewTerritories: false }, relationships: { app: rel('apps', app.id), territoryAvailabilities: { data: all.map(t => ({ type: 'territoryAvailabilities', id: '${' + t + '}' })) } } }, included: all.map(t => ({ type: 'territoryAvailabilities', id: '${' + t + '}', attributes: { available: L.territories.includes(t) }, relationships: { territory: rel('territories', t) } })) }));
}

const now = (await api(`apps/${app.id}/appInfos`)).find(i => i.id === info.id).attributes;
console.log('age rating now:', now.appStoreAgeRating);
if (bad) fail(`${bad} steps failed`);
