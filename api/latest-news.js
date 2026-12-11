import { articleUrl, listArticles } from "./_lib/seo.js";

export default async function handler(req, res) {
  // Enable CORS for main site
  res.setHeader("Access-Control-Allow-Origin", "https://tcoefs-unijos.org");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle preflight request
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // Only allow GET requests
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // The three newest published stories, with their readable addresses.
    const articles = (await listArticles()).slice(0, 3);

    // Format response for main site consumption
    const formattedArticles = articles.map((article) => {
      // Convert relative URLs to absolute
      let imageUrl = article.card_image_url || "/news-collage.png";
      if (imageUrl.startsWith("/")) {
        imageUrl = `https://blog.tcoefs-unijos.org${imageUrl}`;
      }

      return {
        id: article.id,
        title: article.title,
        excerpt: article.excerpt,
        category: article.category,
        date: article.date,
        image: imageUrl,
        readTime: article.read_time,
        url: articleUrl(article),
      };
    });

    // Return success response
    return res.status(200).json({
      success: true,
      count: formattedArticles.length,
      articles: formattedArticles,
    });
  } catch (error) {
    console.error("API error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
}
