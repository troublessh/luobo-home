export default {
  name: 'Perrin',
  // 64×64 PNG, 4px arms, ≤ 18000 bytes. docs/avatar.md
  skin: '',
  languages: ['zh', 'en'],
  weather: { city: '上海', cityEn: 'Shanghai', latitude: 31.23, longitude: 121.47, timezone: 'Asia/Shanghai' },
  dock: ['works', 'blog', 'about', 'gym', 'mailbox', 'phone'],
  mailbox: { endpoint: '', email: 'abrace@abraced.com', turnstileSitekey: '' },
  // Christmas: start in falling snow (visitors can switch weather in the HUD).
  start: { weather: 'snow', time: 'day' },
  badge: true,
};
