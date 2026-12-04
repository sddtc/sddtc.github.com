import markdownIt from "markdown-it";

const markdown = markdownIt();

// Summaries use published text, never code blocks, scripts or layout navigation.
export function plainText(html = "") {
	return markdown.utils.unescapeAll(String(html)
		.replace(/<(script|style|pre)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
		.replace(/<[^>]*>/g, " "))
		.replace(/\s+/g, " ").trim();
}

export function pageDescription(description, post, title, fallback) {
	const explicit = description || post?.data?.description;
	const text = explicit ? plainText(explicit) : plainText(post?.templateContent || "");
	const summary = text || (post ? title : `${title} — ${fallback}`);
	const characters = Array.from(summary || fallback);
	return characters.length > 160 ? `${characters.slice(0, 159).join("")}…` : characters.join("");
}

// JSON-LD lives in an HTML script element; JSON escaping alone is insufficient.
export function jsonLd(value) {
	return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

export function structuredData(metadata, url, title, description, language, post, postLanguage = "zh-CN") {
	const personId = `${metadata.url}/#person`;
	const websiteId = `${metadata.url}/#website`;
	const person = {
		"@type": "Person", "@id": personId,
		name: metadata.author.name,
		url: `${metadata.url}/zh/about/`,
		sameAs: [metadata.author.url],
	};
	const website = {
		"@type": "WebSite", "@id": websiteId,
		url: `${metadata.url}/`, name: metadata.title,
		description: metadata.description,
		inLanguage: ["zh-CN", "en"], publisher: { "@id": personId },
	};
	const page = {
		"@type": post ? "BlogPosting" : "WebPage",
		"@id": `${url}#${post ? "article" : "webpage"}`,
		url, description, inLanguage: post ? postLanguage : language,
		isPartOf: { "@id": websiteId },
		...(post ? {
			headline: title,
			datePublished: new Date(post.date).toISOString(),
			mainEntityOfPage: url,
			author: { "@id": personId },
			keywords: (post.data.tags || []).filter(tag => tag !== "posts"),
		} : { name: title }),
	};
	return { "@context": "https://schema.org", "@graph": [website, person, page] };
}

export default function addSeo(eleventyConfig) {
	eleventyConfig.addFilter("pageDescription", pageDescription);
	eleventyConfig.addFilter("structuredData", structuredData);
	eleventyConfig.addFilter("jsonLd", jsonLd);
}
