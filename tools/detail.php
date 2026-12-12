<?php
// 无教程工具的详情页：/tools/detail.php?id=<工具 id>
// 数据只读 /data/tools.json。有教程的工具不在这里渲染，直接跳教程页。
require_once __DIR__ . '/../blog/lib/helpers.php';

function load_tools_data() {
    $f = __DIR__ . '/../data/tools.json';
    if (!is_readable($f)) {
        return null;
    }
    $d = json_decode(file_get_contents($f), true);
    return is_array($d) ? $d : null;
}

$id = isset($_GET['id']) ? trim((string)$_GET['id']) : '';
$app = null;
if ($id !== '' && preg_match('/^[a-z0-9][a-z0-9\-]{0,63}$/', $id)) {
    $data = load_tools_data();
    if (is_array($data) && isset($data['sections'])) {
        // 按顺序试三处，任一命中即找到（只认 visible 的）：
        // (a) 工具 id 精确匹配；(b) 教程路径最后一段（如 /tools/guides/clash-verge/ → clash-verge)；
        // (c) 工具名转 slug（小写、空格与下划线转连字符，如 Clash Verge Rev → clash-verge-rev）。
        $matchers = array(
            function ($a) use ($id) { return isset($a['id']) && $a['id'] === $id; },
            function ($a) use ($id) {
                return !empty($a['guide']) && basename(rtrim($a['guide'], '/')) === $id;
            },
            function ($a) use ($id) { return slugify_name(isset($a['name']) ? $a['name'] : '') === $id; },
        );
        foreach ($matchers as $match) {
            foreach ($data['sections'] as $sec) {
                if (!isset($sec['apps']) || !is_array($sec['apps'])) {
                    continue;
                }
                foreach ($sec['apps'] as $a) {
                    if ((!isset($a['visible']) || $a['visible']) && $match($a)) {
                        $app = $a;
                        break 3;
                    }
                }
            }
        }
    }
}

function slugify_name($name) {
    $s = strtolower(trim((string)$name));
    $s = str_replace(array(' ', '_'), '-', $s);
    $s = preg_replace('/[^a-z0-9\-]/', '', $s);
    $s = preg_replace('/-+/', '-', $s);
    return trim($s, '-');
}
if ($app !== null && !empty($app['guide'])) {
    header('Location: ' . $app['guide']);
    exit;
}

