<?php
// 文章编辑已并入统一站点管理：现在 /admin/post_edit.php，旧地址跳过去（保留 ?id= 等参数）。
header('Location: /admin/post_edit.php' . (!empty($_SERVER['QUERY_STRING']) ? '?' . $_SERVER['QUERY_STRING'] : ''));
exit;
