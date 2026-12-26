// VIX 頁。HTML 由 "Stocks pages/build.py" 製作，數據 vix-data.js 由 update_stocks.py 每日更新。
const D=window.VIX,BUY=30,MORE=40,SELL=14,START=10000,$=id=>document.getElementById(id);
const VC='#2b5db0',SC='#56657d',UP='#1f7a4d',DOWN='#b23b3b',AMBER='#a85408';
const pct=(v,d=1)=>(v>=0?'+':'')+v.toFixed(d)+'%',tone=v=>v>=0?'up':'down',usd=v=>'US$'+Math.round(v).toLocaleString('en-US');
// The rule. A signal is only known after the close, so trades use the next day's close.
// Each round puts half of the money in above BUY, the other half in above MORE.
// Starts with cash on day `from`. curve[0] is that day.
function simulate({dates:d,vix:v,spy:s},from=0){
 let cash=START,units=0,r=null,held=0;const rounds=[],curve=[];
 for(let i=from;i<d.length;i++){
  if(r&&r.b1===i){units+=r.lot/s[i];cash-=r.lot;r.cost+=r.lot}
  if(r&&r.b2===i){units+=r.lot/s[i];cash-=r.lot;r.cost+=r.lot}
  if(r&&r.out===i){cash+=units*s[i];r.ret=(units*s[i]/r.cost-1)*100;units=0;r=null}
  if(r&&units){held++;r.ret=(units*s[i]/r.cost-1)*100;r.low=Math.min(r.low,r.ret);r.end=i}
  curve.push(cash+units*s[i]);
  if(!r&&v[i]>BUY){r={s1:i,b1:i+1,lot:curve[i-from]/2,cost:0,low:0};rounds.push(r)}
  if(r&&r.out==null){
   if(r.b2==null&&v[i]>MORE){r.s2=i;r.b2=i+1}
   if(v[i]<=SELL){r.s3=i;r.out=i+1}
  }
 }
 return{rounds,curve,held:held/(d.length-from)};
}
function status(){
 const e=$('status'),hk=new Date(D.updated).toLocaleString('zh-HK',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}),late=Date.now()-new Date(D.updated)>48*36e5;
 e.className='status'+(late?' warn':'');e.textContent=late?`注意：數據已超過兩天未能更新。最後成功更新：${hk}（香港時間）。以下可能不是最新狀態。`:`最後更新：${hk}（香港時間）`;
}
function now(){
 const n=D.dates.length-1,demo=+new URLSearchParams(location.search).get('demo')||0,x=demo||D.vix[n],was=D.vix[n-1],r=ALL.rounds[ALL.rounds.length-1],open=r&&(r.out==null||r.out>n);
 let state,cls='n',text;
 if(x>MORE){state='加碼區';cls='d';text='VIX 收盤高於40。按規則，應買入第二批。'}
 else if(x>BUY){state='買入區';cls='d';text='VIX 收盤高於30。按規則，應買入第一批；如果之後突破40便加碼。'}
 else if(x<=SELL){state='賣出區';cls='g';text='VIX 收盤跌至14或以下。按規則，如有持倉便全部賣出；沒有持倉則等待下次突破30。'}
 else if(open){state='持有中';text=`${D.dates[r.s1]} VIX 收盤突破30，已買入第一批${r.s2!=null?`，${D.dates[r.s2]} 突破40後已加碼`:''}。現在要等跌至14才賣出，還差 ${(x-SELL).toFixed(2)} 點${r.s2==null?'；如果突破40便加碼':''}。`}
 else{state='等待時機';text=`目前沒有持倉，要等 VIX 收盤突破30才買入，還差 ${(BUY-x).toFixed(2)} 點。`}
 const at=v=>Math.min(100,Math.max(0,(v-5)/50*100));
 $('now').innerHTML=`${demo?'<p class="demo">示範畫面：假設 VIX 收盤為 '+x.toFixed(2)+'，並非真實數據。<a href="vix.html">返回真實數據</a></p>':''}
 <div class="vnow${x>BUY?' hot':''}"><div><div class="state ${cls}">${state}</div><div class="gap">${x.toFixed(2)}</div><p>${demo?'示範數字':`VIX 收盤 · ${D.dates[n]} · 較前一日 ${x>=was?'上升':'下跌'} ${Math.abs(x-was).toFixed(2)}`}</p><p class="say">${text}</p>
 <div class="scale" role="img" aria-label="VIX ${x.toFixed(2)}，賣出水平14，買入水平30，加碼水平40"><i style="left:0;width:${at(14)}%;background:#cfe8da"></i><i style="left:${at(14)}%;width:${at(30)-at(14)}%;background:#e6ebf2"></i><i style="left:${at(30)}%;width:${at(40)-at(30)}%;background:#f6d9c0"></i><i style="left:${at(40)}%;right:0;background:#f0bcbc"></i>${[[14,'賣出'],[30,'買入'],[40,'加碼']].map(([v,t])=>`<span style="left:${at(v)}%">${v}<br>${t}</span>`).join('')}<b style="left:${at(x)}%"></b></div></div>
 ${x>BUY?'<figure><img src="vix-meme.svg" width="640" height="400" alt="香港電視劇《大時代》式場面：股市大跌，人人驚慌，西裝男子淡定地說「只是技術調整，不用怕」"></figure>':''}</div>`;
}
function result(){
 const c=T.curve,s=D.spy.slice(FROM),n=c.length-1,end=D.dates.length-1,yrs=(new Date(D.dates[end])-new Date(D.dates[FROM]))/(365.25*864e5),hold=START*s[n]/s[0],yr=v=>((v/START)**(1/yrs)-1)*100;
 const dd=a=>{let p=0,m=0;for(const x of a){p=Math.max(p,x);m=Math.min(m,x/p-1)}return m*100},done=T.rounds.filter(r=>r.out<=end),win=done.filter(r=>r.ret>0).length;
 $('result').innerHTML=`<h2 class="grp">如果一直跟隨這套規則，結果會如何？</h2><div class="seg from" role="group" aria-label="由哪一年開始計算"><span>起始年份</span>${YEARS.map(y=>`<button data-y="${y}" aria-pressed="${y===YEAR}">${y}</button>`).join('')}</div><p class="gnote">假設 ${D.dates[FROM]} 有 ${usd(START)}，買賣標普500 ETF（SPY）。每次 VIX 收盤突破30便以一半資金買入，突破40再投入另一半，跌至14便全部賣出。訊號在收盤後才確定，因此按下一個交易日的收盤價成交。計入股息再投資，未計交易費用、稅項及現金利息。</p>
 <div class="sum"><div><small>已完成的買賣</small><b>${done.length} 次</b><span>${win} 次獲利</span></div><div><small>按 VIX 規則</small><b>${usd(c[n])}</b><span>平均每年 ${pct(yr(c[n]))}，最大跌幅 ${dd(c).toFixed(0)}%</span></div><div><small>一直持有 SPY</small><b>${usd(hold)}</b><span>平均每年 ${pct(yr(hold))}，最大跌幅 ${dd(s).toFixed(0)}%</span></div><div><small>持倉時間佔比</small><b>${(T.held*100).toFixed(0)}%</b><span>其餘時間持有現金</span></div></div>
 <p class="lead">${win===done.length?'每次完成的買賣都獲利':`${done.length}次之中有${win}次獲利`}，但整體結果${c[n]<hold?`<b>${c[n]<hold/2?'遠遠不及':'仍然不及'}一直持有</b>。`+'原因是等待 VIX 突破30可能要好幾年，期間資金沒有參與升市；買入第一批之後，股市也可能再大跌。':'優於一直持有。'}${YEAR>2008?`由${YEAR}年開始計算，便沒有計入2008年金融海嘯；那次按規則買入的持倉，帳面最多虧損四成半，因此結果會較好看。`:''}</p>`;
 const last=end;
 $('rounds').innerHTML=`<h2 class="grp">每次買賣紀錄</h2><p class="gnote">日期為 VIX 收盤發出訊號當日，報酬按下一個交易日的收盤價計算。「最大虧損」是持倉期間的帳面最大虧損。點選日期可在圖表查看該次買賣。</p><div class="etab"><table><thead><tr><th>突破30<br>買入</th><th>突破40<br>加碼</th><th>跌至14<br>賣出</th><th>持有</th><th>最大<br>虧損</th><th>報酬</th></tr></thead><tbody>${T.rounds.map((r,k)=>[r,k]).reverse().map(([r,k])=>{
  const days=r.b1>last?0:Math.round((new Date(D.dates[Math.min(last,r.out??last)])-new Date(D.dates[r.b1]))/864e5);
  return `<tr><td><button class="lnk" data-k="${k}">${dt(r.s1)}</button></td><td>${r.s2!=null?dt(r.s2):'–'}</td><td>${r.s3!=null?dt(r.s3):'持有中'}</td><td>${days>=730?(days/365.25).toFixed(1)+'年':days+'天'}</td><td>${r.low<-.05?r.low.toFixed(1)+'%':'–'}</td><td class="${r.ret==null?'':tone(r.ret)}">${r.ret==null?'未成交':pct(r.ret)}</td></tr>`}).join('')}</tbody></table></div>`;
}
// Today's figures inside the cards about common uses of VIX.
function today(){
 const n=D.dates.length-1,x=D.vix[n],a=D.term.VIX9D,b=D.term.VIX3M,year=D.vix.slice(-252),low=year.filter(v=>v<x).length;
 if(a&&b)$('term').innerHTML=`<b>目前：</b>VIX9D ${a.toFixed(2)}、VIX ${x.toFixed(2)}、VIX3M ${b.toFixed(2)}，${a>x?'短期恐慌高於長期。':x<b?'次序正常。':'VIX 高於 VIX3M，次序不正常。'}`;
 $('cheap').textContent=`最近252個交易日之中，有${low}天的 VIX 低於目前的 ${x.toFixed(2)}。`;
}
const dt=i=>`<span class="dt"><span>${D.dates[i].slice(0,2)}</span>${D.dates[i].slice(2)}</span>`;   // phones hide the century
let win=[0,0];
function ticks(lo,hi,n){const raw=(hi-lo)/n,m=10**Math.floor(Math.log10(raw)),st=[1,2,2.5,5,10].find(k=>k*m>=raw)*m,o=[];for(let v=Math.ceil(lo/st)*st;v<=hi;v+=st)o.push(+v.toFixed(6));return o}
function logTicks(lo,hi){const o=[];for(let k=Math.floor(Math.log10(lo));10**k<=hi;k++)for(const m of[1,2,5]){const v=m*10**k;if(v>=lo&&v<=hi)o.push(v)}return o.length<3?ticks(lo,hi,4):o}
function draw(){
 const[i0,i1]=win,n=i1-i0+1,box=$('vplot'),W=Math.max(240,box.clientWidth),RW=44,H1=210,Y0=246,H2=150,X=i=>(i-i0)/(n-1)*(W-RW);
 const top=Math.max(45,...D.vix.slice(i0,i1+1))*1.06,Y=v=>H1-(v-5)/(top-5)*H1,ss=D.spy.slice(i0,i1+1);
 const long=n>1300,L=long?Math.log:x=>x;let lo=L(Math.min(...ss)),hi=L(Math.max(...ss));const p=(hi-lo)*.08;lo-=p;hi+=p;const S=v=>Y0+H2-(L(v)-lo)/(hi-lo)*H2;
 // On long periods keep each pixel's highest and lowest day, so that no spike is lost.
 const path=(a,y)=>{const step=Math.max(1,Math.floor(n/W/1.5)),o=[];for(let i=i0;i<=i1;i+=step){let a1=i,a2=i;for(let j=i;j<Math.min(i+step,i1+1);j++){if(a[j]>a[a1])a1=j;if(a[j]<a[a2])a2=j}for(const j of a1===a2?[a1]:a1<a2?[a1,a2]:[a2,a1])o.push(X(j).toFixed(1)+' '+y(a[j]).toFixed(1))}return 'M'+o.join('L')};
 const inside=i=>i!=null&&i>=i0&&i<=i1,last=D.dates.length-1;
 const bands=T.rounds.map(r=>{const a=Math.max(i0,r.b1),b=Math.min(i1,r.out??last);return a<b?`<rect x="${X(a)}" y="0" width="${X(b)-X(a)}" height="${Y0+H2}" fill="#2b5db0" opacity=".07"/>`:''}).join('');
 const lines=[[SELL,UP,'賣'],[BUY,AMBER,'買'],[MORE,DOWN,'加']].map(([v,c])=>`<line x1="0" x2="${W-RW}" y1="${Y(v)}" y2="${Y(v)}" stroke="${c}" stroke-dasharray="5 4"/><text x="${W-RW+6}" y="${Y(v)+4}" style="font-weight:600">${v}</text>`).join('');
 const more=ticks(MORE+8,top,2).map(v=>`<text x="${W-RW+6}" y="${Y(v)+4}">${v}</text>`).join('');
 // Markers sit on the SPY line, where the trades happen.
 let lastX=-99,up=0,most=0;
 const marks=T.rounds.flatMap(r=>[[r.b1,'買',AMBER],[r.b2,'加',DOWN],[r.out,'賣',UP]]).filter(m=>inside(m[0])).map(([i,t,c])=>{const x=Math.min(W-RW-9,Math.max(9,X(i)));up=x-lastX<19?up+1:0;most=Math.max(most,up);lastX=x;const y=S(D.spy[i]),cy=Math.max(Y0-8,y-20)-up*19;return [`<line x1="${x}" x2="${x}" y1="${cy+9}" y2="${y}" stroke="${c}"/>`,`<circle cx="${x}" cy="${cy}" r="9.5" fill="${c}" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${cy+4}" text-anchor="middle" style="fill:#fff;font-weight:600">${t}</text>`,`<circle cx="${x}" cy="${y}" r="4.5" fill="${c}" stroke="#fff" stroke-width="1.5"/>`]});
 const nx=W<420?3:5,xt=[...Array(nx)].map((_,k)=>{const i=Math.round(i0+(n-1)*k/(nx-1));return `<text x="${X(i)}" y="${Y0+H2+18}" text-anchor="${k?k===nx-1?'end':'middle':'start'}">${D.dates[i].slice(0,7)}</text>`}).join('');
 const grid=(long?logTicks(Math.exp(lo),Math.exp(hi)):ticks(lo,hi,3)).map(v=>`<line x1="0" x2="${W-RW}" y1="${S(v)}" y2="${S(v)}" stroke="#e6ebf2"/><text x="${W-RW+6}" y="${S(v)+4}">${v}</text>`).join('');
 box.innerHTML=`<svg width="${W}" height="${Y0+H2+32}" viewBox="0 -8 ${W} ${Y0+H2+32}" aria-hidden="true">${bands}${lines}${more}<path d="${path(D.vix,Y)}" fill="none" stroke="${VC}" stroke-width="1.5" stroke-linejoin="round"/>${grid}<path d="${path(D.spy,S)}" fill="none" stroke="${SC}" stroke-width="1.75" stroke-linejoin="round"/>${most>1?marks.map(m=>m[2]).join(''):marks.map(m=>m[0]).join('')+marks.map(m=>m[1]).join('')}${xt}<g visibility="hidden"><line y1="0" y2="${Y0+H2}" stroke="#56657d" stroke-dasharray="3 3"/></g></svg>`;
 const hair=box.querySelector('g');let at=i1;
 const read=(i,on)=>{at=i;hair.setAttribute('visibility',on?'visible':'hidden');hair.firstChild.setAttribute('x1',X(i));hair.firstChild.setAttribute('x2',X(i));$('vkey').innerHTML=`<span class="day">${D.dates[i]}${i===last?'（最新）':''}</span><span><i style="border-color:${VC}"></i>VIX 收盤 <b>${D.vix[i].toFixed(2)}</b></span><span><i style="border-color:${SC}"></i>SPY 調整後收盤價 <b>${D.spy[i].toFixed(2)}</b></span><span><i class="hold"></i>持倉期間</span>${[['買入',AMBER],['加碼',DOWN],['賣出',UP]].map(([t,c])=>`<span><i class="dot" style="background:${c}"></i>${t}</span>`).join('')}`};
 read(i1,false);
 box.onpointermove=box.onpointerdown=e=>read(Math.min(i1,Math.max(i0,Math.round(i0+(e.clientX-box.getBoundingClientRect().left)/(W-RW)*(n-1)))),true);
 box.onpointerleave=()=>read(i1,false);
 box.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();read(Math.min(i1,Math.max(i0,at+d*(e.shiftKey?20:1))),true)}};
}
function period(v){const last=D.dates.length-1;SPAN=v;win=[Math.max(FROM,last-v+1),last];document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===v));draw()}
let T,ALL,FROM=0,YEAR=1993,SPAN=2520;
const YEARS=[1993,2010,2015,2020];
function start(y){YEAR=y;FROM=D.dates.findIndex(d=>d>=y+'-01-01');T=simulate(D,FROM);result()}
if(D){
 ALL=simulate(D);start(1993);status();now();today();
 $('result').onclick=e=>{const y=e.target.dataset.y;if(!y)return;start(+y);period(SPAN);document.querySelector(`[data-y="${y}"]`).focus()};
 document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>period(+b.dataset.v));period(2520);
 $('rounds').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const r=T.rounds[b.dataset.k],last=D.dates.length-1,end=Math.min(last,r.out??last),pad=Math.max(25,Math.round((end-r.s1)*.12));
  win=[Math.max(0,r.s1-pad),Math.min(last,end+pad)];document.querySelectorAll('[data-v]').forEach(x=>x.setAttribute('aria-pressed',false));draw();$('chart').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
 let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;draw()}});
}else{$('status').className='status warn';$('status').textContent='未能載入 VIX 數據，請稍後再試。'}
const row=document.querySelector('.st-in'),cur=row.querySelector('[aria-current]');row.scrollLeft=cur.offsetLeft-(row.clientWidth-cur.offsetWidth)/2;
