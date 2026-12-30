// يجهز www للتطبيق من مجلد game/ نفسه، فأي تعديل في اللعبة يوصل التطبيق بدون نسخ باليد
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const here = import.meta.dirname, game = path.join(here, '../game'), www = path.join(here, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.cpSync(game, www, { recursive: true, filter: f => path.basename(f) !== 'share.jpg' });

// التطبيق مفتوح دايمًا: قفل الموقع ما يوصله
const on = JSON.parse(fs.readFileSync(path.join(www, 'on.json'), 'utf8'));
fs.writeFileSync(path.join(www, 'on.json'), JSON.stringify({ mode: 'open', shows: on.shows }));

const file = path.join(www, 'index.html');
const html = fs.readFileSync(file, 'utf8')
  .replace(/<meta (property="og:|name="robots")[^>]*>\n?/g, '')
  .replace('<script src="lang.js">', '<script src="app.js"></script>\n<script src="lang.js">');
if (!html.includes('src="app.js"')) throw new Error('ما لقيت lang.js في index.html');
fs.writeFileSync(file, html);

await build({ entryPoints: [path.join(here, 'src/app.js')], outfile: path.join(www, 'app.js'), bundle: true, minify: true, format: 'iife', target: 'safari16' });
