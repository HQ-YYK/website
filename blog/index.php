<?php
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/helpers.php';

$page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
$per = POSTS_PER_PAGE;
$offset = ($page - 1) * $per;

$posts = array();
$total = 0;
$db_error = false;
try {
    $pdo = pdo();
    $total = (int)$pdo->query("SELECT COUNT(*) FROM posts WHERE status = 'published'")->fetchColumn();
    $stmt = $pdo->prepare("SELECT slug, title, body, created_at FROM posts WHERE status = 'published' ORDER BY created_at DESC, id DESC LIMIT :limit OFFSET :offset");
    $stmt->bindValue(':limit', $per, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    $posts = $stmt->fetchAll();
} catch (PDOException $e) {
    $db_error = true;
}
$total_pages = max(1, (int)ceil($total / $per));
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?php echo esc(BLOG_TITLE); ?></title>
<link rel="stylesheet" href="/assets/css/site.css?v=20261125-3">
<script src="/assets/js/site-chrome.js?v=20261213-1" defer></script>
<link rel="stylesheet" href="<?php echo BLOG_BASE; ?>/style.css?v=20261125-3">
</head>
<body>
<div class="wrap"><div id="site-topbar" data-route="博客"></div></div>
<main class="wrap">
  <p class="eyebrow">BLOG · <?php echo $total; ?> 篇</p>
  <h1>博客</h1>
  <?php if ($db_error): ?>
    <p class="notice">数据库还没初始化，请先打开 setup.php 完成初始化。</p>
  <?php elseif (empty($posts)): ?>
    <p class="notice">还没有文章。</p>
  <?php else: ?>
    <ol class="post-list">
      <?php foreach ($posts as $p): ?>
      <li class="post-item">
        <a class="post-link" href="<?php echo BLOG_BASE; ?>/<?php echo esc($p['slug']); ?>">
          <span class="post-date"><?php echo fmt_date($p['created_at']); ?></span>
          <span class="post-title"><?php echo esc($p['title']); ?></span>
          <span class="post-excerpt"><?php echo esc(excerpt($p['body'])); ?></span>
        </a>
      </li>
      <?php endforeach; ?>
    </ol>
    <?php if ($total_pages > 1): ?>
    <nav class="pager">
      <?php if ($page > 1): ?><a href="<?php echo BLOG_BASE; ?>/?page=<?php echo $page - 1; ?>">← 上一页</a><?php endif; ?>
      <span class="muted">第 <?php echo $page; ?> / <?php echo $total_pages; ?> 页</span>
      <?php if ($page < $total_pages): ?><a href="<?php echo BLOG_BASE; ?>/?page=<?php echo $page + 1; ?>">下一页 →</a><?php endif; ?>
    </nav>
    <?php endif; ?>
  <?php endif; ?>
</main>
<footer class="site-footer">
  <div class="wrap footer-inner">
    <span>HQYYK © 2026</span>
  </div>
</footer>
</body>
</html>
