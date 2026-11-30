const http=require('http'),fs=require('fs'),path=require('path'),https=require('https');
const root=__dirname;
const types={'.html':'text/html; charset=utf-8','.png':'image/png','.ttf':'font/ttf','.svg':'image/svg+xml','.json':'application/json','.css':'text/css','.js':'text/javascript'};
const UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

function get(url,hdr,ms){
  return new Promise((res,rej)=>{
    const req=https.get(url,{headers:Object.assign({'user-agent':UA,'accept':'application/json, text/plain, */*'},hdr||{})},r=>{
      let d='';r.setEncoding('utf8');r.on('data',c=>d+=c);r.on('end',()=>res({status:r.statusCode,body:d}));
    });
    req.on('error',rej);
    req.setTimeout(ms||4500,()=>req.destroy(new Error('timeout')));
  });
}
function postJSON(url,obj,ms){
  return new Promise((res,rej)=>{
    const body=JSON.stringify(obj);
    const req=https.request(url,{method:'POST',headers:{'content-type':'application/json','content-length':Buffer.byteLength(body),'user-agent':UA}},r=>{
      let d='';r.setEncoding('utf8');r.on('data',c=>d+=c);r.on('end',()=>res(d));
    });
    req.on('error',rej);
    req.setTimeout(ms||6000,()=>req.destroy(new Error('timeout')));
    req.end(body);
  });
}
const num=s=>{const v=parseFloat(String(s).replace(/[^0-9.\-]/g,''));return isFinite(v)?v:null;};

/* ================= 行情 ================= */
async function buildQuotes(){
  const out={};let gold=null;
  await Promise.all([
    get('https://data-api.binance.vision/api/v3/ticker/24hr?symbols=%5B%22BTCUSDT%22,%22ETHUSDT%22,%22XAUTUSDT%22%5D')
      .then(r=>{const a=JSON.parse(r.body);for(const x of a){
        const k=x.symbol==='BTCUSDT'?'btc':x.symbol==='ETHUSDT'?'eth':x.symbol==='XAUTUSDT'?'xau':null;
        if(k){const p=num(x.lastPrice),c=num(x.priceChangePercent);if(p!==null)out[k]={p,c};}
      }}).catch(()=>{}),
    get('https://api.nasdaq.com/api/quote/NDX/info?assetclass=index')
      .then(r=>{const j=JSON.parse(r.body),d=j&&j.data&&j.data.primaryData;if(d){
        const p=num(d.lastSalePrice),c=num(d.percentageChange);if(p!==null)out.ndx={p,c,ts:d.lastTradeTimestamp||''};
      }}).catch(()=>{}),
    get('https://fapi.binance.com/fapi/v1/ticker/24hr?symbol=XAUUSDT',null,1200)
      .then(r=>{const x=JSON.parse(r.body);const p=num(x.lastPrice),c=num(x.priceChangePercent);
        if(p!==null)gold={p,c,src:'XAUUSDT'};}).catch(()=>{})
  ]);
  if(gold) out.xau=gold;
  out.at=Date.now();
  return out;
}
let quoteSnap=null,quoteBusy=false;
async function quoteRefresh(){
  if(quoteBusy) return; quoteBusy=true;
  try{ const d=await buildQuotes(); if(d&&Object.keys(d).length>1) quoteSnap=d; }catch(e){}
  quoteBusy=false;
}
quoteRefresh();
(async function(){ for(;;){ await quoteRefresh(); await new Promise(r=>setTimeout(r,1500)); } })();



/* ================= 热门交易员信号（Telegram 公开频道网页预览） ================= */
const TG_URL='https://t.me/s/AlphaRadarSignalX';
const SIG_SEED=[
 {id:'AlphaRadarSignalX/1529',iso:'2026-11-30T17:26:59+00:00',t:1796059619000,trader:'别墅靠大海了',star:0,pair:'UNI-USDT-SWAP',act:'开空',mk:'OKX',amt:18032.2,pnl:'',wr:'57.8',fl:'129'},
 {id:'AlphaRadarSignalX/1528',iso:'2026-11-30T17:26:25+00:00',t:1796059585000,trader:'富一次就足够',star:1,pair:'BTWUSDT',act:'卖出',mk:'Binance',amt:1564.6,pnl:'+114.69',wr:'39.6',fl:'498'},
 {id:'AlphaRadarSignalX/1527',iso:'2026-11-30T17:23:55+00:00',t:1796059435000,trader:'金木爱交易',star:1,pair:'ETHUSDT',act:'开空',mk:'Binance',amt:164604.3,pnl:'',wr:'71.9',fl:'581'},
 {id:'AlphaRadarSignalX/1526',iso:'2026-11-30T17:21:08+00:00',t:1796059268000,trader:'1004\ucc9c\uc0ac',star:0,pair:'ANTUSDT',act:'开空',mk:'Binance',amt:103100.8,pnl:'',wr:'77.6',fl:'1'}
];
let sigSnap={items:SIG_SEED,at:Date.now(),live:false}, sigBusy=false;

