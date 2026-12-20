/* Galaxy web: sign-in, recovery, account page, two-step verification and privacy.
   Loaded after the site's own script. It reuses the site's session, Supabase config
   and styling. Nothing here sends SMS or can bill: the phone number is a profile
   detail only, and two-step verification uses an authenticator app (TOTP). */
(function(){
'use strict';

/* ---- rules in one place ---- */
var HANDLE_RULES={early:3,earlyDays:30,laterDays:180,min:3,max:20}; // first 3 changes: every 30 days, after that: every 180 days
var PRIVACY_KEYS=[
  ['email','Email address'],['phone','Phone number'],['dob','Date of birth'],
  ['favorites','Favorites'],['playlists','Playlists'],['following','Shows you follow']
];

/* ---- Arabic ---- */
Object.assign(AR,{
 'Forgot password?':'نسيت كلمة المرور؟','Reset your password':'إعادة تعيين كلمة المرور',
 "Enter your email and we'll send you a link to set a new password.":'اكتب بريدك الإلكتروني وسنرسل لك رابطاً لتعيين كلمة مرور جديدة.',
 'Send reset link':'أرسل رابط الإعادة','Send again':'أرسل مرة أخرى','Back to sign in':'العودة لتسجيل الدخول',
 'Two-step verification':'التحقق بخطوتين','Enter the 6-digit code from your authenticator app.':'اكتب الرمز المكوّن من 6 أرقام من تطبيق المصادقة.',
 'Verify':'تحقق','6-digit code':'رمز من 6 أرقام','Choose a new password':'اختر كلمة مرور جديدة','New password':'كلمة المرور الجديدة','Repeat new password':'أعد كتابة كلمة المرور',
 'Save new password':'احفظ كلمة المرور الجديدة','Passwords do not match.':'كلمتا المرور غير متطابقتين.',
 "If that email has an account, a reset link is on its way. Check your spam folder too.":'إذا كان لهذا البريد حساب، فرابط الإعادة في طريقه إليك. تحقق من البريد المزعج أيضاً.',
 'Password updated. Sign in with your new password.':'تم تحديث كلمة المرور. سجّل الدخول بكلمة المرور الجديدة.',
 'Wrong email or password.':'البريد الإلكتروني أو كلمة المرور غير صحيحة.','Enter a valid email address.':'اكتب بريداً إلكترونياً صحيحاً.','Password needs 6+ characters.':'كلمة المرور تحتاج 6 أحرف على الأقل.',
 'Confirm your email first, then sign in.':'أكّد بريدك الإلكتروني أولاً ثم سجّل الدخول.','This email already has an account. Sign in instead.':'هذا البريد لديه حساب بالفعل. سجّل الدخول بدلاً من ذلك.',
 'That password is too weak. Try a longer one.':'كلمة المرور ضعيفة. جرّب كلمة أطول.','Too many attempts. Wait a few minutes and try again.':'محاولات كثيرة. انتظر بضع دقائق ثم حاول مجدداً.',
 "Can't reach the server. Check your connection and try again.":'تعذّر الاتصال بالخادم. تحقق من الإنترنت وحاول مجدداً.',
 'That code is wrong or expired. Try the new code in your app.':'الرمز خاطئ أو منتهي. جرّب الرمز الجديد في التطبيق.',
 'This link has expired or was already used. Request a new one.':'انتهت صلاحية الرابط أو استُخدم من قبل. اطلب رابطاً جديداً.',
 'Choose a password different from your current one.':'اختر كلمة مرور مختلفة عن الحالية.','Something went wrong. Try again.':'حدث خطأ ما. حاول مجدداً.',
 'Your session ended. Sign in again.':'انتهت جلستك. سجّل الدخول مجدداً.','Please wait…':'يرجى الانتظار…',
 'Account':'الحساب','Account & privacy':'الحساب والخصوصية','Handle, email, phone and who can see what':'المعرّف والبريد والهاتف ومن يرى ماذا',
 'Profile details':'تفاصيل الملف','Handle':'المعرّف','Change':'تغيير','Email':'البريد الإلكتروني','Phone number':'رقم الهاتف','Date of birth':'تاريخ الميلاد',
 'Save details':'احفظ التفاصيل','Saved':'تم الحفظ','Details saved':'تم حفظ التفاصيل',
 'Shown on your profile only if you allow it below. Galaxy never sends codes to this number.':'يظهر في ملفك فقط إذا سمحت بذلك أدناه. لا يرسل Galaxy أي رموز لهذا الرقم.',
 'Enter a valid phone number, for example +201001234567.':'اكتب رقم هاتف صحيحاً، مثل ‎+201001234567.','Enter a valid date of birth.':'اكتب تاريخ ميلاد صحيحاً.',
 'New handle':'المعرّف الجديد','Current password':'كلمة المرور الحالية','Save handle':'احفظ المعرّف','Cancel':'إلغاء',
 'Handle can use letters, numbers and underscores, 3 to 20 characters.':'يمكن للمعرّف أن يحتوي حروفاً وأرقاماً وشرطة سفلية، من 3 إلى 20 خانة.',
 'That is already your handle.':'هذا هو معرّفك الحالي بالفعل.','Wrong password.':'كلمة المرور غير صحيحة.','Handle updated':'تم تحديث المعرّف',
 'Enter your password to change your handle.':'اكتب كلمة المرور لتغيير المعرّف.',
 'Authenticator app':'تطبيق المصادقة','On':'مفعّل','Off':'متوقف','Turn on':'تفعيل','Turn off':'إيقاف',
 'Scan this with your authenticator app, or type the key in by hand. Then enter the 6-digit code it shows.':'امسح هذا الرمز بتطبيق المصادقة أو اكتب المفتاح يدوياً. ثم اكتب الرمز المكوّن من 6 أرقام الذي يظهر.',
 'Key':'المفتاح','Confirm and turn on':'أكّد وفعّل','Two-step verification is on':'التحقق بخطوتين مفعّل','Two-step verification is off':'التحقق بخطوتين متوقف',
 'Enter a code from your app to turn it off.':'اكتب رمزاً من التطبيق لإيقافه.','Turn off two-step verification':'أوقف التحقق بخطوتين',
 'Who can see on your profile':'من يمكنه رؤية ملفك','Your name and handle are always visible to other listeners. Everything else is private until you turn it on.':'اسمك ومعرّفك ظاهران دائماً للمستمعين. كل شيء آخر خاص حتى تفعّله.',
 'Email address':'البريد الإلكتروني','Favorites':'المفضلة','Playlists':'قوائم التشغيل','Shows you follow':'البرامج التي تتابعها',
 'Private':'خاص','Public':'عام',
 'You can change it once every 30 days.':'يمكنك تغييره مرة كل 30 يوماً.','You can change it once every 180 days.':'يمكنك تغييره مرة كل 180 يوماً.',
 'Sign in to manage your account.':'سجّل الدخول لإدارة حسابك.'
});
function T(s){ return (typeof LANG!=='undefined'&&LANG==='ar'&&AR[s])||s; }

/* ---- network ---- */
async function au(path,o){
  o=o||{};
  var h={'apikey':SB.key,'Content-Type':'application/json','Authorization':'Bearer '+(o.token||SB.key)};
  try{
    var r=await fetch(SB.url+'/auth/v1/'+path,{method:o.method||'POST',headers:h,body:o.body?JSON.stringify(o.body):undefined});
    var j=await r.json().catch(function(){return {}});
    return {ok:r.ok,status:r.status,j:j||{}};
  }catch(e){ return {ok:false,status:0,j:{}}; }
}
async function refreshSession(){
  if(!session||!session.refresh_token) return false;
  var r=await au('token?grant_type=refresh_token',{body:{refresh_token:session.refresh_token}});
  if(!r.ok||!r.j.access_token) return false;
  keepSession(r.j); return true;
}
function keepSession(j){ session=Object.assign({},session,j); store.set('session',JSON.stringify(session)); }
async function aua(path,o){
  o=Object.assign({},o,{token:session&&session.access_token});
  var r=await au(path,o);
  if(r.status===401&&await refreshSession()){ o.token=session.access_token; r=await au(path,o); }
  return r;
}
function errText(r){
  var j=(r&&r.j)||{}, code=(j.error_code||j.code||'')+'', msg=(j.msg||j.message||j.error_description||'')+'';
  if(!r||r.status===0) return "Can't reach the server. Check your connection and try again.";
  if(code==='invalid_credentials'||/invalid login/i.test(msg)) return 'Wrong email or password.';
  if(code==='email_not_confirmed'||/not confirmed/i.test(msg)) return 'Confirm your email first, then sign in.';
  if(code==='user_already_exists'||/already registered|already been registered/i.test(msg)) return 'This email already has an account. Sign in instead.';
  if(code==='weak_password'||/password.*(short|weak|at least)/i.test(msg)) return 'That password is too weak. Try a longer one.';
  if(r.status===429||/rate limit/i.test(code+msg)) return 'Too many attempts. Wait a few minutes and try again.';
  if(code==='mfa_verification_failed'||code==='mfa_challenge_expired'||/invalid totp|mfa/i.test(msg)) return 'That code is wrong or expired. Try the new code in your app.';
  if(code==='otp_expired'||/expired/i.test(msg)) return 'This link has expired or was already used. Request a new one.';
  if(code==='same_password'||/different from the old/i.test(msg)) return 'Choose a password different from your current one.';
  if(r.status===401) return 'Your session ended. Sign in again.';
  return 'Something went wrong. Try again.';
}
async function getUser(){
  if(!session) return null;
  var r=await aua('user',{method:'GET'});
  if(r.ok&&r.j&&r.j.id){ session.user=r.j; store.set('session',JSON.stringify(session)); return r.j; }
  return session.user||null;
}
async function putUser(body){
  var r=await aua('user',{method:'PUT',body:body});
  if(r.ok&&r.j&&r.j.id){ session.user=r.j; store.set('session',JSON.stringify(session)); }
  return r;
}
function meta(){ return (session&&session.user&&session.user.user_metadata)||{}; }

/* ---- styles ---- */
var css=document.createElement('style');
css.textContent=[
 '.gx-msg{border-radius:14px;padding:10px 12px;font-size:13px;line-height:1.45;margin:0 0 12px;color:var(--ink);background:var(--gE);border:1px solid var(--gb);border-inline-start:4px solid #ff5b73}',
 '.gx-msg.ok{border-inline-start-color:#38d39f}',
 '.gx-row{display:flex;justify-content:flex-end;margin:-2px 2px 8px}',
 '.gx-link{color:var(--ac1);font-weight:700;font-size:13px;padding:4px 2px}',
 '.gx-card{margin:18px var(--pad) 0}',
 '.gx-card>.gx-h{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--ink3);padding:0 6px 8px}',
 'html.ar .gx-card>.gx-h{letter-spacing:0;text-transform:none;font-size:13px}',
 '.gx-box{background:var(--seg);border:1px solid var(--gb);border-radius:18px;padding:6px 16px}',
 '.gx-item{padding:12px 0;border-bottom:1px solid var(--gb)}.gx-item:last-child{border-bottom:0}',
 '.gx-item>label,.gx-lbl{display:block;font-size:12px;font-weight:700;color:var(--ink3);margin-bottom:6px}',
 '.gx-val{display:flex;align-items:center;gap:10px;font-size:15px;color:var(--ink)}.gx-val b{font-weight:600;flex:1;min-width:0;overflow-wrap:anywhere}',
 '.gx-in{width:100%;border-radius:14px;border:1px solid var(--gb);background:var(--gE);padding:12px 14px;font:inherit;font-size:15px;color:var(--ink);outline:none;color-scheme:inherit}',
 '.gx-in:focus{border-color:var(--ac1)}',
 '.gx-note{font-size:12px;line-height:1.5;color:var(--ink3);margin-top:6px}',
 '.gx-btn{border-radius:14px;padding:11px 16px;font-weight:700;font-size:14px;color:var(--onAc);background:linear-gradient(135deg,var(--ac1),var(--ac2));margin-top:10px}',
 '.gx-btn.alt{color:var(--ink);background:var(--gE);border:1px solid var(--gb)}',
 '.gx-btn[disabled]{opacity:.55}',
 '.gx-btns{display:flex;gap:8px;flex-wrap:wrap}',
 '.gx-qr{display:block;width:176px;height:176px;margin:8px auto;border-radius:14px;background:#fff;padding:8px}',
 '.gx-key{font-family:ui-monospace,Menlo,monospace;font-size:13px;letter-spacing:.08em;word-break:break-all;direction:ltr;text-align:start}',
 '.gx-tog{display:flex;align-items:center;gap:10px;width:100%;padding:13px 0;border-bottom:1px solid var(--gb);color:var(--ink);text-align:start}',
 '.gx-tog:last-child{border-bottom:0}.gx-tog b{flex:1;font-weight:600;font-size:15px}',
 '.gx-state{font-size:12.5px;color:var(--ink3);flex:none;margin-inline-end:10px}',
 'body.gx-form #note{top:calc(max(16px,env(safe-area-inset-top)) + 10px)!important;bottom:auto!important}',
 '#pg-account .sx-top .h1{margin:0}'
].join('\n');
document.head.appendChild(css);

/* ================= sign-in page ================= */
var card=document.getElementById('authCard');
var sp=null, pending=null, recTok=null, recMfa=null; // sp: null | forgot | mfa | newpass
var authSub=document.getElementById('authSub');
var msg=document.createElement('div'); msg.id='auErr'; msg.className='gx-msg'; msg.setAttribute('role','alert'); msg.hidden=true;
authSub.insertAdjacentElement('afterend',msg);
var passF=document.getElementById('auPass').closest('.field');
var emailF=document.getElementById('auEmail').closest('.field');
var nameF=document.getElementById('auNameF');
var pass2F=document.createElement('div'); pass2F.className='field'; pass2F.hidden=true;
pass2F.innerHTML='<span data-i="key" style="width:18px;height:18px"></span><input id="auPass2" type="password" autocomplete="new-password">';
passF.insertAdjacentElement('afterend',pass2F);
var codeF=document.createElement('div'); codeF.className='field'; codeF.hidden=true;
codeF.innerHTML='<span data-i="shield" style="width:18px;height:18px"></span><input id="auCode" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" dir="ltr">';
pass2F.insertAdjacentElement('afterend',codeF);
var forgotRow=document.createElement('div'); forgotRow.className='gx-row';
forgotRow.innerHTML='<button type="button" class="gx-link" id="auForgot">Forgot password?</button>';
codeF.insertAdjacentElement('afterend',forgotRow);
var backRow=document.createElement('div'); backRow.className='gx-row'; backRow.style.justifyContent='center'; backRow.hidden=true;
backRow.innerHTML='<button type="button" class="gx-link" id="auBack">Back to sign in</button>';
document.getElementById('auGo').insertAdjacentElement('afterend',backRow);
if(window.svg){ card.querySelectorAll('[data-i]').forEach(function(n){ if(!n.innerHTML) n.innerHTML=svg(n.dataset.i); }); }
var $e=document.getElementById.bind(document);
function ph(){
  $e('auPass').placeholder=T(sp==='newpass'?'New password':'Password (6+ characters)');
  $e('auPass2').placeholder=T('Repeat new password');
  $e('auCode').placeholder=T('6-digit code');
}
function say(text,ok){ if(!text){msg.hidden=true;msg.textContent='';return} msg.className='gx-msg'+(ok?' ok':''); msg.textContent=text; msg.hidden=false; }
['auEmail','auPass','auPass2','auCode','auName'].forEach(function(id){ $e(id).addEventListener('input',function(){ if(!msg.classList.contains('ok')) say(''); }); });
$e('auEmail').setAttribute('autocomplete','username email');

var _ram=renderAuthMode;
renderAuthMode=function(){
  _ram();
  var special=!!sp;
  var hide=['.auth-links','.auth-sep','#auGuest','.app-btns','.welcome-note'];
  hide.forEach(function(s){ var n=card.querySelector(s); if(n) n.hidden=special; });
  backRow.hidden=!special;
  emailF.hidden=sp==='mfa'||sp==='newpass';
  passF.hidden=sp==='forgot'||sp==='mfa';
  pass2F.hidden=sp!=='newpass';
  codeF.hidden=!(sp==='mfa'||(sp==='newpass'&&recMfa));
  forgotRow.hidden=special||authMode!=='login';
  if(sp==='forgot'){
    $e('authTitle').textContent='Reset your password';
    $e('authSub').textContent="Enter your email and we'll send you a link to set a new password.";
    $e('auGo').textContent=msg.classList.contains('ok')&&!msg.hidden?'Send again':'Send reset link';
  }else if(sp==='mfa'){
    $e('authTitle').textContent='Two-step verification';
    $e('authSub').textContent='Enter the 6-digit code from your authenticator app.';
    $e('auGo').textContent='Verify';
  }else if(sp==='newpass'){
    $e('authTitle').textContent='Choose a new password';
    $e('authSub').textContent=recMfa?'Enter the 6-digit code from your authenticator app.':'';
    $e('auGo').textContent='Save new password';
  }
  ph();
};
function setSp(v){ sp=v; renderAuthMode(); }
$e('auForgot').onclick=function(){ say(''); setSp('forgot'); };
$e('auBack').onclick=function(){ say(''); pending=null; recTok=null; recMfa=null; setSp(null); };

async function finish(j,welcome){
  await saveSession(j); await pullCloud();
  try{ await pushGuestToCloud(); }catch(e){}
  await refreshAllUI(); go('home',true); note(welcome);
}
async function verifyTotp(token,factorId,code){
  var c=await au('factors/'+factorId+'/challenge',{token:token,body:{}});
  if(!c.ok) return c;
  return au('factors/'+factorId+'/verify',{token:token,body:{challenge_id:c.j.id,code:code}});
}
function totpOf(user){ return ((user&&user.factors)||[]).filter(function(f){return f.factor_type==='totp'&&f.status==='verified'})[0]; }

$e('auGo').onclick=async function(){
  var b=$e('auGo'), email=$e('auEmail').value.trim(), pass=$e('auPass').value, name=$e('auName').value.trim();
  say('');
  var label=b.textContent;
  function busy(on){ b.disabled=on; if(on) b.textContent=T('Please wait…'); else renderAuthMode(); }
  try{
    if(sp==='forgot'){
      if(!/.+@.+\..+/.test(email)) return say(T('Enter a valid email address.'));
      busy(true);
      var r=await au('recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{body:{email:email}});
      busy(false);
      if(r.status===0||r.status===429) return say(T(errText(r)));
      say(T("If that email has an account, a reset link is on its way. Check your spam folder too."),true); renderAuthMode(); return;
    }
    if(sp==='mfa'){
      var code=$e('auCode').value.replace(/\s/g,'');
      if(!/^\d{6}$/.test(code)) return say(T('That code is wrong or expired. Try the new code in your app.'));
      busy(true);
      var v=await verifyTotp(pending.sess.access_token,pending.factor,code);
      busy(false);
      if(!v.ok) return say(T(errText(v)));
      var s=pending.sess; pending=null; $e('auCode').value=''; sp=null;
      await finish(Object.assign({},s,v.j),'Welcome back ♡'); renderAuthMode(); return;
    }
    if(sp==='newpass'){
      var p2=$e('auPass2').value;
      if(pass.length<6) return say(T('Password needs 6+ characters.'));
      if(pass!==p2) return say(T('Passwords do not match.'));
      busy(true);
      var tok=recTok;
      if(recMfa){
        var code2=$e('auCode').value.replace(/\s/g,'');
        var v2=await verifyTotp(recTok,recMfa,code2);
        if(!v2.ok){ busy(false); return say(T(errText(v2))); }
        tok=v2.j.access_token;
      }
      var u=await au('user',{method:'PUT',token:tok,body:{password:pass}});
      busy(false);
      if(!u.ok) return say(T(errText(u)));
      recTok=null; recMfa=null; sp=null; authMode='login';
      $e('auPass').value=''; $e('auPass2').value=''; $e('auCode').value='';
      renderAuthMode(); say(T('Password updated. Sign in with your new password.'),true); return;
    }
    if(!/.+@.+\..+/.test(email)) return say(T('Enter a valid email address.'));
    if(pass.length<6) return say(T('Password needs 6+ characters.'));
    busy(true);
    if(authMode==='signup'){
      var sg=await au('signup',{body:{email:email,password:pass,data:{display_name:name||email.split('@')[0],username:(name||email.split('@')[0]).toLowerCase().replace(/[^a-z0-9_]/g,'')+Math.floor(Math.random()*900+100)}}});
      if(!sg.ok){ busy(false); return say(T(errText(sg))); }
      if(sg.j.access_token){ busy(false); await finish(sg.j,'Welcome to Galaxy ♡'); return; }
    }
    var lg=await au('token?grant_type=password',{body:{email:email,password:pass}});
    if(!lg.ok){ busy(false); return say(T(errText(lg))); }
    var f=totpOf(lg.j.user);
    if(f){ pending={sess:lg.j,factor:f.id}; busy(false); $e('auPass').value=''; setSp('mfa'); setTimeout(function(){$e('auCode').focus()},50); return; }
    busy(false); await finish(lg.j,authMode==='signup'?'Welcome to Galaxy ♡':'Welcome back ♡');
  }catch(e){ b.disabled=false; renderAuthMode(); say(T('Something went wrong. Try again.')); }
};
$e('auCode').addEventListener('keydown',function(e){ if(e.key==='Enter') $e('auGo').click(); });
$e('auPass2').addEventListener('keydown',function(e){ if(e.key==='Enter') $e('auGo').click(); });
$e('auEmail').addEventListener('keydown',function(e){ if(e.key==='Enter'&&sp==='forgot') $e('auGo').click(); });
renderAuthMode();

/* ---- arriving from the reset email ---- */
(function(){
  var h=location.hash.replace(/^#/,''); if(!h) return;
  var q=new URLSearchParams(h), type=q.get('type'), tok=q.get('access_token'), err=q.get('error_code')||q.get('error');
  if(!((type==='recovery'&&tok)||err)) return;
  history.replaceState(null,'',location.pathname+location.search);
  async function enter(){
    if(err){ sp='forgot'; renderAuthMode(); say(T('This link has expired or was already used. Request a new one.')); return; }
    recTok=tok; recMfa=null;
    var u=await au('user',{method:'GET',token:tok});
    var f=u.ok&&totpOf(u.j); if(f) recMfa=f.id;
    sp='newpass'; renderAuthMode();
  }
  // the site opens Discover once it has started; take the sign-in page back after that
  var n=0, hold=setInterval(function(){
    n++; if(typeof page!=='undefined'&&page!=='auth') go('auth',true);
    if(n===1) enter();
    if(n>25) clearInterval(hold);
  },200);
})();

/* ================= account page ================= */
var pg=document.createElement('main'); pg.id='pg-account'; pg.className='page'; pg.hidden=true;
pg.innerHTML='<div class="wrap"><div class="show-top"><button class="lg lg-btn" id="acct-back" aria-label="Back"><span data-i="back" style="width:20px;height:20px"></span></button></div><div class="sx-top"><h2 class="h1">Account</h2></div><div id="acctBody"></div><div style="height:140px"></div></div>';
var after=document.getElementById('pg-settings')||document.body.lastElementChild;
after.insertAdjacentElement('afterend',pg);
if(window.svg) pg.querySelectorAll('[data-i]').forEach(function(n){ n.innerHTML=svg(n.dataset.i); });
if(pages.indexOf('account')<0) pages.push('account');
var _go=go;
go=function(p,n){ _go(p,n); document.body.classList.toggle('gx-form',p==='auth'||p==='account'); if(p==='account') renderAccount(); };
$e('acct-back').onclick=function(){ go('profile'); };

function fmtDate(ts){ try{ return new Date(ts).toLocaleDateString(LANG==='ar'?'ar-EG':undefined,{year:'numeric',month:'long',day:'numeric'}); }catch(e){ return new Date(ts).toDateString(); } }
function nextHandleAt(m){ var n=+m.handle_changes||0, t=+m.handle_changed_at||0; if(!t) return 0; return t+(n<HANDLE_RULES.early?HANDLE_RULES.earlyDays:HANDLE_RULES.laterDays)*864e5; }
function curHandle(m){ return (m.username||(session.user.email||'').split('@')[0]||'').toLowerCase(); }
function flash(host,text,ok){ var n=host.querySelector('.gx-msg'); if(!n){ n=document.createElement('div'); n.className='gx-msg'; n.setAttribute('role','alert'); host.prepend(n); } n.className='gx-msg'+(ok?' ok':''); n.textContent=T(text); n.hidden=!text; }

function qrSrc(q){ q=q||''; var i=q.indexOf('<svg'); return i>=0?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(q.slice(i)):q; }
var enroll=null, offFactor=null, editHandle=false;
async function renderAccount(){
  var R=$e('acctBody'); if(!R) return;
  if(!session||!session.user){
    R.innerHTML='<div class="gx-card"><div class="gx-box"><div class="gx-item"><div class="gx-val"><b>Sign in to manage your account.</b></div><button class="gx-btn" id="acct-in">Sign in</button></div></div></div>';
    $e('acct-in').onclick=function(){ go('auth'); }; return;
  }
  await getUser();
  var u=session.user, m=meta(), pv=m.privacy||{}, f=totpOf(u), h=curHandle(m);
  var nxt=nextHandleAt(m), canChange=Date.now()>=nxt;
  var rule=(+m.handle_changes||0)<HANDLE_RULES.early?'You can change it once every 30 days.':'You can change it once every 180 days.';
  var hnote=canChange?rule:(T('Next change on')+' '+fmtDate(nxt)+'.');
  var dobMax=new Date().toISOString().slice(0,10);
  var html='';
  html+='<div class="gx-card"><div class="gx-h">Profile details</div><div class="gx-box">'
   +'<div class="gx-item"><label>Handle</label><div class="gx-val"><b dir="ltr" style="text-align:start">@'+esc(h)+'</b><button class="gx-link" id="hd-open"'+(canChange?'':' disabled style="opacity:.45"')+'>Change</button></div><div class="gx-note">'+esc(hnote)+'</div>'
   +(editHandle&&canChange?'<div id="hd-form" style="margin-top:10px"><label class="gx-lbl" for="hd-new">New handle</label><input class="gx-in" id="hd-new" dir="ltr" maxlength="20" autocapitalize="none" autocomplete="off" spellcheck="false"><label class="gx-lbl" for="hd-pw" style="margin-top:10px">Current password</label><input class="gx-in" id="hd-pw" type="password" autocomplete="current-password"><div class="gx-note">Enter your password to change your handle.</div><div class="gx-btns"><button class="gx-btn" id="hd-save">Save handle</button><button class="gx-btn alt" id="hd-cancel">Cancel</button></div></div>':'')
   +'</div>'
   +'<div class="gx-item"><label>Email</label><div class="gx-val"><b dir="ltr" style="text-align:start">'+esc(u.email||'')+'</b></div></div>'
   +'<div class="gx-item"><label for="ac-phone">Phone number</label><input class="gx-in" id="ac-phone" type="tel" dir="ltr" autocomplete="tel" value="'+esc(m.phone_number||'')+'" placeholder="+201001234567"><div class="gx-note">Shown on your profile only if you allow it below. Galaxy never sends codes to this number.</div></div>'
   +'<div class="gx-item"><label for="ac-dob">Date of birth</label><input class="gx-in" id="ac-dob" type="date" dir="ltr" max="'+dobMax+'" min="1900-01-01" value="'+esc(m.dob||'')+'"></div>'
   +'<div class="gx-item" id="ac-det"><button class="gx-btn" id="ac-save" style="margin-top:0">Save details</button></div>'
   +'</div></div>';
  html+='<div class="gx-card" id="mfa-card"><div class="gx-h">Two-step verification</div><div class="gx-box"><div class="gx-item">';
  if(enroll){
    html+='<div class="gx-note" style="margin:0 0 6px;font-size:13px">Scan this with your authenticator app, or type the key in by hand. Then enter the 6-digit code it shows.</div>'
     +(enroll.qr?'<img class="gx-qr" alt="" src="'+esc(enroll.qr)+'">':'')
     +'<label class="gx-lbl">Key</label><div class="gx-key" id="mf-key">'+esc(enroll.secret||'')+'</div>'
     +'<label class="gx-lbl" for="mf-code" style="margin-top:12px">6-digit code</label><input class="gx-in" id="mf-code" inputmode="numeric" maxlength="6" dir="ltr" autocomplete="one-time-code">'
     +'<div class="gx-btns"><button class="gx-btn" id="mf-confirm">Confirm and turn on</button><button class="gx-btn alt" id="mf-cancel">Cancel</button></div>';
  }else if(f){
    html+='<div class="gx-val"><b>Two-step verification is on</b><span class="set-val">Authenticator app</span></div>'
     +(offFactor?'<div class="gx-note" style="font-size:13px">Enter a code from your app to turn it off.</div><label class="gx-lbl" for="mf-code" style="margin-top:8px">6-digit code</label><input class="gx-in" id="mf-code" inputmode="numeric" maxlength="6" dir="ltr" autocomplete="one-time-code"><div class="gx-btns"><button class="gx-btn" id="mf-off-go">Turn off two-step verification</button><button class="gx-btn alt" id="mf-cancel">Cancel</button></div>'
       :'<button class="gx-btn alt" id="mf-off">Turn off</button>');
  }else{
    html+='<div class="gx-val"><b>Two-step verification is off</b><span class="set-val">Authenticator app</span></div><button class="gx-btn" id="mf-on">Turn on</button>';
  }
  html+='</div></div></div>';
  html+='<div class="gx-card"><div class="gx-h">Who can see on your profile</div><div class="gx-box">';
  PRIVACY_KEYS.forEach(function(k){ html+='<button class="gx-tog" data-pv="'+k[0]+'" role="switch" aria-checked="'+(pv[k[0]]?'true':'false')+'"><b>'+k[1]+'</b><span class="gx-state">'+T(pv[k[0]]?'Public':'Private')+'</span><span class="sw'+(pv[k[0]]?' on':'')+'"><u></u></span></button>'; });
  html+='</div><div class="gx-note" style="padding:8px 6px 0">Your name and handle are always visible to other listeners. Everything else is private until you turn it on.</div></div>';
  R.innerHTML=html;
  var ph1=$e('ac-phone'); ph1&&(ph1.placeholder='+201001234567');
  wireAccount(R);
}

function wireAccount(R){
  var $=function(id){return document.getElementById(id)};
  var ho=$('hd-open'); if(ho) ho.onclick=function(){ editHandle=true; renderAccount().then(function(){ var i=$('hd-new'); i&&i.focus(); }); };
  if($('hd-cancel')) $('hd-cancel').onclick=function(){ editHandle=false; renderAccount(); };
  if($('hd-save')) $('hd-save').onclick=async function(){
    var b=$('hd-save'), host=$('hd-form'), nh=$('hd-new').value.trim().toLowerCase().replace(/^@/,''), pw=$('hd-pw').value, m=meta();
    var re=new RegExp('^[a-z0-9_]{'+HANDLE_RULES.min+','+HANDLE_RULES.max+'}$');
    if(!re.test(nh)) return flash(host,'Handle can use letters, numbers and underscores, 3 to 20 characters.');
    if(nh===curHandle(m)) return flash(host,'That is already your handle.');
    if(Date.now()<nextHandleAt(m)) return flash(host,'Something went wrong. Try again.');
    if(!pw) return flash(host,'Enter your password to change your handle.');
    b.disabled=true;
    var chk=await au('token?grant_type=password',{body:{email:session.user.email,password:pw}});
    if(!chk.ok){ b.disabled=false; return flash(host,chk.status===400||chk.status===401?'Wrong password.':errText(chk)); }
    var r=await putUser({data:{username:nh,handle_changed_at:Date.now(),handle_changes:(+m.handle_changes||0)+1}});
    if(!r.ok){ b.disabled=false; return flash(host,errText(r)); }
    editHandle=false; await renderAccount(); flash(document.getElementById('hd-open').closest('.gx-item'),'Handle updated',true);
  };
  if($('ac-save')) $('ac-save').onclick=async function(){
    var host=$('ac-det'), b=$('ac-save'), phone=$('ac-phone').value.trim(), dob=$('ac-dob').value;
    if(phone&&!/^\+?[0-9][0-9\s\-()]{6,18}$/.test(phone)) return flash(host,'Enter a valid phone number, for example +201001234567.');
    if(dob&&(!/^\d{4}-\d{2}-\d{2}$/.test(dob)||dob>new Date().toISOString().slice(0,10)||dob<'1900-01-01')) return flash(host,'Enter a valid date of birth.');
    b.disabled=true;
    // stored as profile details only (user_metadata). Never sent to Supabase as an auth phone, so no SMS is possible.
    var r=await putUser({data:{phone_number:phone,dob:dob}});
    b.disabled=false;
    if(!r.ok) return flash(host,errText(r));
    flash(host,'Details saved',true);
  };
  R.querySelectorAll('[data-pv]').forEach(function(btn){
    btn.onclick=async function(){
      var k=btn.dataset.pv, on=btn.getAttribute('aria-checked')!=='true', sw=btn.querySelector('.sw'), stw=btn.querySelector('.gx-state');
      btn.setAttribute('aria-checked',on?'true':'false'); sw.classList.toggle('on',on); if(stw) stw.textContent=T(on?'Public':'Private');
      var pv=Object.assign({},meta().privacy||{}); pv[k]=on;
      var r=await putUser({data:{privacy:pv}});
      if(!r.ok){ btn.setAttribute('aria-checked',on?'false':'true'); sw.classList.toggle('on',!on); if(stw) stw.textContent=T(on?'Private':'Public'); flash(btn.parentNode,errText(r)); }
    };
  });
  var card=$('mfa-card');
  if($('mf-on')) $('mf-on').onclick=async function(){
    var b=$('mf-on'); b.disabled=true;
    var u=session.user; // drop a half-finished earlier attempt so the name stays free
    var stale=((u&&u.factors)||[]).filter(function(x){return x.factor_type==='totp'&&x.status!=='verified'});
    for(var i=0;i<stale.length;i++) await aua('factors/'+stale[i].id,{method:'DELETE'});
    var r=await aua('factors',{body:{factor_type:'totp',friendly_name:'Galaxy web '+Date.now(),issuer:'Galaxy'}});
    if(!r.ok||!r.j.totp){ b.disabled=false; return flash(card.querySelector('.gx-item'),errText(r)); }
    enroll={id:r.j.id,qr:qrSrc(r.j.totp.qr_code),secret:r.j.totp.secret}; renderAccount();
  };
  if($('mf-cancel')) $('mf-cancel').onclick=async function(){
    if(enroll){ await aua('factors/'+enroll.id,{method:'DELETE'}); }
    enroll=null; offFactor=null; renderAccount();
  };
  if($('mf-confirm')) $('mf-confirm').onclick=async function(){
    var b=$('mf-confirm'), code=$('mf-code').value.replace(/\s/g,''), host=card.querySelector('.gx-item');
    if(!/^\d{6}$/.test(code)) return flash(host,'That code is wrong or expired. Try the new code in your app.');
    b.disabled=true;
    var v=await verifyTotp(session.access_token,enroll.id,code);
    if(!v.ok){ b.disabled=false; return flash(host,errText(v)); }
    keepSession(v.j); enroll=null; await renderAccount(); flash(document.querySelector('#mfa-card .gx-item'),'Two-step verification is on',true);
  };
  if($('mf-off')) $('mf-off').onclick=function(){ offFactor=totpOf(session.user).id; renderAccount(); };
  if($('mf-off-go')) $('mf-off-go').onclick=async function(){
    var b=$('mf-off-go'), code=$('mf-code').value.replace(/\s/g,''), host=card.querySelector('.gx-item');
    if(!/^\d{6}$/.test(code)) return flash(host,'That code is wrong or expired. Try the new code in your app.');
    b.disabled=true;
    var v=await verifyTotp(session.access_token,offFactor,code);
    if(!v.ok){ b.disabled=false; return flash(host,errText(v)); }
    keepSession(v.j);
    var d=await aua('factors/'+offFactor,{method:'DELETE'});
    if(!d.ok){ b.disabled=false; return flash(host,errText(d)); }
    offFactor=null; await renderAccount(); flash(document.querySelector('#mfa-card .gx-item'),'Two-step verification is off',true);
  };
}

/* ---- entry points: profile page and settings ---- */
var setSign=document.getElementById('set-sign');
var entry=document.createElement('button'); entry.className='setting'; entry.id='set-account'; entry.hidden=true;
entry.innerHTML='<span class="si"><span data-i="shield" style="width:18px;height:18px"></span></span><b>Account &amp; privacy</b><span data-i="chev" style="width:15px;height:15px;color:var(--ink3)"></span>';
if(setSign) setSign.insertAdjacentElement('beforebegin',entry);
if(window.svg) entry.querySelectorAll('[data-i]').forEach(function(n){ n.innerHTML=svg(n.dataset.i); });
entry.onclick=function(){ go('account'); };
var _rp=renderProfile;
renderProfile=function(){ _rp.apply(this,arguments); entry.hidden=!session; };
var _rs=renderSettings;
renderSettings=async function(){
  await _rs.apply(this,arguments);
  var R=document.getElementById('setBody'); if(!R||!session||R.querySelector('#sx-account')) return;
  var g=document.createElement('div'); g.className='sx-grp';
  g.innerHTML='<div class="sx-h">Account</div><button class="sx-row" id="sx-account"><b>Account &amp; privacy</b><small>Handle, email, phone and who can see what</small><i class="chv"></i></button>';
  R.insertBefore(g,R.firstChild);
  g.querySelector('#sx-account').onclick=function(){ go('account'); };
  try{ trNode(g); }catch(e){}
};
try{ renderProfile(); }catch(e){}
})();
