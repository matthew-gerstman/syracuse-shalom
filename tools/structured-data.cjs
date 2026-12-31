// Only describe information available on the public page.
module.exports = function structuredData(item, site, image) {
  const home = site.origin + "/";
  const url = site.origin + item.path;
  const page = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": url + "#webpage",
    url,
    name: item.title,
    description: item.description,
    inLanguage: "en-US",
    image,
    isPartOf: {
      "@type": "WebSite",
      "@id": home + "#website",
      name: site.name,
      url: home,
    },
    spatialCoverage: { "@type": "City", name: "Syracuse, New York" },
  };

  if (item.topics) {
    page.hasPart = Object.entries(item.topics).map(([anchor, name]) => ({
      "@type": "WebPageElement",
      name,
      url: url + "#" + anchor,
    }));
  }
  if (item.id !== "index") {
    page.breadcrumb = {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: site.name, item: home },
        { "@type": "ListItem", position: 2, name: item.title, item: url },
      ],
    };
  }

  // A literal closing script tag in a title or description would end the block.
  return JSON.stringify(page).replaceAll("<", "\\u003c");
};
