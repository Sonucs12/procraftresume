/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.SITE_URL || 'https://www.procraftresume.com', // IMPORTANT: Change this to your actual production URL
  generateRobotsTxt: true, // Generates robots.txt based on sitemap
  // Optional: For more complex scenarios, you might need additionalPaths or transform function.
  // Since /templates page links to all /editor/[templateId] pages, the crawler should find them.
};
