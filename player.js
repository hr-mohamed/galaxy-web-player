/* ===== Galaxy Web Player — the player, rebuilt inside the site =====
   player-his.html is the reference only. Nothing of his is loaded or edited. */
(function(){
'use strict';
var D=document;
function $(s,r){return (r||D).querySelector(s);}
function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function fmt(t){t=Math.max(0,t||0);var m=Math.floor(t/60),s=Math.floor(t%60);return m+':'+(s<10?'0':'')+s;}

/* ---------- the site's own engine (YouTube path or its audio fallback) ---------- */
function engTime(){try{if(typeof player!=='undefined'&&player&&player.getCurrentTime){var v=player.getCurrentTime();if(typeof v==='number'&&isFinite(v))return v;}}catch(e){}return 0;}
function engDur(){try{if(typeof player!=='undefined'&&player&&player.getDuration){var v=player.getDuration();if(typeof v==='number'&&isFinite(v)&&v>0)return v;}}catch(e){}var d=0;try{d=(curItem&&curItem.dur)||0}catch(e){}return d>0?d:0;}
function engPlaying(){try{return !!playing}catch(e){return false}}
function engSeek(t){try{seek(t)}catch(e){}}
function engToggle(){try{toggle()}catch(e){}}
function engPrev(){try{prev()}catch(e){}}
function engNext(){try{next()}catch(e){}}
function engItem(){try{return curItem||null}catch(e){return null}}
function engOffset(){try{return offset||0}catch(e){return 0}}

var SVG_PLAY='<svg viewBox="0 0 38 43"><path d="M5 5.2v32.6c0 1.6 1.7 2.5 3 1.7l28-16.3c1.3-.8 1.3-2.6 0-3.4L8 3.5C6.7 2.7 5 3.6 5 5.2z"/></svg>';
var SVG_PAUSE='<svg viewBox="0 0 38 43"><rect x="2" y="0" width="15" height="43" rx="4.2"/><rect x="21" y="0" width="15" height="43" rx="4.2"/></svg>';
var MARKUP='<div id="np" data-view="np">    <div class="bgmesh"></div>    <div class="bgq"></div>    <div id="art"><img id="artImg" data-cover alt=""></div>    <div id="artfade"></div>    <!-- lyrics -->    <div id="lyr"><div id="lscroll"></div></div>    <!-- queue -->    <div id="queue">      <button class="qb" id="qS" aria-label="Shuffle"><span class="bg"></span><svg viewBox="0 0 24 24"><path d="M2.5 17.5h3.2c2.2 0 3.6-1.1 4.9-2.9l2.4-3.2c1.3-1.8 2.7-2.9 4.9-2.9h2.6M2.5 6.5h3.2c2.2 0 3.6 1.1 4.9 2.9M14 15.6c1.2 1.1 2.4 1.9 4.4 1.9h2.6M17.8 3.8l3.2 2.7-3.2 2.7M17.8 14.8l3.2 2.7-3.2 2.7"/></svg></button>      <button class="qb" id="qR" aria-label="Repeat"><span class="bg"></span><svg viewBox="0 0 24 24"><path d="M17 2.5l3.5 3.5-3.5 3.5M3.5 11V9.5A3.5 3.5 0 0 1 7 6h13.5M7 21.5 3.5 18 7 14.5M20.5 13v1.5A3.5 3.5 0 0 1 17 18H3.5"/></svg></button>      <button class="qb" id="qA" aria-label="Autoplay"><span class="bg"></span><svg viewBox="0 0 24 24"><path d="M12 12c-2-2.6-3.9-4.2-6-4.2a4.2 4.2 0 1 0 0 8.4c2.1 0 4-1.6 6-4.2zm0 0c2 2.6 3.9 4.2 6 4.2a4.2 4.2 0 1 0 0-8.4c-2.1 0-4 1.6-6 4.2z"/></svg></button>      <div id="qHist">History</div><div id="qClear">Clear</div>    </div>    <!-- title block + round buttons -->    <div id="tb"><div class="tt" id="ttl"><span id="ttlS">Lose My Mind (feat. Doja Cat)</span></div><div class="ar add" id="art-name">Don Toliver</div></div>    <button class="rb hdrbtn" id="bStar" aria-label="Favorite"><span class="bg"></span><svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.7 7.3.9-5.4 5 1.4 7.2L12 17.9l-6.4 3.7L7 14.4 1.6 9.4l7.3-.9z" stroke-linejoin="round"/></svg></button>    <button class="rb hdrbtn" id="bMore" aria-label="More"><span class="bg"></span><i></i><i></i><i></i></button>    <!-- controls -->    <div id="pbTrack"></div><div id="pbFill"></div><div id="pbHit"></div>    <div id="tE">0:00</div><div id="tR">-0:00</div>    <button class="tp" id="bRew" aria-label="Previous"><svg viewBox="0 0 48 27"><path d="M22 2.5v22L3 13.5zM45 2.5v22L26 13.5z"/></svg></button>    <button class="tp" id="bPlay" aria-label="Play/Pause"></button>    <button class="tp" id="bFwd" aria-label="Next"><svg viewBox="0 0 48 27"><path d="M3 2.5v22l19-11zM26 2.5v22l19-11z"/></svg></button>    <button class="bb" id="bLyr" aria-label="Lyrics"><span class="sq"></span><svg viewBox="0 0 24 24"><path d="M5 2.2h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8.2L6 21v-4H5a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3z"/><path class="fillme" d="M7.9 7.3h2.6v2.1c0 1.2-.7 2-1.9 2.2l-.3-.8c.6-.2.9-.5.9-1h-1.3zm4.6 0h2.6v2.1c0 1.2-.7 2-1.9 2.2l-.3-.8c.6-.2.9-.5.9-1h-1.3z"/></svg></button>    <button class="bb" id="bQ" aria-label="Queue"><span class="sq"></span><svg viewBox="0 0 24 24"><path d="M8.5 6h12.5M8.5 12h12.5M8.5 18h12.5"/><circle class="fillme" cx="3.8" cy="6" r="1.2"/><circle class="fillme" cx="3.8" cy="12" r="1.2"/><circle class="fillme" cx="3.8" cy="18" r="1.2"/></svg></button>    <div id="badge" class="off"><svg viewBox="0 0 24 24" id="badgeSvg"></svg></div>  </div>';

var host=null,npEl=null,shown=false,curKey='',lyrKey='',lyrToken=0,view='np';
var els=[],items=[],target=0,lastPaint=-1;
var ANCHOR_TOP=194.3, LEAD=0.12, SOFT=15;
var BLUR_AFTER=[0,0,1.4,2.3,3.1,3.9,4.6,5.2], BLUR_BEFORE=[0,0,4.6,5.6,6.2];

/* ---------- lyrics: his parser, word timings first, line timing only when there are none ---------- */
function tparse(m,s){m=+m;var f=parseFloat(String(s).replace(':','.'));return m*60+(isFinite(f)?f:0);}
function parseLRC(text){
  var raw=[],lns=String(text||'').split(/\r?\n/),i,ln,m,times,body,a;
  for(i=0;i<lns.length;i++){
    ln=lns[i];m=ln.match(/^\s*((?:\[\d+:\d+(?:[.:]\d+)?\])+)\s*(.*)$/);if(!m)continue;
    times=[];var re=/\[(\d+):(\d+(?:[.:]\d+)?)\]/g,x;while((x=re.exec(m[1])))times.push(tparse(x[1],x[2]));
    body=m[2];a='l';if(/^R:/i.test(body)){a='r';body=body.replace(/^R:\s*/i,'');}
    if(/[\u0590-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(body))a='r';
    for(var k=0;k<times.length;k++)raw.push({t:times[k],body:body,a:a});
  }
  raw.sort(function(p,q){return p.t-q.t});
  if(!raw.length)return null;
  var out=[],dur=Math.max(engDur()||0,raw[raw.length-1].t+4);
  raw.forEach(function(r,idx){
    var nextT=idx+1<raw.length?raw[idx+1].t:Math.min(dur,r.t+4);
    var words=[],ts=[],ll=false;
    if(/<\d+:\d+/.test(r.body)){
      var parts=[],pr=/<(\d+):(\d+(?:[.:]\d+)?)>([^<]*)/g,pm;
      while((pm=pr.exec(r.body)))parts.push(pm);
      parts.forEach(function(p,k){
        var w=p[3].trim();if(!w)return;var s=tparse(p[1],p[2]);
        var nx=parts[k+1]?tparse(parts[k+1][1],parts[k+1][2]):Math.min(nextT-0.05,s+0.6);
        words.push(w);ts.push([s,Math.max(s+0.05,nx)]);
      });
    } else {
      /* no word timings in the source: the whole line is the unit, never invented per-word times */
      words=r.body.split(/\s+/).filter(Boolean);
      ll=true;
      var le=Math.max(r.t+0.2,nextT-0.05);
      words.forEach(function(){ts.push([r.t,le]);});
    }
    if(!words.length)return;
    out.push({k:'line',a:r.a,ll:ll,words:words,w:ts.map(function(x){return [+x[0].toFixed(3),+x[1].toFixed(3)]}),
      e:+(ll?Math.min(nextT-0.02,ts[ts.length-1][1]+0.05):Math.min(nextT-0.02,ts[ts.length-1][1]+0.25)).toFixed(3)});
  });
  if(!out.length)return null;
  return {items:out};
}
function finalize(list){
  var lastTargetEnd=null;
  list.forEach(function(it,idx){
    if(it.k==='line'){
      if(!it.w)it.w=[];
      if(it.e==null){
        var nxt=list[idx+1],lastE=it.w.length?it.w[it.w.length-1][1]:0;
        it.e=Math.max(lastE+0.15,nxt&&nxt.k==='line'&&nxt.w&&nxt.w.length?Math.min(nxt.w[0][0]-0.05,lastE+0.8):lastE+0.3);
      }
    }
  });
  list.forEach(function(it,idx){
    if(it.trig===undefined)it.trig=idx===0?null:Math.max(0,(lastTargetEnd||0)-LEAD);
    if(it.e!=null)lastTargetEnd=it.e;
  });
  return list;
}

/* ---------- long-press a lyric line: render it as a shareable image ---------- */
var holdFired=false,shEl=null;
function shRoot(){
  if(shEl)return shEl;
  shEl=D.createElement('div');shEl.id='lshare';
  shEl.innerHTML='<div class="lswrap"><img id="lsImg" alt="Lyric image"><div class="lsbar"><button id="lsClose">Close</button><button id="lsSave">Save image</button><button id="lsShare">Share</button></div></div>';
  host.appendChild(shEl);
  shEl.addEventListener('click',function(e){if(e.target===shEl)closeShare();});
  gx('#lsClose').addEventListener('click',closeShare);
  return shEl;
}
function closeShare(){if(shEl){shEl.classList.remove('on');shEl.dataset.open='';}}
function wrapLines(cx,text,maxW){
  var words=text.split(/\s+/),lines=[],cur='';
  for(var i=0;i<words.length;i++){
    var t=cur?cur+' '+words[i]:words[i];
    if(cx.measureText(t).width>maxW&&cur){lines.push(cur);cur=words[i];}
    else cur=t;
  }
  if(cur)lines.push(cur);
  return lines;
}
function renderLyricImage(text){
  var W=1080,H=1350;
  var cv=D.createElement('canvas');cv.width=W;cv.height=H;
  var cx=cv.getContext('2d');
  var g=cx.createLinearGradient(0,0,W*0.4,H);
  g.addColorStop(0,PAL.bg2||'#141418');g.addColorStop(.55,PAL.bg||'#0b0b0d');g.addColorStop(1,'#050506');
  cx.fillStyle=g;cx.fillRect(0,0,W,H);
  var rg=cx.createRadialGradient(W*0.5,H*0.32,40,W*0.5,H*0.32,W*0.85);
  rg.addColorStop(0,'rgba(255,255,255,.10)');rg.addColorStop(1,'rgba(255,255,255,0)');
  cx.fillStyle=rg;cx.fillRect(0,0,W,H);
  cx.textAlign='center';cx.textBaseline='middle';
  cx.fillStyle='#ffffff';
  var size=74;
  cx.font='700 '+size+'px "PX Display","PX Text",system-ui,sans-serif';
  var lines=wrapLines(cx,text,W-220);
  while(lines.length>6&&size>40){size-=6;cx.font='700 '+size+'px "PX Display","PX Text",system-ui,sans-serif';lines=wrapLines(cx,text,W-220);}
  var lh=size*1.26,start=H*0.5-((lines.length-1)*lh)/2;
  for(var i=0;i<lines.length;i++)cx.fillText(lines[i],W/2,start+i*lh);
  var it=engItem();
  cx.font='500 40px "PX Text",system-ui,sans-serif';
  cx.fillStyle='rgba(255,255,255,.86)';
  cx.fillText(((it&&it.trackName)||'').slice(0,60),W/2,H-190);
  cx.font='400 34px "PX Text",system-ui,sans-serif';
  cx.fillStyle='rgba(255,255,255,.55)';
  cx.fillText(((it&&it.artistName)||'').slice(0,60),W/2,H-140);
  cx.font='700 26px "PX Text",system-ui,sans-serif';
  cx.fillStyle='rgba(255,255,255,.42)';
  cx.fillText('GALAXY WEB PLAYER',W/2,120);
  return cv;
}
function openLyricShare(o){
  var it=o&&o.it;if(!it||it.k!=='line')return;
  var text=(it.words||[]).join(' ').replace(/\s+/g,' ').trim();
  if(!text)return;
  var root=shRoot();
  var cv=renderLyricImage(text);
  var img=gx('#lsImg');
  var done=function(url){
    img.src=url;
    root.classList.add('on');root.dataset.open='1';
    var sv=gx('#lsSave'),sh=gx('#lsShare');
    sv.onclick=function(){
      var a=D.createElement('a');a.href=url;a.download='galaxy-lyric.png';D.body.appendChild(a);a.click();a.remove();
    };
    sh.onclick=function(){
      try{
        cv.toBlob(function(blob){
          if(!blob)return;
          var f=new File([blob],'galaxy-lyric.png',{type:'image/png'});
          if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:text}).catch(function(){});}
          else{var a=D.createElement('a');a.href=URL.createObjectURL(blob);a.download='galaxy-lyric.png';D.body.appendChild(a);a.click();a.remove();}
        },'image/png');
      }catch(e){}
    };
  };
  try{cv.toBlob(function(b){if(b)done(URL.createObjectURL(b));},'image/png');}catch(e){done(cv.toDataURL('image/png'));}
}

