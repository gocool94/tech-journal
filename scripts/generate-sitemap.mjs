import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://techjournal.in';
const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');

const urls = new Set([
  '/',
  '/learn',
  '/roadmap',
  '/practice',
  '/quiz',
  '/certifications',
  '/snowflake-exam',
  '/blogs',
  '/trainings',
  '/about',
  '/my-learning',
  '/privacy',
  '/terms',
]);

// 1. Course slugs (scan learning.ts plus modular src/data/tracks/*.ts)
const trackFiles = [path.join(ROOT, 'src/data/learning.ts')];
const tracksDir = path.join(ROOT, 'src/data/tracks');
if (fs.existsSync(tracksDir)) {
  for (const file of fs.readdirSync(tracksDir)) {
    if (file.endsWith('.ts')) trackFiles.push(path.join(tracksDir, file));
  }
}
for (const filePath of trackFiles) {
  const src = fs.readFileSync(filePath, 'utf8');
  for (const m of src.matchAll(/slug:\s*'([^']+)'/g)) {
    urls.add(`/learn/${m[1]}`);
    urls.add(`/quiz/${m[1]}`);
  }
}

// 2. Roadmaps
const roadmaps = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/roadmaps.json'), 'utf8'));
for (const r of roadmaps) {
  if (r?.id) urls.add(`/roadmap/${r.id}`);
}

// 2b. Certifications
const certsSrc = fs.readFileSync(path.join(ROOT, 'src/data/certifications.ts'), 'utf8');
for (const m of certsSrc.matchAll(/slug:\s*'([^']+)'/g)) {
  urls.add(`/certifications/${m[1]}`);
}

// 3. Classic + 300 Python Problems
for (const id of ['two-sum', 'reverse-string', 'fizzbuzz', 'valid-palindrome', 'remove-duplicates', 'max-subarray']) {
  urls.add(`/practice/${id}`);
}
const problems = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/pythonProblems.json'), 'utf8'));
for (const p of problems) {
  if (p?.id) urls.add(`/practice/${p.id}`);
}
const sqlProblems = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/sqlProblems.json'), 'utf8'));
for (const p of sqlProblems) {
  if (p?.id) urls.add(`/practice/${p.id}`);
}

// 4. Blogs
const blogDir = path.join(ROOT, 'src/content/blogs');
if (fs.existsSync(blogDir)) {
  for (const file of fs.readdirSync(blogDir)) {
    if (file.endsWith('.md')) {
      urls.add(`/blogs/${file.replace(/\.md$/, '')}`);
    }
  }
}

const today = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Array.from(urls)
  .map((u) => {
    const prio = u === '/' ? '1.0' : u.split('/').length === 2 ? '0.9' : '0.7';
    return `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod><priority>${prio}</priority></url>`;
  })
  .join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${SITE}/sitemap.xml
`;

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), xml, 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), robots, 'utf8');
console.log(`Generated sitemap.xml (${urls.size} URLs) and robots.txt`);
