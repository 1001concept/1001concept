// Giao diện app Duyệt key. Cùng màu và chữ với website 1001Concept.
const VI = 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB';
const LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122';
const face = (name, file, weight) =>
  [['vi', VI], ['la', LA]].map(([s, r]) =>
    `@font-face{font-family:"${name}";src:url(/fonts/app/${file}-${weight}-${s}.woff2) format("woff2");font-weight:${weight};font-display:swap;unicode-range:${r}}`).join('');

export const CSS = `${face('Cormorant', 'cg', 500)}${face('BeVN', 'bv', 400)}${face('BeVN', 'bv', 600)}
:root{--paper:#f6f2ec;--card:#fffdf9;--line:#e0d8cb;--edge:#c9c0b1;--ink:#262422;--mute:#655e55;--brass:#7a5c33;--gold:#d3b07f;--bad:#9c2f18;--ok:#2f6b3a;--out:cubic-bezier(.2,.8,.2,1)}
*{box-sizing:border-box;margin:0}
[hidden]{display:none!important}
html{background:var(--ink);-webkit-text-size-adjust:100%}
html:has(dialog[open]){overflow:hidden}
body{font:16px/1.5 BeVN,"Segoe UI",system-ui,sans-serif;color:var(--ink);background:var(--paper);min-height:100vh;min-height:100dvh;-webkit-tap-highlight-color:transparent}
h1,h2{font-family:Cormorant,Cambria,Georgia,serif;font-weight:500;line-height:1.08;text-wrap:balance;font-variant-numeric:lining-nums}
button,input{font:inherit;color:inherit;border:0;background:none;border-radius:8px}
button{cursor:pointer;font-weight:600;min-height:48px;touch-action:manipulation;transition:background-color .15s,color .15s,opacity .15s}
button:disabled{opacity:.5;cursor:default}
a{color:inherit;text-decoration:none}
svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;flex:none;display:block}
:focus-visible{outline:2px solid var(--brass);outline-offset:2px}
.dark :focus-visible{outline-color:var(--gold)}
.cta{background:var(--ink);color:var(--paper);padding:0 20px}
.cta:active{background:#45403b}
.bad{color:var(--bad)}
h2[tabindex]{outline:0}
.wrap{max-width:720px;margin:0 auto;padding-left:20px;padding-right:20px}

/* đăng nhập */
body:has(>#app[hidden]){background:var(--ink)}
#login{min-height:100vh;min-height:100dvh;background:var(--ink);color:var(--paper);display:grid;place-content:center;gap:14px;padding:32px 24px;grid-template-columns:minmax(0,340px)}
#login img{width:76px;height:auto;margin-bottom:18px}
#login h1{font-size:44px;margin-bottom:14px}
#login label{color:#cfc7ba}
#login input{background:#37332f;min-height:54px;padding:0 16px;border:1px solid #7d746a}
#login button{background:var(--paper);color:var(--ink);min-height:54px}
#lmsg{color:#f1a58f;min-height:24px}

/* đầu trang */
.top{background:var(--ink);color:var(--paper);padding-top:env(safe-area-inset-top);position:relative;overflow:hidden}
.top .mark{position:absolute;right:-64px;bottom:-92px;width:290px;height:auto;opacity:.07;pointer-events:none}
.line{display:flex;align-items:center;justify-content:space-between;min-height:64px;position:relative}
.line>span{display:flex;align-items:center;gap:11px;font-weight:600}
.line>span img{width:30px;height:auto}
.icon{width:48px;display:grid;place-items:center;margin-right:-13px;position:relative;flex:none}
.icon i{position:absolute;top:7px;right:5px;width:9px;height:9px;border-radius:50%;background:var(--gold)}
#head{padding-top:22px;padding-bottom:28px;min-height:142px;position:relative}
#title{font-size:clamp(32px,9.8vw,52px)}
#sub{color:#cfc7ba;margin-top:8px}

/* tìm và chọn nhiều */
.find{display:flex;gap:8px;padding-top:16px;padding-bottom:6px}
.find label{flex:1;min-width:0;position:relative}
.find svg{position:absolute;left:14px;top:13px;color:var(--mute);pointer-events:none}
#q{width:100%;min-height:48px;background:var(--card);border:1px solid var(--edge);padding:0 12px 0 46px;-webkit-appearance:none;appearance:none}
#q::placeholder{color:var(--mute);opacity:1}
#multi{padding:0 14px;color:var(--brass);white-space:nowrap}
#multi[aria-pressed=true]{color:var(--ink);background:#e8e0d3}
#tip{margin-top:16px}
#tip>div{background:#ebe3d5;border-radius:8px;padding:14px 16px;display:flex;gap:14px;align-items:center;justify-content:space-between}
#tip p{font-size:15px}
#tip button{background:var(--brass);color:#fff;padding:0 18px;flex:none}

#trial{padding-top:6px;padding-bottom:4px}
.chip{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1px solid var(--edge);border-radius:22px;background:var(--card);font-size:15px}
.chip i{font:600 12px/19px BeVN,sans-serif;min-width:19px;border-radius:10px;background:var(--brass);color:#fff;padding:0 5px;text-align:center}
.chip[aria-pressed=true]{background:var(--ink);color:var(--paper);border-color:var(--ink)}
.tag{display:inline-block;font:600 12px/20px BeVN,sans-serif;padding:0 8px;border-radius:10px;background:#f1e7d8;color:var(--brass);vertical-align:2px;white-space:nowrap}

/* danh sách */
ul{list-style:none;padding:0}
#list{padding-bottom:128px}
#list:empty{display:none}
#list li{display:flex;align-items:center;gap:12px;border-bottom:1px solid var(--line)}
.who{flex:1;min-width:0;min-height:76px;padding:13px 0;text-align:left;font-weight:400;display:flex;align-items:center;gap:14px;border-radius:4px}
.who>span{min-width:0;flex:1}
.who b{display:block;font-weight:600;font-size:17px;line-height:1.35;overflow-wrap:anywhere}
.who small{display:block;font-size:14px;color:var(--mute)}
.who small.warn{color:var(--bad)}
.who em{font-style:normal;text-align:right;flex:none;font-size:15px;color:var(--mute);line-height:1.3}
.who em.soon{color:var(--bad);font-weight:600}
.who>svg{width:18px;height:18px;color:#988e80;margin-left:-6px}
.who>.box{width:24px;height:24px;border:1.5px solid #8b8174;border-radius:6px;display:grid;place-items:center;flex:none}
.box svg{width:17px;height:17px;stroke-width:2.6;color:var(--paper);opacity:0}
[aria-pressed=true]>.box{background:var(--ink);border-color:var(--ink)}
[aria-pressed=true]>.box svg{opacity:1}
#none{text-align:center;text-wrap:balance;padding-top:36px;padding-bottom:160px;color:var(--mute)}
#none b{display:block;font:500 28px/1.2 Cormorant,Cambria,serif;color:var(--ink);margin-bottom:6px}
#none button{margin-top:20px}

/* thanh dưới */
#plugs{max-width:560px;margin:14px auto 0;padding:0 16px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#plugs button{min-height:44px;border-radius:12px;border:1px solid var(--edge);background:var(--card);color:var(--mute);font-weight:600;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 10px}
#plugs button[aria-selected=true]{background:var(--ink);color:#fff;border-color:var(--ink)}
#plugs i{font:600 12px/19px BeVN,sans-serif;min-width:19px;height:19px;border-radius:10px;background:var(--brass);color:#fff;padding:0 5px;text-align:center}
#plugs.one{grid-template-columns:1fr}
.pick1{width:100%;min-height:48px;border-radius:12px;border:1px solid var(--edge);background:var(--ink);color:#fff;font-weight:600;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 14px}
.pick1 i,.plist i{font:600 12px/19px BeVN,sans-serif;min-width:19px;height:19px;border-radius:10px;background:var(--brass);color:#fff;padding:0 5px;text-align:center}
.plugq{width:100%;min-height:44px;border:1px solid var(--edge);border-radius:12px;padding:0 12px;margin:0 0 10px;background:var(--card)}
.plist{list-style:none;margin:0;padding:0;max-height:55vh;overflow:auto}
.plist button{width:100%;min-height:48px;display:flex;justify-content:space-between;align-items:center;padding:0 6px;border-bottom:1px solid var(--line)}
.plist button[aria-pressed=true]{font-weight:700}
nav,#bar{position:fixed;left:0;right:0;bottom:0;background:var(--card);border-top:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom);z-index:2}
nav>div{max-width:560px;margin:0 auto;display:grid;grid-template-columns:repeat(4,1fr)}
nav button{min-height:66px;display:grid;justify-items:center;align-content:center;gap:4px;font-size:13px;color:var(--mute);border-radius:0;padding:0}
nav button:focus-visible{outline-offset:-3px}
nav button>span{position:relative;padding:3px 16px;border-radius:15px;transition:background-color .2s}
nav button[aria-selected=true]{color:var(--ink)}
nav button[aria-selected=true]>span{background:#e8dcc9}
nav i{position:absolute;left:30px;top:-5px;min-width:19px;height:19px;border-radius:10px;background:var(--brass);color:#fff;font:600 12px/19px BeVN,sans-serif;padding:0 5px;text-align:center}
#bar>div{display:flex;gap:10px;padding-top:9px;padding-bottom:9px}
#every{padding:0 14px;border:1px solid var(--edge)}
#do{flex:1}

/* tấm kéo lên */
dialog{border:0;padding:0;color:inherit;background:var(--card);width:100%;max-width:560px;margin:auto auto 0;border-radius:16px 16px 0 0;max-height:min(92vh,780px);overflow:auto;overscroll-behavior:contain}
dialog[open]{animation:up .28s var(--out)}
dialog::backdrop{background:#1a1816a6;animation:fade .2s}
@keyframes up{from{transform:translateY(48px);opacity:0}}
@keyframes fade{from{opacity:0}}
.sheet{padding:22px 20px calc(16px + env(safe-area-inset-bottom))}
.hd{display:flex;gap:12px;align-items:flex-start;justify-content:space-between}
.hd h2{font-size:32px;overflow-wrap:anywhere;outline:0;padding-top:4px}
.hd .icon{margin:-4px -12px 0 0;color:var(--mute)}
.meta{color:var(--mute);margin-top:6px;font-size:15px}
.alert{color:var(--bad);margin-top:12px;font-size:15px}
.reach{display:flex;gap:8px;margin-top:16px}
.reach a{flex:1 1 0;min-height:52px;display:flex;align-items:center;gap:10px;padding:0 12px;border:1px solid var(--line);border-radius:8px;min-width:0;font-size:15px}
.reach a[href^=tel]{flex:none}
.reach a span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.reach svg{width:19px;height:19px;color:var(--brass)}
.facts{margin-top:18px;display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 20px;font-size:15px}
.facts dt{color:var(--mute)}
.facts dd{text-align:right;overflow-wrap:anywhere}
.ask{margin:24px 0 10px;font-weight:600}
.terms{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.terms button{padding:0 4px;border:1px solid var(--edge);font-weight:400}
.terms button:last-child:nth-child(3n+1){grid-column:1/-1}
.terms button[aria-pressed=true]{border-color:var(--brass);background:#f1e7d8;box-shadow:inset 0 0 0 1px var(--brass);font-weight:600}
.go{width:100%;min-height:54px;margin-top:14px}
.acts{display:flex;gap:8px;margin-top:8px}
.acts button{flex:1}
.acts .sure{background:var(--bad);color:#fff}
.edit{display:grid;gap:10px;margin-top:18px}
.sheet>input{width:100%;min-height:52px;border:1px solid var(--edge);background:#fff;padding:0 14px;margin-top:10px}
.edit input,.edit select{font:inherit;color:inherit;border-radius:8px;width:100%;min-height:52px;border:1px solid var(--edge);background:#fff;padding:0 14px}
.opt{width:100%;display:flex;align-items:center;gap:14px;text-align:left;min-height:64px;padding:10px 0;border-bottom:1px solid var(--line);border-radius:0;font-weight:400}
.opt:last-child{border:0}
.opt>svg{color:var(--brass)}
.opt span{flex:1;min-width:0}
.opt b{display:block;font-weight:600}
.opt small{color:var(--mute);font-size:14px;display:block}
.sw{width:50px;height:30px;border-radius:15px;background:#8b8174;position:relative;flex:none;transition:background-color .2s}
.sw::after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .2s var(--out)}
[aria-checked=true] .sw{background:var(--ok)}
[aria-checked=true] .sw::after{transform:translateX(20px)}
#hint{font-size:15px;color:var(--mute);padding:12px 0}

/* lời báo */
#msg{position:fixed;left:16px;right:16px;bottom:calc(82px + env(safe-area-inset-bottom));margin:0 auto;max-width:440px;width:fit-content;background:var(--ink);color:var(--paper);padding:13px 18px;border-radius:8px;z-index:4;font-size:15px;box-shadow:0 6px 24px #1a181640;animation:up .25s var(--out)}
#msg.err{background:var(--bad);color:#fff}
#msg:empty{display:none}

@media(hover:hover){.who:hover b{text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}.cta:hover{background:#45403b}.terms button:hover,.reach a:hover{border-color:var(--brass)}}
@media(min-width:760px){dialog{margin:auto;border-radius:12px}#title{font-size:56px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after,dialog::backdrop{animation:none!important;transition:none!important}}

/* câu khách hỏi */
.edit textarea{font:inherit;color:inherit;border-radius:8px;width:100%;border:1px solid var(--edge);background:#fff;padding:12px 14px;resize:vertical}
.edit .pickall{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}
.edit .pickall input{width:22px;min-height:22px;height:22px;flex:none;accent-color:var(--ink)}
.sheet h3{font-size:15px;font-weight:600;margin-top:18px}
.how{margin:6px 0 0;padding-left:20px;list-style:disc;display:grid;gap:6px;font-size:15px}
.how li{display:list-item;border:0;padding:0;min-height:0}
.ghost{border:1px solid var(--edge);border-radius:8px}
.acts{flex-wrap:wrap}

a.ghost{border:1px solid var(--edge)}
.mailgo{display:grid;place-items:center;min-height:54px;margin-top:14px;border-radius:8px;font-weight:600}
.thu{font-size:15px;max-height:26vh;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:12px 14px;margin-top:14px}
.acts .mailbtn{flex:1 0 100%}

/* phễu bán */
.goi{margin-top:0}
.goi [aria-pressed=true]{background:var(--ink);color:var(--paper)}
#pheu{padding-top:18px}
#pheu h2{font-size:26px}
#pheu dl{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin-top:10px;border:1px solid var(--line);border-radius:8px;background:var(--card)}
#pheu dl div{padding:12px 6px;text-align:center;display:flex;flex-direction:column-reverse}
#pheu dl div+div{border-left:1px solid var(--line)}
#pheu dt{font-size:13px;color:var(--mute)}
#pheu dd{font:500 30px/1.1 Cormorant,Cambria,serif;font-variant-numeric:lining-nums}
#pheu summary{min-height:44px;display:flex;align-items:center;color:var(--brass);font-weight:600;font-size:15px;cursor:pointer}
#pheu li{display:flex;justify-content:space-between;gap:16px;padding:9px 0;border-top:1px solid var(--line);font-size:15px}
#pheu li b{overflow-wrap:anywhere}
#pheu li span{color:var(--mute);text-align:right}
#pheu .tuan li{display:block}
#pheu .tuan li b,#pheu .tuan li span{display:block;text-align:left}
#pheu .tuan .meta{margin-bottom:12px}
a.cta{color:var(--paper)}

/* đổi ngôn ngữ */
.langs{display:inline-flex;gap:2px;padding:3px;border-radius:10px;background:#e8e0d3;flex:none}
.langs button{min-height:40px;min-width:48px;padding:0 10px;border-radius:7px;color:var(--mute);font-size:14px;letter-spacing:.04em}
.langs button[aria-pressed=true]{background:var(--card);color:var(--ink);box-shadow:0 1px 2px rgba(38,36,34,.18)}
#login .langs{justify-self:end;background:#37332f;margin-bottom:8px}
#login .langs button{color:#cfc7ba;background:none;min-height:40px}
#login .langs button[aria-pressed=true]{background:var(--paper);color:var(--ink)}
.traoOk{font-weight:600;margin:4px 0 14px}
.bad.trao{color:var(--brass);font-weight:600}
.bxhR{display:grid;gap:4px;justify-items:start;padding:12px 0;border-bottom:1px solid var(--line)}.bxhR .reach{margin-top:4px}.bxhR .meta{margin:0}
.said{white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0 14px}
.pics{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin:0 0 14px}.pics img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;border:1px solid var(--line);border-radius:8px}
.langrow{cursor:default}
nav button b{font-weight:inherit}

`;