function buildLyrics(data){
  var root=$('#lscroll',host);if(!root)return;
  root.innerHTML='';els=[];target=0;
  items=data?finalize(JSON.parse(JSON.stringify(data.items||data))):[];
  items.forEach(function(it){
    var li=D.createElement('div');
    li.className='li '+(it.k==='dots'?'dots ':'')+(it.a==='r'?'r':'l');
    var obj={it:it,li:li,words:[],on:false,blur:null};
    if(it.k==='dots'){
      li.innerHTML='<div class="dd"><i></i><i></i><i></i></div>';
      obj.dots=[].slice.call(li.querySelectorAll('i'));
    } else {
      var rows=it.rows||[it.words];
      var mk=function(){return rows.map(function(r){
        return '<span class="row'+(it.rows?'':' nat')+'">'+r.map(function(w){return '<span class="w">'+esc(w)+'</span>'}).join(' ')+'</span>';
      }).join('')};
      li.innerHTML='<div class="base">'+mk()+'</div><div class="lit" aria-hidden="true">'+mk()+'</div>';
      var ws=[].slice.call(li.querySelectorAll('.lit .w'));
      ws.forEach(function(el,k){
        var t=it.w[k]||it.w[it.w.length-1]||[0,0],dur=t[1]-t[0];
        var gl=!it.ll&&dur>=0.9;
        obj.words.push({el:el,s:t[0],e:t[1],w:0,glow:gl,p:-1,g:-1});
        if(gl)el.classList.add('gw');
      });
      obj.first=it.w.length?it.w[0][0]:0;
      var holdT=0,holdX=0,holdY=0;
      var cancelHold=function(){if(holdT){clearTimeout(holdT);holdT=0;}li.classList.remove('press');};
      li.addEventListener('pointerdown',function(e){
        li.classList.add('press');
        holdX=e.clientX||0;holdY=e.clientY||0;
        if(holdT)clearTimeout(holdT);
        holdT=setTimeout(function(){
          holdT=0;holdFired=true;li.classList.remove('press');li.classList.add('hold');
          setTimeout(function(){li.classList.remove('hold');},420);
          openLyricShare(obj);
        },480);
      });
      li.addEventListener('pointermove',function(e){
        if(!holdT)return;
        if(Math.abs((e.clientX||0)-holdX)>10||Math.abs((e.clientY||0)-holdY)>10)cancelHold();
      });
      li.addEventListener('pointerup',cancelHold);
      li.addEventListener('pointercancel',cancelHold);
      li.addEventListener('pointerleave',cancelHold);
      li.addEventListener('click',function(){
        li.classList.remove('press');
        if(holdFired){holdFired=false;return;}
        engSeek(Math.max(0,(obj.first||0)-0.05));
      });
    }
    root.appendChild(li);els.push(obj);
  });
  requestAnimationFrame(measure);
  $('#lyr',host).classList.toggle('manual',!els.length);
  if(!els.length)root.innerHTML='<div class="li l"><div class="base"><span class="row nat"><span class="w">No synced lyrics for this track.</span></span></div></div>';
}
var mw=0;
/* keep the whole 390x848 canvas inside the visible viewport, so the transport
   row never lands under the browser's bottom bar */