function decodeEnt(x){
  return x
    .split('&#39;').join("'").split('&#039;').join("'")
    .split('&quot;').join('"')
    .split('&lt;').join('<')
    .split('&gt;').join('>')
    .split('&amp;').join('&')
    .split('&#036;').join(String.fromCharCode(36));
}

// 去掉频道原文里重复的抬头、分隔线和落款（卡片自身已有标题与来源）
function tidyRaw(txt){
  const NL=String.fromCharCode(10);
  const out=[];
  for(const line of String(txt).split(NL)){
    const l=line.trim();
    if(!l) continue;
    if(/AlphaRadar/.test(l) && /^[\u26a1\ud83c\udf1f]/.test(l)) continue;
    if(/^[\u2500\u2014\u2013-]{6,}$/.test(l)) continue;
    if(/AlphaRadar/.test(l) && /^\ud83e\udd16/.test(l)) continue;
    out.push(l);
  }
  return out.join(NL);
}

function parseTG(html){
  const out=[];
  for(const p of html.split('tgme_widget_message_wrap').slice(1)){
    const id=(p.match(/data-post="([^"]+)"/)||[])[1]||'';
    const iso=(p.match(/datetime="([^"]+)"/)||[])[1]||'';
    let txt=(p.match(/class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/)||[])[1]||'';
    if(!txt) continue;
    txt=decodeEnt(txt.replace(/<br\s*\/?>/g,'\n').replace(/<[^>]+>/g,''));
    if(txt.indexOf('信号动作')<0) continue;
    const g=re=>{const m=txt.match(re);return m?m[1].trim():'';};
    out.push({
      id, iso, raw:tidyRaw(txt), t: iso?Date.parse(iso):0,
      trader:g(/实盘交易员[:：]\s*([^\n\[]+)/),
      star:/明星交易员/.test(txt)?1:0,
      pair:g(/交易对[:：]\s*(\S+)/),
      act:g(/信号动作[:：]\s*(\S+)/),
      mk:g(/交易市场[:：]\s*([A-Za-z]+)/),
      amt:parseFloat((g(/成交金额[:：]\s*~?\s*([\d.,]+)/)||'0').replace(/,/g,''))||0,
      pnl:(g(/平仓收益[:：]\s*([+\-]?[\d.,]+)/)||'').replace(/,/g,''),
      wr:g(/胜率\s*([\d.]+)%/),
      fl:g(/跟单\s*(\d+)\s*人/)
    });
  }
  return out.filter(x=>x.trader||x.pair).sort((a,b)=>b.t-a.t);
}
async function sigRefresh(){
  if(sigBusy) return; sigBusy=true;
  for(let i=0;i<2;i++){
    try{
      const r=await get(TG_URL,{'accept-language':'zh-CN,zh;q=0.9'},12000);
      if(r.status===200){
        const items=parseTG(r.body);
        if(items.length){ sigSnap={items,at:Date.now(),live:true}; break; }
      }
    }catch(e){}
    await new Promise(r=>setTimeout(r,1500));
  }
  sigBusy=false;
}
sigRefresh();
setInterval(sigRefresh,60000);

/* ================= HTTP ================= */
const json=(res,o)=>{res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Cache-Control':'no-store'});res.end(JSON.stringify(o));};

http.createServer((req,res)=>{
  const p=decodeURIComponent(req.url.split('?')[0]);

  if(p==='/api/quotes'){
    (quoteSnap?Promise.resolve():quoteRefresh()).then(()=>json(res,quoteSnap||{})).catch(()=>{res.writeHead(502);res.end('{}');});
    return;
  }
  if(p==='/api/signals'){
    (sigSnap.live?Promise.resolve():sigRefresh()).then(()=>json(res,sigSnap)).catch(()=>{res.writeHead(502);res.end('{}');});
    return;
  }

  const rel=p==='/'?'/index.html':p;
  const f=path.join(root,rel);
  if(!f.startsWith(root)){res.writeHead(403);return res.end('no');}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end('404 '+rel);}
    res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Access-Control-Allow-Origin':'*','Cache-Control':'no-store'});
    res.end(b);
  });
}).listen(8901,'127.0.0.1',()=>console.log('listening 8901'));
