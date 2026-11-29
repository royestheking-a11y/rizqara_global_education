// Dynamic sitemap: every public page plus all open scholarships, blog posts, countries and services.
// Served at /api/sitemap.xml; the frontend (Vercel) rewrites /sitemap.xml to it.
const express = require('express');
const router = express.Router();
const Scholarship = require('../models/Scholarship');
const BlogPost = require('../models/BlogPost');
const Country = require('../models/Country');
const Service = require('../models/Service');

const SITE_URL = (process.env.SITE_URL || 'https://rizqaraglobaleducation.vercel.app').replace(/\/$/, '');

const STATIC_PAGES = [
  ['/', 'daily', '1.0'],
  ['/scholarships', 'daily', '0.9'],
  ['/countries', 'weekly', '0.8'],
  ['/services', 'monthly', '0.7'],
  ['/blog', 'weekly', '0.8'],
  ['/notice', 'daily', '0.7'],
  ['/deadlines', 'daily', '0.8'],
  ['/success-gallery', 'weekly', '0.6'],
  ['/no-ielts-scholarships-for-international-students', 'weekly', '0.8'],
  ['/ai-guide', 'monthly', '0.5'],
  ['/about', 'monthly', '0.5'],
  ['/contact', 'monthly', '0.6'],
  ['/faq', 'monthly', '0.5'],
  ['/privacy-policy', 'yearly', '0.2'],
  ['/terms-conditions', 'yearly', '0.2'],
  ['/refund-policy', 'yearly', '0.2'],
  ['/photo-credits', 'yearly', '0.1'],
];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const day = d => (d ? new Date(d) : new Date()).toISOString().slice(0, 10);
const url = (path, lastmod, changefreq, priority) =>
  `  <url><loc>${esc(SITE_URL + path)}</loc><lastmod>${lastmod}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;

let cache = { xml: '', at: 0 };

router.get('/sitemap.xml', async (req, res) => {
  try {
    if (!cache.xml || Date.now() - cache.at > 60 * 60 * 1000) {
      const [scholarships, blogs, countries, services] = await Promise.all([
        Scholarship.find({ status: { $ne: 'Closed' } }, { slug: 1, updatedAt: 1 }).lean(),
        BlogPost.find({}, { slug: 1, updatedAt: 1 }).lean(),
        Country.find({}, { slug: 1, updatedAt: 1 }).lean(),
        Service.find({}, { slug: 1, updatedAt: 1 }).lean(),
      ]);
      const today = day();
      const lines = [
        ...STATIC_PAGES.map(([p, f, pr]) => url(p, today, f, pr)),
        ...scholarships.map(s => url(`/scholarships/${s.slug || s._id}`, day(s.updatedAt), 'weekly', '0.8')),
        ...blogs.map(b => url(`/blog/${b.slug || b._id}`, day(b.updatedAt), 'monthly', '0.7')),
        ...countries.map(c => url(`/countries/${c.slug || c._id}`, day(c.updatedAt), 'monthly', '0.6')),
        ...services.map(s => url(`/services/${s.slug || s._id}`, day(s.updatedAt), 'monthly', '0.5')),
      ];
      cache = {
        xml: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lines.join('\n')}\n</urlset>\n`,
        at: Date.now(),
      };
    }
    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(cache.xml);
  } catch (err) {
    console.error('Sitemap error:', err.message);
    res.status(500).type('text/plain').send('Sitemap unavailable');
  }
});

module.exports = router;
