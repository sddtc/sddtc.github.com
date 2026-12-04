import test from "node:test";
import assert from "node:assert/strict";
import { pageDescription, jsonLd, structuredData } from "../_config/seo.js";
import metadata from "../_data/metadata.js";

test("article descriptions use readable content and honor an editorial override", () => {
	const post = {
		data: {},
		templateContent: '<script>tracking()</script><pre>secret example code</pre><p>使用 <a href="/">Fastify</a> &amp; TypeScript。</p>',
	};
	assert.equal(pageDescription(undefined, post, "文章", "站点"), "使用 Fastify & TypeScript。");
	post.data.description = "手写摘要";
	assert.equal(pageDescription(undefined, post, "文章", "站点"), "手写摘要");
	assert.equal(pageDescription("页面摘要", post, "文章", "站点"), "页面摘要");
	assert.equal(pageDescription(undefined, { data: {}, templateContent: "<img src='a.png'>" }, "图片记录", "站点"), "图片记录");
	const summary = pageDescription("🌸".repeat(170), post, "文章", "站点");
	assert.equal(Array.from(summary).length, 160);
	assert.ok(!summary.includes("\uFFFD"));
});

test("JSON-LD cannot close its script element and preserves original values", () => {
	const value = { headline: '</script><script>alert("x")</script> & 中文' };
	const serialized = jsonLd(value);
	assert.ok(!serialized.includes("<"));
	assert.deepEqual(JSON.parse(serialized), value);
});

test("article entities describe the Chinese body even with English navigation", () => {
	const url = `${metadata.url}/en/blog/example/`;
	const data = structuredData(metadata, url, "正文标题", "摘要", "en", {
		date: new Date("2026-04-14T00:00:00Z"), data: { tags: ["posts", "MCP"] },
	});
	const article = data["@graph"].find(entity => entity["@type"] === "BlogPosting");
	assert.equal(article.inLanguage, "zh-CN");
	assert.equal(article.mainEntityOfPage, url);
	assert.deepEqual(article.keywords, ["MCP"]);
	assert.equal(article.datePublished, "2026-04-14T00:00:00.000Z");
	assert.ok(!("dateModified" in article));
	assert.ok(data["@graph"].some(entity => entity["@id"] === article.author["@id"]));
});

test("a translated post declares its own language", async () => {
	const { structuredData } = await import("../_config/seo.js");
	const metadata = { url: "https://example.com", title: "t", description: "d", author: { name: "a", url: "https://example.com/a" } };
	const data = structuredData(metadata, "https://example.com/en/blog/p/", "Title", "Summary", "en", { date: "2026-12-04", data: { tags: [] } }, "en");
	assert.equal(data["@graph"].find((node) => node["@type"] === "BlogPosting").inLanguage, "en");
});
