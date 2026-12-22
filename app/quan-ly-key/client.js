// Phần chạy trên điện thoại của app Duyệt key.
// Nằm trong String.raw nên không được dùng dấu nháy ngược hay dấu $ liền ngoặc nhọn ở trong.
export const JS = String.raw`
const $=s=>document.querySelector(s);
let data=[],people=[],orders=[],bank={},banks={},plug='air',tab='wait',multi=false,picked=new Set(),last='',timer,msgTimer;
// ── Chữ của app, hai ngôn ngữ. Thêm chữ mới: thêm vào cả vi và en. ──
const L={
vi:{terms:['3 ngày','7 ngày','30 ngày','90 ngày','6 tháng','1 năm','Không hạn'],do:{wait:'Duyệt',ok:'Gia hạn',off:'Cấp lại'},
 today:' hôm nay',onDay:' ngày ',noLimit:'Không hạn',daysLeft:n=>'Còn '+n+' ngày',endsToday:'Hết hôm nay',
 err:{password:'Mật khẩu không đúng.',limit:'Thử quá nhiều lần. Chờ 10 phút rồi thử lại.',login:'Phiên đã hết. Đăng nhập lại.',no_phone:'Số điện thoại chưa đúng.',bank:'Kiểm tra lại: chọn ngân hàng, số tài khoản và tên chủ tài khoản.'},
 offline:'Không kết nối được. Kiểm tra mạng rồi thử lại.',server:'Máy chủ báo lỗi. Thử lại sau.',
 state:{wait:'đang chờ duyệt',ok:'đang dùng',off:'đã dừng'},
 title:{wait:n=>n?n+' máy đang chờ duyệt':'Không có ai đang chờ',ok:n=>n+' máy đang dùng',off:n=>n+' máy đã dừng',dl:n=>n+' người đã tải'},
 sub:{wait:n=>n?'Chạm vào tên để xem kỹ trước khi duyệt.':'Khi có người xin key, họ hiện ở đây.',ok:(n,low)=>low?low+' máy sẽ hết hạn trong 3 ngày tới.':n?'Không máy nào sắp hết hạn.':'',off:()=>'Gồm máy bị thu hồi và máy hết hạn.',dl:()=>'Thông tin người dùng để lại khi tải bộ cài.'},
 done:'Xong',multi:'Chọn nhiều',
 notFound:['Không tìm thấy ai','Thử tên, số điện thoại hoặc mã máy khác.'],
 empty:{wait:['Đã duyệt hết','Gửi link tải để mọi người cài và xin key.'],ok:['Chưa có máy nào','Duyệt người đang chờ để họ bắt đầu dùng.'],off:['Chưa có máy nào bị dừng','Máy bị thu hồi hoặc hết hạn sẽ nằm ở đây.'],dl:['Chưa có ai tải','Gửi link tải để bắt đầu.']},
 copyLink:'Chép link tải',machinesAsked:n=>n+' máy đã xin key',machineState:s=>'Máy '+s,noKeyYet:'Chưa xin key',freeUse:'Miễn phí, không cần key',
 lastUsed:t=>'Dùng lần cuối '+t,noKeyGot:'Chưa nhận key',stoppedAt:t=>'Dừng lúc '+t,expiredOn:d=>'Hết hạn '+d,askedAt:t=>'Xin lúc '+t,
 twin:'Trùng tên với máy khác',approve:'Duyệt',approveWho:n=>'Duyệt '+n,unpick:'Bỏ chọn',pickAll:'Chọn hết',
 doN:(d,n)=>d+' '+n+' máy',noPick:'Chưa chọn máy nào',close:'Đóng',
 goLabel:(d,n,t)=>d+(n>1?' '+n+' máy,':'')+' '+t.toLowerCase(),until:d=>'Dùng đến hết ngày '+d+'.',untilRevoke:'Dùng đến khi bạn thu hồi.',
 doneMsg:{wait:'Đã duyệt ',ok:'Đã gia hạn ',off:'Đã cấp lại '},autoKey:'. Plugin tự nhận key.',newTerm:'Thời hạn mới, tính từ hôm nay',useFor:'Cho dùng trong',
 rename:'Đổi tên',reject:'Từ chối',revoke:'Thu hồi key',sureReject:'Chắc chắn từ chối',sureRevoke:'Chắc chắn thu hồi',
 rejected:n=>'Đã từ chối '+n+'.',revoked:n=>'Đã thu hồi key của '+n+'.',
 fMachine:'Mã máy',fAsked:'Xin key lúc',fTerm:'Thời hạn',toEnd:d=>'Đến hết '+d,fLeft:'Còn lại',days:n=>n+' ngày',fLast:'Dùng lần cuối',fStopped:'Dừng lúc',
 sameOwn:s=>'Người này có máy khác '+s+', cùng số điện thoại.',sameOther:'Có máy khác trùng tên nhưng khác số điện thoại. Nên gọi hỏi lại.',
 newName:'Tên mới',saveName:'Lưu tên',back:'Quay lại',renamed:'Đã đổi tên.',machineCode:c=>'Máy '+c,
 forget:'Xóa thông tin',sureForget:'Chắc chắn xóa',forgot:n=>'Đã xóa thông tin của '+n+'.',
 pLast:'Tải lần cuối',pVer:'Phiên bản',pTimes:'Số lần tải',pKey:'Key',pNoKey:'Chưa xin',
 manyMore:n=>' và '+n+' máy nữa',
 addTitle:'Thêm máy thủ công',addNote:'Cho máy chưa gửi được yêu cầu lên website',addName:'Tên người dùng',addCode:'Mã máy (ABCDE-12345)',addPhone:'Số điện thoại (không bắt buộc)',addGo:'Thêm và cho dùng',addBad:'Mã máy chưa đúng, cần dạng ABCDE-12345.',addNoName:'Hãy nhập tên người dùng.',addDone:n=>'Đã thêm '+n+'. Key có hiệu lực khi máy đó nhận được.',
 hintIos:'Để nhận thông báo trên iPhone: bấm nút Chia sẻ của Safari, chọn Thêm vào MH chính, rồi mở app từ biểu tượng vừa tạo.',
 hintHttps:'Cài app và thông báo chỉ chạy khi trang dùng https, tức là sau khi đưa lên website.',
 hintNoPush:'Trình duyệt này không nhận được thông báo. Hãy dùng Chrome trên Android hoặc Safari trên iPhone.',
 bellOn:'Máy này sẽ báo khi có người tải hoặc xin key',bellOff:'Máy này chưa nhận thông báo',
 blocked:'Máy đang chặn thông báo. Mở cài đặt thông báo của app để cho phép.',pushOk:'Đã bật. Một thông báo thử đang tới máy này.',pushNoTest:'Đã bật nhưng chưa gửi được thông báo thử.',pushFail:'Không bật được thông báo.',
 copied:'Đã chép link tải. Dán vào nhóm chat của công ty.',copyFail:'Không chép được. Thử lại.',backedUp:'Đã tải bản sao lưu. Cất file này ở nơi an toàn.',
 sell:{tabs:['Chờ tiền','Đã trả'],
  title:{wait:n=>n?n+' đơn chờ tiền':'Không có đơn nào đang chờ',ok:n=>n+' đơn đã trả'},
  sub:{wait:(n,said)=>said?said+' người báo đã chuyển. Xem tài khoản ngân hàng rồi mới xác nhận.':n?'Chưa ai báo đã chuyển khoản.':'Khi có người đặt mua, đơn hiện ở đây.',ok:()=>'Khách của các đơn này tải được plugin.'},
  empty:{wait:['Không có đơn chờ','Gửi link trang plugin để mọi người mua.'],ok:['Chưa có đơn nào đã trả','Đơn bạn xác nhận đã nhận tiền sẽ nằm ở đây.']},
  said:t=>'Báo đã chuyển lúc '+t,at:t=>'Đặt lúc '+t,notSaid:'Chưa báo chuyển khoản',got:'Đã nhận tiền',sureGot:'Chắc chắn đã nhận tiền',drop:'Xóa đơn',sureDrop:'Chắc chắn xóa',undo:'Bỏ xác nhận',sureUndo:'Chắc chắn bỏ xác nhận',
  fCode:'Nội dung chuyển khoản',fAmount:'Số tiền',fAt:'Đặt lúc',fSaid:'Báo đã chuyển',fPaid:'Xác nhận lúc',check:'Đối chiếu số tiền và nội dung trong tài khoản ngân hàng trước khi xác nhận.',
  okPaid:n=>'Đã xác nhận. '+n+' tải được plugin ngay.',fDown:'Tải lúc',fMach:'Máy đã kích hoạt',noDown:'Chưa tải',noMach:'Chưa kích hoạt',again:'Cho tải lại',sureAgain:'Chắc chắn cho tải lại',okAgain:'Khách tải lại được một lần nữa.',move:'Cho đổi máy',sureMove:'Chắc chắn đổi máy',okMove:'Đã gỡ máy cũ. Khách tải và kích hoạt trên máy mới được.',okUndo:'Đã bỏ xác nhận.',okDrop:'Đã xóa đơn.',bought:'Đã mua',before:'Tải lúc còn miễn phí',
  bank:'Tài khoản nhận tiền',bankNote:'Mã QR trên trang mua sẽ chuyển tiền vào tài khoản này. Nhập xong hãy quét thử bằng app ngân hàng.',pickBank:'Chọn ngân hàng',account:'Số tài khoản',holder:'Tên chủ tài khoản',saveBank:'Lưu tài khoản',okBank:'Đã lưu tài khoản nhận tiền.',noBank:'Chưa có tài khoản nhận tiền nên trang mua chưa hiện mã QR.',setBank:'Nhập tài khoản'},
 html:{bank:'Tài khoản nhận tiền',bankNote:'Dùng cho mã QR ở trang mua plugin',title:'Duyệt key',pass:'Mật khẩu quản lý',signin:'Đăng nhập',settings:'Cài đặt',tip:'Bật thông báo để biết ngay khi có người xin key.',tipgo:'Bật',
  q:'Tên, số điện thoại',qLabel:'Tìm theo tên, số điện thoại, mã máy',lists:'Danh sách',tabs:['Chờ duyệt','Đang dùng','Đã dừng','Đã tải'],
  bell:'Thông báo',install:'Cài app lên máy này',installNote:'Mở từ màn hình chính như app thường',link:'Chép link tải',linkNote:'Dán vào nhóm chat để họ tự tải và cài',
  addm:'Thêm máy thủ công',addmNote:'Cho máy chưa xin key được qua website',backup:'Tải bản sao lưu',backupNote:'Máy chủ tự sao lưu mỗi ngày, giữ 60 ngày',out:'Đăng xuất',lang:'Ngôn ngữ',langNote:'Tiếng Việt'}},
en:{terms:['3 days','7 days','30 days','90 days','6 months','1 year','No limit'],do:{wait:'Approve',ok:'Extend',off:'Reissue'},
 today:' today',onDay:' on ',noLimit:'No limit',daysLeft:n=>n+(n===1?' day left':' days left'),endsToday:'Ends today',
 err:{password:'Wrong password.',limit:'Too many tries. Wait 10 minutes and try again.',login:'Your session has ended. Sign in again.',no_phone:'The phone number is wrong.',bank:'Check the bank, account number and account holder.'},
 offline:'Cannot connect. Check the network and try again.',server:'The server reported an error. Try again later.',
 state:{wait:'waiting for approval',ok:'in use',off:'stopped'},
 title:{wait:n=>n?n+(n===1?' machine waiting':' machines waiting'):'No one is waiting',ok:n=>n+(n===1?' machine in use':' machines in use'),off:n=>n+(n===1?' machine stopped':' machines stopped'),dl:n=>n+(n===1?' person downloaded':' people downloaded')},
 sub:{wait:n=>n?'Tap a name to check the details before approving.':'When someone asks for a key, they show up here.',ok:(n,low)=>low?low+(low===1?' machine expires':' machines expire')+' in the next 3 days.':n?'No machine is about to expire.':'',off:()=>'Includes revoked and expired machines.',dl:()=>'Details people left when downloading the installer.'},
 done:'Done',multi:'Select',
 notFound:['No one found','Try another name, phone number or machine code.'],
 empty:{wait:['All approved','Send the download link so people can install and ask for a key.'],ok:['No machines yet','Approve people who are waiting so they can start.'],off:['No stopped machines','Revoked or expired machines appear here.'],dl:['No downloads yet','Send the download link to get started.']},
 copyLink:'Copy download link',machinesAsked:n=>n+' machines asked for a key',machineState:s=>'Machine '+s,noKeyYet:'No key requested',freeUse:'Free, no key needed',
 lastUsed:t=>'Last used '+t,noKeyGot:'Key not received yet',stoppedAt:t=>'Stopped '+t,expiredOn:d=>'Expired '+d,askedAt:t=>'Asked '+t,
 twin:'Same name as another machine',approve:'Approve',approveWho:n=>'Approve '+n,unpick:'Clear',pickAll:'Select all',
 doN:(d,n)=>d+' '+n+(n===1?' machine':' machines'),noPick:'No machine selected',close:'Close',
 goLabel:(d,n,t)=>d+(n>1?' '+n+' machines,':'')+' '+t,until:d=>'Valid until the end of '+d+'.',untilRevoke:'Valid until you revoke it.',
 doneMsg:{wait:'Approved ',ok:'Extended ',off:'Reissued '},autoKey:'. The plugin picks up the key by itself.',newTerm:'New term, starting today',useFor:'Allow use for',
 rename:'Rename',reject:'Reject',revoke:'Revoke key',sureReject:'Confirm reject',sureRevoke:'Confirm revoke',
 rejected:n=>'Rejected '+n+'.',revoked:n=>'Revoked the key of '+n+'.',
 fMachine:'Machine code',fAsked:'Asked at',fTerm:'Term',toEnd:d=>'Until the end of '+d,fLeft:'Remaining',days:n=>n+(n===1?' day':' days'),fLast:'Last used',fStopped:'Stopped at',
 sameOwn:s=>'This person has another machine '+s+', with the same phone number.',sameOther:'Another machine has the same name but a different phone number. Worth a call to check.',
 newName:'New name',saveName:'Save name',back:'Back',renamed:'Name changed.',machineCode:c=>'Machine '+c,
 forget:'Delete details',sureForget:'Confirm delete',forgot:n=>'Deleted the details of '+n+'.',
 pLast:'Last download',pVer:'Version',pTimes:'Downloads',pKey:'Key',pNoKey:'Not requested',
 manyMore:n=>' and '+n+' more',
 addTitle:'Add a machine by hand',addNote:'For a machine that cannot reach the website',addName:'User name',addCode:'Machine code (ABCDE-12345)',addPhone:'Phone number (optional)',addGo:'Add and allow',addBad:'The machine code is wrong. It looks like ABCDE-12345.',addNoName:'Enter the user name.',addDone:n=>'Added '+n+'. The key works once that machine receives it.',
 hintIos:'To get notifications on iPhone: tap Share in Safari, choose Add to Home Screen, then open the app from the new icon.',
 hintHttps:'Installing the app and notifications only work over https, that is, once the page is on the website.',
 hintNoPush:'This browser cannot receive notifications. Use Chrome on Android or Safari on iPhone.',
 bellOn:'This device alerts you when someone downloads or asks for a key',bellOff:'This device does not get notifications',
 blocked:'Notifications are blocked on this device. Allow them in the app\'s notification settings.',pushOk:'Turned on. A test notification is on its way.',pushNoTest:'Turned on, but the test notification could not be sent.',pushFail:'Could not turn on notifications.',
 copied:'Download link copied. Paste it into the team chat.',copyFail:'Could not copy. Try again.',backedUp:'Backup downloaded. Keep this file somewhere safe.',
 sell:{tabs:['Unpaid','Paid'],
  title:{wait:n=>n?n+(n===1?' order waiting for payment':' orders waiting for payment'):'No orders waiting',ok:n=>n+(n===1?' paid order':' paid orders')},
  sub:{wait:(n,said)=>said?said+' said they have paid. Check your bank account before confirming.':n?'No one has reported a transfer yet.':'New orders show up here.',ok:()=>'These buyers can download the plugin.'},
  empty:{wait:['No orders waiting','Send the plugin page link so people can buy.'],ok:['No paid orders yet','Orders you confirm as paid appear here.']},
  said:t=>'Reported paid '+t,at:t=>'Ordered '+t,notSaid:'No transfer reported',got:'Payment received',sureGot:'Confirm payment received',drop:'Delete order',sureDrop:'Confirm delete',undo:'Undo confirmation',sureUndo:'Confirm undo',
  fCode:'Transfer note',fAmount:'Amount',fAt:'Ordered',fSaid:'Reported paid',fPaid:'Confirmed',check:'Match the amount and the note in your bank account before confirming.',
  okPaid:n=>'Confirmed. '+n+' can download the plugin now.',fDown:'Downloaded',fMach:'Active on',noDown:'Not yet',noMach:'Not activated',again:'Allow another download',sureAgain:'Confirm another download',okAgain:'The buyer can download once more.',move:'Move to another computer',sureMove:'Confirm move',okMove:'Old computer released. The buyer can download and activate on a new one.',okUndo:'Confirmation undone.',okDrop:'Order deleted.',bought:'Purchased',before:'Downloaded while free',
  bank:'Receiving account',bankNote:'The QR code on the purchase page sends money to this account. Scan it with a banking app to check after saving.',pickBank:'Choose a bank',account:'Account number',holder:'Account holder',saveBank:'Save account',okBank:'Receiving account saved.',noBank:'No receiving account yet, so the purchase page shows no QR code.',setBank:'Add account'},
 html:{bank:'Receiving account',bankNote:'Used for the QR code on the purchase page',title:'Key approval',pass:'Admin password',signin:'Sign in',settings:'Settings',tip:'Turn on notifications to know as soon as someone asks for a key.',tipgo:'Turn on',
  q:'Name, phone number',qLabel:'Search by name, phone number, machine code',lists:'Lists',tabs:['Waiting','In use','Stopped','Downloads'],
  bell:'Notifications',install:'Install the app on this device',installNote:'Open it from the home screen like any app',link:'Copy download link',linkNote:'Paste into a group chat so people can download and install',
  addm:'Add a machine by hand',addmNote:'For a machine that cannot ask for a key online',backup:'Download a backup',backupNote:'The server backs up daily and keeps 60 days',out:'Sign out',lang:'Language',langNote:'English'}}};
let lang=(()=>{try{return localStorage.getItem('lang1001')}catch{}})()||'vi';if(!L[lang])lang='vi';
let T=L[lang];
// chữ cố định trong khung trang: phần tử có data-i (chữ), data-ia (aria-label), data-ip (ô gợi ý)
function paint(){
  T=L[lang];document.documentElement.lang=lang;document.title=T.html.title+' 1001';
  for(const e of document.querySelectorAll('[data-i]'))e.textContent=e.dataset.i.split('.').reduce((o,k)=>o[k],T.html);
  for(const e of document.querySelectorAll('[data-ia]'))e.setAttribute('aria-label',T.html[e.dataset.ia]);
  for(const e of document.querySelectorAll('[data-ip]'))e.placeholder=T.html[e.dataset.ip];
  for(const b of document.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',b.dataset.lang===lang);
}
function setLang(v){lang=v;try{localStorage.setItem('lang1001',v)}catch{}paint();if(!$('#app').hidden){draw();if(!$('#bell').hidden)bell()}}
for(const b of document.querySelectorAll('[data-lang]'))b.onclick=()=>setLang(b.dataset.lang);
paint();
const TERMS=[3,7,30,90,182,365,0];
const termName=v=>T.terms[TERMS.indexOf(v)];
const ICON={phone:'M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z',mail:'M3.5 6h17v12.5h-17zM4 6.5l8 6.5 8-6.5',go:'m9 5 7 7-7 7',tick:'m5 12.5 4.5 4.5L19 7.5',x:'M6 6l12 12M18 6 6 18'};
const icon=n=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',ICON[n]);s.append(p);return s};
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const btn=(text,cls,fn)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};

const vn=d=>d?d.slice(0,10).split('-').reverse().join('/'):'';
const day=t=>new Date(t+252e5).toISOString().slice(0,10);
const now=()=>day(Date.now());
const when=t=>{if(!t)return'';const d=day(Date.parse(t)),h=new Date(t).toLocaleTimeString(lang==='en'?'en-GB':'vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'});return d===now()?h+T.today:h+T.onDay+vn(d).slice(0,5)};
const daysLeft=m=>Math.round((Date.parse(m.until)-Date.parse(now()))/864e5);
const soon=m=>m.until&&daysLeft(m)<=3;
const left=m=>!m.until?T.noLimit:daysLeft(m)>0?T.daysLeft(daysLeft(m)):T.endsToday;
const tel=p=>p.replace(/^(\d{4})(\d{3})(\d+)$/,'$1 $2 $3');
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
const group=m=>m.status==='wait'?'wait':m.status==='ok'&&!m.expired?'ok':'off';

function say(t,err){clearTimeout(msgTimer);const m=$('#msg');m.textContent='';m.className=err?'err':'';if(t){void m.offsetWidth;m.textContent=t;msgTimer=setTimeout(()=>{m.textContent=''},err?8000:5000)}}
async function api(body){
  let r,j;
  try{r=await fetch('/api/key/quan-ly',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});j=await r.json()}
  catch{throw Error(T.offline)}
  if(r.ok)return j;
  if(j.error==='login')show(false);
  throw Error(T.err[j.error]||T.server);
}
function show(inside){
  $('#login').hidden=inside;$('#app').hidden=!inside;clearInterval(timer);
  if(inside)timer=setInterval(()=>{if(!document.hidden)load(true)},20000);
  else for(const d of document.querySelectorAll('dialog[open]'))d.close();
}
async function load(quiet){
  try{
    const j=await api({action:'list'}),first=$('#app').hidden,s=JSON.stringify(j)+now();
    data=j.list;people=j.people;orders=j.orders||[];bank=j.bank||{};banks=j.banks||{};
    if(first){show(true);setup().catch(()=>{})}
    if(first||s!==last)draw(); // không vẽ lại khi không có gì mới, để khỏi mất chỗ đang chạm
    last=s;
  }catch(e){if(!quiet)throw e;if(!$('#app').hidden)say(e.message,true)}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('#app').hidden)load(true)});

// Mỗi plugin một mục riêng: máy xin key Door có mã bắt đầu bằng 'door:', người tải Door có mục 'door'
const PLUGS=[['air','1001 AI Render'],['door','1001 Door'],['moulding','1001 Moulding'],['led','1001SMARTLED']];
const FREE=['door','moulding']; // miễn phí: chỉ có danh sách người tải, không có key
const PAID=['led']; // bán trả một lần: có đơn mua và danh sách người tải, không có key
const sell=()=>PAID.includes(plug);
const bought=(t,p)=>orders.filter(o=>o.plugin===(p||plug)&&!!o.paid===(t==='ok'));
const todo=p=>PAID.includes(p)?bought('wait',p).filter(o=>o.said).length:mach(p).filter(m=>group(m)==='wait').length;
const money=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.')+'đ';
const kindOf=m=>m.machine.includes(':')?m.machine.split(':')[0]:'air';
const mach=p=>FREE.includes(p||plug)?[]:data.filter(m=>kindOf(m)===(p||plug));
const folks=p=>(p||plug)==='air'?people.filter(x=>x.version):people.filter(x=>x[p||plug]).map(x=>({...x,...x[p||plug]}));
function plugBar(){
  let b=$('#plugs');
  if(!b){
    b=el('div',null,'plugs');b.id='plugs';b.setAttribute('role','tablist');
    $('.find').before(b);
    b.onclick=e=>{const x=e.target.closest('button');if(x&&x.dataset.p&&x.dataset.p!==plug){plug=x.dataset.p;multi=false;picked.clear();$('#q').value='';say('');try{localStorage.setItem('plug1001',plug)}catch{};draw();scrollTo(0,0)}};
    const w=(()=>{try{return localStorage.getItem('plug1001')}catch{}})();if(PLUGS.some(x=>x[0]===w))plug=w;
  }
  const waitN=todo;
  if(PLUGS.length>3){ // nhiều plugin: một nút chọn, bấm mở bảng danh sách có tìm kiếm
    const cur=PLUGS.find(x=>x[0]===plug),others=PLUGS.filter(x=>x[0]!==plug).reduce((t,x)=>t+waitN(x[0]),0);
    const x=btn(null,'pick1',()=>plugList());x.setAttribute('aria-haspopup','dialog');
    x.append(el('span',cur[1]),icon('go'));if(others)x.append(el('i',others>99?'99+':String(others)));
    b.className='plugs one';b.replaceChildren(x);return;
  }
  b.className='plugs';
  b.replaceChildren(...PLUGS.map(([id,name])=>{
    const n=todo(id),x=btn(null,null);x.dataset.p=id;x.setAttribute('role','tab');x.setAttribute('aria-selected',id===plug);
    x.append(el('span',name));if(n)x.append(el('i',n>99?'99+':String(n)));return x;
  }));
}
function plugList(){
  const q=el('input');q.type='search';q.placeholder='Tìm plugin';q.setAttribute('aria-label','Tìm plugin');q.className='plugq';
  const ul=el('ul',null,'plist');
  const fill=()=>{
    const t=plain(q.value.trim());
    ul.replaceChildren(...PLUGS.map(([id,name])=>({id,name,n:todo(id)}))
      .filter(x=>!t||plain(x.name).includes(t)).sort((a,b)=>b.n-a.n||a.name.localeCompare(b.name,'vi'))
      .map(x=>{const li=el('li'),b=btn(null,'who',()=>{plug=x.id;multi=false;picked.clear();$('#q').value='';say('');try{localStorage.setItem('plug1001',plug)}catch{};sheet.close();draw();scrollTo(0,0)});
        b.setAttribute('aria-pressed',x.id===plug);b.append(el('span',x.name));if(x.n)b.append(el('i',String(x.n)));li.append(b);return li}));
  };
  q.oninput=fill;fill();open('Chọn plugin',q,ul);
}
function shown(){
  const q=plain($('#q').value.trim()),digits=q.replace(/\s/g,'');
  const hit=(x,id)=>!q||plain(x.name+' '+id+' '+(x.email||'')).includes(q)||(x.phone||'').includes(digits);
  if(tab==='dl')return folks().filter(p=>hit(p,'')).sort((a,b)=>b.last.localeCompare(a.last));
  if(sell())return bought(tab).filter(o=>hit(o,o.code)).sort((a,b)=>tab==='ok'?b.paid.localeCompare(a.paid):(b.said||'').localeCompare(a.said||'')||b.at.localeCompare(a.at));
  const order={wait:(a,b)=>(a.asked||'').localeCompare(b.asked||''),ok:(a,b)=>(a.until||'9').localeCompare(b.until||'9')||a.name.localeCompare(b.name,'vi'),off:(a,b)=>(b.stopped||b.until||'').localeCompare(a.stopped||a.until||'')};
  return mach().filter(m=>group(m)===tab&&hit(m,m.machine)).sort(order[tab]);
}
const twins=m=>mach().filter(o=>o.machine!==m.machine&&group(o)!=='off'&&plain(o.name)===plain(m.name));
const state=m=>T.state[group(m)];

function draw(){
  plugBar();
  if(FREE.includes(plug))tab='dl';
  if(sell()&&tab==='off')tab='wait';
  $('nav').style.display=FREE.includes(plug)?'none':'';$('#addm').style.display=FREE.includes(plug)||sell()?'none':'';
  $('nav [data-t=off]').style.display=sell()?'none':'';$('nav>div').style.gridTemplateColumns=sell()?'repeat(3,1fr)':'';
  $('nav [data-t=wait] b').textContent=sell()?T.sell.tabs[0]:T.html.tabs[0];$('nav [data-t=ok] b').textContent=sell()?T.sell.tabs[1]:T.html.tabs[1];
  const n={wait:0,ok:0,off:0,dl:folks().length};mach().forEach(m=>n[group(m)]++);
  if(sell()){n.wait=bought('wait').length;n.ok=bought('ok').length}
  for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-selected',b.dataset.t===tab);
  const due=todo(plug);$('#badge').textContent=due>99?'99+':due;$('#badge').hidden=!due;
  const low=mach().filter(m=>group(m)==='ok'&&soon(m)).length;
  const W=sell()&&tab!=='dl'?T.sell:T;
  $('#title').textContent=W.title[tab](n[tab]);
  $('#sub').textContent=W.sub[tab](n[tab],sell()?due:low);
  const rows=shown();
  if(tab==='dl'||sell()||!rows.length)multi=false;
  picked=new Set([...picked].filter(k=>multi&&rows.some(m=>m.machine===k)));
  $('#multi').hidden=tab==='dl'||sell()||(rows.length<2&&!multi);$('#multi').setAttribute('aria-pressed',multi);$('#multi').textContent=multi?T.done:T.multi;
  $('#list').replaceChildren(...rows.map(sell()&&tab!=='dl'?orderRow:row));
  const q=$('#q').value,none=$('#none');none.hidden=rows.length>0;none.replaceChildren();
  if(!rows.length){
    const t=q?T.notFound:W.empty[tab];
    none.append(el('b',t[0]),t[1]);
    if(!q&&(tab==='wait'||tab==='dl'))none.append(el('br'),btn(T.copyLink,'cta',copyLink));
  }
  if(sell()&&!bank.account&&!q){none.hidden=false;none.append(el('p',T.sell.noBank,'alert'),btn(T.sell.setBank,'cta',bankForm))}
  bar();
}
function orderRow(o){
  const li=el('li'),b=btn(null,'who',()=>order(o)),t=el('span');
  t.append(el('b',o.name),el('small',o.code+' · '+money(o.amount)),el('small',o.paid?T.sell.fPaid+' '+when(o.paid):o.said?T.sell.said(when(o.said)):T.sell.at(when(o.at))+'. '+T.sell.notSaid));
  b.append(t,icon('go'));li.append(b);return li;
}
function order(o){
  const s=T.sell,acts=el('div',null,'acts');
  const go=(action,done)=>async b=>{
    b.disabled=true;
    try{orders=(await api({action,code:o.code})).orders;sheet.close();say(done);draw()}catch(e){b.disabled=false;fail(e)}
  };
  if(o.paid&&o.machine)acts.append(danger(s.move,s.sureMove,go('move',s.okMove)));
  else if(o.down)acts.append(danger(s.again,s.sureAgain,go('again',s.okAgain)));
  if(o.paid)acts.append(danger(s.undo,s.sureUndo,go('unpaid',s.okUndo)));
  else acts.append(danger(s.drop,s.sureDrop,go('drop',s.okDrop)));
  const info=[[s.fCode,o.code],[s.fAmount,money(o.amount)],[s.fAt,when(o.at)],[s.fSaid,o.said?when(o.said):s.notSaid]];
  if(o.paid)info.push([s.fPaid,when(o.paid)],[s.fDown,o.down?when(o.down):s.noDown],[s.fMach,o.machine||s.noMach]);
  const yes=btn(s.got,'cta go',()=>{ // bấm hai lần để khỏi lỡ tay
    if(yes.dataset.sure)return go('paid',s.okPaid(o.name))(yes);
    yes.dataset.sure='1';yes.textContent=s.sureGot;setTimeout(()=>{delete yes.dataset.sure;yes.textContent=s.got},5000);
  });
  open(o.name,reach(o.phone,o.email),facts(info),o.paid?null:el('p',s.check,'meta'),o.paid?null:yes,acts);
}
function bankForm(){
  $('#more').close();
  const s=T.sell,f=el('form',null,'edit'),pick=el('select'),acc=el('input'),who=el('input'),go=el('button',s.saveBank,'cta');
  const field=(i,id,text)=>{const l=el('label',text);l.htmlFor=i.id=id;i.required=true;f.append(l,i)};
  pick.append(new Option(s.pickBank,''),...Object.entries(banks).sort((a,b)=>a[1].localeCompare(b[1])).map(x=>new Option(x[1],x[0])));
  pick.value=bank.bin||'';acc.value=bank.account||'';who.value=bank.holder||'';
  acc.autocomplete=who.autocomplete='off';acc.inputMode='numeric';acc.maxLength=30;who.maxLength=50;
  field(pick,'bbin',s.pickBank);field(acc,'bacc',s.account);field(who,'bwho',s.holder);f.append(go);
  f.onsubmit=async e=>{
    e.preventDefault();go.disabled=true;
    try{bank=(await api({action:'bank',bin:pick.value,account:acc.value,holder:who.value})).bank;sheet.close();say(s.okBank);draw()}catch(x){go.disabled=false;fail(x)}
  };
  open(s.bank,el('p',s.bankNote,'meta'),f);
}
$('#bankb').onclick=bankForm;
function row(m){
  const li=el('li'),b=btn(null,'who'),t=el('span');t.append(el('b',m.name));
  if(tab==='dl'){
    const mine=mach().filter(x=>x.phone===m.phone);
    t.append(el('small',tel(m.phone)),el('small',mine.length?mine.length>1?T.machinesAsked(mine.length):T.machineState(state(mine[0])):sell()?bought('ok').some(o=>o.phone===m.phone)?T.sell.bought:T.sell.before:FREE.includes(plug)?T.freeUse:T.noKeyYet));
    b.append(t,el('em',when(m.last).split(' ').slice(-2).join(' ')),icon('go'));b.onclick=()=>person(m);li.append(b);return li;
  }
  t.append(el('small',tab==='wait'?(m.phone?tel(m.phone):m.machine):tab==='ok'?(m.seen?T.lastUsed(when(m.seen)):T.noKeyGot):m.status==='stopped'?T.stoppedAt(when(m.stopped)):T.expiredOn(vn(m.until))));
  if(tab==='wait')t.append(el('small',T.askedAt(when(m.asked))));
  if(tab!=='off'&&twins(m).length)t.append(el('small',T.twin,'warn'));
  if(multi){
    const x=el('span',null,'box');x.append(icon('tick'));b.append(x);b.setAttribute('aria-pressed',picked.has(m.machine));
    b.onclick=()=>{const on=!picked.has(m.machine);if(on)picked.add(m.machine);else picked.delete(m.machine);b.setAttribute('aria-pressed',on);bar()};
  }else b.onclick=()=>machine(m);
  b.append(t);
  if(tab==='ok')b.append(el('em',left(m),soon(m)?'soon':''));
  if(!multi&&tab!=='wait')b.append(icon('go'));
  li.append(b);
  if(!multi&&tab==='wait'){const a=btn(T.approve,'cta',()=>machine(m));a.setAttribute('aria-label',T.approveWho(m.name));li.append(a)}
  return li;
}
function bar(){
  const n=picked.size;$('#bar').hidden=!multi;$('nav').hidden=multi;$('#do').disabled=!n;
  $('#every').textContent=n&&n===shown().length?T.unpick:T.pickAll;
  $('#do').textContent=n?T.doN(T.do[tab],n):T.noPick;
}

// ── Tấm chi tiết ──
const sheet=$('#sheet');
function open(title,...parts){
  const box=el('div',null,'sheet'),hd=el('div',null,'hd'),h=el('h2',title),x=btn(null,'icon',()=>sheet.close());
  h.id='st';h.tabIndex=-1;x.setAttribute('aria-label',T.close);x.append(icon('x'));hd.append(h,x);box.append(hd,...parts.filter(Boolean));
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
    d=v;
    [...grid.children].forEach((b,i)=>b.setAttribute('aria-pressed',TERMS[i]===v));
    go.textContent=T.goLabel(T.do[g],machines.length,termName(v));
    note.textContent=v?T.until(vn(day(Date.now()+v*864e5))):T.untilRevoke;
  };
  for(const v of TERMS)grid.append(btn(termName(v),'',()=>set(v)));
  go.onclick=()=>run(go,{action:'approve',machines,days:d},T.doneMsg[g]+who+T.autoKey);
  box.append(el('p',g==='ok'?T.newTerm:T.useFor,'ask'),grid,note,go);set(30);return box;
}
function machine(m){
  const g=group(m),p=people.find(x=>x.phone===m.phone),same=twins(m),acts=el('div',null,'acts');
  acts.append(btn(T.rename,'',()=>rename(m)));
  if(g!=='off')acts.append(danger(g==='wait'?T.reject:T.revoke,g==='wait'?T.sureReject:T.sureRevoke,b=>run(b,{action:'stop',machines:[m.machine]},g==='wait'?T.rejected(m.name):T.revoked(m.name))));
  const own=m.phone&&same.every(o=>o.phone===m.phone);
  const info=[[T.fMachine,m.machine]];
  if(g==='wait')info.push([T.fAsked,when(m.asked)]);
  else info.push([T.fTerm,m.until?T.toEnd(vn(m.until)):T.noLimit]);
  if(g==='ok'&&m.until)info.push([T.fLeft,daysLeft(m)>0?T.days(daysLeft(m)):T.endsToday]);
  if(g==='ok')info.push([T.fLast,m.seen?when(m.seen):T.noKeyGot]);
  if(m.status==='stopped')info.push([T.fStopped,when(m.stopped)]);
  open(m.name,
    same.length?el('p',own?T.sameOwn(state(same[0])):T.sameOther,'alert'):null,
    reach(m.phone,p&&p.email),facts(info),terms(g,[m.machine],m.name),acts);
}
function rename(m){
  const f=el('form',null,'edit'),l=el('label',T.newName),i=el('input'),s=el('button',T.saveName,'cta');
  i.id='newname';l.htmlFor=i.id;i.value=m.name;i.maxLength=50;i.required=true;i.autocomplete='off';
  f.append(l,i,s,btn(T.back,'',()=>machine(m)));
  f.onsubmit=e=>{e.preventDefault();run(s,{action:'rename',machines:[m.machine],name:i.value},T.renamed)};
  open(T.rename,el('p',T.machineCode(m.machine),'meta'),f);i.focus();i.select();
}
function person(p){
  const mine=mach().filter(m=>m.phone===p.phone),acts=el('div',null,'acts');
  acts.append(danger(T.forget,T.sureForget,async b=>{
    b.disabled=true;
    try{people=(await api({action:'forget',phone:p.phone})).people;sheet.close();say(T.forgot(p.name));draw()}catch(e){b.disabled=false;fail(e)}
  }));
  open(p.name,reach(p.phone,p.email),
    facts([[T.pLast,when(p.last)],[T.pVer,p.version],[T.pTimes,String(p.times)],...(mine.length?mine.map(m=>[T.machineCode(m.machine),state(m)]):sell()?[]:[[T.pKey,FREE.includes(plug)?T.freeUse:T.pNoKey]])]),acts);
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
  open(T.doN(T.do[tab],k.length),el('p',n.slice(0,6).join(', ')+(n.length>6?T.manyMore(n.length-6):''),'meta'),terms(tab,k,T.doN('',k.length).trim()));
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
  $('#bellnote').textContent=sub?T.bellOn:T.bellOff;
  $('#tip').hidden=$('#dot').hidden=!!sub;
}
async function setup(){
  if(ios&&!inApp)return hint(T.hintIos);
  if(!isSecureContext)return hint(T.hintHttps);
  if(!('serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window))return hint(T.hintNoPush);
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
      if(await Notification.requestPermission()!=='granted')throw Error(T.blocked);
      await navigator.serviceWorker.ready.catch(()=>{});
      const s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes((await api({action:'push-key'})).key)});
      const j=await api({action:'push-on',sub:s.toJSON()});sub=s;
      tell(j.sent?T.pushOk:T.pushNoTest,!j.sent);
    }
  }catch(e){tell(e.message||T.pushFail,true)}
  lock(false);bell();
}
$('#bell').onclick=$('#tipgo').onclick=toggle;
function copyLink(){
  $('#more').close();
  const t=el('textarea');t.value=location.origin+'/tai-plugin';t.readOnly=true;document.body.append(t);t.select();
  const ok=document.execCommand('copy');t.remove();say(ok?T.copied:T.copyFail,!ok);
}
$('#link').onclick=copyLink;
function addMachine(){
  $('#more').close();
  const f=(ph,type)=>{const i=el('input');i.type=type||'text';i.placeholder=ph;i.setAttribute('aria-label',ph);i.autocomplete='off';return i};
  const name=f(T.addName),code=f(T.addCode),phone=f(T.addPhone,'tel');code.maxLength=12;code.style.textTransform='uppercase';
  let d=7;const grid=el('div',null,'terms'),note=el('p',null,'meta'),go=btn(T.addGo,'cta go');
  const set=v=>{d=v;[...grid.children].forEach((b,i)=>b.setAttribute('aria-pressed',TERMS[i]===v));note.textContent=v?T.until(vn(day(Date.now()+v*864e5))):T.untilRevoke};
  for(const v of TERMS)grid.append(btn(termName(v),'',()=>set(v)));
  go.onclick=async()=>{
    const c=code.value.toUpperCase().replace(/[^0-9A-F]/g,'');
    if(!name.value.trim())return fail(Error(T.addNoName));
    if(c.length!==10)return fail(Error(T.addBad));
    go.disabled=true;
    try{
      data=(await api({action:'add',name:name.value,machine:c.slice(0,5)+'-'+c.slice(5),phone:phone.value,plugin:plug==='air'?'':plug,days:d})).list;
      sheet.close();tab='ok';say(T.addDone(name.value.trim()));draw();
    }catch(e){go.disabled=false;fail(e)}
  };
  set(7);
  open(T.addTitle,el('p',T.addNote,'meta'),name,code,phone,el('p',T.useFor,'ask'),grid,note,go);
}
$('#addm').onclick=addMachine;

// tải về máy một file chứa toàn bộ danh sách, để cất riêng phòng máy chủ hỏng
$('#backup').onclick=async()=>{
  try{
    const j=await api({action:'backup'}),a=el('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(j,null,1)],{type:'application/json'}));
    a.download='duyet-key-'+j.at.slice(0,10)+'.json';document.body.append(a);a.click();a.remove();
    $('#more').close();say(T.backedUp);
  }catch(e){$('#more').close();say(e.message,true)}
};
$('#out').onclick=async()=>{try{await api({action:'logout'})}catch{}data=[];people=[];last='';tab='wait';$('#list').replaceChildren();show(false)};
load(true).then(()=>{if($('#app').hidden)show(false)});
`;