function short_platform($p) {
    if ($p === 'macOS 通用') { return 'macOS'; }
    if (strpos($p, 'macOS ') === 0) { return 'macOS · ' . substr($p, 6); }
    return $p;
}
function platform_group($p) {
    if (strpos($p, 'macOS') === 0) { return 'macOS'; }
    if (strpos($p, 'Windows') === 0) { return 'Windows'; }
    if (strpos($p, 'Android') === 0) { return 'Android'; }
    return $p;
}
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/css/site.css?v=20261125-3">
<script src="/assets/js/site-chrome.js?v=20261213-1" defer></script>
<link rel="stylesheet" href="/assets/css/tools.css?v=20261125-3">
<title><?php echo $app !== null ? esc($app['name']) . ' · 常用软件' : '找不到这个工具 · 常用软件'; ?> · HQYYK</title>
</head>
<body>
<main class="wrap">
  <div id="site-topbar" data-route="工具"></div>

  <?php if ($app === null): ?>
    <p class="eyebrow">TOOLS · 工具星系</p>
    <h1>找不到这个工具</h1>
    <p class="lede">这个工具不存在，或者已经下架了。</p>
    <p class="detail-back"><a href="/tools/">← 返回常用软件</a></p>
  <?php else: ?>
    <?php
    $ver = (!empty($app['files'])) ? 'v' . $app['version'] : $app['version'];
    $groups = array();
    foreach ((array)$app['files'] as $f) {
        $g = platform_group($f['platform']);
        $groups[$g][] = $f;
    }
    ?>
    <p class="detail-back"><a href="/tools/">← 返回常用软件</a></p>
    <div class="detail-hero">
      <div class="detail-thumb">
        <?php if (!empty($app['image'])): ?>
          <img src="<?php echo esc($app['image']); ?>" alt="<?php echo esc($app['name']); ?> 界面截图">
        <?php else: ?>
          <div class="tool-placeholder" aria-hidden="true"><?php echo esc(mb_substr($app['name'], 0, 1, 'UTF-8')); ?></div>
        <?php endif; ?>
      </div>
      <div class="detail-info">
        <h1><?php echo esc($app['name']); ?> <span class="ver"><?php echo esc($ver); ?></span></h1>
        <p class="tool-desc"><?php echo esc(isset($app['description']) ? $app['description'] : (isset($app['desc']) ? $app['desc'] : '')); ?></p>
        <p class="tool-meta">
          <?php if (!empty($app['date'])): ?>发布 <b><?php echo esc($app['date']); ?></b> · <?php endif; ?>
          <?php if (!empty($app['platforms'])): ?>平台 <b><?php echo esc($app['platforms']); ?></b><?php endif; ?>
          <?php foreach ((array)(isset($app['meta']) ? $app['meta'] : array()) as $m): ?>
            · <?php echo esc($m['k']); ?> <b><?php echo esc($m['v']); ?></b>
          <?php endforeach; ?>
        </p>
      </div>
    </div>

    <?php foreach ($groups as $gname => $files): ?>
      <div class="dl-group">
        <h2><?php echo esc($gname); ?></h2>
        <div class="tool-quick">
          <?php foreach ($files as $f): ?>
            <a class="btn" href="/tools/files/<?php echo esc($f['file']); ?>" download><?php echo esc(short_platform($f['platform'])); ?> <small><?php echo esc($f['sizeLabel']); ?></small></a>
          <?php endforeach; ?>
        </div>
      </div>
    <?php endforeach; ?>

    <?php if (!empty($app['ios']) || !empty($app['store'])): ?>
      <div class="dl-group">
        <h2>iOS</h2>
        <div class="tool-quick">
          <?php if (!empty($app['ios'])): ?>
            <a class="btn ghost" href="<?php echo esc($app['ios']['url']); ?>" target="_blank" rel="noopener"><?php echo esc($app['ios']['label']); ?><span class="tag"><?php echo esc($app['ios']['tag']); ?></span></a>
          <?php endif; ?>
          <?php if (!empty($app['store'])): ?>
            <a class="btn ghost" href="<?php echo esc($app['store']['url']); ?>" target="_blank" rel="noopener"><?php echo esc($app['store']['label']); ?><span class="tag"><?php echo esc($app['store']['tag']); ?></span></a>
          <?php endif; ?>
        </div>
      </div>
    <?php endif; ?>

    <?php if (!empty($app['links'])): ?>
      <div class="tool-links" style="margin-top:28px;">
        <?php foreach ($app['links'] as $l): ?>
          <a href="<?php echo esc($l['url']); ?>" target="_blank" rel="noopener"><?php echo esc($l['label']); ?></a>
        <?php endforeach; ?>
      </div>
    <?php endif; ?>

    <?php if (!empty($app['files'])): ?>
      <details class="hash" style="margin-top:18px;">
        <summary>SHA256 校验</summary>
        <div class="hash-body">
          <?php foreach ($app['files'] as $f): ?>
            <?php echo esc($f['hashLabel']); ?><?php echo !empty($f['hashOk']) ? ' <span class="ok">' . esc($f['hashNote']) . '</span>' : '（' . esc($f['hashNote']) . '）'; ?><code><?php echo esc($f['sha256']); ?></code>
          <?php endforeach; ?>
        </div>
      </details>
    <?php endif; ?>
  <?php endif; ?>

  <footer>
    <p>文件均为官网原版，未做任何修改。</p>
    <p><a href="/tools/">← 返回常用软件</a></p>
  </footer>
</main>
</body>
</html>
