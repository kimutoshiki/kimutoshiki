// Single page template for static publication and the editor compatibility entry.
export const blogLayout = `<!DOCTYPE html>

<html lang="ja">
<head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>ブログ | 木村紀喜のホームページ</title>
<meta content="木村紀喜のブログ。教育について感じたこと、考えたこと、日々の活動記録。" name="description"/>
<meta content="ブログ | 木村紀喜" property="og:title"/>
<meta content="教育について感じたこと、考えたことを綴ります" property="og:description"/>
<meta content="article" property="og:type"/>
<meta property="og:locale" content="ja_JP"/>
<meta property="og:site_name" content="木村紀喜のホームページ"/>
<meta property="og:url" content="https://kimutoshiki.com/blog.html"/>
<meta property="og:image" content="https://kimutoshiki.com/images/hero-kyukeisha.webp"/>
<meta property="og:image:alt" content="唐津の祭り"/>
<meta name="twitter:card" content="summary_large_image"/>
<link href="favicon.png" rel="icon" sizes="any"/>
<link href="apple-touch-icon.png?v=20261106-craft1" rel="apple-touch-icon"/>
<link rel="stylesheet" href="css/site-fonts.css?v=20261118"/>
<link href="css/campus.css?v=20260905-landmarks" rel="stylesheet"/><link href="css/study-pages.css?v=20261106-craft1" rel="stylesheet"/><link rel="canonical" href="https://kimutoshiki.com/blog.html"/><meta name="robots" content="index,follow,max-image-preview:large"/><script type="application/ld+json">{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "木村紀喜のホームページ", "item": "https://kimutoshiki.com/"}, {"@type": "ListItem", "position": 2, "name": "ブログ", "item": "https://kimutoshiki.com/blog.html"}]}</script><link rel="stylesheet" href="css/material-finish.css?v=20261106-craft1"/>
<link rel="stylesheet" href="css/reading.css?v=20261118"/>
<link rel="stylesheet" href="css/blog-reader.css?v=20261225"/>
<script>try{if(localStorage.getItem("kimutoshiki.reduceMotion")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.motion="off"}catch{}</script>
<link rel="stylesheet" href="css/binding.css?v=20261225-f2">
<link rel="stylesheet" href="css/collections.css?v=20261225-f1">
<link rel="stylesheet" href="css/astral-chapters.css?v=pastel1">
<link rel="stylesheet" href="css/star-library.css?v=fold1">
<link rel="stylesheet" href="css/paper-tabs.css?v=craft1">
<script defer src="js/paper-tabs.js?v=paper3"></script>
<link rel="stylesheet" href="css/classroom.css?v=craft1">
<link rel="stylesheet" href="css/hand-lettering.css?v=desk2">
<link rel="stylesheet" href="css/paper-details.css?v=paper3">
<script src="js/palette.js?v=paper3"></script>
<script defer src="js/paper-press.js?v=pastel1"></script>
</head>
<body class="study-detail" data-page="blog">
<a class="skip-link" href="#main">メインコンテンツへ</a>
<header class="site-header"><div class="header-inner"><a class="logo" href="./"><span aria-hidden="true" class="brand-monogram">tk.</span><span class="logo-copy">木村 紀喜<small>TOSHIKI KIMURA</small></span></a><nav aria-label="メインナビゲーション" id="navigation"><ul><li><a href="./">ホーム</a></li><li><a href="profile.html">プロフィール</a></li><li><a href="research.html">研究・活動</a></li><li><a aria-current="page" href="blog.html">ブログ</a></li><li><a href="contact.html">お問い合わせ</a></li></ul></nav><div class="header-tools">
<button type="button" class="motion-switch" hidden aria-pressed="false" aria-label="動きを抑える"><span aria-hidden="true"></span></button>
<a aria-label="EN 英語に翻訳（Google翻訳）" class="translation-link" href="https://translate.google.com/translate?sl=ja&amp;tl=en&amp;u=https%3A%2F%2Fkimutoshiki.com%2Fblog.html" lang="en">EN ↗</a><button aria-controls="navigation" aria-expanded="false" aria-label="メニューを開く" class="menu-toggle" id="menuToggle" type="button">メニュー <span>＋</span></button></div></div></header>
<main id="main" tabindex="-1">
<section class="study-page-heading" aria-labelledby="page-title"><div class="page-heading-inner">
<span class="gold-cloud" aria-hidden="true"></span><div><nav class="breadcrumbs" aria-label="現在の位置"><a href="./">ホーム</a><span aria-hidden="true">/</span><span aria-current="page">ブログ</span></nav><h1 id="page-title">ブログ</h1><p class="page-description">日々の学び、研修と活動の記録</p></div><figure class="heading-photo"><img src="images/hero-kyukeisha.webp" alt="ふるさとの祭り"/><figcaption>唐津の祭り</figcaption></figure></div></section>
<div class="page-content" id="page-content" tabindex="-1">
<div class="blog-container scroll-animate">
<div class="blog-tools" id="blog-tools" role="search" aria-label="ブログ記事" hidden>
<div class="filter-container" role="group" aria-label="記事の分類">
<button type="button" class="filter-btn active" data-filter="all" aria-controls="blog-posts">すべて</button>
<button type="button" class="filter-btn" data-filter="notice" aria-controls="blog-posts">お知らせ</button>
<button type="button" class="filter-btn" data-filter="activity" aria-controls="blog-posts">活動</button>
<button type="button" class="filter-btn" data-filter="thought" aria-controls="blog-posts">思考</button>
</div>
<label class="blog-query">
<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
<input type="search" id="blog-search" aria-label="記事名・本文・日付で検索" placeholder="記事名・本文・日付で検索" autocomplete="off" enterkeyhint="search" aria-controls="blog-posts"/>
</label>
<div class="blog-options">
<label class="blog-written"><input type="checkbox" id="blog-written" aria-label="本文のある記事だけを表示" aria-controls="blog-posts"/>本文のある記事</label>
<span id="blog-count" role="status" aria-atomic="true"></span>
<button type="button" id="blog-reset" aria-label="絞り込みを解除" hidden>解除</button>
</div>
</div>
<p id="blog-empty" hidden>該当する記事がありません。キーワードや絞り込みを変えてみてください。</p>
<template id="blog-copy">
<button type="button" class="blog-copy" title="記事のリンクをコピー">
<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3A5 5 0 0 0 13.4 3.4l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7"/></svg>
</button>
</template>
<div class="blog-posts" id="blog-posts">
<!-- editor-articles -->
</div>
</div>
</div>
<div class="return-study"><a href="./"><span aria-hidden="true">←</span> ホームに戻る</a></div></main>
<footer class="site-footer">
<p>当サイトは個人が運営しており、所属自治体・学校の公式見解ではありません。</p>
</footer>
<script defer src="js/campus-ui.js?v=20261225-f1"></script>
<script defer src="js/blog-reader.js?v=paper3"></script>
</body>
</html>
`;