function fitDevice(){
  var vv=window.visualViewport;
  var h=(vv&&vv.height)||window.innerHeight||848;
  var w=(vv&&vv.width)||window.innerWidth||390;
  var s=Math.min(1,h/848,w/390);
  if(host){host.style.setProperty('--gxs',s.toFixed(4));host.style.setProperty('--gxh',Math.round(h)+'px');}
}
if(window.visualViewport){
  window.visualViewport.addEventListener('resize',fitDevice);
  window.visualViewport.addEventListener('scroll',fitDevice);
}
window.addEventListener('resize',fitDevice);
window.addEventListener('orientationchange',fitDevice);
fitDevice();

function measure(){
  var W=window.innerWidth,all=(W!==mw);mw=W;
  els.forEach(function(o){
    o.top=o.li.offsetTop;
    if(o.words&&(all||!o.wdone)){
      var tot=0;
      o.words.forEach(function(w){w.w=w.el.offsetWidth;w.o=w.el.offsetLeft;if(w.o+w.w>tot)tot=w.o+w.w;});
      /* wrapped lines: the sweep must follow reading order, row after row */
      var rows={},order=[];
      o.words.forEach(function(w){var t=w.el.offsetTop;if(!rows[t]){rows[t]=[];order.push(t);}rows[t].push(w);});
      order.sort(function(a,b){return a-b});
      var acc=0;
      order.forEach(function(t){var rw=0;rows[t].forEach(function(w){if(w.o+w.w>rw)rw=w.o+w.w;});rows[t].rs=acc;acc+=rw;});
      o.words.forEach(function(w){w.rs=rows[w.el.offsetTop].rs;});
      o.total=acc||tot;o.wdone=1;
    }
  });
  placeTarget(curY==null);
}
if(D.fonts&&D.fonts.ready)D.fonts.ready.then(measure);
function targetIndex(t){
  var ti=0;
  for(var i=0;i<items.length;i++){if(items[i].trig!==null&&items[i].trig<=t)ti=i;}
  return ti;
}
/* his reference follows the next line with a damped pull (12% of the remaining
   distance each frame) instead of a retargeted CSS transition */
