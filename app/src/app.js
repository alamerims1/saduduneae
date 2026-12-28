// الجسر بين اللعبة والآيفون: نسخة ثانية من الحفظ، واتجاه الشاشة
import { Preferences } from '@capacitor/preferences';
import { ScreenOrientation } from '@capacitor/screen-orientation';

const OURS = 'azbati.', SAVE = 'azbati.save.v1';
const { setItem, removeItem } = Storage.prototype;

// النظام يقدر يمسح تخزين الصفحة إذا امتلى الجهاز، فنحفظ نسخة في تخزين التطبيق
Storage.prototype.setItem = function (k, v) {
  setItem.call(this, k, v);
  if (this === localStorage && k.startsWith(OURS)) Preferences.set({ key: k, value: String(v) }).catch(() => {});
};
Storage.prototype.removeItem = function (k) {
  removeItem.call(this, k);
  if (this === localStorage && k.startsWith(OURS)) Preferences.remove({ key: k }).catch(() => {});
};

async function restore() {
  if (localStorage.getItem(SAVE)) return;
  const { value } = await Preferences.get({ key: SAVE });
  if (!value) return;
  const { keys } = await Preferences.keys();
  for (const k of keys.filter(k => k.startsWith(OURS))) {
    const { value: v } = await Preferences.get({ key: k });
    if (v != null) setItem.call(localStorage, k, v);
  }
  location.reload();
}

const orient = m => ScreenOrientation.lock({ orientation: m === 'p' ? 'portrait' : 'landscape' }).catch(() => {});
window.APP = { orient };
orient(localStorage.getItem('azbati.land'));
restore().catch(() => {});
