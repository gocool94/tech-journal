// ============================================================
//  EDIT THIS FILE to personalise the whole website.
//  Everything marked TODO is a placeholder - replace with your details.
// ============================================================

export const site = {
  brand: 'Tech Journal',
  tagline: 'Learn technology. Build real skills.',
  subTagline:
    'Clear, practical tutorials on Data Engineering, Python, SQL, Cloud and more - with videos, notes and hands-on practice in one place.',
  youtubeChannel: 'https://www.youtube.com/@TechJournalTamil',
  youtubeSubscribe: 'https://www.youtube.com/@TechJournalTamil?sub_confirmation=1',

  // TODO: your details
  name: 'Your Name',
  role: 'Data Engineer & Tech Educator',
  location: 'Tamil Nadu, India',
  email: 'hello@example.com',
  whatsapp: '', // e.g. '919876543210' (country code + number, no +). Leave empty to use email.
  linkedin: '', // e.g. 'https://www.linkedin.com/in/yourname'
  github: '', // e.g. 'https://github.com/yourname'
  instagram: '',
  photo: '', // e.g. '/me.jpg' after putting the image in /public

  // Google AdSense (100% free to join at https://www.google.com/adsense)
  // Paste your Publisher ID here once approved, e.g. 'ca-pub-1234567890123456'
  adsenseClientId: '',
};

export function enquiryLink(subject: string): string {
  if (site.whatsapp) {
    return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(subject)}`;
  }
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;
}