var curY=null,tgtY=null;
function targetY(){
  if(!els.length||!els[target]||els[target].top==null)return null;
  return ANCHOR_TOP-els[target].top;
}
function applyY(y){var sc=$('#lscroll',host);if(sc)sc.style.transform='translate3d(0,'+y.toFixed(2)+'px,0)';}
function placeTarget(instant){
  var y=targetY();if(y==null)return;
  tgtY=y;
  if(instant){curY=y;applyY(y);}
}
function lerpScroll(){
  if(tgtY==null)return;
  if(curY==null){curY=tgtY;applyY(curY);return;}
  var d=tgtY-curY;
  if(Math.abs(d)<0.35){if(d!==0){curY=tgtY;applyY(curY);}return;}
  curY+=d*0.12;applyY(curY);
}
function blurFor(d){return d>=0?BLUR_AFTER[Math.min(d,BLUR_AFTER.length-1)]:BLUR_BEFORE[Math.min(-d,BLUR_BEFORE.length-1)];}
function updateLyrics(t){
  if(!els.length)return;
  var lt=t;
  var ti=targetIndex(lt);
  if(ti!==target){target=ti;measure();placeTarget(false);}
  lerpScroll();
  els.forEach(function(o,i){
    var it=o.it;
    var active=it.k==='line'?(lt>=o.first-0.02&&lt<it.e):(lt>=it.f0-0.4&&lt<it.e);
    var b=active?0:blurFor(i-target);
    if(i===target)b=0;
    if(o.blur!==b){o.blur=b;o.li.style.filter=b?'blur('+b+'px)':'';}
    if(it.k==='line'){
      var on=lt>=o.first-0.02&&lt<it.e;
      if(on!==o.on){o.on=on;o.li.classList.toggle('on',on);}
      if(on||o.dirty){
        o.dirty=on;
        if(it.ll){
          /* only line timings exist: one sweep across the line, no per-word gating */
          var P=clamp((lt-o.first)/Math.max(0.05,it.e-o.first),0,1);
          var xg=P*(o.total||0);
          if(Math.abs(P-(o.lp||-1))>0.0015){
            o.lp=P;
            o.words.forEach(function(w){
              var xr=xg-(w.rs||0);
              var a=xr-w.o-SOFT,b=xr-w.o;
              w.el.style.setProperty('--a',a.toFixed(1)+'px');
              w.el.style.setProperty('--b',b.toFixed(1)+'px');
            });
          }
        } else {
          o.words.forEach(function(w){
            var p=clamp((lt-w.s)/Math.max(0.04,w.e-w.s));
            if(Math.abs(p-w.p)>0.002){
              w.p=p;var W=w.w+SOFT,x=p*W;
              w.el.style.setProperty('--a',(x-SOFT).toFixed(1)+'px');
              w.el.style.setProperty('--b',x.toFixed(1)+'px');
            }
            if(w.glow){
              var g=0;
              if(lt>=w.s)g=lt<w.e?clamp((lt-w.s)/0.35):clamp(1-(lt-w.e)/0.7);
              if(Math.abs(g-w.g)>0.01){w.g=g;w.el.style.setProperty('--g',g.toFixed(3));}
            }
          });
        }
      }
    } else {
      var seg=(it.f1-it.f0)/3;
      var sc=(11.85+1.15*Math.cos(2*Math.PI*(lt-it.f0-0.45)/4.7))/12;
      (o.dots||[]).forEach(function(d,k){
        var f=clamp((lt-it.f0-k*seg)/seg);
        d.style.setProperty('--fa',(0.17+0.83*f).toFixed(3));
        d.style.setProperty('--sc',sc.toFixed(3));
      });
    }
  });
}



