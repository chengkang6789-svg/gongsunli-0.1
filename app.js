
  // 锁定缩放：捏合、双击、Ctrl+滚轮一律拦掉
  document.addEventListener('gesturestart', e => e.preventDefault(), {passive:false});
  document.addEventListener('gesturechange', e => e.preventDefault(), {passive:false});
  document.addEventListener('gestureend', e => e.preventDefault(), {passive:false});
  let lastTouch = 0;
  document.addEventListener('touchend', e => {
    const now = Date.now();
    if (now - lastTouch <= 300) e.preventDefault();
    lastTouch = now;
  }, {passive:false});
  window.addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, {passive:false});
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && ['+','-','=','0'].includes(e.key)) e.preventDefault();
  });


  (function(){
    const bar=document.querySelector('.tabbar');
    const pages={0:document.getElementById('p-home'),1:document.getElementById('p-rank'),2:document.getElementById('p-me')};
    let cur=0;
    bar.querySelectorAll('.tab').forEach(t=>{
      t.addEventListener('click',()=>{
        const i=Number(t.dataset.i);
        if (navigator.vibrate) { try { navigator.vibrate(9); } catch (e) {} }
        if(!pages[i]||i===cur) return;          // 还没做的页面不跳
        cur=i;
        bar.style.setProperty('--tx', (i * 100) + '%');
        Object.keys(pages).forEach(k=>{ pages[k].hidden = (Number(k)!==i); });
        window.scrollTo(0,0);
        document.title = i===1 ? '盈利榜' : i===2 ? '个人中心' : '保证金余额';
        document.dispatchEvent(new CustomEvent('pagechange',{detail:i}));
        bar.querySelectorAll('.tab').forEach(x=>{x.classList.remove('active');x.removeAttribute('aria-current');});
        t.classList.add('active');t.setAttribute('aria-current','page');
      });
    });
  })();

  // 推荐好友：链接复制 + 我的成员二级界面
  (function(){
    const LINK='https://'+((window.APP_DATA&&APP_DATA.referral&&APP_DATA.referral.link)||'bagel.win/r/7319');
    const buzz=()=>{ if(navigator.vibrate){ try{ navigator.vibrate(9); }catch(e){} } };
    const copy=async txt=>{
      try{ await navigator.clipboard.writeText(txt); return true; }
      catch(e){
        try{
          const ta=document.createElement('textarea');
          ta.value=txt; ta.setAttribute('readonly','');
          ta.style.cssText='position:fixed;top:-999px;opacity:0';
          document.body.appendChild(ta); ta.select();
          const ok=document.execCommand('copy'); ta.remove(); return ok;
        }catch(e2){ return false; }
      }
    };

    const row=document.getElementById('frLink');
    if(row){
      row.addEventListener('click', async()=>{
        buzz();
        if(!await copy(LINK)) return;
        row.classList.add('done');
        setTimeout(()=>row.classList.remove('done'), 1300);
      });
    }

    /* ---- 二级页：统一的开合动画 ---- */
    const memPage=document.getElementById('memPage');
    const payPage=document.getElementById('payPage');
    const hostHome=document.getElementById('p-home');
    const hostMe=document.getElementById('p-me');
    const tile=document.getElementById('frMembers');
    const memAnim={anim:null}, payAnim={anim:null};
    let inTimer=0;

    const lock=()=>{ document.body.style.overflow='hidden'; };
    const unlock=()=>{ document.body.style.overflow=''; };
    const dim=document.getElementById('dim');
    let dimTimer=0;
    const hostDim=()=>{
      if(!dim) return;
      clearTimeout(dimTimer);
      dim.classList.add('on');
      // 兜底：过渡没跑起来时直接给到位，避免“有页面、没压暗”
      dimTimer=setTimeout(()=>{
        if(!dim.classList.contains('on')) return;
        if(parseFloat(getComputedStyle(dim).opacity) < .95){
          dim.style.transition='none';
          dim.style.opacity='1';
        }
      }, 450);
    };
    const hostRelease=()=>{
      if(!dim) return;
      clearTimeout(dimTimer);
      dim.classList.remove('on');
      if(dim.style.opacity){
        dim.style.transition='none';
        dim.style.opacity='';
        void dim.offsetHeight;
        dim.style.transition='';
      }
    };

    const fadeIn=(el, slot)=>{
      if(slot.anim){ try{ slot.anim.cancel(); }catch(e){} slot.anim=null; }
      el.hidden=false;
      slot.anim=el.animate(
        [{opacity:0}, {opacity:1}],
        {duration:270, easing:'cubic-bezier(.25,.1,.25,1)', fill:'backwards'}
      );
      // 兜底：动画若没跑起来，就把动画摘掉，页面按静态样式显示，绝不会停在透明状态
      const mine=slot.anim;
      setTimeout(()=>{
        if(slot.anim!==mine) return;
        try{ mine.cancel(); }catch(e){}
        slot.anim=null;
      }, 900);
      return slot.anim;
    };

    const fadeOut=(el, slot)=>{
      if(slot.anim){ try{ slot.anim.cancel(); }catch(e){} }
      const a=el.animate(
        [{opacity:1}, {opacity:0}],
        {duration:200, easing:'cubic-bezier(.4,0,1,1)', fill:'forwards'}
      );
      slot.anim=a;
      let done=false;
      const finish=()=>{
        if(done) return;
        done=true;
        el.hidden=true;
        el.classList.remove('in','noanim');
        try{ a.cancel(); }catch(e){}
        slot.anim=null;
      };
      if(a.finished) a.finished.then(finish).catch(()=>{});
      setTimeout(finish, 300);          // 兜底
    };

    /* ---- 我的成员 ---- */
    const openMem=()=>{
      if(!memPage) return;
      clearTimeout(inTimer);
      memPage.classList.remove('in');
      fadeIn(memPage, memAnim);
      hostDim(hostMe);
      lock();
      inTimer=setTimeout(()=>memPage.classList.add('in'), 185);
      // 保底：若动画因为环境原因没跑，1.2s 后直接把内容显示出来
      setTimeout(()=>{
        if(memPage.hidden) return;
        const first=memPage.querySelector('.mem-row');
        if(first && parseFloat(getComputedStyle(first).opacity) < .9) memPage.classList.add('noanim');
      }, 1600);
    };
    const closeMem=()=>{
      if(!memPage || memPage.hidden) return;
      clearTimeout(inTimer);
      fadeOut(memPage, memAnim);
      hostRelease();
      unlock();
    };
    if(tile) tile.addEventListener('click', ()=>{ buzz(); openMem(); });
    const memBack=document.getElementById('memBack');
    if(memBack) memBack.addEventListener('click', ()=>{ buzz(); closeMem(); });

    /* ---- 充值 / 提现 ---- */
    const paySeg=[...document.querySelectorAll('.pay-seg-b')];
    const payNets=[...document.querySelectorAll('.pay-net')];
    const depCard=document.getElementById('depCard');
    const wdCard=document.getElementById('wdCard');
    const depAddr=document.getElementById('depAddr');
    const depNetName=document.getElementById('depNetName');
    const depCopy=document.getElementById('depCopy');
    const wdAddr=document.getElementById('wdAddr');
    const wdAmt=document.getElementById('wdAmt');
    const wdMax=document.getElementById('wdMax');
    const wdFee=document.getElementById('wdFee');
    const wdNet=document.getElementById('wdNet');
    const wdSubmit=document.getElementById('wdSubmit');
    // 网络与手续费都从 data.js 取，换成真实配置只改那一份
    const netOf=k=>((window.APP_DATA&&APP_DATA.networks&&APP_DATA.networks[k])||{});
    let payNet='bsc', payMode='deposit';

    const payWhichCard=()=> (depCard && depCard.hidden ? wdCard : depCard);
    const money=n=>n.toFixed(2);

    const syncWithdraw=()=>{
      const fee=Number(netOf(payNet).fee)||0;
      const val=parseFloat(wdAmt.value)||0;
      wdFee.textContent=money(fee);
      wdNet.textContent=money(Math.max(0, val-fee));
      const ok = wdAddr.value.replace(/\s/g,'').length>=20 && val>fee;
      wdSubmit.classList.toggle('off', !ok);
    };

    const setNet=n=>{
      payNet=n;
      payNets.forEach(b=>b.classList.toggle('on', b.dataset.net===n));
      depAddr.textContent=netOf(n).addr||'';
      depNetName.textContent = netOf(n).label||'';
      syncWithdraw();
    };

    const setMode=m=>{
      payMode=m;
      paySeg.forEach(b=>b.classList.toggle('on', b.dataset.mode===m));
      depCard.hidden = m!=='deposit';
      wdCard.hidden = m!=='withdraw';
    };

    const openPay=(m)=>{
      if(!payPage) return;
      setMode(m);
      setNet(payNet);
      payPage.classList.remove('in','noanim');
      fadeIn(payPage, payAnim);
      hostDim(hostHome);
      lock();
      setTimeout(()=>{ if(!payPage.hidden) payPage.classList.add('in'); }, 80);
      setTimeout(()=>{
        if(payPage.hidden) return;
        if(parseFloat(getComputedStyle(payWhichCard()).opacity) < .9) payPage.classList.add('noanim');
      }, 1200);
    };
    const closePay=()=>{
      if(!payPage || payPage.hidden) return;
      payPage.classList.remove('in');
      fadeOut(payPage, payAnim);
      hostRelease();
      unlock();
    };

    document.querySelectorAll('.balance-card .actions .btn').forEach(btn=>{
      btn.addEventListener('click',()=>{
        buzz();
        openPay(btn.classList.contains('primary') ? 'deposit' : 'withdraw', btn);
      });
    });
    paySeg.forEach(b=>b.addEventListener('click',()=>{ buzz(); setMode(b.dataset.mode); }));
    payNets.forEach(b=>b.addEventListener('click',()=>{ buzz(); setNet(b.dataset.net); }));
    wdAmt.addEventListener('input',()=>{
      wdAmt.value=wdAmt.value.replace(/[^0-9.]/g,'').replace(/(\..*)\./g,'$1');
      syncWithdraw();
    });
    wdAddr.addEventListener('input',syncWithdraw);
    wdMax.addEventListener('click',()=>{ buzz(); wdAmt.value=money(Number((window.APP_DATA.balance||{}).amount)||0); syncWithdraw(); });
    depCopy.addEventListener('click', async()=>{
      buzz();
      if(!await copy(netOf(payNet).addr||'')) return;
      const raw=depCopy.textContent;
      depCopy.textContent='已复制';
      setTimeout(()=>{ depCopy.textContent=raw; }, 1300);
    });
    wdSubmit.addEventListener('click', async ()=>{
      buzz();
      const addr=wdAddr.value.trim();
      const amt=parseFloat(wdAmt.value)||0;
      const fee=Number(netOf(payNet).fee)||0;
      const net=Math.max(0, amt-fee);
      if(addr.replace(/\s/g,'').length<20 || amt<=fee) return;
      const raw=wdSubmit.textContent;
      wdSubmit.disabled=true; wdSubmit.textContent='提交中…';
      try{
        await window.APP_LIVE.api('/api/withdraw',{method:'POST',body:JSON.stringify({address:addr,amount:amt,fee:fee,net:net})});
        wdSubmit.textContent='已提交，等待后台审核';
        setTimeout(()=>{ wdSubmit.textContent=raw; wdSubmit.disabled=false; syncWithdraw(); }, 2200);
      }catch(e){
        wdSubmit.textContent=(e.message||'提交失败');
        setTimeout(()=>{ wdSubmit.textContent=raw; wdSubmit.disabled=false; }, 2000);
      }
    });
    const payBack=document.getElementById('payBack');
    if(payBack) payBack.addEventListener('click', ()=>{ buzz(); closePay(); });

    document.addEventListener('keydown', e=>{
      if(e.key!=='Escape') return;
      if(payPage && !payPage.hidden) closePay();
      else closeMem();
    });

    // 右滑返回（成员页）
    if(memPage){
      let x0=null,y0=null;
      memPage.addEventListener('touchstart', e=>{ x0=e.touches[0].clientX; y0=e.touches[0].clientY; }, {passive:true});
      memPage.addEventListener('touchmove', e=>{
        if(x0===null) return;
        const dx=e.touches[0].clientX-x0, dy=Math.abs(e.touches[0].clientY-y0);
        if(dx>90 && dy<60){ x0=null; y0=null; closeMem(); }
      }, {passive:true});
      memPage.addEventListener('touchend', ()=>{ x0=null; y0=null; }, {passive:true});
    }
  })();



  // 实时行情：优先走本地代理 /api/quotes（绕开 CORS），失败直连币安公开行情兜底
  (function(){
    const COLS=['btc','eth','xau','ndx'];
    const els={};
    COLS.forEach(k=>{
      const c=document.querySelector('.qb-row[data-k="'+k+'"]');
      if(c) els[k]={px:c.querySelector('.qb-px'), chg:c.querySelector('.qb-chg'), val:c.querySelector('.qb-val')};
    });
    const last={};
    const fmt=v=>v.toFixed(2);
    const pct=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(2)+'%';

    function apply(k,o){
      if(!o||typeof o.p!=='number'||!isFinite(o.p)) return;
      const e=els[k]; if(!e) return;
      const txt=fmt(o.p);
      if(e.px.textContent!==txt){
        const prev=last[k];
        e.px.textContent=txt;
        if(prev!==undefined&&prev!==o.p){
          const cls=o.p>prev?'tick-up':'tick-down';
          e.px.classList.remove('tick-up','tick-down');
          void e.px.offsetWidth;
          e.px.classList.add(cls);
        }
        last[k]=o.p;
      }
      if(typeof o.c==='number'&&isFinite(o.c)){
        e.chg.textContent=pct(o.c);
        e.chg.classList.toggle('up',o.c>=0);
        e.chg.classList.toggle('down',o.c<0);
      }
    }

    async function viaProxy(){
      const r=await fetch((window.APP_API&&APP_API.quotes||'/api/quotes')+'?_='+Date.now(),{cache:'no-store'});
      if(!r.ok) throw new Error('proxy');
      const d=await r.json();
      if(!d||!d.btc) throw new Error('empty');
      COLS.forEach(k=>apply(k,d[k]));
    }
    async function direct(){
      const r=await fetch('https://data-api.binance.vision/api/v3/ticker/24hr?symbols=%5B%22BTCUSDT%22,%22ETHUSDT%22,%22XAUTUSDT%22%5D',{cache:'no-store'});
      const a=await r.json();
      for(const x of a){
        const k=x.symbol==='BTCUSDT'?'btc':x.symbol==='ETHUSDT'?'eth':x.symbol==='XAUTUSDT'?'xau':null;
        if(k) apply(k,{p:parseFloat(x.lastPrice),c:parseFloat(x.priceChangePercent)});
      }
    }
    async function tick(){
      try{ await viaProxy(); return; }catch(e){}
      try{ await direct(); }catch(e){}
    }
    tick();
    setInterval(tick,3000);
    document.addEventListener('visibilitychange',()=>{ if(!document.hidden) tick(); });
  })();


  // 热门交易员：只显示最新一条，直接放 Telegram 频道原文
  (function(){
    const box=document.getElementById('tr-raw');
    if(!box) return;
    let timer=null, busy=false;

    function compose(it){
      if(it.raw) return it.raw;
      const L=[];
      L.push('👤 实盘交易员: '+(it.trader||''));
      if(it.wr) L.push('📊 量化战绩: 胜率 '+it.wr+'%'+(it.fl?(' · 跟单 '+it.fl+' 人'):''));
      if(it.mk) L.push('🏛 交易市场: '+it.mk);
      if(it.pair) L.push('🪙 交易对: '+it.pair);
      if(it.act) L.push('🔴 信号动作: '+it.act);
      if(it.amt) L.push('💵 成交金额: ~'+it.amt+' USDT');
      if(it.pnl) L.push('📈 平仓收益: '+it.pnl+' USDT');
      return L.join('\n');
    }
    function render(items){
      if(!items||!items.length){ box.textContent='正在等待信号…'; return; }
      const raw=compose(items[0]);
      const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      box.innerHTML=raw.split(String.fromCharCode(10)).map(l=>{
        return '<div class="tr-ln">'+esc(l)+'</div>';
      }).join('');
    }
    async function pull(){
      if(busy) return; busy=true;
      try{
        const r=await fetch((window.APP_API&&APP_API.signals||'/api/signals')+'?_='+Date.now(),{cache:'no-store'});
        if(r.ok){ const d=await r.json(); render(d.items); }
      }catch(e){}
      busy=false;
    }
    function start(){ if(timer) return; pull(); timer=setInterval(pull,60000); }
    function stop(){ if(timer){ clearInterval(timer); timer=null; } }

    document.addEventListener('pagechange',e=>{ e.detail===1?start():stop(); });
    if(!document.getElementById('p-rank').hidden) start();
  })();


