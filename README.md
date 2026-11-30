# 公孙离 0.1

移动端交易界面原型（纯静态）。

- 首页：保证金余额、仪表盘、Trade Log、行情
- 榜单：盈利榜 TOP 5、热门交易员原文
- 个人中心：账号资料、推荐好友便当盒、我的成员二级页
- 二级页：充值 / 提现（BNB Chain、Ethereum）

## 本地跑

```bash
node serve.js
# http://127.0.0.1:8901/
```

纯静态双击 index.html 也能看；纳斯达克指数与热门交易员信号需要服务端代理（serve.js 里的 /api/quotes、/api/signals）。

## 结构

| 文件 | 作用 |
|---|---|
| index.html | 页面结构 |
| styles.css | 样式与动效 |
| data.js | 全部数据 + 接口地址（接后端改这里） |
| app.js | 交互、渲染、轮询 |
| serve.js | 本地预览 + 两个 API 代理 |
| logos/ icons/ fonts/ | 图标与字体 |
