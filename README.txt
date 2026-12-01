公孙离 · 纯静态 UI 备份（未接入真实数据）
========================================

包含：index.html（玩家三页 + 二级页）、login.html、admin.html（控制台 UI）、
styles.css、data.js（演示数据）、app.js、fonts/、icons/、logos/

打开方式：
- 直接双击 index.html 即可查看玩家端 UI（使用 data.js 里的演示数据，不联网、不连后端）。
- 已移除登录门禁与 api.js，所以不会跳登录、也不会请求 /api。
- 点击「我的成员」「充值/提现」「资料修改」「账单」等交互，会提示“静态演示版，未接入接口”，属正常。
- login.html / admin.html 是界面参考，登录与数据需要配合后端才可用。

注意：这是视觉备份，并非可运营版本。真实数据版在服务器 /var/www/html 与 site/ 目录。