/* ---------- shuffle / repeat / autoplay: driven by the site's own state ---------- */
function qState(){
  var shufOn=false,repV=0,autoOn=false;
  try{shufOn=!!shuf}catch(e){}
  try{repV=rep||0}catch(e){}
  try{var a=D.querySelector('#autoSw');autoOn=!!(a&&a.classList.contains('on'))}catch(e){}
  var qS=gx('#qS'),qR=gx('#qR'),qA=gx('#qA');
  if(qS)qS.classList.toggle('act',shufOn);
  if(qR){qR.classList.toggle('act',repV>0);qR.classList.toggle('rep1',repV===2);}
  if(qA)qA.classList.toggle('act',autoOn);
}
function wireModes(){
  var qS=gx('#qS'),qR=gx('#qR'),qA=gx('#qA');
  if(qS&&!qS.__w){qS.__w=1;qS.addEventListener('click',function(e){e.stopPropagation();
    try{D.querySelector('#shuf').click()}catch(err){}
    qState();});}
  if(qR&&!qR.__w){qR.__w=1;qR.addEventListener('click',function(e){e.stopPropagation();
    try{D.querySelector('#rep').click()}catch(err){}
    qState();});}
  if(qA&&!qA.__w){qA.__w=1;qA.addEventListener('click',function(e){e.stopPropagation();
    try{var row=D.querySelector('#set-autoplay');if(row)row.click();else{var a=D.querySelector('#autoSw');if(a)a.click();}}catch(err){}
    qState();});}
  qState();
}

