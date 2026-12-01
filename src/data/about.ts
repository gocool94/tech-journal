// Verified details from Gokul K's public LinkedIn profile:
// https://www.linkedin.com/in/gokul-k/

export interface Company {
  name: string;
  logo: string;
  url: string;
  role?: string;
  period?: string;
  blurb: string;
}

export const summary =
  'I teach technology the way I wish it had been taught to me — clearly, practically, and step by step. Currently working at kipi.ai and previously recognized at Amazon, I share hands-on Python, SQL, and Data Engineering tutorials through Tech Journal.';

export const companies: Company[] = [
  {
    name: 'kipi.ai',
    logo: '/logos/kipi-ai.png',
    url: 'https://www.kipi.ai/',
    period: 'Current Employer',
    blurb:
      'Snowflake Elite Services Partner (part of Capgemini) helping enterprises migrate legacy platforms, govern data, and ship AI in production. Recognized with Pinnacle, Star Crew, and Key Player awards.',
  },
  {
    name: 'Amazon',
    logo: '/logos/amazon.svg',
    url: 'https://www.amazon.com/',
    role: 'Amazon Payments Team',
    period: 'Former Employer',
    blurb:
      'Recognized by the Amazon Payments Team with the Architect Award (Mar 2019) and the Einstein Award (Aug 2017) for delivering the best automation in the quarter.',
  },
];

export interface Credential {
  title: string;
  issuer: string;
  logo?: string;
  year: string;
}

export const credentials: Credential[] = [
  {
    title: 'AI Fluency Framework & Foundations',
    issuer: 'Anthropic',
    logo: '/logos/anthropic.svg',
    year: 'Mar 2026',
  },
  {
    title: 'Claude Code',
    issuer: 'Anthropic',
    logo: '/logos/anthropic.svg',
    year: 'Mar 2026',
  },
  {
    title: 'Build 2025 – 2026: Data Engineering Bootcamp',
    issuer: 'Snowflake',
    logo: '/logos/snowflake.svg',
    year: 'Nov 2025',
  },
  {
    title: 'Build 2025 – 2026: Gen AI Bootcamp',
    issuer: 'Snowflake',
    logo: '/logos/snowflake.svg',
    year: 'Nov 2025',
  },
  {
    title: 'Hands-On Essentials: Data Warehousing Workshop',
    issuer: 'Snowflake',
    logo: '/logos/snowflake.svg',
    year: 'Oct 2025',
  },
  {
    title: 'GIAC Python Coder (GPYC)',
    issuer: 'HackerRank',
    logo: '/logos/hackerrank.svg',
    year: 'Dec 2022',
  },
  {
    title: 'Cyber Security: Vulnerability Management',
    issuer: 'Udemy',
    logo: '/logos/udemy.svg',
    year: 'Nov 2025',
  },
  {
    title: 'Splunk Architecture',
    issuer: 'Udemy',
    logo: '/logos/udemy.svg',
    year: 'Course',
  },
];

export const education = {
  school: 'Vel Tech Multi Tech Dr. Rangarajan Dr. Sakunthala Engineering College',
  period: '2011 – 2015',
};

export interface HonorAward {
  title: string;
  issuer: string;
  year: string;
  note?: string;
}

export const awards: HonorAward[] = [
  {
    title: 'Pinnacle, Star Crew & Key Player',
    issuer: 'kipi.ai',
    year: '2025',
  },
  {
    title: 'Architect Award',
    issuer: 'Amazon Payments Team',
    year: 'Mar 2019',
  },
  {
    title: 'Einstein Award',
    issuer: 'Amazon',
    year: 'Aug 2017',
    note: 'Award given for the best automation within the previous quarter.',
  },
];

export const languages = [
  { name: 'Tamil', level: 'Native / Teaching' },
  { name: 'English', level: 'Professional working proficiency' },
  { name: 'German', level: 'Limited working proficiency' },
];

export interface Testimonial {
  author: string;
  quote: string;
}

export const recommendations: Testimonial[] = [
  {
    author: 'Nivetha A',
    quote:
      "Thanks Gokul for the session on Python. It's a good session and really helped me to get more insight. Thanks for clearing doubts and helping in resolving the issues.",
  },
  {
    author: 'Mary Muriuki',
    quote:
      'Being a beginner in Python, I thought a Python bootcamp was for experts. Thanks to the amazing trainer Gokul K for guidance and going beyond to ensure I received help whenever I was stranded — 30 days 30 hours made me learn that "every expert was once a beginner".',
  },
];

export const topicsTaught = [
  'Python',
  'SQL',
  'Data Engineering',
  'Snowflake',
  'Generative AI',
  'Cloud',
  'Interview Prep',
];
