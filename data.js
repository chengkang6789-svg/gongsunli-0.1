/* ==========================================================================
 * data.js — 演示数据 + 接口地址（接真实数据，先改这一份）
 *
 * 1) 接口地址集中在 APP_API 里；quotes / signals 已经有现成实现，
 *    profile / leaderboard / trades 留了空位，接好后在 app.js 里调用即可。
 * 2) 页面用到的所有数字都在 APP_DATA，结构见下。
 * 3) 后端返回的字段整理成同一套结构，然后调用：
 *        APP_RENDER.apply(新的数据对象)
 *    界面会整体刷新，不用改 HTML。
 * ========================================================================== */

window.APP_API = {
  quotes:      '/api/quotes',        // 行情聚合（服务端代理 币安 + 纳斯达克）
  signals:     '/api/signals',       // 热门交易员（Telegram 频道原文）
  profile:     null,                 // TODO: 账号资料
  leaderboard: null,                 // TODO: 盈利榜
  trades:      null                  // TODO: 交易记录
};

window.APP_DATA = {
  "account": {
    "id": "03847",
    "days": 128,
    "wechat": "wxid_8f2k3b",
    "phone": "138 0013 8000"
  },
  "balance": {
    "amount": 12480.5,
    "unit": "USDC"
  },
  "dashboard": {
    "position": "62%",
    "pnl": 248.35,
    "pnlUnit": "USDC",
    "yesterday": 86.2,
    "drawdown": "−12.4%"
  },
  "referral": {
    "code": "7319",
    "link": "bagel.win/r/7319",
    "vip": 3,
    "earnings": 1286.4,
    "members": 12
  },
  "networks": {
    "bsc": {
      "label": "BNB Chain",
      "token": "BEP20",
      "addr": "0x8f2c9d54b7a1e6034c9f0b8d2a61e5c7d94b0a13",
      "fee": 0.5
    },
    "eth": {
      "label": "Ethereum",
      "token": "ERC20",
      "addr": "0x4d1a7c92f83b6e05d21a9c4f7b60e83a5c91d072",
      "fee": 4.5
    }
  },
  "trades": [
    {
      "date": "12-01",
      "time": "09:55",
      "closeTime": "10:00",
      "side": "long",
      "open": 60380.0,
      "close": 60595.5,
      "pnl": 18.6,
      "pnlAmount": 32.33,
      "size": "0.15 BTC"
    },
    {
      "time": "09:50",
      "side": "short",
      "open": 98760.0,
      "close": 98610.5,
      "pnl": 12.2,
      "size": "0.20 BTC"
    },
    {
      "time": "09:45",
      "side": "long",
      "open": 98210.0,
      "close": 98050.5,
      "pnl": -26.4,
      "size": "0.25 BTC"
    },
    {
      "time": "09:40",
      "side": "short",
      "open": 98910.0,
      "close": 98705.5,
      "pnl": 9.7,
      "size": "0.18 BTC"
    },
    {
      "time": "09:35",
      "side": "long",
      "open": 98105.0,
      "close": 98320.5,
      "pnl": 14.1,
      "size": "0.12 BTC"
    }
  ],
  "leaderboard": [
    {
      "id": "04219",
      "amount": 18420.5
    },
    {
      "id": "01933",
      "amount": 9210.8
    },
    {
      "id": "08120",
      "amount": 5870.4
    },
    {
      "id": "03477",
      "amount": 4210.15
    },
    {
      "id": "06512",
      "amount": 3180.6
    }
  ],
  "members": [
    {
      "id": "03910",
      "joined": "11-02",
      "amount": 296.4
    },
    {
      "id": "04127",
      "joined": "11-05",
      "amount": 158.2
    },
    {
      "id": "04288",
      "joined": "11-07",
      "amount": 132.0
    },
    {
      "id": "04035",
      "joined": "11-09",
      "amount": 118.6
    },
    {
      "id": "04361",
      "joined": "11-12",
      "amount": 104.3
    },
    {
      "id": "04402",
      "joined": "11-14",
      "amount": 96.0
    },
    {
      "id": "04518",
      "joined": "11-16",
      "amount": 88.5
    },
    {
      "id": "04256",
      "joined": "11-19",
      "amount": 76.4
    },
    {
      "id": "04390",
      "joined": "11-21",
      "amount": 68.2
    },
    {
      "id": "04477",
      "joined": "11-23",
      "amount": 58.8
    },
    {
      "id": "04503",
      "joined": "11-25",
      "amount": 46.0
    },
    {
      "id": "04566",
      "joined": "11-28",
      "amount": 43.0
    }
  ],
  "quotes": {
    "btc": {
      "price": 58400.0,
      "change": -1.97
    },
    "eth": {
      "price": 1633.66,
      "change": -1.82
    },
    "xau": {
      "price": 3622.24,
      "change": -0.95
    },
    "ndx": {
      "price": 26988.41,
      "change": 0.98
    }
  },
  "signal": ""
};
