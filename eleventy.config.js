import { readFileSync, statSync } from "node:fs";

// Generated articles include their publication date in Article structured data.
// Read that date instead of file modification time, which changes on checkout.
function publishedDate(post) {
  const source = readFileSync(post.inputPath, "utf8");
  return source.match(/"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})/i)?.[1] ?? "";
}

export default function (eleventyConfig) {
  eleventyConfig.addGlobalData("permalink", () => (data) =>
    `${data.page.filePathStem}.${data.page.outputFileExtension}`,
  );
  for (const path of ["assets", "styles.css", "app.js", "CNAME", ".nojekyll", "robots.txt", "products/catalog.json"]) {
    eleventyConfig.addPassthroughCopy(path);
  }

  eleventyConfig.addCollection("journal", (collectionApi) =>
    collectionApi
      .getFilteredByGlob("journal/*.html")
      .sort((a, b) => publishedDate(b).localeCompare(publishedDate(a)) ||
        (a.data.order ?? 999) - (b.data.order ?? 999) || a.inputPath.localeCompare(b.inputPath)),
  );

  eleventyConfig.addFilter("isoFileDate", (inputPath) => {
    try {
      return statSync(inputPath).mtime.toISOString().slice(0, 10);
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  });
  eleventyConfig.addFilter("publicUrl", (url) =>
    url === "/index.html" ? "/" : url.replace(/\/index\.html$/, "/"),
  );
  eleventyConfig.addFilter("filterByTopic", (posts = [], slug) =>
    posts.filter((post) => post.data.topic === slug),
  );

  return {
    dir: { input: ".", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["html", "njk"],
    htmlTemplateEngine: "njk",
  };
}