/* ---------- up next: his queue view, filled from the site's queue ---------- */
function ensureQList(){
  var q=gx('#queue');if(!q)return null;
  var l=$('#gxQList',q);
  if(!l){l=D.createElement('div');l.id='gxQList';q.appendChild(l);}
  return l;
}
function renderQ(){
  var l=ensureQList();if(!l)return;
  var list=[],now=-1;
  try{list=(typeof Q!=='undefined'&&Q)||[];}catch(e){}
  try{now=(typeof qi!=='undefined')?qi:-1;}catch(e){}
  var h='';
  list.forEach(function(it,i){
    var art=it.art?String(it.art).replace(/"/g,'%22'):'';
    h+='<div class="gxq'+(i===now?' now':'')+'" data-i="'+i+'">'
      +'<span class="gxq-a"'+(art?' style="background-image:url(\''+art+'\')"':'')+'></span>'
      +'<span class="gxq-t"><b>'+esc(it.trackName||'')+'</b><i>'+esc(it.artistName||'')+'</i></span>'
      +'<span class="gxq-n">'+(i===now?'<svg viewBox="0 0 24 24"><path d="M4 14v-2M9 18V6M14 15V9M19 17V7"/></svg>':'')+'</span></div>';
  });
  if(!h)h='<div class="gxq-empty">Nothing up next.</div>';
  l.innerHTML=h;
  [].slice.call(l.querySelectorAll('.gxq')).forEach(function(row){
    row.addEventListener('click',function(e){
      e.stopPropagation();
      var i=+row.getAttribute('data-i');
      try{startSong(i)}catch(err){}
      setView('np');
    });
  });
}

/* ---------- cover-art tint behind the lyrics ---------- */
var tintA=null,tintB=null,tintFlip=false,tintUrl='';
function setTint(url){
  if(!tintA)return;
  if(url!==tintUrl){
    tintUrl=url;
    var next=tintFlip?tintA:tintB,prev=tintFlip?tintB:tintA;
    tintFlip=!tintFlip;
    next.style.backgroundImage=url?'url("'+String(url).replace(/"/g,'%22')+'")':'none';
    next.style.opacity=url?'1':'0';
    prev.style.opacity='0';
    paletteFrom(url);
    applyLayout(url);
  }
}

/* ---------- colour: one palette from the cover art, for every view ---------- */
function tsec(v){
  if(v==null)return 0;v=String(v).trim();
  if(/^\d+(\.\d+)?$/.test(v))return parseFloat(v);
  var p=v.split(':'),sec=parseFloat(p.pop())||0,m=p.length?parseFloat(p.pop())||0:0,h=p.length?parseFloat(p.pop())||0:0;
  return h*3600+m*60+sec;
}
function parseTTML(txt){
  var doc=null;
  try{doc=new DOMParser().parseFromString(txt,'text/xml')}catch(e){return null}
  if(!doc)return null;
  var ps=[].slice.call(doc.getElementsByTagName('p')),items=[];
  ps.forEach(function(p){
    var spans=[].slice.call(p.getElementsByTagName('span'));
    var words=[],w=[],text='';
    spans.forEach(function(sp){
      var t=(sp.textContent||'').trim();if(!t)return;
      var b=tsec(sp.getAttribute('begin')),e=tsec(sp.getAttribute('end'));
      if(!isFinite(b)||!isFinite(e)||e<=b)return;
      words.push(t);w.push([+b.toFixed(3),+e.toFixed(3)]);text+=t+' ';
    });
    if(!words.length)return;
    var rtl=/[\u0590-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);
    var pe=tsec(p.getAttribute('end'))||w[w.length-1][1];
    items.push({k:'line',a:rtl?'r':'l',words:words,w:w,e:+pe.toFixed(3)});
  });
  return items.length?{items:items}:null;
}
/* iTunes fills album + duration when the item has neither, so the lyrics
   cache has a chance to match. It never blocks playback: it races a 1.2s
   timer and on a slow or failed lookup the request goes out as it did before. */
function itunesFill(it){
  if(!it||!it.trackName)return Promise.resolve();
  if(it.album&&it.dur>0)return Promise.resolve();
  var q=encodeURIComponent((it.artistName||'')+' '+it.trackName);
  var p=fetch('https://itunes.apple.com/search?media=music&entity=song&limit=1&term='+q)
    .then(function(r){return r.ok?r.json():null})
    .then(function(j){
      var r=j&&j.results&&j.results[0];if(!r)return;
      if(!it.album&&r.collectionName)it.album=r.collectionName;
      if(!(it.dur>0)&&r.trackTimeMillis)it.dur=r.trackTimeMillis/1000;
    }).catch(function(){});
  var slow=new Promise(function(z){setTimeout(z,1200)});
  return Promise.race([p,slow]);
}
function fetchTTML(it){
  if(!it||!it.trackName)return Promise.resolve(null);
  return itunesFill(it).then(function(){ return ttmlRequest(it); });
}
function ttmlRequest(it){
  var qs='?s='+encodeURIComponent(it.trackName)
    +'&a='+encodeURIComponent(it.artistName||'')
    +'&al='+encodeURIComponent(it.album||'')
    +'&d='+Math.round(it.dur||0);
  // our own Pages Function first, so it works with or without upstream CORS
  return fetch('/api/lyrics'+qs).then(function(r){
    if(!r.ok)throw new Error('proxy '+r.status);
    return r.json();
  }).then(function(j){return j&&j.ttml?j.ttml:null})
  .catch(function(){
    return fetch('https://api.betterlyrics.org/getLyrics'+qs,{mode:'cors'})
      .then(function(r){return r.ok?r.json():null})
      .then(function(j){return j&&j.ttml?j.ttml:null})
      .catch(function(){return null});
  });
}
var PAL={bg:'#0b0b0d',bg2:'#141418',ac:'#ffffff',ac2:'#ffffff'};
function setPalette(bg,ac){
  PAL={bg:bg,bg2:shade(bg,1.25),ac:ac,ac2:shade(ac,1.15)};
  if(!host)return;
  host.style.setProperty('--gx-bg',PAL.bg);
  host.style.setProperty('--gx-bg2',PAL.bg2);
  host.style.setProperty('--gx-ac',PAL.ac);
  host.style.setProperty('--gx-ac2',PAL.ac2);
  var bgq=npEl?npEl.querySelector('.bgq'):null;
  if(bgq){
    var top=shade(PAL.bg,1.55),mid=shade(PAL.bg,1.18),bot=shade(PAL.bg,0.85);
    bgq.style.background='linear-gradient(180deg,'+top+' 0%,'+mid+' 45%,'+bot+' 100%)';
    bgq.style.opacity='1';
  }
}
function clamp255(v){return Math.max(0,Math.min(255,Math.round(v)))}
function hex(r,g,b){return '#'+[r,g,b].map(function(v){var h=clamp255(v).toString(16);return h.length<2?'0'+h:h}).join('')}
function shade(h,k){
  var m=/^#?([0-9a-f]{6})$/i.exec(h);if(!m)return h;
  var n=parseInt(m[1],16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
  return hex(r*k,g*k,b*k);
}
function rgb2hsl(r,g,b){
  r/=255;g/=255;b/=255;
  var mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn,s=0,h=0;
  if(d){s=l>0.5?d/(2-mx-mn):d/(mx+mn);
    if(mx===r)h=((g-b)/d+(g<b?6:0));else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;}
  return [h,s,l];
}
function paletteFrom(url){
  if(!url){setPalette('#0b0b0d','#ffffff');return;}
  var im=new Image();
  im.crossOrigin='anonymous';
  im.onload=function(){
    try{
      var n=48,c=document.createElement('canvas');c.width=n;c.height=n;
      var x=c.getContext('2d');x.drawImage(im,0,0,n,n);
      var d=x.getImageData(0,0,n,n).data;
      var best=null,bestW=-1,sumR=0,sumG=0,sumB=0,cnt=0;
      for(var i=0;i<d.length;i+=4){
        var r=d[i],g=d[i+1],b=d[i+2];
        if(d[i+3]<200)continue;
        var hsl=rgb2hsl(r,g,b),h=hsl[0],s=hsl[1],l=hsl[2];
        if(l<0.10||l>0.94)continue;
        sumR+=r;sumG+=g;sumB+=b;cnt++;
        var w=s*(1-Math.abs(l-0.55));
        if(w>bestW){bestW=w;best=[r,g,b,h,s,l];}
      }
      if(!best||bestW<0.02){
        if(cnt){var mr=sumR/cnt,mg=sumG/cnt,mb=sumB/cnt;best=[mr,mg,mb].concat(rgb2hsl(mr,mg,mb));}
        else{setPalette('#0b0b0d','#ffffff');return;}
      }
      var R=best[0],G=best[1],B=best[2],H=best[3],S=best[4],L=best[5];
      // dark background in the art's own hue, dark enough for white text
      var bgL=Math.max(0.045,Math.min(0.13,L*0.30));
      var bgR,bgG,bgB;
      if(S<0.08){bgR=bgG=bgB=bgL*255;}
      else{var c2=hsl2rgb(H,Math.min(1,S*1.05),bgL);bgR=c2[0];bgG=c2[1];bgB=c2[2];}
      // accent: the art's hue, lifted so it reads on the dark background
      var acS=Math.max(0.35,Math.min(0.95,S*1.15)),acL=Math.max(0.55,Math.min(0.80,L<0.35?0.62:L));
      var a2=S<0.08?[255,255,255]:hsl2rgb(H,acS,acL);
      setPalette(hex(bgR,bgG,bgB),S<0.08?'#ffffff':hex(a2[0],a2[1],a2[2]));
    }catch(e){ setPalette('#0b0b0d','#ffffff'); }
  };
  im.onerror=function(){setPalette('#0b0b0d','#ffffff')};
  im.src=url;
}
function hsl2rgb(h,s,l){
  h=((h%360)+360)%360/360;
  if(!s)return [l*255,l*255,l*255];
  var q=l<0.5?l*(1+s):l+s-l*s,p=2*l-q;
  function f(t){t=t<0?t+1:t>1?t-1:t;
    if(t<1/6)return p+(q-p)*6*t;
    if(t<1/2)return q;
    if(t<2/3)return p+(q-p)*(2/3-t)*6;
    return p;}
  return [f(h+1/3)*255,f(h)*255,f(h-1/3)*255];
}
/* two cover layouts, chosen by the art itself */
function layoutFor(w,h){
  if(!w||!h)return 'merged';
  var a=w/h;
  return (a>=0.92&&a<=1.08)?'merged':'separate';
}
function applyLayout(url){
  if(!npEl)return;
  if(!url){npEl.dataset.layout='merged';return;}
  var im=new Image();
  im.onload=function(){ if(npEl)npEl.dataset.layout=layoutFor(im.naturalWidth,im.naturalHeight); };
  im.onerror=function(){ if(npEl)npEl.dataset.layout='merged'; };
  im.src=url;
}

/* ---------- build / show ---------- */
function build(){
  if(host)return;
  host=D.createElement('div');
  host.id='gxP';
  host.className='bare';
  host.innerHTML='<div id="stage"><div id="device">'+MARKUP+'</div></div>';
  D.body.appendChild(host);
  npEl=$('#np',host);
  fitDevice();
  var dev=$('#device',host);
  var t=$('#gxTint',host);
  if(!t){
    t=D.createElement('div');t.id='gxTint';
    t.innerHTML='<span class="ta"></span><span class="tb"></span>';
    npEl.insertBefore(t,npEl.firstChild);
  }
  tintA=$('.ta',t);tintB=$('.tb',t);
  wire();
  wireModes();
  meta(true);
}

function gx(s){return $(s,host);}

function wire(){
  var b;
  if((b=gx('#bPlay')))b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();engToggle();paint(true);});
  if((b=gx('#bRew')))b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();engPrev();});
  if((b=gx('#bFwd')))b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();engNext();});
  if((b=gx('#bStar')))b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
    try{toggleFav(engItem())}catch(err){}
    setTimeout(function(){star()},120);});
  if((b=gx('#bMore')))b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
    try{var mb=D.querySelector('#pl-more');if(mb)mb.click();else openMenu(engItem());}catch(err){}});
  if((b=gx('#bLyr')))b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();setView(view==='lyrics'?'np':'lyrics');});
  if((b=gx('#bQ')))b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();setView(view==='queue'?'np':'queue');});
  if((b=gx('#art')))b.addEventListener('click',function(e){e.stopPropagation();setView('np');});
  var hit=gx('#pbHit'),track=gx('#pbTrack'),drag=false;
  function pos(e){
    var r=track.getBoundingClientRect(),x=(e.touches?e.touches[0].clientX:e.clientX)-r.left;
    return clamp(x/r.width,0,1);
  }
  function apply(e){var p=pos(e),d=engDur();if(d>0)engSeek(p*d);}
  if(hit){
    hit.addEventListener('pointerdown',function(e){e.stopPropagation();drag=true;try{hit.setPointerCapture(e.pointerId)}catch(err){};apply(e);});
    hit.addEventListener('pointermove',function(e){if(drag)apply(e);});
    hit.addEventListener('pointerup',function(e){if(drag){apply(e);drag=false;}});
    hit.addEventListener('pointercancel',function(){drag=false;});
  }
  // close
  var back=gx('#gxClose');
  if(!back){
    back=D.createElement('button');back.id='gxClose';back.type='button';back.setAttribute('aria-label','Close player');
    back.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>';
    back.addEventListener('click',function(e){e.stopPropagation();try{closePl()}catch(err){}});
    host.appendChild(back);
  }
  if(!$('#gxCredit',host)){
    var cr=D.createElement('a');cr.id='gxCredit';
    cr.href='https://betterlyrics.org';cr.target='_blank';cr.rel='noopener nofollow';
    cr.textContent='Lyrics by Better Lyrics';
    cr.addEventListener('click',function(e){e.stopPropagation();});
    host.appendChild(cr);
  }
}

