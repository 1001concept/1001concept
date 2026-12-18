// Phần chạy trên điện thoại của app Duyệt key.
// Nằm trong String.raw nên không được dùng dấu nháy ngược hay dấu $ liền ngoặc nhọn ở trong.
export const JS = String.raw`
const $=s=>document.querySelector(s);
let data=[],people=[],tab='wait',multi=false,picked=new Set(),last='',timer,msgTimer;
const TERMS=[[3,'3 ngày'],[7,'7 ngày'],[30,'30 ngày'],[90,'90 ngày'],[182,'6 tháng'],[365,'1 năm'],[0,'Không hạn']];
const DO={wait:'Duyệt',ok:'Gia hạn',off:'Cấp lại'};
const ICON={phone:'M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z',mail:'M3.5 6h17v12.5h-17zM4 6.5l8 6.5 8-6.5',go:'m9 5 7 7-7 7',tick:'m5 12.5 4.5 4.5L19 7.5',x:'M6 6l12 12M18 6 6 18'};
const icon=n=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',ICON[n]);s.append(p);return s};
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const btn=(text,cls,fn)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};

const vn=d=>d?d.slice(0,10).split('-').reverse().join('/'):'';
const day=t=>new Date(t+252e5).toISOString().slice(0,10);
const now=()=>day(Date.now());
const when=t=>{if(!t)return'';const d=day(Date.parse(t)),h=new Date(t).toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'});return d===now()?h+' hôm nay':h+' ngày '+vn(d).slice(0,5)};
const daysLeft=m=>Math.round((Date.parse(m.until)-Date.parse(now()))/864e5);
const soon=m=>m.until&&daysLeft(m)<=3;
const left=m=>!m.until?'Không hạn':daysLeft(m)>0?'Còn '+daysLeft(m)+' ngày':'Hết hôm nay';
const tel=p=>p.replace(/^(\d{4})(\d{3})(\d+)$/,'$1 $2 $3');
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
const group=m=>m.status==='wait'?'wait':m.status==='ok'&&!m.expired?'ok':'off';

function say(t,err){clearTimeout(msgTimer);const m=$('#msg');m.textContent='';m.className=err?'err':'';if(t){void m.offsetWidth;m.textContent=t;msgTimer=setTimeout(()=>{m.textContent=''},err?8000:5000)}}
const ERR={password:'Mật khẩu không đúng.',limit:'Thử quá nhiều lần. Chờ 10 phút rồi thử lại.',login:'Phiên đã hết. Đăng nhập lại.'};
async function api(body){
  let r,j;
  try{r=await fetch('/api/key/quan-ly',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});j=await r.json()}
  catch{throw Error('Không kết nối được. Kiểm tra mạng rồi thử lại.')}
  if(r.ok)return j;
  if(j.error==='login')show(false);
  throw Error(ERR[j.error]||'Máy chủ báo lỗi. Thử lại sau.');
}
function show(inside){
  $('#login').hidden=inside;$('#app').hidden=!inside;clearInterval(timer);
  if(inside)timer=setInterval(()=>{if(!document.hidden)load(true)},20000);
  else for(const d of document.querySelectorAll('dialog[open]'))d.close();
}
async function load(quiet){
  try{
    const j=await api({action:'list'}),first=$('#app').hidden,s=JSON.stringify(j)+now();
    data=j.list;people=j.people;
    if(first){show(true);setup().catch(()=>{})}
    if(first||s!==last)draw(); // không vẽ lại khi không có gì mới, để khỏi mất chỗ đang chạm
    last=s;
  }catch(e){if(!quiet)throw e;if(!$('#app').hidden)say(e.message,true)}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('#app').hidden)load(true)});

function shown(){
  const q=plain($('#q').value.trim()),digits=q.replace(/\s/g,'');
  const hit=(x,id)=>!q||plain(x.name+' '+id+' '+(x.email||'')).includes(q)||(x.phone||'').includes(digits);
  if(tab==='dl')return people.filter(p=>hit(p,'')).sort((a,b)=>b.last.localeCompare(a.last));
  const order={wait:(a,b)=>(a.asked||'').localeCompare(b.asked||''),ok:(a,b)=>(a.until||'9').localeCompare(b.until||'9')||a.name.localeCompare(b.name,'vi'),off:(a,b)=>(b.stopped||b.until||'').localeCompare(a.stopped||a.until||'')};
  return data.filter(m=>group(m)===tab&&hit(m,m.machine)).sort(order[tab]);
}
const twins=m=>data.filter(o=>o.machine!==m.machine&&group(o)!=='off'&&plain(o.name)===plain(m.name));
const state=m=>({wait:'đang chờ duyệt',ok:'đang dùng',off:'đã dừng'}[group(m)]);

function draw(){
  const n={wait:0,ok:0,off:0,dl:people.length};data.forEach(m=>n[group(m)]++);
  for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-selected',b.dataset.t===tab);
  $('#badge').textContent=n.wait>99?'99+':n.wait;$('#badge').hidden=!n.wait;
  const low=data.filter(m=>group(m)==='ok'&&soon(m)).length;
  $('#title').textContent={wait:n.wait?n.wait+' máy đang chờ duyệt':'Không có ai đang chờ',ok:n.ok+' máy đang dùng',off:n.off+' máy đã dừng',dl:n.dl+' người đã tải'}[tab];
  $('#sub').textContent={wait:n.wait?'Chạm vào tên để xem kỹ trước khi duyệt.':'Khi có người xin key, họ hiện ở đây.',ok:low?low+' máy sẽ hết hạn trong 3 ngày tới.':n.ok?'Không máy nào sắp hết hạn.':'',off:'Gồm máy bị thu hồi và máy hết hạn.',dl:'Thông tin người dùng để lại khi tải bộ cài.'}[tab];
  const rows=shown();
  if(tab==='dl'||!rows.length)multi=false;
  picked=new Set([...picked].filter(k=>multi&&rows.some(m=>m.machine===k)));
  $('#multi').hidden=tab==='dl'||(rows.length<2&&!multi);$('#multi').setAttribute('aria-pressed',multi);$('#multi').textContent=multi?'Xong':'Chọn nhiều';
  $('#list').replaceChildren(...rows.map(row));
  const q=$('#q').value,none=$('#none');none.hidden=rows.length>0;none.replaceChildren();
  if(!rows.length){
    const t=q?['Không tìm thấy ai','Thử tên, số điện thoại hoặc mã máy khác.']:{wait:['Đã duyệt hết','Gửi link tải để mọi người cài và xin key.'],ok:['Chưa có máy nào','Duyệt người đang chờ để họ bắt đầu dùng.'],off:['Chưa có máy nào bị dừng','Máy bị thu hồi hoặc hết hạn sẽ nằm ở đây.'],dl:['Chưa có ai tải','Gửi link tải để bắt đầu.']}[tab];
    none.append(el('b',t[0]),t[1]);
    if(!q&&(tab==='wait'||tab==='dl'))none.append(el('br'),btn('Chép link tải','cta',copyLink));
  }
  bar();
}
function row(m){
  const li=el('li'),b=btn(null,'who'),t=el('span');t.append(el('b',m.name));
  if(tab==='dl'){
    const mine=data.filter(x=>x.phone===m.phone);
    t.append(el('small',tel(m.phone)),el('small',mine.length?mine.length>1?mine.length+' máy đã xin key':'Máy '+state(mine[0]):'Chưa xin key'));
    b.append(t,el('em',when(m.last).split(' ').slice(-2).join(' ')),icon('go'));b.onclick=()=>person(m);li.append(b);return li;
  }
  t.append(el('small',tab==='wait'?(m.phone?tel(m.phone):m.machine):tab==='ok'?(m.seen?'Dùng lần cuối '+when(m.seen):'Chưa nhận key'):m.status==='stopped'?'Dừng lúc '+when(m.stopped):'Hết hạn '+vn(m.until)));
  if(tab==='wait')t.append(el('small','Xin lúc '+when(m.asked)));
  if(tab!=='off'&&twins(m).length)t.append(el('small','Trùng tên với máy khác','warn'));
  if(multi){
    const x=el('span',null,'box');x.append(icon('tick'));b.append(x);b.setAttribute('aria-pressed',picked.has(m.machine));
    b.onclick=()=>{const on=!picked.has(m.machine);if(on)picked.add(m.machine);else picked.delete(m.machine);b.setAttribute('aria-pressed',on);bar()};
  }else b.onclick=()=>machine(m);
  b.append(t);
  if(tab==='ok')b.append(el('em',left(m),soon(m)?'soon':''));
  if(!multi&&tab!=='wait')b.append(icon('go'));
  li.append(b);
  if(!multi&&tab==='wait'){const a=btn('Duyệt','cta',()=>machine(m));a.setAttribute('aria-label','Duyệt '+m.name);li.append(a)}
  return li;
}
function bar(){
  const n=picked.size;$('#bar').hidden=!multi;$('nav').hidden=multi;$('#do').disabled=!n;
  $('#every').textContent=n&&n===shown().length?'Bỏ chọn':'Chọn hết';
  $('#do').textContent=n?DO[tab]+' '+n+' máy':'Chưa chọn máy nào';
}

// ── Tấm chi tiết ──
const sheet=$('#sheet');
function open(title,...parts){
  const box=el('div',null,'sheet'),hd=el('div',null,'hd'),h=el('h2',title),x=btn(null,'icon',()=>sheet.close());
  h.id='st';h.tabIndex=-1;x.setAttribute('aria-label','Đóng');x.append(icon('x'));hd.append(h,x);box.append(hd,...parts.filter(Boolean));
  sheet.replaceChildren(box);if(!sheet.open)sheet.showModal();sheet.scrollTop=0;h.focus({preventScroll:true});
}
for(const d of document.querySelectorAll('dialog'))d.onclick=e=>{if(e.target===d)d.close()};
function reach(phone,email){
  if(!phone&&!email)return null;
  const r=el('div',null,'reach'),add=(href,i,t)=>{const a=el('a');a.href=href;a.append(icon(i),el('span',t));r.append(a)};
  if(phone)add('tel:'+phone,'phone',tel(phone));
  if(email)add('mailto:'+email,'mail',email);
  return r;
}
function facts(list){const d=el('dl',null,'facts');for(const [k,v] of list)d.append(el('dt',k),el('dd',v));return d}
// bấm lần đầu chỉ hỏi lại, 5 giây không bấm tiếp thì thôi
function danger(text,sure,fn){
  let t,armed=false;
  const b=btn(text,'bad',()=>{
    if(armed){clearTimeout(t);return fn(b)}
    armed=true;b.className='bad sure';b.textContent=sure;
    t=setTimeout(()=>{armed=false;b.className='bad';b.textContent=text},5000);
  });
  return b;
}
function terms(g,machines,who){
  let d=30;const box=el('div'),grid=el('div',null,'terms'),note=el('p',null,'meta'),go=btn('','cta go');
  const set=v=>{
    d=v;[...grid.children].forEach((b,i)=>b.setAttribute('aria-pressed',TERMS[i][0]===v));
    go.textContent=DO[g]+(machines.length>1?' '+machines.length+' máy,':'')+' '+TERMS.find(t=>t[0]===v)[1].toLowerCase();
    note.textContent=v?'Dùng đến hết ngày '+vn(day(Date.now()+v*864e5))+'.':'Dùng đến khi bạn thu hồi.';
  };
  for(const [v,t] of TERMS)grid.append(btn(t,'',()=>set(v)));
  go.onclick=()=>run(go,{action:'approve',machines,days:d},({wait:'Đã duyệt ',ok:'Đã gia hạn ',off:'Đã cấp lại '})[g]+who+'. Plugin tự nhận key.');
  box.append(el('p',g==='ok'?'Thời hạn mới, tính từ hôm nay':'Cho dùng trong','ask'),grid,note,go);set(30);return box;
}
function machine(m){
  const g=group(m),p=people.find(x=>x.phone===m.phone),same=twins(m),acts=el('div',null,'acts');
  acts.append(btn('Đổi tên','',()=>rename(m)));
  if(g!=='off')acts.append(danger(g==='wait'?'Từ chối':'Thu hồi key',g==='wait'?'Chắc chắn từ chối':'Chắc chắn thu hồi',b=>run(b,{action:'stop',machines:[m.machine]},(g==='wait'?'Đã từ chối ':'Đã thu hồi key của ')+m.name+'.')));
  const own=m.phone&&same.every(o=>o.phone===m.phone);
  const info=[['Mã máy',m.machine]];
  if(g==='wait')info.push(['Xin key lúc',when(m.asked)]);
  else info.push(['Thời hạn',m.until?'Đến hết '+vn(m.until):'Không hạn']);
  if(g==='ok'&&m.until)info.push(['Còn lại',daysLeft(m)>0?daysLeft(m)+' ngày':'Hết hôm nay']);
  if(g==='ok')info.push(['Dùng lần cuối',m.seen?when(m.seen):'Chưa nhận key']);
  if(m.status==='stopped')info.push(['Dừng lúc',when(m.stopped)]);
  open(m.name,
    same.length?el('p',own?'Người này có máy khác '+state(same[0])+', cùng số điện thoại.':'Có máy khác trùng tên nhưng khác số điện thoại. Nên gọi hỏi lại.','alert'):null,
    reach(m.phone,p&&p.email),facts(info),terms(g,[m.machine],m.name),acts);
}
function rename(m){
  const f=el('form',null,'edit'),l=el('label','Tên mới'),i=el('input'),s=el('button','Lưu tên','cta');
  i.id='newname';l.htmlFor=i.id;i.value=m.name;i.maxLength=50;i.required=true;i.autocomplete='off';
  f.append(l,i,s,btn('Quay lại','',()=>machine(m)));
  f.onsubmit=e=>{e.preventDefault();run(s,{action:'rename',machines:[m.machine],name:i.value},'Đã đổi tên.')};
  open('Đổi tên',el('p','Máy '+m.machine,'meta'),f);i.focus();i.select();
}
function person(p){
  const mine=data.filter(m=>m.phone===p.phone),acts=el('div',null,'acts');
  acts.append(danger('Xóa thông tin','Chắc chắn xóa',async b=>{
    b.disabled=true;
    try{people=(await api({action:'forget',phone:p.phone})).people;sheet.close();say('Đã xóa thông tin của '+p.name+'.');draw()}catch(e){b.disabled=false;fail(e)}
  }));
  open(p.name,reach(p.phone,p.email),
    facts([['Tải lần cuối',when(p.last)],['Phiên bản',p.version],['Số lần tải',String(p.times)],...(mine.length?mine.map(m=>['Máy '+m.machine,state(m)]):[['Key','Chưa xin']])]),acts);
}
// lời báo thường nằm dưới tấm chi tiết, nên lỗi phải hiện ngay trong tấm
function fail(e){
  const s=sheet.querySelector('.sheet');if(!sheet.open||!s)return say(e.message,true);
  let a=s.querySelector('.fail');if(!a){a=el('p',null,'alert fail');a.setAttribute('role','alert');s.append(a)}
  a.textContent=e.message;a.scrollIntoView({block:'nearest'});
}
async function run(b,body,done){
  b.disabled=true;
  try{data=(await api(body)).list;multi=false;picked.clear();sheet.close();say(done);draw()}catch(e){b.disabled=false;fail(e)}
}

$('#login').onsubmit=async e=>{
  e.preventDefault();$('#lmsg').textContent='';
  try{await api({action:'login',password:$('#pass').value});$('#pass').value='';await load()}catch(x){$('#lmsg').textContent=x.message}
};
$('nav').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.t!==tab){tab=b.dataset.t;multi=false;picked.clear();$('#q').value='';say('');draw();scrollTo(0,0)}};
$('#q').oninput=draw;
$('#multi').onclick=()=>{multi=!multi;picked.clear();draw()};
$('#every').onclick=()=>{const r=shown();picked=new Set(picked.size===r.length?[]:r.map(m=>m.machine));draw()};
$('#do').onclick=()=>{
  const k=[...picked],n=data.filter(m=>picked.has(m.machine)).map(m=>m.name);
  open(DO[tab]+' '+k.length+' máy',el('p',n.slice(0,6).join(', ')+(n.length>6?' và '+(n.length-6)+' máy nữa':''),'meta'),terms(tab,k,k.length+' máy'));
};

// ── Cài đặt: thông báo, cài app, link tải ──
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const inApp=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let reg,sub,offer;
const hint=t=>{$('#hint').textContent=t;$('#hint').hidden=!t};
$('#gear').onclick=()=>{$('#more').showModal();$('#mt').focus()};
$('#close').onclick=()=>$('#more').close();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e;$('#install').hidden=false});
addEventListener('appinstalled',()=>{$('#install').hidden=true});
$('#install').onclick=async()=>{await offer.prompt();$('#install').hidden=true};
function bell(){
  $('#bell').hidden=false;$('#bell').setAttribute('aria-checked',!!sub);
  $('#bellnote').textContent=sub?'Máy này sẽ báo khi có người tải hoặc xin key':'Máy này chưa nhận thông báo';
  $('#tip').hidden=$('#dot').hidden=!!sub;
}
async function setup(){
  if(ios&&!inApp)return hint('Để nhận thông báo trên iPhone: bấm nút Chia sẻ của Safari, chọn Thêm vào MH chính, rồi mở app từ biểu tượng vừa tạo.');
  if(!isSecureContext)return hint('Cài app và thông báo chỉ chạy khi trang dùng https, tức là sau khi đưa lên website.');
  if(!('serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window))return hint('Trình duyệt này không nhận được thông báo. Hãy dùng Chrome trên Android hoặc Safari trên iPhone.');
  reg=await navigator.serviceWorker.register('/quan-ly-key/sw.js',{scope:'/quan-ly-key'});
  sub=await reg.pushManager.getSubscription();
  // đăng ký lại lặng lẽ, phòng khi máy chủ đã mất danh sách thiết bị
  if(sub&&Notification.permission==='granted')await api({action:'push-on',sub:sub.toJSON(),quiet:true});
  bell();
}
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function toggle(){
  const lock=v=>{$('#bell').disabled=$('#tipgo').disabled=v},tell=(t,err)=>$('#more').open?hint(t):say(t,err);
  lock(true);hint('');
  try{
    if(sub){await api({action:'push-off',endpoint:sub.endpoint});await sub.unsubscribe();sub=null}
    else{
      if(await Notification.requestPermission()!=='granted')throw Error('Máy đang chặn thông báo. Mở cài đặt thông báo của app để cho phép.');
      await navigator.serviceWorker.ready.catch(()=>{});
      const s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes((await api({action:'push-key'})).key)});
      const j=await api({action:'push-on',sub:s.toJSON()});sub=s;
      tell(j.sent?'Đã bật. Một thông báo thử đang tới máy này.':'Đã bật nhưng chưa gửi được thông báo thử.',!j.sent);
    }
  }catch(e){tell(e.message||'Không bật được thông báo.',true)}
  lock(false);bell();
}
$('#bell').onclick=$('#tipgo').onclick=toggle;
function copyLink(){
  $('#more').close();
  const t=el('textarea');t.value=location.origin+'/tai-plugin';t.readOnly=true;document.body.append(t);t.select();
  const ok=document.execCommand('copy');t.remove();say(ok?'Đã chép link tải. Dán vào nhóm chat của công ty.':'Không chép được. Thử lại.',!ok);
}
$('#link').onclick=copyLink;
// tải về máy một file chứa toàn bộ danh sách, để cất riêng phòng máy chủ hỏng
$('#backup').onclick=async()=>{
  try{
    const j=await api({action:'backup'}),a=el('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(j,null,1)],{type:'application/json'}));
    a.download='duyet-key-'+j.at.slice(0,10)+'.json';document.body.append(a);a.click();a.remove();
    $('#more').close();say('Đã tải bản sao lưu. Cất file này ở nơi an toàn.');
  }catch(e){$('#more').close();say(e.message,true)}
};
$('#out').onclick=async()=>{try{await api({action:'logout'})}catch{}data=[];people=[];last='';tab='wait';$('#list').replaceChildren();show(false)};
load(true).then(()=>{if($('#app').hidden)show(false)});
`;
