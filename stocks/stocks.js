// 均線交叉各頁共用。頁面 HTML 由 "Stocks pages/build.py" 製作。
const D=window.STOCKS,P=D&&D.prices;
// Funds that share trading days store them once and point to each other.
for(const t in P||{})if(typeof P[t].dates==='string')P[t].dates=P[P[t].dates].dates.slice(-P[t].close.length);
// To add a fund, add it here, to NAMES and SHORT below, and to .github/scripts/update_stocks.py.
// Each group is [page, title, funds]. The overview page shows every group, without charts.
const ALL=[
 ['us','美股指數',['SPY','QQQ','DIA','IWM']],
 ['us','美股七巨頭',['AAPL','MSFT','GOOGL','AMZN','NVDA','META','TSLA']],
 ['vintage','Morgan Stanley 15 Vintage Values 2027',['GOOGL','AMZN','AAPL','KO','DT','LLY','EQIX','HONA','KEYS','FWONK','LPLA','MCK','TRU','V','WMB']],
 ['world','香港及中國',['2800.HK','3033.HK','FXI','MCHI','ASHR']],
 ['world','亞洲其他地區',['EWJ','EWY','0050.TW','INDA','EWS']],
 ['world','歐洲',['ISF.L','EWG','EWQ','VGK']],
 ['world','其他地區',['EWA','EWC','EWZ']],
 ['commodities','商品',['GLD','SLV','USO']],
 ['commodities','債券',['TLT']],
 ['crypto','加密貨幣',['BTC-USD','ETH-USD','BNB-USD','SOL-USD','XRP-USD','ADA-USD','DOGE-USD','LTC-USD','ETC-USD','ZEC-USD']]
];
const PAGE=document.body.dataset.page,HOME=PAGE==='index',GROUPS=ALL.filter(g=>HOME||g[0]===PAGE),MINE=GROUPS.flatMap(g=>g[2]),CLOSE=PAGE==='crypto'?'每日價格':'調整後收盤價';
const NAMES={'KO':'KO（可口可樂）','DT':'DT（Dynatrace，系統監控）','LLY':'LLY（禮來，製藥）','EQIX':'EQIX（Equinix，數據中心）','HONA':'HONA（Honeywell Aerospace，航太）','KEYS':'KEYS（是德科技，測試儀器）','FWONK':'FWONK（Liberty Formula One，一級方程式）','LPLA':'LPLA（LPL Financial，理財平台）','MCK':'MCK（McKesson，藥品經銷）','TRU':'TRU（TransUnion 環聯，信用資料）','V':'V（Visa）','WMB':'WMB（Williams，天然氣管道）','AAPL':'AAPL（蘋果）','MSFT':'MSFT（微軟）','GOOGL':'GOOGL（Alphabet，Google 母公司）','AMZN':'AMZN（亞馬遜）','NVDA':'NVDA（NVIDIA，輝達／英偉達）','META':'META（Meta，Facebook 母公司）','TSLA':'TSLA（特斯拉）','3033.HK':'3033.HK（南方恒生科技 ETF）','FXI':'FXI（富時中國50 ETF）','MCHI':'MCHI（MSCI中國 ETF）','ASHR':'ASHR（滬深300 ETF）','EWY':'EWY（MSCI韓國 ETF）','INDA':'INDA（MSCI印度 ETF）','EWS':'EWS（MSCI新加坡 ETF）','EWG':'EWG（MSCI德國 ETF）','EWQ':'EWQ（MSCI法國 ETF）','EWA':'EWA（MSCI澳洲 ETF）','EWC':'EWC（MSCI加拿大 ETF）','EWZ':'EWZ（MSCI巴西 ETF）','SPY':'SPY（標普500 ETF）','QQQ':'QQQ（Nasdaq 100 ETF）','DIA':'DIA（道瓊工業平均 ETF）','IWM':'IWM（羅素2000小型股 ETF）','2800.HK':'2800.HK（盈富基金）','0050.TW':'0050（元大台灣50）','EWJ':'EWJ（MSCI日本 ETF）','ISF.L':'ISF（富時100 ETF，倫敦上市，以便士計）','VGK':'VGK（富時歐洲 ETF）','GLD':'GLD（黃金 ETF）','SLV':'SLV（白銀 ETF）','USO':'USO（原油基金，追蹤期貨）','TLT':'TLT（美國20年期以上公債 ETF）','BTC-USD':'BTC（比特幣，美元計）','ETH-USD':'ETH（以太幣，美元計）','BNB-USD':'BNB（幣安幣，美元計）','SOL-USD':'SOL（Solana，美元計）','XRP-USD':'XRP（瑞波幣，美元計）','ADA-USD':'ADA（Cardano，美元計）','DOGE-USD':'DOGE（狗狗幣，美元計）','LTC-USD':'LTC（萊特幣，美元計）','ETC-USD':'ETC（以太經典，美元計）','ZEC-USD':'ZEC（Zcash，美元計）'};
const SHORT={'KO':'可口可樂','DT':'Dynatrace','LLY':'禮來','EQIX':'Equinix','HONA':'航太','KEYS':'是德科技','FWONK':'F1','LPLA':'LPL','MCK':'McKesson','TRU':'環聯','V':'Visa','WMB':'Williams','AAPL':'蘋果','MSFT':'微軟','GOOGL':'Google','AMZN':'亞馬遜','NVDA':'NVIDIA','META':'Meta','TSLA':'特斯拉','3033.HK':'恒生科技','FXI':'中國50','MCHI':'中國','ASHR':'滬深300','EWY':'韓國','INDA':'印度','EWS':'新加坡','EWG':'德國','EWQ':'法國','EWA':'澳洲','EWC':'加拿大','EWZ':'巴西','SPY':'標普500','QQQ':'Nasdaq 100','DIA':'道瓊','IWM':'羅素2000','2800.HK':'恒生指數','0050.TW':'台灣50','EWJ':'日本','ISF.L':'富時100','VGK':'歐洲','GLD':'黃金','SLV':'白銀','USO':'原油','TLT':'美國長債','BTC-USD':'比特幣','ETH-USD':'以太幣','BNB-USD':'幣安幣','SOL-USD':'Solana','XRP-USD':'瑞波幣','ADA-USD':'Cardano','DOGE-USD':'狗狗幣','LTC-USD':'萊特幣','ETC-USD':'以太經典','ZEC-USD':'Zcash'};
const NOTE={'香港及中國':'除了 2800 與 3033 之外，這組 ETF 在美國上市、以美元計價，因此走勢同時反映當地股市與匯率變化。','亞洲其他地區':'除了 0050 之外，這組 ETF 在美國上市、以美元計價，因此走勢同時反映當地股市與匯率變化。','歐洲':'除了 ISF 之外，這組 ETF 在美國上市、以美元計價，因此走勢同時反映當地股市與匯率變化。','其他地區':'這組 ETF 在美國上市、以美元計價，因此走勢同時反映當地股市與匯率變化。','加密貨幣':'加密貨幣每天都有交易，包括週末，因此均線按日曆天計算；每日價格以香港及台灣時間早上8時為界。價格波動遠比 ETF 大，交叉訊號也會較頻繁。'};
// Closing price on the day CNBC covered the list, shown on that page only.
const REF=PAGE==='vintage'?'2026-09-21':'',since21=t=>(P[t].price/P[t].ref-1)*100;
const refPrice=t=>money({price:P[t].ref,currency:P[t].currency});
// ---- experiment: EACH US dollars in each stock at the REF closing price, whole shares only ----
const EACH=5000,END='2027-09-21',usd=v=>(v<0?'-':'')+'US$'+Math.abs(v).toLocaleString('en-US',{maximumFractionDigits:0}),gain=v=>(v>=0?'+':'')+usd(v),tone=v=>v>=0?'up':'down';
function hold(t,budget){
 const p=P[t],k=p.split||1,n=Math.floor(budget/(p.ref*k)+1e-9)*k,cost=n*p.ref,d=p.dates.filter(x=>x>=REF&&x<=END);
 return{t,n,cost,cash:budget-cost,at:day=>{let i=d.length-1;while(i>0&&d[i]>day)i--;return n*p.track[i]},div:day=>n*p.div.reduce((s,[x,a])=>x<=day?s+a:s,0)};
}
const PAST=[...document.querySelectorAll('#past,#calls')];   // earlier lists, written by build.py, shown under the experiment
function experiment(box){
 const list=GROUPS[0][2];if(![...list,'SPY'].every(t=>P[t]&&P[t].track&&P[t].track.length>1))return;
 const h=list.map(t=>hold(t,EACH)),all=EACH*list.length,spy=hold('SPY',all),days=P.SPY.dates.filter(x=>x>=REF&&x<=END),last=days[days.length-1];
 const sum=f=>h.reduce((s,x)=>s+f(x),0),mine=days.map(d=>sum(x=>x.at(d)+x.div(d)+x.cash)),other=days.map(d=>spy.at(d)+spy.div(d)+spy.cash);
 const now=mine[mine.length-1],vs=other[other.length-1],pc=v=>(v/all-1)*100,done=last>=END,gone=Math.round((new Date(last)-new Date(REF))/864e5);
 const rows=h.map(x=>({...x,v:x.at(last),d:x.div(last)})).map(x=>({...x,g:x.v+x.d-x.cost})).sort((a,b)=>b.g/b.cost-a.g/a.cost);
 const bare=x=>x.replace('US$',''),tr=(a,n,c,v,d,g,b)=>`<tr${b||''}><td>${a}</td><td>${n}</td><td>${bare(usd(c))}</td><td>${bare(usd(v))}</td><td>${d?bare(usd(d)):'–'}</td><td class="${g==null?'':tone(g)}">${g==null?'–':bare(gain(g))+'<br>'+sign(g/c*100)}</td></tr>`;
 box.innerHTML=`<h2 class="grp">模擬實驗：每檔投入 ${usd(EACH)}</h2>
 <p class="gnote">假設在2026年9月21日按收盤價，每檔股票以 ${usd(EACH)} 買入最多的整數股，之後不再買賣，持有至2027年9月21日。剩餘款項與收到的股息均以現金保留。未計稅項及交易費用。下表金額以美元計。</p>
 <div class="sum"><div><small>${done?'一年後總值':'目前總值'}</small><b>${usd(now)}</b><span>投入 ${usd(all)}</span></div><div><small>${done?'一年報酬':'至今報酬'}</small><b class="${tone(now-all)}">${sign(pc(now))}</b><span>${gain(now-all)}</span></div><div><small>同額買入標普500（SPY）</small><b class="${tone(vs-all)}">${sign(pc(vs))}</b><span>${gain(vs-all)}</span></div><div><small>進度</small><b>${done?'已完成':gone+' 天'}</b><span>${done?'2027年9月21日結算':'共365天，數據至 '+last}</span></div></div>
 <div class="key" id="ekey"></div><div id="eplot" tabindex="0" role="img" aria-label="15檔股票組合與標普500總值走勢圖。組合目前${usd(now)}，標普500 ${usd(vs)}。"></div>
 <div class="etab"><table><thead><tr><th>股票</th><th>股數</th><th>成本</th><th>現值</th><th>股息</th><th>損益</th></tr></thead><tbody>${rows.map(x=>tr(`<b>${x.t}</b> <small>${SHORT[x.t]}</small>`,+x.n.toFixed(4),x.cost,x.v,x.d,x.g)).join('')}${tr('剩餘現金','',sum(x=>x.cash),sum(x=>x.cash),0,null)}${tr('<b>總計</b>','',all,sum(x=>x.at(last)+x.cash),sum(x=>x.div(last)),now-all,' class="tot"')}</tbody></table></div>`;
 const plot=document.getElementById('eplot'),key=document.getElementById('ekey'),W=Math.max(240,plot.clientWidth),HH=200,rw=52,n=days.length,X=i=>i/(n-1)*(W-rw);
 let lo=Math.min(all,...mine,...other),hi=Math.max(all,...mine,...other);const pad=(hi-lo)*.08;lo-=pad;hi+=pad;
 const Y=v=>HH-(v-lo)/(hi-lo)*HH,path=(a,c)=>`<path d="${a.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="2.25" stroke-linejoin="round"/>`;
 const nx=Math.min(n,W<420?3:5);
 plot.innerHTML=`<svg width="${W}" height="${HH+32}" viewBox="0 -8 ${W} ${HH+32}" aria-hidden="true">${ticks(lo,hi,4).map(v=>`<line x1="0" x2="${W-rw}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e6ebf2"/><text x="${W-rw+6}" y="${Y(v)+4}">${v.toLocaleString('en-US')}</text>`).join('')}<line x1="0" x2="${W-rw}" y1="${Y(all)}" y2="${Y(all)}" stroke="#8597b0" stroke-dasharray="4 4"/>${path(other,FAST)}${path(mine,SLOW)}${[...Array(nx)].map((_,k)=>{const i=Math.round((n-1)*k/(nx-1));return `<text x="${X(i)}" y="${HH+18}" text-anchor="${k?k===nx-1?'end':'middle':'start'}">${days[i].slice(5)}</text>`}).join('')}<g visibility="hidden"><line y1="0" y2="${HH}" stroke="#56657d" stroke-dasharray="3 3"/></g></svg>`;
 const hair=plot.querySelector('g');let at=n-1;
 const read=(i,on)=>{at=i;hair.setAttribute('visibility',on?'visible':'hidden');hair.firstChild.setAttribute('x1',X(i));hair.firstChild.setAttribute('x2',X(i));
  key.innerHTML=`<span class="day">${days[i]}${i===n-1?'（最新）':''}</span><span><i style="border-color:${SLOW}"></i>15檔股票 <b>${usd(mine[i])}</b>（${sign(pc(mine[i]))}）</span><span><i style="border-color:${FAST}"></i>標普500 <b>${usd(other[i])}</b>（${sign(pc(other[i]))}）</span><span>虛線：投入 ${usd(all)}</span>`};
 read(n-1,false);
 plot.onpointermove=plot.onpointerdown=e=>read(Math.min(n-1,Math.max(0,Math.round((e.clientX-plot.getBoundingClientRect().left)/(W-rw)*(n-1)))),true);
 plot.onpointerleave=()=>read(n-1,false);
 plot.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();read(Math.min(n-1,Math.max(0,at+d)),true)}};
}
function ma(c,n,type){const o=new Array(c.length).fill(null);
 if(type==='SMA'){let s=0;for(let i=0;i<c.length;i++){s+=c[i];if(i>=n)s-=c[i-n];if(i>=n-1)o[i]=s/n}}
 else if(type==='EMA'){const k=2/(n+1);let e=c[0];for(let i=0;i<c.length;i++){e=i?c[i]*k+e*(1-k):c[0];if(i>=n-1)o[i]=e}}
 else{const den=n*(n+1)/2;for(let i=n-1;i<c.length;i++){let s=0;for(let j=0;j<n;j++)s+=c[i-j]*(n-j);o[i]=s/den}}
 return o}