function setView(v){
  if(view===v)return;
  view=v;
  npEl.dataset.view=v;
  host.classList.toggle('lyr-view',v==='lyrics');
  var bl=gx('#bLyr'),bq=gx('#bQ');
  if(bl)bl.classList.toggle('act',v==='lyrics');
  if(bq)bq.classList.toggle('act',v==='queue');
  if(v==='lyrics'){try{npEl.scrollTop=0}catch(e){}requestAnimationFrame(function(){mqSetup();measure();placeTarget(true);});}
  if(v==='queue'){renderQ();wireModes();}
  mqSetup();
}

function star(){
  var b=gx('#bStar');if(!b)return;
  var it=engItem(),on=false;
  try{on=!!(it&&typeof favMatch==='function'&&favMatch(it))}catch(e){}
  b.classList.toggle('act',on);
  b.classList.toggle('on',on);
}


/* ---------- title marquee: scrolls when it does not fit, ellipsis while paused ---------- */
var mqPlain=0,mqWrapped=false,mqGap=56,mqT0=(window.performance||Date).now(),mqTimer=0;
function mqSetup(sched){
  var ttl=gx('#ttl'),s=gx('#ttlS');if(!ttl||!s)return;
  var it=engItem(),title=(it&&it.trackName)||'Nothing playing';
  ttl.classList.remove('ov','sc','rest');
  s.style.transform='';
  s.textContent=title;
  s.style.fontSize='';
  var box=(ttl&&ttl.clientWidth)||(npEl&&npEl.dataset.view==='np'?240:168);
  mqPlain=s.scrollWidth;
  mqWrapped=false;
  if(mqPlain>box&&mqPlain<=box+16&&box>40){
    var fs=parseFloat(getComputedStyle(s).fontSize)||19;
    var nf=Math.max(15,Math.floor(fs*box/mqPlain*10)/10);
    s.style.fontSize=nf+'px';
    mqPlain=s.scrollWidth;
  }
  if(mqPlain>box+8){
    mqWrapped=true;
    ttl.classList.add('ov');
    s.innerHTML=esc(title)+'<i style="display:inline-block;width:'+mqGap+'px"></i>'+esc(title);
  }
  mqT0=(window.performance||Date).now();
  if(mqTimer){clearTimeout(mqTimer);mqTimer=0;}
  if(sched!==false)mqTimer=setTimeout(function(){mqTimer=0;mqSetup(false);},700);
}
function mqTick(now){
  var ttl=gx('#ttl'),s=gx('#ttlS');if(!ttl||!s)return;
  if(!mqWrapped){
    if(s.style.transform)s.style.transform='';
    if(ttl.classList.contains('ov')||ttl.classList.contains('sc')||ttl.classList.contains('rest'))ttl.classList.remove('ov','sc','rest');
    return;
  }
  var box=ttl.clientWidth||1;
  var cycle=mqPlain+mqGap,speed=38,pause=1.6;
  var T=((now-mqT0)/1000)%(cycle/speed+pause);
  var x=T<pause?0:(T-pause)*speed;
  ttl.classList.toggle('rest',T<pause);
  s.style.transform='translate3d('+(-x).toFixed(1)+'px,0,0)';
  ttl.classList.toggle('sc',x>2&&x<cycle-box);
  ttl.classList.toggle('ov',true);
}

