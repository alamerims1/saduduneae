// كل شي يتغيّر في الموقع مكانه هني. ما يحتاج تلمس باقي الملفات.
const SITE = {
  headline: ['قهوتك', 'زاهبة'],

  cups: [
    { name: 'الهجن', img: 'img/cup-camels.jpg' },
    { name: 'الكريمي', img: 'img/cup-cream.jpg' },
    { name: 'الضو', img: 'img/cup-fire.jpg' },
  ],

  // price: رقم بالدرهم، أو null إذا بعده ما انحدد.
  menu: {
    v60: {
      price: 25,
      hot: 'كوب بروحه، ينطحن وينصب لك وقت الطلب.',
      iced: 'ينصب على الثلج على طول، خفيف وبارد.',
    },
    day: {
      price: null,
      hot: 'حبوب نختارها كل يوم، ونحضّرها قبل لا توصل.',
      iced: 'نفس حبوب اليوم، بس باردة.',
    },
  },

  // state: done = خلصت، now = نشتغل عليها، later = بعدها.
  steps: [
    { name: 'الرخصة', note: 'نجهّز الأوراق', state: 'now' },
    { name: 'موافقة سلامة الغذاء', note: 'عقب الرخصة', state: 'later' },
    { name: 'المكينة والركن', note: 'وبعدها نجرّب الحبوب', state: 'later' },
    { name: 'أول كوب', note: 'ونفتح إن شاء الله', state: 'later' },
  ],
};