// ---- trend charts ----
const V={},PRICE='#9aabc2',FAST='#c8640a',SLOW='#2b5db0',UP='#1f7a4d',DOWN='#b23b3b';
let range=0;                                   // 0 = pick a period that suits the chosen averages
const crypto=t=>t.endsWith('-USD');
const days=s=>range||(s<=50?252:756);
const span=(t,s)=>crypto(t)?Math.round(days(s)/252*365):days(s);   // crypto trades every calendar day
// Latest actual price with its currency. London quotes in pence; cheap Hong Kong funds trade in thousandths.
const money=({price:p,currency:c})=>p==null?'–':c==='GBp'?num(p)+'p':({USD:'US$',HKD:'HK$',TWD:'NT$'}[c]||c+' ')+(c==='HKD'&&p<10?p.toFixed(3):num(p));
const num=v=>v==null?'–':v.toLocaleString('en-US',{minimumFractionDigits:v<1?4:2,maximumFractionDigits:v<1?4:2}),sign=v=>v==null?'–':(v>=0?'+':'')+v.toFixed(2)+'%';
function say(c,mf,ms,g,u){
 const n=c.length-1,a=mf[n],b=ms[n],p=c[n],up=a>b,then=g[n-20];
 const trend=then==null?'':(then>0)!==(g[n]>0)?'兩條線在過去20'+u+'內剛剛交叉。':'與20'+u+'前相比，兩線距離正在'+(Math.abs(g[n])<Math.abs(then)?'縮小。':'擴大。');
 const pos=p>Math.max(a,b)?'高於兩條均線':p<Math.min(a,b)?'低於兩條均線':'介於兩條均線之間';
 return '短期均線目前在長期均線'+(up?'之上':'之下')+'，收盤價'+pos+'。'+trend;
}
// VIX on the overview. The rule itself is on vix.html.
const B=document.body.dataset.page==='index'?'stocks/':'';   // the overview is the site's homepage, one folder up
const vixBar=({close:v,date})=>`<a class="vixbar" href="${B}vix.html"><span>VIX 恐慌指數 <b>${v.toFixed(2)}</b> ${v>40?'高於40：加碼區':v>30?'高於30：買入區':v<=14?'14或以下：賣出區':'未達買入水平30'}<br><small>${date} 收盤 · 30買入、40加碼、14賣出</small></span>${v>30?`<img src="${B}vix-meme.svg" width="640" height="400" alt="「只是技術調整，不用怕」">`:''}</a>`;
function ticks(lo,hi,n){const raw=(hi-lo)/n,m=10**Math.floor(Math.log10(raw)),st=[1,2,2.5,5,10].find(k=>k*m>=raw)*m,o=[];for(let v=Math.ceil(lo/st)*st;v<=hi+st*1e-6;v+=st)o.push(+v.toFixed(8));return o}
function logTicks(lo,hi){const o=[];for(let k=Math.floor(Math.log10(lo));10**k<=hi;k++)for(const m of [1,2,5]){const v=m*10**k;if(v>=lo&&v<=hi)o.push(+v.toPrecision(3))}return o.length<3?ticks(lo,hi,5):o}
const BACK={};                                 // days each chart is scrolled back from the latest
let log=null;                                  // null = log scale for the 10-year view only
const isLog=s=>log===null?days(s)>=2500:log;
const el=(t,c)=>document.querySelector(`[data-t="${t}"].${c}`);
const size=t=>{const N=V[t].close.length,n=Math.min(N,span(t,V[t].s));return{N,n,most:N-n}};
const back=t=>Math.min(BACK[t]||0,size(t).most);
const R=46,H=220,G0=246,GH=76;
function legend(t,i){const v=V[t];
 el(t,'key').innerHTML=`<span class="day">${v.dates[i]}${i===v.close.length-1?'（最新）':''}</span><span><i style="border-color:${PRICE}"></i>${CLOSE} <b>${num(v.close[i])}</b></span><span><i style="border-color:${FAST}"></i>${v.f}日${v.type} <b>${num(v.mf[i])}</b></span><span><i style="border-color:${SLOW}"></i>${v.s}日${v.type} <b>${num(v.ms[i])}</b></span><span>差距 <b>${sign(v.gaps[i])}</b></span>`}
