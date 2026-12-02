// ============================================================
//  EDIT THIS FILE to personalise the whole website.
//  Everything marked TODO is a placeholder - replace with your details.
// ============================================================

export const site = {
  brand: 'Tech Journal',
  tagline: 'Learn technology. Build real skills.',
  subTagline:
    'Master 33 guided courses, 40 career roadmaps, an in-browser Python & DuckDB SQL coding arena, proctored certification exams, and deep engineering guides.',
  youtubeChannel: 'https://www.youtube.com/@TechJournalTamil',
  youtubeSubscribe: 'https://www.youtube.com/@TechJournalTamil?sub_confirmation=1',

  // Instructor & contact details
  name: 'Gokul K',
  role: 'Data Engineer & Tech Educator',
  location: 'Tiruvallur, Tamil Nadu, India',
  email: 'contact@techjournal.in',
  whatsapp: '', // e.g. '919876543210' (country code + number, no +). Leave empty to use email.
  linkedin: 'https://www.linkedin.com/in/gokul-k/',
  github: '', // e.g. 'https://github.com/yourname'
  instagram: '',
  photo: '/gokul.jpg',

  // Google AdSense (100% free to join at https://www.google.com/adsense)
  // Set VITE_ADSENSE_CLIENT_ID in Vercel env vars or paste 'ca-pub-XXXXXXXXXXXXXXXX' here once approved.
  adsenseClientId: (import.meta.env.VITE_ADSENSE_CLIENT_ID as string | undefined) || '',
};

export function enquiryLink(subject: string): string {
  if (site.whatsapp) {
    return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(subject)}`;
  }
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;
}