/* ==========================================================================
 * 渲染层：把 APP_DATA 铺到界面
 * ========================================================================== */
(function(){
  const $=id=>document.getElementById(id);
  const money=n=>Number(n||0).toFixed(2);
  const signed=(n,d=2)=>(Number(n)>=0?'+':'−')+Math.abs(Number(n||0)).toFixed(d);
  const pct=n=>(Number(n)>=0?'+':'−')+Math.abs(Number(n||0)).toFixed(2)+'%';
  const ICON_UP='<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="7" fill="#1E9E5A"/><path d="M4.15 7.2L6.25 9.2L9.85 4.8" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_DOWN='<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="7" fill="#E0483E"/><path d="M4.55 4.55L9.45 9.45M9.45 4.55L4.55 9.45" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/></svg>';
  const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const setText=(id,v)=>{ const el=$(id); if(el) el.textContent=v; };
  const setHTML=(id,v)=>{ const el=$(id); if(el) el.innerHTML=v; };

  const render={
    balance(d){
      setText('balAmount', money((d.balance||{}).amount));
      setText('balUnit', (d.balance||{}).unit||'USDC');
    },
    account(d){
      const a=d.account||{};
      setText('accountId','Bot-id-'+(a.id||''));
      setText('accId', a.id||'');
      setHTML('accDays', esc(a.days)+'<em>天</em>');
      setText('accWechat', a.wechat?a.wechat:'未绑定');
      setText('accPhone', a.phone?a.phone:'未绑定');
    },
    dashboard(d){
      const x=d.dashboard||{};
      setText('dashPosition', x.position||'');
      const pnl=Number(x.pnl||0);
      const el=$('dashPnl');
      if(el){ el.className='dash-value '+(pnl>=0?'up':'down'); el.innerHTML=signed(pnl)+'<em>'+esc(x.pnlUnit||'')+'</em>'; }
      const y=Number(x.yesterday||0);
      const el2=$('dashYesterday');
      if(el2){ el2.className='dash-value '+(y>=0?'up':'down'); el2.innerHTML=signed(y)+'<em>'+esc(x.pnlUnit||'')+'</em>'; }
      setText('dashDrawdown', x.drawdown||'');
    },
    referral(d){
      const r=d.referral||{};
      setText('frCode', r.code||'');
      setText('frLinkV', r.link||'');
      setText('refVip', 'VIP '+(r.vip==null?'':r.vip));
      setHTML('refEarn', signed(r.earnings)+'<em>USDT</em>');
      setHTML('refMembers', esc(r.members)+'<em>人</em>');
      setText('payAvail', money((d.balance||{}).amount));
    },
    trades(list){
      const box=$('tradeLog'); if(!box) return;
      const t=(list||[])[0];
      if(!t){
        box.innerHTML='<div class="pc-empty">还没有成交记录</div>';
        return;
      }
      const up=Number(t.pnlAmount)>=0, long=t.side==='long';
      const cell=(k,v,cls)=>'<div class="pc-cell"><span>'+k+'</span><b class="'+(cls||'')+'">'+v+'</b></div>';
      const stamp=v=>esc(t.date? t.date+' '+v : v);
      const amt=(up?'+':'−')+Math.abs(Number(t.pnlAmount)||0).toFixed(2);
      box.innerHTML =
        '<div class="pc-head">'
          +'<span class="pc-sym">BTC/USD</span>'
          +'<span class="pc-lev">10x</span>'
          +'<span class="pc-tag '+(long?'long':'short')+'">'+(long?'开多':'开空')+'</span>'
          +'<span class="pc-tag closed">已平仓</span>'
          +'<span class="pc-cap">最新成交记录</span>'
        +'</div>'
        +'<div class="pc-grid">'
          +cell('开仓均价', Number(t.open).toFixed(1))
          +cell('平仓均价', Number(t.close).toFixed(1))
          +cell('盈亏金额', amt, (up?'amt up':'amt down'))
          +cell('仓位', esc(t.size||'—'))
          +cell('下单时间', stamp(t.time))
          +cell('平仓时间', stamp(t.closeTime||'—'))
        +'</div>';
    },
    leaderboard(list){
      const pod=$('rkPodium'), board=$('rkBoard');
      const cls=['first','silver','bronze'];
      if(pod){
        pod.innerHTML=[1,0,2].map(i=>{
          const p=(list||[])[i]; if(!p) return '';
          return '<div class="rk-pod '+cls[i]+'">'
            +'<img class="rk-pod-medal" src="icons/rank-'+(i+1)+'.png" alt="第 '+(i+1)+' 名">'
            +'<span class="rk-pod-id">Bot-id-'+esc(p.id)+'</span>'
            +'<span class="rk-pod-amt">'+signed(p.amount)+'</span>'
            +'</div>';
        }).join('');
      }
      if(board){
        board.innerHTML=(list||[]).slice(3,5).map((p,i)=>(
          '<div class="rk-row">'
          +'<span class="rk-place"><span class="rk-num">'+(i+4)+'</span></span>'
          +'<span class="rk-who"><span class="rk-nm">Bot-id-'+esc(p.id)+'</span></span>'
          +'<span class="rk-val">'+signed(p.amount)+'</span>'
          +'</div>'
        )).join('');
      }
    },
    members(d){
      const list=d.members||[];
      setText('memSum','共 '+(list.length)+' 人 · 按返佣从高到低排列');
      const box=$('memList'); if(!box) return;
      box.innerHTML=list.map((m,i)=>(
        '<div class="mem-row" style="--i:'+i+'">'
        +'<span class="mem-info"><span class="mem-id">Bot-id-'+esc(m.id)+'</span><span class="mem-date">'+esc(m.joined)+' 加入</span></span>'
        +'<span class="mem-amt">'+signed(m.amount)+'<em>USDT</em></span>'
        +'</div>'
      )).join('');
    },
    quotes(d){
      const q=d.quotes||{};
      Object.keys(q).forEach(k=>{
        const col=document.querySelector('.qb-row[data-k="'+k+'"]'); if(!col) return;
        const px=col.querySelector('.qb-px'), chg=col.querySelector('.qb-chg');
        const o=q[k]||{};
        if(px && typeof o.price==='number') px.textContent=o.price.toFixed(2);
        if(chg && typeof o.change==='number'){
          chg.textContent=pct(o.change);
          chg.classList.toggle('up',o.change>=0);
          chg.classList.toggle('down',o.change<0);
        }
      });
    },
    apply(d){
      d=d||window.APP_DATA||{};
      render.balance(d); render.account(d); render.dashboard(d);
      render.referral(d); render.trades(d.trades); render.leaderboard(d.leaderboard);
      render.members(d); render.quotes(d);
      if(d.signal){ const raw=$('tr-raw'); if(raw) raw.textContent=d.signal; }
    }
  };
  window.APP_RENDER=render;
  render.apply(window.APP_DATA);
})();

  /* ==========================================================================
   * 个人中心：资料修改二级页（手机号/微信号/密码，30 天一次）+ 账单页
   * ========================================================================== */
  (function(){
    var $=function(id){ return document.getElementById(id); };
    var dim=document.getElementById('dim');
    var editPage=$('editPage'), billPage=$('billPage');
    var payPage=document.getElementById('payPage');
    if(!editPage) return;
    function lock(v){ document.body.style.overflow=v?'hidden':''; }
    function dimOn(){ if(dim) dim.classList.add('on'); }
    function dimOff(){ if(dim) dim.classList.remove('on'); }
    function fadeIn(el){ el.hidden=false; el.animate([{opacity:0},{opacity:1}],{duration:270,easing:'cubic-bezier(.25,.1,.25,1)'}); }
    function fadeOut(el){
      var a=el.animate([{opacity:1},{opacity:0}],{duration:200,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});
      var done=false, fin=function(){ if(done)return; done=true; el.hidden=true; try{a.cancel();}catch(e){} };
      if(a.finished) a.finished.then(fin).catch(fin); setTimeout(fin,260);
    }
    var FIELD={
      phone:{title:'绑定手机号',label:'手机号',ph:'请输入 11 位手机号',desc:'绑定后可用于接收通知；每 30 天可修改一次。'},
      wechat:{title:'绑定微信号',label:'微信号',ph:'请输入微信号',desc:'每 30 天可修改一次。'},
      password:{title:'修改登录密码',label:'新密码',ph:'至少 6 位',desc:'修改后请用新密码登录；每 30 天可修改一次。'}
    };
    var curField='phone';
    function openEdit(field){
      curField=field;
      var cfg=FIELD[field]||FIELD.phone;
      var a=(window.APP_DATA&&window.APP_DATA.account)||{};
      $('editTitle').textContent=cfg.title;
      $('editLabel').textContent=cfg.label;
      var inp=$('editInput');
      inp.placeholder=cfg.ph;
      inp.type = field==='password'?'password':'text';
      inp.inputMode = field==='phone'?'numeric':'text';
      inp.maxLength = field==='phone'?11:30;
      inp.value = field==='password' ? '' : (field==='phone'?(a.phone||''):(a.wechat||''));
      $('editTip').textContent='';
      $('editDesc').textContent=cfg.desc;
      var save=$('editSave');
      var last=(a.updates&&Number(a.updates[field]))||0, DAY=86400000, left=0;
      if(last && Date.now()-last < 30*DAY) left=Math.max(1,Math.ceil((30*DAY-(Date.now()-last))/DAY));
      if(left>0){ save.disabled=true; save.style.opacity=.5; save.textContent='还需 '+left+' 天可修改'; }
      else { save.disabled=false; save.style.opacity=''; save.textContent='保存'; }
      fadeIn(editPage); dimOn(); lock(true);
    }
    function closeEdit(){ fadeOut(editPage); if(!(payPage&&!payPage.hidden)){ dimOff(); lock(false); } }
    $('editSave').onclick=async function(){
      var val=$('editInput').value, tip=$('editTip'); tip.textContent=''; tip.style.color='#E0483E';
      if(curField==='phone' && !/^1[3-9]\d{9}$/.test(val.replace(/\s/g,''))){ tip.textContent='请输入正确的 11 位手机号'; return; }
      if(curField==='wechat' && !val.trim()){ tip.textContent='请输入微信号'; return; }
      if(curField==='password' && val.length<6){ tip.textContent='密码至少 6 位'; return; }
      var raw=this.textContent; this.disabled=true; this.textContent='保存中…';
      try{
        var d=await window.APP_LIVE.api('/api/profile/update',{method:'POST',body:JSON.stringify({field:curField,value:val})});
        var u=(d&&d.user)||{};
        var acc=window.APP_DATA.account=window.APP_DATA.account||{};
        acc.phone=u.phone||''; acc.wechat=u.wechat||''; acc.updates=u.updates||acc.updates||{};
        if(window.APP_RENDER) window.APP_RENDER.account(window.APP_DATA);
        tip.style.color='#1E9E5A'; tip.textContent='已保存';
        setTimeout(closeEdit,650);
      }catch(e){ tip.style.color='#E0483E'; tip.textContent=e.message||'保存失败'; this.disabled=false; this.textContent=raw; }
    };
    $('editBack').onclick=closeEdit;

    function openBill(){
      var box=$('billList'); box.innerHTML='<div class="mem-row"><span class="mem-info"><span class="mem-date">加载中…</span></span></div>';
      billPage.classList.remove('in');
      fadeIn(billPage); dimOn(); lock(true);
      window.APP_LIVE.api('/api/ledger').then(function(d){
        var list=(d.ledger||[]);
        $('billSum').textContent='余额 '+Number(d.balance||0).toFixed(2)+' USDC · 共 '+list.length+' 条';
        if(!list.length){ box.innerHTML='<div class="mem-row"><span class="mem-info"><span class="mem-date">暂无账单</span></span></div>'; }
        else {
          var tn={deposit:'充值',withdraw:'提现',admin_adjust:'调整',init:'开户'};
          box.innerHTML=list.map(function(e,i){
            var up=Number(e.amount)>=0;
            var name=e.note||tn[e.type]||'变动';
            var dt=new Date(e.createdAt);
            var ds=(dt.getMonth()+1)+'-'+dt.getDate()+' '+('0'+dt.getHours()).slice(-2)+':'+('0'+dt.getMinutes()).slice(-2);
            var esc=function(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
            return '<div class="mem-row" style="--i:'+i+'"><span class="mem-info"><span class="mem-id">'+esc(name)+'</span><span class="mem-date">'+ds+'</span></span><span class="mem-amt" style="color:'+(up?'#1E9E5A':'#E0483E')+'">'+(up?'+':'−')+Math.abs(Number(e.amount)).toFixed(2)+'</span></div>';
          }).join('');
        }
        void box.offsetHeight; billPage.classList.add('in');
      }).catch(function(){ box.innerHTML='<div class="mem-row"><span class="mem-info"><span class="mem-date">加载失败</span></span></div>'; billPage.classList.add('in'); });
    }
    function closeBill(){ billPage.classList.remove('in'); fadeOut(billPage); if(!(payPage&&!payPage.hidden)){ dimOff(); lock(false); } }
    var pb=$('payBill'); if(pb) pb.onclick=function(){ openBill(); };
    var bb=$('billBack'); if(bb) bb.onclick=closeBill;

    var rp=$('rowPhone'), rw=$('rowWechat'), rpw=$('rowPw');
    if(rp) rp.onclick=function(){ openEdit('phone'); };
    if(rw) rw.onclick=function(){ openEdit('wechat'); };
    if(rpw) rpw.onclick=function(){ openEdit('password'); };
    document.addEventListener('keydown',function(e){
      if(e.key!=='Escape') return;
      if(editPage && !editPage.hidden) closeEdit();
      else if(billPage && !billPage.hidden) closeBill();
    });
  })();