// Set the scroll width so that the chart moves with the finger, then draw the visible period.
function setup(t){
 const box=el(t,'plot'),{n,most}=size(t),W=box.clientWidth;
 box.firstChild.style.width=W+Math.round(most*(W-R)/n)+'px';
 box.scrollLeft=most?(1-back(t)/most)*(box.scrollWidth-W):0;
 rest[t]=box.scrollLeft;                        // ignore the scroll event this causes
 draw(t);
}
function draw(t){
 const v=V[t],box=el(t,'plot'),{N,n,most}=size(t),i1=N-1-back(t),i0=i1-n+1,W=Math.max(240,box.clientWidth),X=i=>(i-i0)/(n-1)*(W-R);
 const win=a=>a.slice(i0,i1+1).filter(x=>x!=null),all=[...win(v.close),...win(v.mf),...win(v.ms)],lg=isLog(v.s);
 const L=lg?Math.log:x=>x,E=lg?Math.exp:x=>x;
 let lo=L(Math.min(...all)),hi=L(Math.max(...all));const pad=(hi-lo)*.06;lo-=pad;hi+=pad;
 const Y=p=>H-(L(p)-lo)/(hi-lo)*H,gs=win(v.gaps);
 let gl=Math.min(0,...gs),gh=Math.max(0,...gs);const gp=(gh-gl)*.08||1;gl-=gp;gh+=gp;
 const GY=g=>G0+GH-(g-gl)/(gh-gl)*GH;
 const path=(a,y)=>{let d='',on=0;for(let i=i0;i<=i1;i++){if(a[i]==null){on=0;continue}d+=(on?'L':'M')+X(i).toFixed(1)+' '+y(a[i]).toFixed(1);on=1}return d};
 const line=(a,y,c,w)=>`<path d="${path(a,y)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
 const grid=(vs,y,fmt)=>vs.map(p=>`<line x1="0" x2="${W-R}" y1="${y(p)}" y2="${y(p)}" stroke="#e6ebf2"/><text x="${W-R+6}" y="${y(p)+4}">${fmt(p)}</text>`).join('');
 const cross=[];for(let i=i0+1;i<=i1;i++)if(v.gaps[i]!=null&&v.gaps[i-1]!=null&&(v.gaps[i]>0)!==(v.gaps[i-1]>0))cross.push(i);
 const show=cross.length<=30;
 const marks=show?cross.map(i=>{const u=v.gaps[i]>0,x=X(i),y=Y(v.ms[i]),k=u?1:-1;return `<path d="M${x} ${y-7*k}l6.5 ${12*k}h-13z" fill="${u?UP:DOWN}" stroke="#fff" stroke-width="2" paint-order="stroke"/>`}).join(''):'';
 const nx=W<420?3:5,xt=[];for(let k=0;k<nx;k++){const i=Math.round(i0+(n-1)*k/(nx-1));xt.push(`<text x="${X(i)}" y="${G0+GH+18}" text-anchor="${k?k===nx-1?'end':'middle':'start'}">${v.dates[i].slice(0,7)}</text>`)}
 const z=GY(0),a0=Math.max(i0,v.gaps.findIndex(x=>x!=null)),id=t.replace(/\W/g,'');
 const area=gs.length?path(v.gaps,GY)+`L${X(i1)} ${z}L${X(a0)} ${z}Z`:'';
 const gt=[...new Set([0,...ticks(gl,gh,3)])].filter(g=>g===0||Math.abs(GY(g)-z)>13);
 box.firstChild.firstChild.innerHTML=`<svg width="${W}" height="${G0+GH+32}" viewBox="0 -8 ${W} ${G0+GH+32}" aria-hidden="true"><clipPath id="u${id}"><rect x="0" y="${G0}" width="${W}" height="${Math.max(0,z-G0)}"/></clipPath><clipPath id="d${id}"><rect x="0" y="${z}" width="${W}" height="${Math.max(0,G0+GH-z)}"/></clipPath>
 ${grid(lg?logTicks(E(lo),E(hi)):ticks(lo,hi,5),Y,p=>p.toLocaleString('en-US',{maximumFractionDigits:4}))}${line(v.close,Y,PRICE,1.25)}${line(v.ms,Y,SLOW,2.25)}${line(v.mf,Y,FAST,2.25)}${marks}
 ${grid(gt,GY,g=>+g.toFixed(1)+'%')}
 ${[['u',UP],['d',DOWN]].map(([k,c])=>`<g clip-path="url(#${k}${id})"><path d="${area}" fill="${c}" opacity=".16"/>${line(v.gaps,GY,c,1.75)}</g>`).join('')}<line x1="0" x2="${W-R}" y1="${z}" y2="${z}" stroke="#8597b0"/>
 ${xt.join('')}<g class="hair" visibility="hidden"><line y1="0" y2="${G0+GH}" stroke="#56657d" stroke-dasharray="3 3"/><circle r="4.5" fill="${SLOW}" stroke="#fff" stroke-width="2"/><circle r="4.5" fill="${FAST}" stroke="#fff" stroke-width="2"/></g></svg>`;
 const hair=box.querySelector('.hair');let at=i1;
 const read=(i,on)=>{at=i;legend(t,i);hair.setAttribute('visibility',on?'visible':'hidden');if(!on)return;
  const x=X(i),[l,c1,c2]=hair.children;l.setAttribute('x1',x);l.setAttribute('x2',x);
  [[c1,v.ms],[c2,v.mf]].forEach(([c,a])=>{c.setAttribute('visibility',a[i]==null?'hidden':'inherit');if(a[i]!=null){c.setAttribute('cx',x);c.setAttribute('cy',Y(a[i]))}})};
 read(i1,false);
 const day=e=>Math.min(i1,Math.max(i0,Math.round(i0+(e.clientX-box.getBoundingClientRect().left)/(W-R)*(n-1))));
 box.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button===0&&e.offsetY<box.clientHeight){drag={t,x:e.clientX,from:box.scrollLeft};box.setPointerCapture(e.pointerId);box.classList.add('drag')}else read(day(e),true)};
 box.onpointermove=e=>{if(drag&&drag.t===t)box.scrollLeft=drag.from-(e.clientX-drag.x);else if(e.pointerType==='mouse')read(day(e),true)};
 box.onpointerup=box.onpointercancel=()=>{drag=null;box.classList.remove('drag')};
 box.onpointerleave=e=>{if(e.pointerType==='mouse'&&!drag)read(i1,false)};
 box.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();const i=at+d*(e.shiftKey?20:1);if(i<i0||i>i1)move(t,back(t)-d*Math.round(n/4));else read(i,true)};
 box.onscroll=()=>{if(Math.abs(box.scrollLeft-rest[t])<1)return;rest[t]=-9;const max=box.scrollWidth-box.clientWidth,b=max-box.scrollLeft<2?0:max>0?Math.min(most,Math.max(0,Math.round((1-box.scrollLeft/max)*most))):0;if(b===back(t))return;BACK[t]=b;if(!wait[t]){wait[t]=1;requestAnimationFrame(()=>{wait[t]=0;if(el(t,'plot')===box)draw(t)})}};
 const nav=el(t,'move'),b=back(t);nav.children[0].disabled=b>=most;nav.children[2].disabled=nav.children[3].disabled=b<=0;
 nav.children[1].textContent=v.dates[i0].slice(0,7)+' 至 '+v.dates[i1].slice(0,7);
 el(t,'about').innerHTML=(show?cross.length?'<span class="up">▲</span> 黃金交叉　<span class="down">▼</span> 死亡交叉。':gs.length?'這段時間內兩條線沒有交叉。':'天數不足，未能計算長期均線。':`這段時間有${cross.length}次交叉，過於密集，因此不逐一標示；選擇較短時段便可看到。`)+'下方小圖為兩線差距（%），零線以上為黃金交叉。'+(lg?'價格用對數刻度：相同高度代表相同漲跌幅。':'');
}
let drag=null;const wait={},rest={};
function move(t,b){BACK[t]=Math.max(0,Math.min(size(t).most,b));setup(t)}
// Charts are drawn only when they come near the screen.
const near=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){near.unobserve(e.target);setup(e.target.dataset.t)}}),{rootMargin:'500px'});
function show(){near.disconnect();document.querySelectorAll('.plot').forEach(b=>near.observe(b))}
document.getElementById('grid').addEventListener('click',e=>{const b=e.target.closest('.move button');if(!b)return;const t=b.parentNode.dataset.t,h=Math.round(size(t).n/2);move(t,b.dataset.m==='0'?0:back(t)+h*b.dataset.m)});
function render(){
 let f=+document.getElementById('fast').value,s=+document.getElementById('slow').value,type=document.getElementById('type').value;
 if(!(f>=2&&s>f&&s<=1500)){document.getElementById('grid').innerHTML='<p class="msg">請輸入有效天數：短期至少2天，長期須大於短期，最多1500天。</p>';return}
 document.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===f+','+s));
 let html='',over='';
 for(const[page,group,list]of GROUPS){const have=list.filter(t=>P[t]);if(!have.length)continue;over+=`<h3>${group}</h3>`;html+=`<h2 class="grp">${group}</h2>${NOTE[group]?`<p class="gnote">${NOTE[group]}</p>`:''}<div class="grid">`;for(const t of have){const{dates,close}=P[t],mf=ma(close,f,type),ms=ma(close,s,type),gaps=[];
  for(let i=0;i<close.length;i++)gaps.push(mf[i]!=null&&ms[i]!=null?(mf[i]/ms[i]-1)*100:null);
  const valid=gaps.filter(x=>x!=null),last=valid[valid.length-1],golden=last>0,few=last==null;   // few = too new for the long average
  const pct=few?'–':(valid.filter(x=>x<last).length/valid.length*100).toFixed(1)+'%';
  let since=dates[dates.length-1];for(let i=gaps.length-1;i>0;i--){if(gaps[i]==null||gaps[i-1]==null)break;if((gaps[i]>0)!==(gaps[i-1]>0)){since=dates[i];break}since=dates[i-1]}
  html+=`<section class="card" id="c-${t}"><h3>${NAMES[t]}</h3><div class="state ${few?'n':golden?'g':'d'}">${few?'數據不足':golden?'黃金交叉':'死亡交叉'}</div>
  <div class="gap">${sign(last)}</div><p>${f}日${type}相對${s}日${type}的差距</p>
  <p class="say">${few?`上市至今只有${close.length}個交易日，不足以計算${s}日均線。可選擇天數較短的組合。`:say(close,mf,ms,gaps,crypto(t)?'天':'個交易日')}</p>
  <div class="key" data-t="${t}"></div>
  <div class="move" data-t="${t}"><button data-m="1">◀ 較早</button><span></span><button data-m="-1">較近 ▶</button><button data-m="0">最新</button></div>
  <div class="plot" data-t="${t}" tabindex="0" role="group" aria-label="${NAMES[t]} 收盤價、${f}日${type}與${s}日${type}走勢圖。可以左右捲動，或用左右鍵逐日查看。"><div class="track"><div class="stick"></div></div></div>
  <p class="note about" data-t="${t}"></p>
  <table>${REF&&P[t].ref?`<tr><td>${REF} 收盤價（參考）</td><td>${refPrice(t)}</td></tr><tr><td>最新收盤價</td><td>${money(P[t])}</td></tr><tr><td>自 ${REF} 漲跌</td><td class="${since21(t)>=0?'up':'down'}">${sign(since21(t))}</td></tr>`:''}<tr><td>${CLOSE}</td><td>${num(close[close.length-1])}</td></tr><tr><td>${f}日${type}</td><td>${num(mf[mf.length-1])}</td></tr>
  <tr><td>${s}日${type}</td><td>${num(ms[ms.length-1])}</td></tr><tr><td>歷史百分位（近${Math.round(dates.length/(crypto(t)?365:250))}年）</td><td>${pct}</td></tr>
  <tr><td>本次狀態始於</td><td>${few?'–':since}</td></tr><tr><td>數據日期</td><td>${dates[dates.length-1]}</td></tr></table></section>`;
  V[t]={dates,close,mf,ms,gaps,f,s,type};
  over+=`<a href="${HOME?B+page+'.html':''}#c-${t}"><b>${t.split(/[.-]/)[0]}</b><span>${sign(P[t].change)}</span><strong>${money(P[t])}</strong><small>${SHORT[t]}</small><small class="${few?'':golden?'up':'down'}">${few?'數據不足':golden?'▲ 黃金':'▼ 死亡'}</small>${REF&&P[t].ref?`<span class="ref"><small>9月21日 ${refPrice(t)}</small><small class="${since21(t)>=0?'up':'down'}">${sign(since21(t))}</small></span>`:''}</a>`;}html+='</div>'}
 const tip='價格為最新實際收盤價（未按股息調整'+(MINE.includes('ISF.L')?'；ISF 以便士報價':'')+'），百分比為當日漲跌，▲ ▼ 表示均線交叉狀態。綠色代表上漲或黃金交叉，紅色代表下跌或死亡交叉。'+(REF?'最後一行是2026年9月21日（CNBC 報導名單當日）的收盤價，以及由當日至今的漲跌，未計股息。':'')+(HOME?'點選即可開啟該走勢圖。':'點選即可跳至該走勢圖。');
 document.getElementById('grid').innerHTML=(HOME&&D.vix?vixBar(D.vix):'')+'<h2 class="grp" style="margin-top:0">一覽</h2><p class="gnote">'+(PAGE==='crypto'?tip.replace('收盤價（未按股息調整）','價格'):tip)+'</p><nav class="over" aria-label="一覽">'+over+'</nav>'+(REF?'<div id="exp"></div>':'')+(HOME?'':html);
 if(REF){const x=document.getElementById('exp');x.after(...PAST);experiment(x)}
 document.querySelectorAll('[data-r]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===days(s)));
 document.getElementById('log').setAttribute('aria-pressed',isLog(s));
 if(!HOME)for(const t in V)legend(t,V[t].close.length-1-back(t));
 show();
 document.getElementById('foot').textContent='數據來源：Yahoo Finance '+(PAGE==='crypto'?'每日價格，最多約10年，部分加密貨幣歷史較短。':'調整後收盤價（ETF 計入股息再投資），最多約10年'+(HOME?'；部分加密貨幣歷史較短。':'。'))+'每日更新。本頁只供參考，不構成投資建議。過往表現不代表未來報酬。';
 // Keep the chosen settings when moving between the pages.
 try{sessionStorage.setItem('ma',JSON.stringify({f,s,type,range,log}))}catch(e){}
}
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const[f,s]=b.dataset.p.split(',');document.getElementById('fast').value=f;document.getElementById('slow').value=s;render()});
document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{range=+b.dataset.r;render()});
let lastW=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lastW){lastW=innerWidth;show()}});
document.getElementById('log').onclick=()=>{log=!isLog(+document.getElementById('slow').value);render()};
// Jump every chart to the end of a chosen year.
if(D){const y=document.getElementById('until'),last=+P.SPY.dates[P.SPY.dates.length-1].slice(0,4);
 for(let k=last-1;k>=last-8;k--)y.add(new Option(k+'年底',k));
 y.onchange=()=>{for(const t in V){const d=V[t].dates;BACK[t]=y.value?d.filter(x=>x>y.value+'-12-31').length:0}render()}}
['fast','slow','type'].forEach(id=>document.getElementById(id).oninput=render);
// Warn on the page itself when the daily update has stopped or a fund failed.
function status(){
 const el=document.getElementById('status'),hk=t=>new Date(t).toLocaleString('zh-HK',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
 const late=Date.now()-new Date(D.updated)>48*36e5,bad=D.failed.filter(t=>MINE.includes(t)).map(t=>NAMES[t]);
 el.className='status'+(late||bad.length?' warn':'');
 el.textContent=late?'注意：數據已超過兩天未能更新。最後成功更新：'+hk(D.updated)+'（香港時間）。以下可能不是最新狀態。'
  :bad.length?'注意：'+bad.join('、')+'最近一次更新失敗，暫時顯示先前的數據。請留意各卡片的數據日期。'
  :'最後更新：'+hk(D.updated)+'（香港時間）';
}
// Links to a chart from before the pages were split, such as stocks/#c-BTC-USD.
if(HOME&&location.hash.startsWith('#c-')){const g=ALL.find(g=>g[2].includes(location.hash.slice(3)));if(g)location.replace(B+g[0]+'.html'+location.hash)}
try{const o=JSON.parse(sessionStorage.getItem('ma'));if(o){document.getElementById('fast').value=o.f;document.getElementById('slow').value=o.s;document.getElementById('type').value=o.type;range=o.range;log=o.log}}catch(e){}
const row=document.querySelector('.st-in'),cur=row.querySelector('[aria-current]');row.scrollLeft=cur.offsetLeft-(row.clientWidth-cur.offsetWidth)/2;
if(D){status();render()}else{const e=document.getElementById('status');e.className='status warn';e.textContent='未能載入價格數據，請稍後再試。'}