function meta(force){
  var it=engItem();
  var key=it?[it.trackName,it.artistName,it.art].join('|'):'';
  if(!force&&key===curKey)return;
  curKey=key;
  var ttl=gx('#ttlS'),art=gx('#artImg'),nm=gx('#art-name');
  var title=it?it.trackName:'Nothing playing';
  var artist=it?(it.artistName||'Your file'):'Pick a song';
  if(ttl){ttl.textContent=title;ttl.setAttribute('title',title);}
  if(nm){nm.textContent=artist;nm.setAttribute('title',artist);}
  mqSetup();
  if(art){
    var u=it&&it.art?it.art:'';
    art.style.backgroundImage=u?'url("'+String(u).replace(/"/g,'%22')+'" )':'none';
    art.classList.toggle('empty',!u);
  }
  setTint(it&&it.art?it.art:'');
  star();
  loadLyrics(it);
}

function loadLyrics(it){
  var my=++lyrToken;lyrKey=it?[it.trackName,it.artistName].join('|'):'';
  if(!it){buildLyrics(null);return;}
  var done=false;
  function finish(syn,plain){
    if(my!==lyrToken||done)return;done=true;
    if(syn){buildLyrics(syn);return;}
    if(plain&&plain.length){
      var list=plain.map(function(t){return {k:'line',a:/[\u0590-\u08FF]/.test(t)?'r':'l',words:t.split(/\s+/),w:[],e:null};});
      buildLyrics(list);
      els.forEach(function(o){o.first=1e9;});
      return;
    }
    buildLyrics(null);
  }
  fetchTTML(it).then(function(ttml){
    if(my!==lyrToken||done)return;
    var syn=ttml?parseTTML(ttml):null;
    if(syn){finish(syn);return;}
    if(typeof getLyrics!=='function'){finish(null,null);return;}
    Promise.resolve().then(function(){return getLyrics(it)}).then(function(res){
      finish(res&&res.syncedLyrics?parseLRC(res.syncedLyrics):null,
             res&&res.plainLyrics?String(res.plainLyrics).split(/\r?\n/).filter(Boolean):null);
    }).catch(function(){finish(null,null)});
  }).catch(function(){finish(null,null)});
}

function paint(force){
  var t=engTime()+engOffset(),d=engDur();
  if(force)lastPaint=-1;
  if(t===lastPaint){
    if(view==='lyrics')updateLyrics(t);
    return;
  }
  lastPaint=t;
  var f=gx('#pbFill'),te=gx('#tE'),tr=gx('#tR'),pl=gx('#bPlay'),trk=gx('#pbTrack');
  if(f)f.style.width=(d>0&&trk?clamp(t/d,0,1)*trk.offsetWidth:0).toFixed(1)+'px';
  if(te)te.textContent=fmt(t);
  if(tr)tr.textContent=fmt(d);
  if(pl){var p=engPlaying();if(pl.dataset.p!==String(p)){pl.dataset.p=String(p);pl.innerHTML=p?SVG_PAUSE:SVG_PLAY;}}
  if(view==='lyrics')updateLyrics(t);
}

var lastGs=0;
function frame(now){
  var gs=Math.min(window.innerWidth/390,window.innerHeight/848);
  if(host&&Math.abs(gs-lastGs)>0.001){lastGs=gs;host.style.setProperty('--gs',gs.toFixed(4));host.style.setProperty('--s',gs.toFixed(4));}
  var open=false;
  try{var pl=D.querySelector('#pl');open=!!(pl&&pl.classList.contains('open'));}catch(e){}
  if(open!==shown){
    shown=open;
    D.body.classList.toggle('gxp-on',shown);
    if(shown){build();host.style.display='block';meta(true);measure();placeTarget(true);}
    else if(host){host.style.display='none';}
  }
  if(shown){meta(false);paint(false);mqTick(now||(window.performance||Date).now());}
  requestAnimationFrame(frame);
}

function boot(){build();host.style.display='none';requestAnimationFrame(frame);}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
window.__gxPlayer={show:function(){try{openPl()}catch(e){}},hide:function(){try{closePl()}catch(e){}},
  state:function(){return {shown:shown,view:view,key:curKey,items:items.length,target:target,els:els.length,first:els.map(function(o){return o.first}),ends:items.map(function(i){return i.e}),on:els.map(function(o){return o.on})};}};
})();
