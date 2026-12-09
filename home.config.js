export default {
  name: 'Perrin',
  // 64×64 PNG, 4px arms, ≤ 18000 bytes. docs/avatar.md
  skin: '',
  languages: ['zh', 'en'],
  weather: { city: '上海', cityEn: 'Shanghai', latitude: 31.23, longitude: 121.47, timezone: 'Asia/Shanghai' },
  // First look for visitors: a thunderstorm at night (the villa's
  // baked lamps glow through the glass); the menu still switches.
  start: { weather: 'thunder', time: 'night' },
  dock: ['works', 'blog', 'about', 'gym', 'mailbox', 'phone'],
  mailbox: { endpoint: '', email: 'abrace@abraced.com', turnstileSitekey: '' },
  badge: true,
};
