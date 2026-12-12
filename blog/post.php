<?php
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/helpers.php';
require_once __DIR__ . '/lib/Parsedown.php';

$slug = isset($_GET['slug']) ? (string)$_GET['slug'] : '';
$post = false;
try {
    $stmt = pdo()->prepare("SELECT title, body, created_at, updated_at FROM posts WHERE slug = :slug AND status = 'published' LIMIT 1");
    $stmt->execute(array(':slug' => $slug));
    $post = $stmt->fetch();
} catch (PDOException $e) {
    $post = false;
}
if (!$post) {
    http_response_code(404);
    echo '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>文章不存在</title></head><body><p>这篇文章不存在或还没发布。</p><p><a href="' . BLOG_BASE . '/">回博客首页</a></p></body></html>';
    exit;
}
$parsedown = new Parsedown();
$parsedown->setSafeMode(true);
$html = $parsedown->text($post['body']);
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?php echo esc($post['title']); ?> · <?php echo esc(BLOG_TITLE); ?></title>
<link rel="stylesheet" href="/assets/css/site.css?v=20261125-3">
<script src="/assets/js/site-chrome.js?v=20261213-1" defer></script>
<link rel="stylesheet" href="<?php echo BLOG_BASE; ?>/style.css?v=20261125-3">
</head>
<body>
<div class="wrap"><div id="site-topbar" data-route="博客"></div></div>
<main class="wrap article-wrap">
  <p class="eyebrow"><a href="<?php echo BLOG_BASE; ?>/">← 全部文章</a></p>
  <h1><?php echo esc($post['title']); ?></h1>
  <p class="article-meta"><?php echo fmt_date($post['created_at']); ?><?php if ($post['updated_at'] !== $post['created_at']): ?> · 更新于 <?php echo fmt_date($post['updated_at']); ?><?php endif; ?></p>
  <article class="article-body">
    <?php echo $html; ?>
  </article>
</main>
<footer class="site-footer">
  <div class="wrap footer-inner">
    <span>HQYYK © 2026</span>
  </div>
</footer>
</body>
</html>
