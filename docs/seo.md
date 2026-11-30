# SEO 与 AI 搜索

依据本地《SEO 与 AI 搜索手册》（2026-11-30 更新），优先改善静态 HTML 中可读取的信息。网站继续使用现有 Eleventy / GitHub Pages 部署。

## 页面信息

- 文章优先使用 front matter 的 `description`，未填写时从文章正文提取最多 160 个 Unicode 字符的摘要，排除脚本、样式和代码块；纯图片或代码文章回退到标题。自动摘要只是默认值，重要文章建议手写。
- 页面描述同时用于 meta description、Open Graph、Twitter 和 JSON-LD。标题与 HTML 属性转义，JSON-LD 额外转义 HTML 特殊字符，避免内容提前关闭 script 标签。
- JSON-LD 包含 WebSite、Person 和 WebPage；文章使用 BlogPosting，标题、发布日期、标签均来自原文数据，作者链接到可见的关于页。不把构建时间当作修改时间。
- 英文站目前只翻译界面，文章仍是中文；保留既有 URL 和语言切换，文章元素与 BlogPosting 的语言标为 `zh-CN`。新增真正的英文正文时需要同步修改生成逻辑与语言标记。
- 内页的 `x-default` 指向对应中文页；首页仍指向语言入口。404 使用 `noindex, follow`，不输出不存在的语言替代链接或结构化数据。
- Sitemap 包含语言入口、两种界面的首页、关于页、归档、分类、标签及文章。草稿由构建预处理排除；不伪造 `lastmod`。
- 根页面直接提供站点介绍和语言链接，不依赖 JavaScript 才能发现入口。

## 写作

```yaml
title: 具体的文章标题
date: 2026-04-14
description: 用一两句话概括这篇文章的独特内容，说明读者能得到什么。
tags: [Fastify, TypeScript]
```

描述应与正文一致，不堆砌关键词。保留真实实践、来源链接和更新说明。结构化数据帮助理解内容，不保证排名、收录或 AI 引用。

## 验证与发布后观察

本地运行 `npm test` 与 `npm run build`；检查 `_site` 中的 description、canonical、JSON-LD、404 和 sitemap。发布后在 Google Rich Results Test 检查首页与文章，并在 Search Console 提交 sitemap，观察索引、搜索词、展示与点击。实际排名、收录和核心网页指标需要线上数据才能判断。

现有 robots.txt 允许通用爬虫（包括未单独限制的 AI 爬虫），保留原有百度屏蔽策略。本次不改变搜索抓取与训练访问偏好；若之后需要区分，应按各平台官方 User-agent 配置。

## 官方参考

- [Google：文章结构化数据](https://developers.google.com/search/docs/appearance/structured-data/article)
- [Google：页面摘要与描述](https://developers.google.com/search/docs/appearance/snippet)
- [Google：多语言页面](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Google：站点地图](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
