// Phần chạy trên điện thoại của app Duyệt key.
// Nằm trong String.raw nên không được dùng dấu nháy ngược hay dấu $ liền ngoặc nhọn ở trong.
export const JS = String.raw`
const $=s=>document.querySelector(s);
let data=[],people=[],orders=[],asks=[],ideas=[],leads=[],pheu=null,bank={},banks={},ppFee={},prices=[],plug='air',tab='wait',multi=false,picked=new Set(),last='',timer,msgTimer;
// ── Chữ của app, hai ngôn ngữ. Thêm chữ mới: thêm vào cả vi và en. ──
const L={
vi:{terms:['3 ngày','7 ngày','30 ngày','90 ngày','6 tháng','1 năm','Không hạn'],do:{wait:'Duyệt',ok:'Gia hạn',off:'Cấp lại'},
 today:' hôm nay',onDay:' ngày ',noLimit:'Không hạn',daysLeft:n=>'Còn '+n+' ngày',endsToday:'Hết hôm nay',
 err:{code:'Mã cần từ 4 đến 16 chữ hoặc số, không dấu.',password:'Mật khẩu không đúng.',limit:'Thử quá nhiều lần. Chờ 10 phút rồi thử lại.',login:'Phiên đã hết. Đăng nhập lại.',no_phone:'Số điện thoại chưa đúng.',email:'Email chưa đúng.',given:'Máy này đã nhận món quà đó rồi, hoặc đang bị dừng key.',bank:'Kiểm tra lại: chọn ngân hàng, số tài khoản và tên chủ tài khoản.',paypal:'Kiểm tra lại: link dạng paypal.me/ten, giá từ 1 đến 500 USD.'},
 offline:'Không kết nối được. Kiểm tra mạng rồi thử lại.',server:'Máy chủ báo lỗi. Thử lại sau.',
 state:{wait:'đang chờ duyệt',ok:'đang dùng',off:'đã dừng'},
 title:{wait:n=>n?n+' máy đang chờ duyệt':'Không có ai đang chờ',ok:n=>n+' máy đang dùng',off:n=>n+' máy đã dừng',dl:n=>n+' người đã tải'},
 sub:{wait:n=>n?'Chạm vào tên để xem kỹ trước khi duyệt.':'Khi có người xin key, họ hiện ở đây.',ok:(n,low)=>low?low+' máy sẽ hết hạn trong 3 ngày tới.':n?'Không máy nào sắp hết hạn.':'',off:()=>'Gồm máy bị thu hồi và máy hết hạn.',dl:()=>'Thông tin người dùng để lại khi tải bộ cài.'},
 trial:'Dùng thử',trialTitle:n=>n+' máy đang dùng thử',trialSub:'Dùng thử Pro 3 ngày. Người sắp hết hạn nằm trên cùng.',fTrial:'Bắt đầu dùng thử',
 endless:n=>n+' máy có key không hạn',endlessSet:'Đặt ngày hết hạn',done:'Xong',multi:'Chọn nhiều',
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
 sale:{tabs:['Cần nhắn','Đã nhắn'],
  title:{wait:n=>n?n+' người nên nhắn hôm nay':'Hôm nay không cần nhắn ai',ok:n=>n+' người đã nhắn'},
  sub:{wait:n=>n?'Chạm vào tên, xem lại tin rồi gửi qua Zalo.':'Có đơn bỏ dở hay sắp hết hạn thì hiện ở đây.',ok:()=>'Người vừa nhắn được nghỉ 5 ngày rồi mới gợi ý lại.'},
  empty:{wait:['Không còn ai','Hệ thống tự lọc lại mỗi khi mở app.'],ok:['Chưa nhắn ai','Người bạn đã nhắn nằm ở đây.']},
  loai:{don:'Đặt mua, chưa thanh toán',het:'Vừa hết dùng thử Pro',thu:'Sắp hết dùng thử Pro',pro:'Pro sắp hết hoặc vừa hết hạn',moi:'Mới tải 1001 AI Render',cheo:'Mới tải plugin miễn phí'},
  fWhy:'Lý do',fPlug:'Plugin',fCode:'Mã đơn',fAt:'Nhắn lúc',msg:'Tin nhắn',zalo:'Chép tin và mở Zalo',wa:'Chép tin và mở WhatsApp',copied:'Đã chép tin. Dán vào khung chat rồi gửi.',done:'Đã nhắn xong',okDone:n=>'Đã ghi là đã nhắn '+n+'.',stop:'Đừng gợi ý nữa',sureStop:'Chắc chắn không nhắn nữa',okStop:n=>'Sẽ không gợi ý '+n+' nữa.',undo:'Bỏ dấu đã nhắn',okUndo:'Đã bỏ dấu.',stopped:'Không gợi ý nữa',
  f30:'30 ngày qua',steps:['Tải','Dùng thử','Đặt mua','Trả tiền'],money:(v,u)=>'Thu '+v+(u?' và '+u+' USD qua PayPal':'')+'.',src:'Khách đến từ đâu',none:'Không rõ',srcRow:(a,b)=>a+' tải, '+b+' trả tiền',srcNote:'Thêm ?nguon=ten vào link đăng bài để biết bài nào ra khách.',
  tuan:'7 ngày qua, từng plugin',tuanRow:r=>r.xem+' xem, '+r.tai+' tải'+(r.ban?', '+r.dat+' đặt, '+r.tra+' trả tiền':''),tuanCopy:'Chép báo cáo',tuanCopied:'Đã chép báo cáo',tuanFrom:d=>d?'Lượt xem đếm từ '+d+'. Mỗi trình duyệt mỗi ngày tính một lần. Trang chính tính cho 1001 AI Render.':'Chưa có lượt xem nào được đếm.',tuanSrc:'Nguồn',tuanSrcRow:r=>r.xem+' xem, '+r.tai+' tải, '+r.tra+' trả tiền',tuanTrial:n=>n+' máy bắt đầu dùng thử Pro'},
 gop:{tabs:['Chưa xử lý','Đã xử lý'],
  title:{wait:n=>n?n+' góp ý chưa xử lý':'Không còn góp ý nào chờ',ok:n=>n+' góp ý đã xử lý'},
  sub:{wait:n=>n?'Gửi từ trang 1001concept.com/gop-y. Chạm vào để đọc và xem ảnh.':'Góp ý gửi từ 1001concept.com/gop-y sẽ hiện ở đây.',ok:()=>'Các góp ý bạn đã xem xong.'},
  empty:{wait:['Không có góp ý nào','Khi có người gửi, bạn sẽ nhận thông báo.'],ok:['Chưa xử lý góp ý nào','Góp ý đánh dấu đã xử lý sẽ nằm ở đây.']},
  kind:{loi:'Báo lỗi',them:'Thêm tính năng',khac:'Góp ý khác'},imgs:n=>n+' ảnh',anon:'Không để tên',img:n=>'Mở ảnh '+n,
  fKind:'Loại',fName:'Người gửi',fContact:'Liên hệ',fAt:'Gửi lúc',copy:'Chép để hỏi Claude',done:'Đánh dấu đã xử lý',okDone:'Đã chuyển sang mục Đã xử lý.',reopen:'Mở lại',sureOpen:'Xác nhận mở lại',okOpen:'Đã mở lại.',drop:'Xóa góp ý',sureDrop:'Xác nhận xóa',okDrop:'Đã xóa góp ý và ảnh.'},
 hoi:{tabs:['Chưa xử lý','Đã xử lý'],
  title:{wait:n=>n?n+' câu chưa có trả lời':'Không còn câu nào chờ',ok:n=>n+' câu đã xử lý'},
  sub:{wait:n=>n?'Trợ lý trong plugin chưa trả lời được. Chạm vào để xem hướng xử lý.':'Câu trợ lý chưa trả lời được sẽ hiện ở đây.',ok:()=>'Câu dùng chung được trợ lý trả lời trên mọi máy.'},
  empty:{wait:['Không có câu nào','Khi khách hỏi câu trợ lý chưa biết, bạn sẽ nhận thông báo.'],ok:['Chưa xử lý câu nào','Câu bạn trả lời sẽ nằm ở đây.']},
  why:{chua:'Chưa có câu trả lời',lech:'Gợi ý không đúng ý khách',khong:'Làm theo mà chưa được'},many:n=>n+' máy hỏi',shared:'Dùng chung',
  fWhy:'Lý do',fWho:'Khách',fPlan:'Gói',fVer:'Bản plugin',fSu:'SketchUp',fAt:'Hỏi lúc',fDone:'Xử lý lúc',how:'Hướng xử lý',
  answer:'Câu trả lời cho khách',ansHint:'Khách thấy trong Hỏi đáp ở lần mở plugin sau.',all:'Dùng câu này cho mọi máy',allTitle:'Câu hỏi hiện cho mọi người (bỏ tên, số điện thoại)',send:'Gửi trả lời',resend:'Sửa trả lời',okSend:'Đã lưu câu trả lời.',
  copy:'Chép để hỏi Claude',copied:'Đã chép. Dán vào phiên Claude để nhờ tìm cách xử lý.',done:'Đánh dấu đã xử lý',okDone:'Đã chuyển sang mục Đã xử lý.',reopen:'Mở lại',sureOpen:'Xác nhận mở lại',okOpen:'Đã mở lại.',drop:'Xóa câu',sureDrop:'Xác nhận xóa',okDrop:'Đã xóa câu hỏi.',noName:m=>'Máy '+m},
 sell:{tabs:['Chờ tiền','Đã trả'],
  title:{wait:n=>n?n+' đơn chờ tiền':'Không có đơn nào đang chờ',ok:n=>n+' đơn đã trả'},
  sub:{wait:(n,said)=>said?said+' người báo đã chuyển. Xem tài khoản ngân hàng rồi mới xác nhận.':n?'Chưa ai báo đã chuyển khoản.':'Khi có người đặt mua, đơn hiện ở đây.',ok:()=>'Các đơn bạn đã xác nhận nhận tiền.'},
  empty:{wait:['Không có đơn chờ','Gửi link trang plugin để mọi người mua.'],ok:['Chưa có đơn nào đã trả','Đơn bạn xác nhận đã nhận tiền sẽ nằm ở đây.']},
  said:t=>'Báo đã chuyển lúc '+t,at:t=>'Đặt lúc '+t,notSaid:'Chưa báo chuyển khoản',got:'Đã nhận tiền',sureGot:'Chắc chắn đã nhận tiền',drop:'Xóa đơn',sureDrop:'Chắc chắn xóa',undo:'Bỏ xác nhận',sureUndo:'Chắc chắn bỏ xác nhận',
  fCode:'Nội dung chuyển khoản',fAmount:'Số tiền',fAt:'Đặt lúc',fSaid:'Báo đã chuyển',fPaid:'Xác nhận lúc',check:'Đối chiếu số tiền và nội dung trong tài khoản ngân hàng trước khi xác nhận.',
  fTermPro:'Gói',hold:'Đã mở tạm Pro đến hết ngày',second:'Máy thứ hai',noSecond:'Chưa nhập mã',moveTwo:'Gỡ máy thứ hai',sureTwo:'Chắc chắn gỡ máy thứ hai',okTwo:'Đã gỡ máy thứ hai. Nhập lại mã đơn trên máy khác là dùng được.',termPro:{doi:'Gói 2 máy (30 ngày)',thang:'Key tháng (30 ngày)',nam:'Key năm (365 ngày)',doinam:'Gói 2 máy (365 ngày)'},okPro:n=>'Đã xác nhận. Máy của '+n+' tự lên Pro trong ít phút.',okWeb:n=>'Đã xác nhận. '+n+' nhập mã đơn trong plugin là lên Pro.',okPaid:n=>'Đã xác nhận. '+n+' tải được plugin ngay.',fDown:'Tải lúc',fMach:'Máy đã kích hoạt',noDown:'Chưa tải',noMach:'Chưa kích hoạt',again:'Cho tải lại',sureAgain:'Chắc chắn cho tải lại',okAgain:'Khách tải lại được một lần nữa.',move:'Cho đổi máy',sureMove:'Chắc chắn đổi máy',okMove:'Đã gỡ máy cũ. Khách tải và kích hoạt trên máy mới được.',okUndo:'Đã bỏ xác nhận.',okDrop:'Đã xóa đơn.',bought:'Đã mua',before:'Tải lúc còn miễn phí',
  bank:'Tài khoản nhận tiền',bankNote:'Mã QR trên trang mua sẽ chuyển tiền vào tài khoản này. Nhập xong hãy quét thử bằng app ngân hàng.',pickBank:'Chọn ngân hàng',account:'Số tài khoản',holder:'Tên chủ tài khoản',saveBank:'Lưu tài khoản',okBank:'Đã lưu tài khoản nhận tiền.',noBank:'Chưa có tài khoản nhận tiền nên trang mua chưa hiện mã QR.',setBank:'Nhập tài khoản',mailKey:'Gửi key qua email',mailAgain:'Gửi lại key',mailTitle:'Gửi key cho khách',mailTo:'Gửi tới',mailSub:'Tiêu đề',mailGo:'Mở app email trên điện thoại',mailGm:'Soạn trong Gmail',mailFrom:'Gmail của bạn dùng để gửi',mailSave:'Lưu Gmail này',mailSaved:'Đã lưu. Lần sau Gmail này được chọn sẵn.',mailCopy:'Chép nội dung thư',mailCopied:'Đã chép nội dung thư.',mailNote:'Thư đã điền sẵn, bạn xem lại rồi bấm gửi. Trong app email trên điện thoại, nhìn ô Từ để chọn đúng Gmail. Khách tải bộ cài từ link trong thư.',fMail:'Soạn email lúc',noMail:'Chưa gửi',pp:'PayPal',ppNote:'Khách chọn được PayPal và trả đúng giá USD ở đây. Đơn vẫn do bạn xác nhận. Để trống ô link là tắt.',ppPrice:n=>'Giá '+n+' (USD)',ppGet:v=>'Về tay khoảng '+v+' USD, đã trừ phí PayPal, đổi tiền, phí rút (gom 10 đơn) và thuế tạm tính 7%.',ppLink:'Link PayPal.Me',ppSave:'Lưu PayPal',ppOk:'Đã bật PayPal. Hãy mở thử link trên trang mua.',ppOff:'Đã tắt PayPal.',ppCheck:'Mở PayPal, đối chiếu số USD, giờ trả và mã đơn trong ghi chú trước khi xác nhận. Khách có thể quên ghi mã.',fVia:'Trả qua'},
 bxh:{title:'Bảng xếp hạng Xây tháp',nay:m=>'Tháng '+m+', đang tính',chot:m=>'Tháng '+m+', đã chốt',cho:m=>'Tháng '+m+', chốt sau ngày 2',none:'Chưa có ai tham gia.',row:(t,k)=>t+' tầng trong một lượt, kỷ lục '+k,chua:'Chưa có tên và số điện thoại. Khách nhắn Zalo thì đối chiếu mã máy.',give:q=>'Trao '+q,sure:q=>'Chắc chắn trao '+q,gave:q=>'Đã trao '+q,ok:(q,n)=>'Đã trao '+q+' cho '+n+'.',off:n=>'voucher giảm '+n,days:n=>n+' ngày Pro',plan:{pro:'Đang dùng Pro',classic:'Đang dùng Classic'},t1:'Quà mốc 1001 tầng',gl:'Gian lận: kích và thu hồi key',sureGl:'Chắc chắn kích và thu hồi key',okGl:n=>'Đã kích '+n+' và thu hồi key.',n1:'Dán mã máy, hoặc cả tin nhắn Zalo của khách. Gói nào cũng được 30 ngày Pro, máy đang dùng Pro thì cộng thêm vào hạn. Mỗi máy một lần.',l1:'Mã máy',g1:'Trao quà 1001 tầng',nk:'Sự kiện Khung đầu tiên của năm 2027: dán mã máy vào ô trên rồi bấm một trong hai nút dưới. Ngày được cộng thêm vào hạn đang còn, mỗi máy một lần cho mỗi loại quà.',k1:'Khung 2027: tặng 7 ngày Pro',k2:'Khung 2027 đẹp nhất: tặng 30 ngày Pro',sureK:'Chắc chắn tặng',bad1:'Không thấy mã máy dạng ABCDE-12345.',out:'Loại khỏi bảng',sureOut:'Chắc chắn loại',okOut:'Đã loại khỏi bảng.'},
 uudai:{title:'Mã ưu đãi nhóm',note:(g,p)=>'Ai nhập mã này trong cửa sổ mua Pro thì tháng đầu còn '+g+' thay vì '+p+'. Mỗi máy một lần, không dùng cho gói 2 máy và key năm.',label:'Mã, từ 4 đến 16 chữ hoặc số không dấu',save:'Lưu mã',ok:m=>'Đang nhận mã '+m+'.',none:'Chưa có mã nào đang bật.',on:m=>'Đang bật: '+m,count:(a,b)=>a+' người đã mua bằng mã này, '+b+' đơn đang chờ tiền.',off:'Tắt mã',sureOff:'Chắc chắn tắt mã',okOff:'Đã tắt mã ưu đãi.'},
 html:{uudai:'Mã ưu đãi nhóm',uudaiNote:'Giảm giá tháng đầu cho người có mã',bxh:'Bảng xếp hạng Xây tháp',bxhNote:'Top 3 mỗi tháng trong 1001 AI Render',bank:'Tài khoản nhận tiền',bankNote:'Dùng cho mã QR ở trang mua plugin',pp:'PayPal',ppNote:'Cho khách nước ngoài mua plugin',title:'Duyệt key',pass:'Mật khẩu quản lý',signin:'Đăng nhập',settings:'Cài đặt',tip:'Bật thông báo để biết ngay khi có người xin key.',tipgo:'Bật',
  q:'Tên, số điện thoại',qLabel:'Tìm theo tên, số điện thoại, mã máy',lists:'Danh sách',tabs:['Chờ duyệt','Đang dùng','Đã dừng','Đã tải'],
  bell:'Thông báo',install:'Cài app lên máy này',installNote:'Mở từ màn hình chính như app thường',link:'Chép link tải',linkNote:'Dán vào nhóm chat để họ tự tải và cài',
  addm:'Thêm máy thủ công',addmNote:'Cho máy chưa xin key được qua website',backup:'Tải bản sao lưu',backupNote:'Máy chủ tự sao lưu mỗi ngày, giữ 60 ngày',out:'Đăng xuất',lang:'Ngôn ngữ',langNote:'Tiếng Việt'}},
en:{terms:['3 days','7 days','30 days','90 days','6 months','1 year','No limit'],do:{wait:'Approve',ok:'Extend',off:'Reissue'},
 today:' today',onDay:' on ',noLimit:'No limit',daysLeft:n=>n+(n===1?' day left':' days left'),endsToday:'Ends today',
 err:{code:'The code needs 4 to 16 letters or digits.',password:'Wrong password.',limit:'Too many tries. Wait 10 minutes and try again.',login:'Your session has ended. Sign in again.',no_phone:'The phone number is wrong.',email:'The email is wrong.',given:'This machine already has that reward, or its key is stopped.',bank:'Check the bank, account number and account holder.',paypal:'Check the link (paypal.me/name) and prices from 1 to 500 USD.'},
 offline:'Cannot connect. Check the network and try again.',server:'The server reported an error. Try again later.',
 state:{wait:'waiting for approval',ok:'in use',off:'stopped'},
 title:{wait:n=>n?n+(n===1?' machine waiting':' machines waiting'):'No one is waiting',ok:n=>n+(n===1?' machine in use':' machines in use'),off:n=>n+(n===1?' machine stopped':' machines stopped'),dl:n=>n+(n===1?' person downloaded':' people downloaded')},
 sub:{wait:n=>n?'Tap a name to check the details before approving.':'When someone asks for a key, they show up here.',ok:(n,low)=>low?low+(low===1?' machine expires':' machines expire')+' in the next 3 days.':n?'No machine is about to expire.':'',off:()=>'Includes revoked and expired machines.',dl:()=>'Details people left when downloading the installer.'},
 trial:'Trial',trialTitle:n=>n+(n===1?' computer':' computers')+' on trial',trialSub:'3-day Pro trial. Those ending soonest are at the top.',fTrial:'Trial started',
 endless:n=>n+(n===1?' machine has':' machines have')+' no end date',endlessSet:'Set end date',done:'Done',multi:'Select',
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
 sale:{tabs:['To message','Messaged'],
  title:{wait:n=>n?n+(n===1?' person':' people')+' to message today':'No one to message today',ok:n=>n+' messaged'},
  sub:{wait:n=>n?'Tap a name, check the message, then send it on Zalo.':'Unfinished orders and ending plans appear here.',ok:()=>'People you message are left alone for 5 days.'},
  empty:{wait:['No one left','The list refreshes each time you open the app.'],ok:['No one messaged yet','People you have messaged appear here.']},
  loai:{don:'Ordered, not paid',het:'Pro trial just ended',thu:'Pro trial ending',pro:'Pro ending or just ended',moi:'New 1001 AI Render download',cheo:'New free plugin download'},
  fWhy:'Reason',fPlug:'Plugin',fCode:'Order code',fAt:'Messaged',msg:'Message',zalo:'Copy and open Zalo',wa:'Copy and open WhatsApp',copied:'Message copied. Paste it into the chat and send.',done:'Message sent',okDone:n=>'Marked '+n+' as messaged.',stop:'Stop suggesting',sureStop:'Confirm stop',okStop:n=>n+' will not be suggested again.',undo:'Undo',okUndo:'Mark removed.',stopped:'No longer suggested',
  f30:'Last 30 days',steps:['Downloads','Trials','Orders','Paid'],money:(v,u)=>'Received '+v+(u?' and '+u+' USD by PayPal':'')+'.',src:'Where buyers come from',none:'Unknown',srcRow:(a,b)=>a+' downloads, '+b+' paid',srcNote:'Add ?nguon=name to a link to see which post brings buyers.',
  tuan:'Last 7 days, by plugin',tuanRow:r=>r.xem+' views, '+r.tai+' downloads'+(r.ban?', '+r.dat+' orders, '+r.tra+' paid':''),tuanCopy:'Copy report',tuanCopied:'Report copied',tuanFrom:d=>d?'Views counted from '+d+'. One per browser per day. The main page counts for 1001 AI Render.':'No views counted yet.',tuanSrc:'Source',tuanSrcRow:r=>r.xem+' views, '+r.tai+' downloads, '+r.tra+' paid',tuanTrial:n=>n+' computers started a Pro trial'},
 gop:{tabs:['Open','Handled'],
  title:{wait:n=>n?n+(n===1?' open message':' open messages'):'No open feedback',ok:n=>n+' handled'},
  sub:{wait:n=>n?'Sent from 1001concept.com/gop-y. Tap one to read it and see the images.':'Feedback sent from 1001concept.com/gop-y appears here.',ok:()=>'Feedback you have finished with.'},
  empty:{wait:['No feedback','You get a notification when someone sends some.'],ok:['Nothing handled yet','Feedback you mark as handled appears here.']},
  kind:{loi:'Bug',them:'Feature request',khac:'Other'},imgs:n=>n+(n===1?' image':' images'),anon:'No name left',img:n=>'Open image '+n,
  fKind:'Type',fName:'From',fContact:'Contact',fAt:'Sent at',copy:'Copy to ask Claude',done:'Mark as handled',okDone:'Moved to Handled.',reopen:'Reopen',sureOpen:'Confirm reopen',okOpen:'Reopened.',drop:'Delete feedback',sureDrop:'Confirm delete',okDrop:'Feedback and images deleted.'},
 hoi:{tabs:['Open','Handled'],
  title:{wait:n=>n?n+(n===1?' question without an answer':' questions without an answer'):'No open questions',ok:n=>n+' handled'},
  sub:{wait:n=>n?'The plugin assistant could not answer. Tap one to see what to do.':'Questions the assistant cannot answer appear here.',ok:()=>'Shared answers are used by the assistant on every machine.'},
  empty:{wait:['No questions','You get a notification when a user asks something new.'],ok:['Nothing handled yet','Questions you answer appear here.']},
  why:{chua:'No answer available',lech:'Suggestions did not fit',khong:'Tried it, not solved'},many:n=>n+' machines asked',shared:'Shared',
  fWhy:'Reason',fWho:'User',fPlan:'Plan',fVer:'Plugin version',fSu:'SketchUp',fAt:'Asked at',fDone:'Handled at',how:'What to do',
  answer:'Answer for the user',ansHint:'The user sees it in Help the next time the plugin opens.',all:'Use this answer on every machine',allTitle:'Question shown to everyone (no names or phone numbers)',send:'Send answer',resend:'Update answer',okSend:'Answer saved.',
  copy:'Copy to ask Claude',copied:'Copied. Paste it into a Claude session to find a fix.',done:'Mark as handled',okDone:'Moved to Handled.',reopen:'Reopen',sureOpen:'Confirm reopen',okOpen:'Reopened.',drop:'Delete',sureDrop:'Confirm delete',okDrop:'Question deleted.',noName:m=>'Machine '+m},
 sell:{tabs:['Unpaid','Paid'],
  title:{wait:n=>n?n+(n===1?' order waiting for payment':' orders waiting for payment'):'No orders waiting',ok:n=>n+(n===1?' paid order':' paid orders')},
  sub:{wait:(n,said)=>said?said+' said they have paid. Check your bank account before confirming.':n?'No one has reported a transfer yet.':'New orders show up here.',ok:()=>'Orders you confirmed as paid.'},
  empty:{wait:['No orders waiting','Send the plugin page link so people can buy.'],ok:['No paid orders yet','Orders you confirm as paid appear here.']},
  said:t=>'Reported paid '+t,at:t=>'Ordered '+t,notSaid:'No transfer reported',got:'Payment received',sureGot:'Confirm payment received',drop:'Delete order',sureDrop:'Confirm delete',undo:'Undo confirmation',sureUndo:'Confirm undo',
  fCode:'Transfer note',fAmount:'Amount',fAt:'Ordered',fSaid:'Reported paid',fPaid:'Confirmed',check:'Match the amount and the note in your bank account before confirming.',
  fTermPro:'Plan',hold:'Pro open until',second:'Second computer',noSecond:'Code not entered',moveTwo:'Remove second computer',sureTwo:'Confirm removal',okTwo:'Second computer removed. The order code works again on another computer.',termPro:{doi:'2 computers (30 days)',thang:'Monthly key (30 days)',nam:'Yearly key (365 days)',doinam:'2 computers (365 days)'},okPro:n=>'Confirmed. '+n+' switches to Pro within minutes.',okWeb:n=>'Confirmed. '+n+' enters the order code in the plugin to get Pro.',okPaid:n=>'Confirmed. '+n+' can download the plugin now.',fDown:'Downloaded',fMach:'Active on',noDown:'Not yet',noMach:'Not activated',again:'Allow another download',sureAgain:'Confirm another download',okAgain:'The buyer can download once more.',move:'Move to another computer',sureMove:'Confirm move',okMove:'Old computer released. The buyer can download and activate on a new one.',okUndo:'Confirmation undone.',okDrop:'Order deleted.',bought:'Purchased',before:'Downloaded while free',
  bank:'Receiving account',bankNote:'The QR code on the purchase page sends money to this account. Scan it with a banking app to check after saving.',pickBank:'Choose a bank',account:'Account number',holder:'Account holder',saveBank:'Save account',okBank:'Receiving account saved.',noBank:'No receiving account yet, so the purchase page shows no QR code.',setBank:'Add account',mailKey:'Email the key',mailAgain:'Email the key again',mailTitle:'Send the key',mailTo:'To',mailSub:'Subject',mailGo:'Open the email app on this phone',mailGm:'Compose in Gmail',mailFrom:'Your Gmail for sending',mailSave:'Save this Gmail',mailSaved:'Saved. This Gmail is preselected next time.',mailCopy:'Copy the message',mailCopied:'Message copied.',mailNote:'The message is filled in. Check it, then press send. In a phone email app, check that the From box shows the right Gmail. The buyer downloads the installer from the link.',fMail:'Email prepared',noMail:'Not sent',pp:'PayPal',ppNote:'Buyers can choose PayPal and pay the USD price set here. You still confirm each order. Leave the link empty to turn it off.',ppPrice:n=>n+' price (USD)',ppGet:v=>'You keep about '+v+' USD after PayPal fees, conversion, withdrawal (10 orders at a time) and an estimated 7% tax.',ppLink:'PayPal.Me link',ppSave:'Save PayPal',ppOk:'PayPal is on. Try the link on the purchase page.',ppOff:'PayPal is off.',ppCheck:'Open PayPal and match the USD amount, time and order code in the note before confirming. The buyer may forget the code.',fVia:'Paid with'},
 bxh:{title:'1001 Tower leaderboard',nay:m=>'Month '+m+', in progress',chot:m=>'Month '+m+', final',cho:m=>'Month '+m+', final after the 2nd',none:'No one has joined yet.',row:(t,k)=>t+' floors in one round, record '+k,chua:'No name or phone number yet. Match the machine code when they message on Zalo.',give:q=>'Give '+q,sure:q=>'Confirm '+q,gave:q=>'Given: '+q,ok:(q,n)=>'Gave '+q+' to '+n+'.',off:n=>n+' off voucher',days:n=>n+' days of Pro',plan:{pro:'On Pro',classic:'On Classic'},t1:'1001-floor reward',n1:'Paste the machine code or the whole Zalo message. Every plan gets 30 days of Pro; on Pro machines they are added to the end date. Once per machine.',l1:'Machine code',g1:'Give the 1001-floor reward',nk:'First frame of 2027 event: paste the machine code above, then tap one of the two buttons below. Days are added to the current end date, once per machine for each reward.',k1:'Frame 2027: give 7 days of Pro',k2:'Best frame 2027: give 30 days of Pro',sureK:'Confirm',bad1:'No machine code like ABCDE-12345 found.',out:'Remove from the board',sureOut:'Confirm remove',okOut:'Removed from the board.',gl:'Cheating: remove and revoke key',sureGl:'Confirm remove and revoke',okGl:n=>'Removed '+n+' and revoked the key.'},
 uudai:{title:'Group discount code',note:(g,p)=>'Anyone who enters this code in the Pro window pays '+g+' instead of '+p+' for the first month. Once per computer, not for the 2-computer or yearly plan.',label:'Code, 4 to 16 letters or digits',save:'Save code',ok:m=>'Code '+m+' is on.',none:'No code is on.',on:m=>'On: '+m,count:(a,b)=>a+' bought with this code, '+b+' orders waiting for payment.',off:'Turn code off',sureOff:'Confirm turning it off',okOff:'Discount code is off.'},
 html:{uudai:'Group discount code',uudaiNote:'First-month price for people with the code',bxh:'1001 Tower leaderboard',bxhNote:'Top 3 each month in 1001 AI Render',bank:'Receiving account',bankNote:'Used for the QR code on the purchase page',pp:'PayPal',ppNote:'For buyers outside Vietnam',title:'Key approval',pass:'Admin password',signin:'Sign in',settings:'Settings',tip:'Turn on notifications to know as soon as someone asks for a key.',tipgo:'Turn on',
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
// Trên web có bản mới thì tự tải lại, chỉ khi không ai đang làm dở. Mỗi bản tải lại một lần, để không lặp mãi.
function fresh(ban){
  if(!ban||ban===document.documentElement.dataset.ban)return;
  const a=document.activeElement;
  if(document.querySelector('dialog[open]')||multi||$('#q').value||$('#msg').textContent||(a&&a.tagName==='INPUT'))return;
  try{if(sessionStorage.getItem('ban1001')===ban)return;sessionStorage.setItem('ban1001',ban);sessionStorage.setItem('tab1001',tab)}catch{return}
  location.reload();
}
async function load(quiet){
  try{
    const j=await api({action:'list'}),first=$('#app').hidden,s=JSON.stringify(j)+now();
    data=j.list;people=j.people;orders=j.orders||[];asks=j.asks||[];ideas=j.ideas||[];leads=j.leads||[];pheu=j.pheu||null;bank=j.bank||{};banks=j.banks||{};ppFee=j.ppFee||{};prices=j.prices||[];
    if(first){show(true);setup().catch(()=>{})}
    if(first||s!==last)draw(); // không vẽ lại khi không có gì mới, để khỏi mất chỗ đang chạm
    last=s;
    if(quiet&&!first)fresh(j.ban);
  }catch(e){if(!quiet)throw e;if(!$('#app').hidden)say(e.message,true)}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('#app').hidden)load(true)});

// Mỗi plugin một mục riêng: máy xin key Door có mã bắt đầu bằng 'door:', người tải Door có mục 'door'
const PLUGS=[['sale','Nhắn ai hôm nay'],['air','1001 AI Render'],['pro','Đơn Pro 1001 AI Render'],['hoi','Khách hỏi trợ lý'],['gopy','Góp ý và báo lỗi'],['door','1001 Door'],['moulding','1001 Moulding'],['led','1001SMARTLED'],['ceiling','1001 SmartCeiling'],['uvmap','1001 UV Map'],['smax','1001 SMAX2SU'],['tile','1001 SmartTile'],['cad','1001CAD2SU']];
const FREE=['door','moulding','cad','tile']; // miễn phí: chỉ có danh sách người tải, không có key
const PAID=['led','ceiling','uvmap','smax','pro']; // bán trả một lần: có đơn mua và danh sách người tải, không có key
const sell=()=>PAID.includes(plug);
const hoi=()=>plug==='hoi'; // câu khách hỏi mà trợ lý trong plugin chưa trả lời được
const gop=()=>plug==='gopy'; // góp ý gửi từ trang /gop-y
const sale=()=>plug==='sale'; // phễu bán: hôm nay nên nhắn ai
const note=()=>hoi()||gop()||sale();
const two=()=>sell()||note(); // mục chỉ có hai tab: chờ và xong
const bought=(t,p)=>orders.filter(o=>o.plugin===(p||plug)&&!!o.paid===(t==='ok'));
const todo=p=>p==='sale'?leads.filter(a=>!a.done).length:p==='hoi'?asks.filter(a=>!a.done).length:p==='gopy'?ideas.filter(a=>!a.done).length:PAID.includes(p)?bought('wait',p).filter(o=>o.said).length:mach(p).filter(m=>group(m)==='wait').length;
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
  if(sale())return leads.filter(a=>!!a.done===(tab==='ok')&&hit(a,a.code||'')).sort((a,b)=>tab==='ok'?b.done.localeCompare(a.done):0);
  if(gop())return ideas.filter(a=>!!a.done===(tab==='ok')&&(!q||plain(a.text+' '+a.name+' '+a.contact).includes(q))).sort((a,b)=>tab==='ok'?b.done.localeCompare(a.done):b.at.localeCompare(a.at));
  if(hoi())return asks.filter(a=>!!a.done===(tab==='ok')&&(!q||plain(a.q+' '+a.who.map(w=>w.name+' '+w.machine).join(' ')).includes(q)||digits.length>5&&a.who.some(w=>w.phone.includes(digits)))).sort((a,b)=>tab==='ok'?b.done.localeCompare(a.done):b.last.localeCompare(a.last));
  if(sell())return bought(tab).filter(o=>hit(o,o.code)).sort((a,b)=>tab==='ok'?b.paid.localeCompare(a.paid):(b.said||'').localeCompare(a.said||'')||b.at.localeCompare(a.at));
  const order={wait:(a,b)=>(a.asked||'').localeCompare(b.asked||''),ok:(a,b)=>(a.until||'9').localeCompare(b.until||'9')||a.name.localeCompare(b.name,'vi'),off:(a,b)=>(b.stopped||b.until||'').localeCompare(a.stopped||a.until||'')};
  return (onlyTrial&&tab==='ok'&&plug==='air'?trials():mach()).filter(m=>group(m)===tab&&hit(m,m.machine)).sort(order[tab]);
}
// Lọc riêng máy đang dùng thử Pro, chỉ có ở tab Đang dùng của 1001 AI Render
let onlyTrial=false;
const trials=()=>plug==='air'&&tab==='ok'?mach().filter(m=>group(m)==='ok'&&m.thu):[];
function trialBar(){
  const n=trials().length;let b=$('#trial');
  if(!n)onlyTrial=false;
  if(!b){b=el('div',null,'wrap');b.id='trial';b.append(btn(null,'chip',()=>{onlyTrial=!onlyTrial;draw()}));$('.find').after(b)}
  b.hidden=!n;b.firstChild.setAttribute('aria-pressed',onlyTrial);b.firstChild.replaceChildren(el('span',T.trial),el('i',String(n)));
}
const twins=m=>mach().filter(o=>o.machine!==m.machine&&group(o)!=='off'&&plain(o.name)===plain(m.name));
const state=m=>T.state[group(m)];

function draw(){
  plugBar();
  if(FREE.includes(plug))tab='dl';
  if(two()&&tab==='off')tab='wait';
  const S=hoi()?T.hoi:gop()?T.gop:sale()?T.sale:T.sell;
  $('nav').style.display=FREE.includes(plug)?'none':'';$('#addm').style.display=FREE.includes(plug)||two()?'none':'';
  $('nav [data-t=off]').style.display=two()?'none':'';$('nav [data-t=dl]').style.display=plug==='pro'||note()?'none':'';if((plug==='pro'||note())&&tab==='dl')tab='wait';
  $('nav>div').style.gridTemplateColumns=plug==='pro'||note()?'repeat(2,1fr)':sell()?'repeat(3,1fr)':'';
  $('nav [data-t=wait] b').textContent=two()?S.tabs[0]:T.html.tabs[0];$('nav [data-t=ok] b').textContent=two()?S.tabs[1]:T.html.tabs[1];
  const n={wait:0,ok:0,off:0,dl:folks().length};mach().forEach(m=>n[group(m)]++);
  if(sell()){n.wait=bought('wait').length;n.ok=bought('ok').length}
  if(note()){n.wait=todo(plug);n.ok=(sale()?leads:gop()?ideas:asks).length-n.wait}
  for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-selected',b.dataset.t===tab);
  const due=todo(plug);$('#badge').textContent=due>99?'99+':due;$('#badge').hidden=!due;
  const low=mach().filter(m=>group(m)==='ok'&&soon(m)).length;
  const W=two()&&tab!=='dl'?S:T;
  $('#title').textContent=W.title[tab](n[tab]);
  $('#sub').textContent=W.sub[tab](n[tab],sell()?due:low);
  pheuBar();trialBar();if(onlyTrial){$('#title').textContent=T.trialTitle(trials().length);$('#sub').textContent=T.trialSub}
  const rows=shown();
  if(tab==='dl'||two()||!rows.length)multi=false;
  picked=new Set([...picked].filter(k=>multi&&rows.some(m=>m.machine===k)));
  $('#multi').hidden=tab==='dl'||two()||(rows.length<2&&!multi);$('#multi').setAttribute('aria-pressed',multi);$('#multi').textContent=multi?T.done:T.multi;
  $('#list').replaceChildren(...rows.map(sale()?leadRow:hoi()?askRow:gop()?ideaRow:sell()&&tab!=='dl'?orderRow:row));
  // Pro có thời hạn: gom sẵn các máy còn key không hạn để đặt ngày hết hạn một lượt
  const endless=plug==='air'&&tab==='ok'&&!multi&&!$('#q').value?rows.filter(m=>!m.until):[];
  if(endless.length){const li=el('li'),t=el('span',null,'who');t.append(el('b',T.endless(endless.length)));
    li.append(t,btn(T.endlessSet,'cta',()=>{multi=true;picked=new Set(endless.map(m=>m.machine));draw();$('#do').click()}));$('#list').prepend(li)}
  const q=$('#q').value,none=$('#none');none.hidden=rows.length>0;none.replaceChildren();
  if(!rows.length){
    const t=q?T.notFound:W.empty[tab];
    none.append(el('b',t[0]),t[1]);
    if(!q&&!note()&&(tab==='wait'||tab==='dl'))none.append(el('br'),btn(T.copyLink,'cta',copyLink));
  }
  if(sell()&&!bank.account&&!q){none.hidden=false;none.append(el('p',T.sell.noBank,'alert'),btn(T.sell.setBank,'cta',bankForm))}
  bar();
}
// ── Phễu bán ──
function pheuBar(){
  let b=$('#pheu');
  if(!b){b=el('div',null,'wrap');b.id='pheu';$('.find').before(b)}
  b.hidden=!sale()||!pheu||tab!=='wait';if(b.hidden)return;
  const s=T.sale,g=el('dl');
  [pheu.tai,pheu.thu,pheu.don,pheu.tra].forEach((n,i)=>{const d=el('div');d.append(el('dt',s.steps[i]),el('dd',String(n)));g.append(d)});
  const x=el('details'),ul=el('ul');x.open=!!(b.querySelector('details')||{}).open;
  for(const r of pheu.nguon){const li=el('li');li.append(el('b',r.ten||s.none),el('span',s.srcRow(r.tai,r.tra)));ul.append(li)}
  x.append(el('summary',s.src),ul,el('p',s.srcNote,'meta'));
  b.replaceChildren(el('h2',s.f30),g,el('p',s.money(money(pheu.tien),pheu.usd),'meta'),x,...(pheu.tuan?[tuanBox(pheu.tuan,!!(b.querySelector('.tuan')||{}).open)]:[]));
}
// Báo cáo 7 ngày: từng plugin xem, tải, đặt, trả tiền. Nút chép chỉ chép con số, không có tên hay số điện thoại khách.
function tuanBox(w,open){
  const s=T.sale,x=el('details',null,'tuan'),ul=el('ul'),day=d=>d.split('-').reverse().join('/');x.open=open;
  const thu=r=>r.tra?' · '+[r.tien?money(r.tien):'',r.usd?r.usd+' USD':''].filter(Boolean).join(' + '):'';
  for(const r of w.ds){const li=el('li');li.append(el('b',r.ten),el('span',s.tuanRow(r)+thu(r)));ul.append(li)}
  const text=[s.tuan+' ('+day(w.tu)+' - '+day(w.den)+')',...w.ds.map(r=>r.ten+': '+s.tuanRow(r)+thu(r)),s.tuanTrial(w.thu),'',s.tuanSrc+':',...w.nguon.map(r=>(r.ten||s.none)+': '+s.tuanSrcRow(r)),'',s.tuanFrom(w.demTu&&day(w.demTu))].join('\n');
  x.append(el('summary',s.tuan),ul,el('p',s.tuanFrom(w.demTu&&day(w.demTu)),'meta'),btn(s.tuanCopy,'ghost',async()=>{try{await navigator.clipboard.writeText(text);say(s.tuanCopied)}catch{say(T.copyFail,true)}}));
  return x;
}
function leadRow(a){
  const s=T.sale,li=el('li'),b=btn(null,'who',()=>leadOpen(a)),t=el('span');
  t.append(el('b',a.name),el('small',s.loai[a.loai]+(a.code?', '+a.code:'')),el('small',a.done?(a.stop?s.stopped:when(a.done)):tel(a.phone)));
  b.append(t,icon('go'));li.append(b);return li;
}
function leadOpen(a){
  const s=T.sale,acts=el('div',null,'acts');
  const act=(action,done)=>async b=>{b.disabled=true;try{const r=await api({action,id:a.id,name:a.name});leads=r.leads;pheu=r.pheu;sheet.close();say(done);draw()}catch(e){b.disabled=false;fail(e)}};
  if(a.done){
    acts.append(btn(s.undo,'ghost',e=>act('lead-undo',s.okUndo)(e.currentTarget)));
    return open(a.name,reach(a.phone,''),facts([[s.fWhy,s.loai[a.loai]],[s.fAt,when(a.done)]]),acts);
  }
  const f=el('div',null,'edit'),l=el('label',s.msg),i=el('textarea'),wa=a.phone[0]==='+',go=el('a',wa?s.wa:s.zalo,'cta mailgo');
  i.id='tin';l.htmlFor=i.id;i.rows=8;i.value=a.tin;f.append(l,i);
  if(/anh\/chị/i.test(a.tin)){ // chọn cách gọi khách, giữ phần chủ đã sửa nếu tin còn chữ anh/chị
    const g=el('div',null,'acts goi');
    for(const w of ['Anh','Chị']){
      const b=btn(w,'ghost',()=>{
        i.value=(/anh\/chị/i.test(i.value)?i.value:a.tin).replace(/anh\/chị/gi,m=>m[0]==='A'?w:w.toLowerCase());
        for(const x of g.children)x.setAttribute('aria-pressed',x===b);
      });
      b.setAttribute('aria-pressed',false);g.append(b);
    }
    l.after(g);
  }
  go.href=wa?'https://wa.me/'+a.phone.slice(1):'https://zalo.me/'+a.phone;go.target='_blank';go.rel='noopener noreferrer';
  go.onclick=()=>{i.select();const ok=document.execCommand('copy');i.blur();if(ok)say(s.copied);else fail(Error(T.copyFail))}; // chép ngay lúc bấm, app Zalo mở ra là dán được
  acts.append(btn(s.done,'ghost',e=>act('lead-done',s.okDone(a.name))(e.currentTarget)),danger(s.stop,s.sureStop,act('lead-stop',s.okStop(a.name))));
  open(a.name,reach(a.phone,''),facts([[s.fWhy,s.loai[a.loai]],[s.fPlug,a.ten],...(a.code?[[s.fCode,a.code]]:[])]),f,go,acts);
}
const asker=w=>w.name||T.hoi.noName(w.machine);
function askRow(a){
  const s=T.hoi,li=el('li'),b=btn(null,'who',()=>askOpen(a)),t=el('span');
  t.append(el('b',a.q),el('small',(a.who.length>1?s.many(a.who.length):asker(a.who[0]))+' · '+when(a.done||a.last)),el('small',a.done&&a.all?s.shared:s.why[a.why]));
  b.append(t,icon('go'));li.append(b);return li;
}
function askOpen(a){
  const s=T.hoi,w=a.who[0],f=el('form',null,'edit'),ans=el('textarea'),all=el('input'),name=el('input'),go=el('button',a.answer?s.resend:s.send,'cta');
  const act=(action,done,more)=>async b=>{
    b.disabled=true;
    try{asks=(await api({action,id:a.id,...more})).asks;sheet.close();say(done);draw()}catch(e){b.disabled=false;fail(e)}
  };
  const lab=(i,id,text)=>{const l=el('label',text);l.htmlFor=i.id=id;return l};
  ans.rows=5;ans.maxLength=1500;ans.required=true;ans.value=a.answer||'';
  all.type='checkbox';all.checked=!!a.all;name.maxLength=160;name.value=a.all||a.q;name.autocomplete='off';
  const pick=lab(all,'aall',s.all);pick.className='pickall';pick.prepend(all);
  const more=el('div');more.append(lab(name,'aname',s.allTitle),name);
  const sync=()=>{more.hidden=!all.checked;name.required=all.checked};all.onchange=sync;sync();
  f.append(lab(ans,'aans',s.answer),ans,el('p',s.ansHint,'meta'),pick,more,go);
  f.onsubmit=e=>{e.preventDefault();act('ask-reply',s.okSend,{answer:ans.value,forAll:all.checked,title:name.value})(go)};
  const ul=el('ul',null,'how');for(const h of a.hints)ul.append(el('li',h));
  const acts=el('div',null,'acts');
  acts.append(btn(s.copy,'ghost',async()=>{
    // không kèm tên, số điện thoại hay mã máy
    const t=['Khách hỏi trợ lý 1001 AI Render: '+a.q,s.why[a.why]+(a.seen?' (đã xem: '+a.seen+')':''),'Bản plugin '+(a.version||'?')+', SketchUp '+(a.su||'?')+', gói '+a.plan,...a.hints.map(h=>'- '+h),'Tìm cách xử lý và viết câu trả lời ngắn cho khách.'].join('\n');
    try{await navigator.clipboard.writeText(t);sheet.close();say(s.copied)}catch{say(T.copyFail,true)}
  }));
  if(a.done)acts.append(danger(s.reopen,s.sureOpen,act('ask-open',s.okOpen)));
  else acts.append(btn(s.done,'ghost',e=>act('ask-done',s.okDone)(e.currentTarget)));
  acts.append(danger(s.drop,s.sureDrop,act('ask-drop',s.okDrop)));
  open(a.q,reach(w.phone,''),facts([[s.fWho,a.who.map(asker).slice(0,5).join(', ')],[T.fMachine,w.machine],[s.fWhy,s.why[a.why]],[s.fPlan,a.plan==='pro'?'Pro':'Classic'],[s.fVer,a.version||'?'],[s.fSu,a.su||'?'],[s.fAt,when(a.last)],...(a.done?[[s.fDone,when(a.done)]]:[])]),el('h3',s.how),ul,f,acts);
}
function ideaRow(a){
  const s=T.gop,li=el('li'),b=btn(null,'who',()=>ideaOpen(a)),t=el('span');
  t.append(el('b',a.text.length>90?a.text.slice(0,90)+'...':a.text),el('small',(a.name||s.anon)+' · '+when(a.done||a.at)),el('small',s.kind[a.kind]+(a.images?', '+s.imgs(a.images):'')));
  b.append(t,icon('go'));li.append(b);return li;
}
function ideaOpen(a){
  const s=T.gop,acts=el('div',null,'acts'),pics=a.images?el('div',null,'pics'):null;
  for(let i=0;i<(a.images||0);i++){const l=el('a'),m=el('img');l.href=m.src='/api/key/gop-y?anh='+a.id+'-'+i;l.target='_blank';l.rel='noopener';m.alt=s.img(i+1);l.append(m);pics.append(l)}
  const act=(action,done)=>async b=>{b.disabled=true;try{ideas=(await api({action,id:a.id})).ideas;sheet.close();say(done);draw()}catch(e){b.disabled=false;fail(e)}};
  acts.append(btn(s.copy,'ghost',async()=>{
    // không kèm tên hay cách liên hệ
    const t=['Khách góp ý 1001 AI Render ('+s.kind[a.kind]+'):',a.text,'Bản plugin '+(a.version||'?')+', SketchUp '+(a.su||'?')+(a.images?', có '+a.images+' ảnh kèm trong app Duyệt key':'')].join('\n');
    try{await navigator.clipboard.writeText(t);sheet.close();say(T.hoi.copied)}catch{say(T.copyFail,true)}
  }));
  if(a.done)acts.append(danger(s.reopen,s.sureOpen,act('idea-open',s.okOpen)));else acts.append(btn(s.done,'cta',e=>act('idea-done',s.okDone)(e.currentTarget)));
  acts.append(danger(s.drop,s.sureDrop,act('idea-drop',s.okDrop)));
  open(s.kind[a.kind],el('p',a.text,'said'),pics,facts([[s.fName,a.name||s.anon],[s.fContact,a.contact||'?'],[T.hoi.fVer,a.version||'?'],[T.hoi.fSu,a.su||'?'],[s.fAt,when(a.at)]]),acts);
}
function orderRow(o){
  const li=el('li'),b=btn(null,'who',()=>order(o)),t=el('span');
  t.append(el('b',o.name),el('small',o.code+' · '+(o.via?'PayPal '+o.usd+' USD':o.amount?money(o.amount):'PayPal')),el('small',o.paid?T.sell.fPaid+' '+when(o.paid):o.said?T.sell.said(when(o.said)):T.sell.at(when(o.at))+'. '+T.sell.notSaid));
  b.append(t,icon('go'));li.append(b);return li;
}
function order(o){
  const s=T.sell,acts=el('div',null,'acts');
  const go=(action,done)=>async b=>{
    b.disabled=true;
    try{const r=await api({action,code:o.code});orders=r.orders;if(r.list)data=r.list;sheet.close();say(done);draw();if(action==='paid'&&o.email&&(o.plugin!=='pro'||o.web))await mailKey(o)}catch(e){b.disabled=false;fail(e)}
  };
  const pro=o.plugin==='pro';
  if(pro){if(o.paid&&o.second)acts.append(danger(s.moveTwo,s.sureTwo,go('move',s.okTwo)))}
  else if(o.paid&&o.machine)acts.append(danger(s.move,s.sureMove,go('move',s.okMove)));
  else if(o.down)acts.append(danger(s.again,s.sureAgain,go('again',s.okAgain)));
  if(o.paid&&(!pro||o.web)&&o.email)acts.append(btn(o.mail?s.mailAgain:s.mailKey,'cta mailbtn',e=>{const b=e.currentTarget;b.disabled=true;mailKey(o).catch(x=>{b.disabled=false;fail(x)})}));
  if(o.paid)acts.append(danger(s.undo,s.sureUndo,go('unpaid',s.okUndo)));
  else acts.append(danger(s.drop,s.sureDrop,go('drop',s.okDrop)));
  const info=[[s.fCode,o.code],[s.fAmount,o.amount?money(o.amount):'PayPal'],[s.fAt,when(o.at)],[s.fSaid,o.said?when(o.said):s.notSaid]];
  if(o.via)info.splice(2,0,[s.fVia,'PayPal, '+o.usd+' USD']);
  if(pro)info.push([s.fTermPro,s.termPro[o.term]],[T.fMachine,o.machine||s.noMach],...(/^doi/.test(o.term)?[[s.second,o.second||s.noSecond]]:[]));
  const giu=pro&&!o.paid&&data.find(m=>m.machine===o.machine)?.hold;
  if(giu?.code===o.code)info.push([s.hold,giu.end.split('-').reverse().join('/')]);
  if(o.paid&&pro)info.push([s.fPaid,when(o.paid)]);
  else if(o.paid)info.push([s.fPaid,when(o.paid)],[s.fMail,o.mail?when(o.mail):s.noMail],[s.fDown,o.down?when(o.down):s.noDown],[s.fMach,o.machine||s.noMach]);
  const yes=btn(s.got,'cta go',()=>{ // bấm hai lần để khỏi lỡ tay
    if(yes.dataset.sure)return go('paid',(!pro?s.okPaid:o.web&&!o.machine?s.okWeb:s.okPro)(o.name))(yes);
    yes.dataset.sure='1';yes.textContent=s.sureGot;setTimeout(()=>{delete yes.dataset.sure;yes.textContent=s.got},5000);
  });
  open(o.name,reach(o.phone,o.email),facts(info),o.paid?null:el('p',o.via?s.ppCheck:s.check,'meta'),o.paid?null:yes,acts);
}
// Thư có key và link tải: xem trước, bấm một nút là mở app email với nội dung điền sẵn
async function mailKey(o){
  const s=T.sell,r=await api({action:'mail',code:o.code}),t=r.thu,a=el('a',s.mailGo,'ghost mailgo'),g=el('a',s.mailGm,'cta mailgo'),f=el('form',null,'edit'),l=el('label',s.mailFrom),i=el('input'),k=btn(s.mailSave,'ghost');
  orders=r.orders;draw();
  i.type='email';l.htmlFor=i.id='mfrom';i.autocomplete='email';i.maxLength=100;i.value=bank.mailFrom||'';k.type='submit';f.append(l,i,k);
  const link=()=>{g.href='https://mail.google.com/mail/?'+(bank.mailFrom?'authuser='+encodeURIComponent(bank.mailFrom)+'&':'')+'view=cm&fs=1&to='+encodeURIComponent(t.to)+'&su='+encodeURIComponent(t.subject)+'&body='+encodeURIComponent(t.text);k.hidden=!!bank.mailFrom&&i.value.trim().toLowerCase()===bank.mailFrom};
  i.oninput=link;link();g.target='_blank';g.rel='noopener noreferrer';
  f.onsubmit=async e=>{e.preventDefault();k.disabled=true;try{bank=(await api({action:'mail-from',email:i.value})).bank;say(s.mailSaved)}catch(x){fail(x)}k.disabled=false;link()};
  a.href='mailto:'+encodeURIComponent(t.to)+'?subject='+encodeURIComponent(t.subject)+'&body='+encodeURIComponent(t.text.replace(/\n/g,'\r\n'));
  const acts=el('div',null,'acts');
  acts.append(btn(s.mailCopy,'ghost',async()=>{try{await navigator.clipboard.writeText(t.text);say(s.mailCopied)}catch{say(T.copyFail,true)}}));
  open(s.mailTitle,facts([[s.mailTo,t.to],[s.mailSub,t.subject]]),el('p',t.text,'said thu'),f,el('p',s.mailNote,'meta'),g,a,acts);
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
$('#ppb').onclick=()=>{
  $('#more').close();
  const s=T.sell,p=bank.paypal||{},f=el('form',null,'edit'),link=el('input'),go=el('button',s.ppSave,'cta'),gia={};
  const field=(i,id,text)=>{const l=el('label',text);l.htmlFor=i.id=id;i.autocomplete='off';f.append(l,i)};
  link.value=p.name?'paypal.me/'+p.name:'';link.placeholder='paypal.me/ten';link.autocapitalize='none';link.maxLength=80;
  field(link,'pplink',s.ppLink);
  for(const [id,name,usd] of prices){
    const i=gia[id]=el('input'),n=el('p',null,'meta');
    i.value=+((p.gia||{})[id]||usd);i.inputMode='decimal';i.maxLength=6;
    const show=()=>{const v=+i.value.replace(',','.');n.textContent=v>=1?s.ppGet(Math.max(0,(v*(1-ppFee.pct)-ppFee.fixed)*(1-ppFee.fx)-v*ppFee.tax-ppFee.out).toFixed(2)):''};
    field(i,'pp-'+id,s.ppPrice(s.termPro[id]?'Pro, '+s.termPro[id]:name));f.append(n);i.oninput=show;show();
  }
  f.append(go);
  f.onsubmit=async e=>{
    e.preventDefault();go.disabled=true;
    try{bank=(await api({action:'paypal',link:link.value,gia:Object.fromEntries(Object.entries(gia).map(([k,i])=>[k,i.value]))})).bank;sheet.close();say(bank.paypal?s.ppOk:s.ppOff);draw()}catch(x){go.disabled=false;fail(x)}
  };
  open(s.pp,el('p',s.ppNote,'meta'),f);
};
// Mã ưu đãi đăng trong nhóm: đặt, đổi, tắt và xem bao nhiêu người đã dùng
function uuDai(r,done){
  const s=T.uudai,f=el('form',null,'edit'),l=el('label',s.label),i=el('input'),g=el('button',s.save,'cta');
  i.id='uuma';l.htmlFor=i.id;i.required=true;i.maxLength=16;i.autocomplete='off';i.autocapitalize='characters';i.value=r.ma;f.append(l,i,g);
  const run=async(x,body,text)=>{x.disabled=true;try{const n=await api(body);uuDai(n,text(n));say(text(n))}catch(e){x.disabled=false;fail(e)}};
  f.onsubmit=e=>{e.preventDefault();run(g,{action:'uu-dai-dat',ma:i.value},n=>s.ok(n.ma))};
  if(r.ma)f.append(danger(s.off,s.sureOff,x=>run(x,{action:'uu-dai-tat'},()=>s.okOff)));
  open(s.title,done?el('p',done,'traoOk'):null,el('p',r.ma?s.on(r.ma):s.none,'ask'),r.ma?el('p',s.count(r.mua,r.cho),'meta'):null,el('p',s.note(money(r.gia),money(r.goc)),'meta'),f);
}
$('#uudaib').onclick=async()=>{$('#more').close();try{uuDai(await api({action:'uu-dai'}))}catch(e){fail(e)}};
// Bảng xếp hạng Xây tháp: 3 người đầu có đủ thông tin để trao quà, còn lại chỉ hiện tên và số tầng
function board(list){
  const s=T.bxh,parts=[],quaT=q=>q.giam?s.off(money(q.giam)):s.days(q.ngay);
  for(const b of list){
    parts.push(el('p',(b.chot?s.chot:b===list[0]?s.nay:s.cho)(b.thang.split('-').reverse().join('/')),'ask'));
    if(!b.top.length)parts.push(el('p',s.none,'meta'));
    b.top.forEach((p,i)=>{
      const o=el('div',null,'bxhR');o.append(el('b',(i+1)+'. '+p.ten),el('span',s.row(p.tang,p.ky),'meta'));
      if(i<3)o.append(el('span',(p.name?p.name+', ':'')+T.machineCode(p.machine),'meta'),p.phone?reach(p.phone):el('span',s.chua,'meta'),el('span',s.plan[p.goi],'meta'));
      if(i<3&&b.chot){const q=quaT(p.qua||(p.goi==='pro'?{giam:p.muc.giam}:{ngay:p.muc.ngay}));if(p.qua)o.append(el('b',s.gave(q)));else{const g=danger(s.give(q),s.sure(q),x=>trao(x,{action:'bxh-qua',thang:b.thang,machine:p.machine}));g.classList.add('trao');o.append(g)}}
      o.append(danger(s.out,s.sureOut,async x=>{x.disabled=true;try{board((await api({action:'bxh-loai',thang:b.thang,machine:p.machine})).bxh);say(s.okOut)}catch(e){x.disabled=false;fail(e)}}),danger(s.gl,s.sureGl,x=>kich(x,p.machine)));
      parts.push(o)});
  }
  const trao=async(x,body)=>{x.disabled=true;try{const r=await api(body);data=r.list;board(r.bxh);say(s.ok(quaT(r.qua),r.name));sheet.querySelector('.hd').after(el('p',s.ok(quaT(r.qua),r.name),'traoOk'));draw()}catch(e){x.disabled=false;fail(e)}};
  const kich=async(x,machine)=>{x.disabled=true;try{const r=await api({action:'bxh-gian-lan',machine});data=r.list;board(r.bxh);say(s.okGl(r.name));sheet.querySelector('.hd').after(el('p',s.okGl(r.name),'traoOk'));draw()}catch(e){x.disabled=false;fail(e)}};
  const f=el('form',null,'edit'),l=el('label',s.l1),i=el('textarea'),g=el('button',s.g1,'cta');
  i.id='ma1001';l.htmlFor=i.id;i.rows=2;i.required=true;f.append(l,i,g);
  f.onsubmit=e=>{e.preventDefault();const m=/[0-9a-f]{5}-[0-9a-f]{5}/i.exec(i.value);if(!m)return fail(Error(s.bad1));trao(g,{action:'qua-thap',machine:m[0]})};
  f.append(el('p',s.nk,'meta'));
  for(const [t,top] of [[s.k1,false],[s.k2,true]]){const k=danger(t,s.sureK,x=>{const m=/[0-9a-f]{5}-[0-9a-f]{5}/i.exec(i.value);if(!m)return fail(Error(s.bad1));trao(x,{action:'qua-khung',top,machine:m[0]})});k.classList.add('trao');f.append(k)}
  f.append(danger(s.gl,s.sureGl,x=>{const m=/[0-9a-f]{5}-[0-9a-f]{5}/i.exec(i.value);if(!m)return fail(Error(s.bad1));kich(x,m[0])}));
  parts.push(el('p',s.t1,'ask'),el('p',s.n1,'meta'),f);
  open(s.title,...parts);
}
$('#bxhb').onclick=async()=>{$('#more').close();try{board((await api({action:'bxh'})).bxh)}catch(e){fail(e)}};
function row(m){
  const li=el('li'),b=btn(null,'who'),t=el('span');t.append(el('b',m.name));if(m.thu&&tab!=='dl')t.firstChild.append(' ',el('i',T.trial,'tag'));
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
    armed=true;b.classList.add('sure');b.textContent=sure;
    t=setTimeout(()=>{armed=false;b.classList.remove('sure');b.textContent=text},5000);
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
  if(m.thu)info.push([T.fTrial,when(m.trial)]);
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
try{const t=sessionStorage.getItem('tab1001');sessionStorage.removeItem('tab1001');if(['wait','ok','off','dl'].includes(t))tab=t}catch{}
load(true).then(()=>{if($('#app').hidden)show(false)});
`;
