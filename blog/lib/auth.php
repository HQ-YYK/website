<?php
function start_session() {
    if (session_status() === PHP_SESSION_NONE) {
        $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
        // cookie 路径为全站 '/'：博客后台与站点管理（/admin/）共用同一个登录态。
        // 注意：改之前登过的旧 session cookie 路径还是 /blog/，部署后须退出博客后台再登录一次，
        // 新 cookie 才会拓宽到全站，之后两个后台一次登录通用。
        session_set_cookie_params(array(
            'lifetime' => 0,
            'path' => '/',
            'secure' => $secure,
            'httponly' => true,
            'samesite' => 'Lax',
        ));
        session_start();
        // 清理旧版 /blog/ 路径的残留 session cookie：cookie 路径改全站 '/' 后，
        // 浏览器里旧的 /blog/ cookie 会在 /blog/ 请求里盖住新的全站 cookie，
        // 导致博客后台认不出已登录的会话（/admin/ 不受影响）。每次请求发一次
        // 过期指令，删掉后不再生效，无副作用。
        setcookie(session_name(), '', time() - 42000, '/blog/', '', $secure, true);
    }
}

function current_user() {
    start_session();
    return isset($_SESSION['uid']) ? (int)$_SESSION['uid'] : 0;
}

function require_login() {
    if (!current_user()) {
        header('Location: /admin/login.php');
        exit;
    }
}

function csrf_token() {
    start_session();
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function check_csrf() {
    start_session();
    $ok = isset($_POST['csrf'], $_SESSION['csrf'])
        && hash_equals((string)$_SESSION['csrf'], (string)$_POST['csrf']);
    if (!$ok) {
        http_response_code(403);
        exit('CSRF 验证失败，请返回重试。');
    }
}
