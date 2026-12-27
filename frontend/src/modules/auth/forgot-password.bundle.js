(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,56420,e=>{"use strict";var a=e.i(71645);let t=(...e)=>e.filter((e,a,t)=>!!e&&""!==e.trim()&&t.indexOf(e)===a).join(" ").trim(),s=e=>{let a=e.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,a,t)=>t?t.toUpperCase():a.toLowerCase());return a.charAt(0).toUpperCase()+a.slice(1)};var r={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};let i=(0,a.createContext)({}),l=(0,a.forwardRef)(({color:e,size:s,strokeWidth:l,absoluteStrokeWidth:n,className:c="",children:d,iconNode:o,...u},x)=>{let{size:b=24,strokeWidth:p=2,absoluteStrokeWidth:h=!1,color:m="currentColor",className:f=""}=(0,a.useContext)(i)??{},g=n??h?24*Number(l??p)/Number(s??b):l??p;return(0,a.createElement)("svg",{ref:x,...r,width:s??b??r.width,height:s??b??r.height,stroke:e??m,strokeWidth:g,className:t("lucide",f,c),...!d&&!(e=>{for(let a in e)if(a.startsWith("aria-")||"role"===a||"title"===a)return!0;return!1})(u)&&{"aria-hidden":"true"},...u},[...o.map(([e,t])=>(0,a.createElement)(e,t)),...Array.isArray(d)?d:[d]])});e.s(["default",0,(e,r)=>{let i=(0,a.forwardRef)(({className:i,...n},c)=>(0,a.createElement)(l,{ref:c,iconNode:r,className:t(`lucide-${s(e).replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()}`,`lucide-${e}`,i),...n}));return i.displayName=s(e),i}],56420)},72382,e=>{"use strict";let a=(0,e.i(56420).default)("eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);e.s(["Eye",0,a],72382)},18566,(e,a,t)=>{a.exports=e.r(76562)},96315,e=>{"use strict";let a=(0,e.i(56420).default)("mail",[["path",{d:"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",key:"132q7q"}],["rect",{x:"2",y:"4",width:"20",height:"16",rx:"2",key:"izxlao"}]]);e.s(["Mail",0,a],96315)},75387,e=>{"use strict";let a=(0,e.i(56420).default)("phone",[["path",{d:"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384",key:"9njp5v"}]]);e.s(["Phone",0,a],75387)},45868,e=>{"use strict";e.s(["APP_VERSION",0,"1.1.0"])},24439,e=>{"use strict";
var a=e.i(43476),t=e.i(71645),s=e.i(75387),r=e.i(96315),i=e.i(54858),l=e.i(45868);
e.s(["default",0,function(){
  let[info,setInfo]=(0,t.useState)(null),
    [open,setOpen]=(0,t.useState)(!1),
    [nama,setNama]=(0,t.useState)(""),
    [satker,setSatker]=(0,t.useState)(""),
    [kontak,setKontak]=(0,t.useState)(""),
    [kategori,setKategori]=(0,t.useState)("Tidak Bisa Login / Lupa Password"),
    [pesan,setPesan]=(0,t.useState)(""),
    [hp,setHp]=(0,t.useState)(""),
    [ch,setCh]=(0,t.useState)(null),
    [ans,setAns]=(0,t.useState)(""),
    [busy,setBusy]=(0,t.useState)(!1),
    [err,setErr]=(0,t.useState)(""),
    [sentRef,setSentRef]=(0,t.useState)("");
  (0,t.useEffect)(()=>{
    i.api.get("/Authentication/pusat-bantuan").then(res=>setInfo(res.data?.data||null)).catch(()=>{});
  },[]);
  let loadChallenge=()=>{
    setAns("");
    i.api.get("/Authentication/pusat-bantuan/challenge").then(res=>setCh(res.data?.data||null)).catch(()=>setCh(null));
  };
  let openModal=()=>{setErr("");setSentRef("");setOpen(!0);loadChallenge();};
  let submitForm=async ev=>{
    ev.preventDefault();
    if(busy)return;
    setErr("");setBusy(!0);
    try{
      let res=await i.api.post("/Authentication/pusat-bantuan/kirim",{nama,satker,kontak,kategori,pesan,challenge_token:ch?.token||"",challenge_answer:ans,website:hp});
      let d=res?.data?.data||{};
      setSentRef(d.ticket_ref||"TERKIRIM");
      setPesan("");setAns("");
    }catch(ex){
      let msg=ex?.response?.data?.message||ex?.response?.data?.errors||ex?.message||"Gagal mengirim pesan bantuan.";
      setErr(Array.isArray(msg)?msg.join(", "):"object"==typeof msg?Object.values(msg).flat().join(", "):String(msg));
      loadChallenge();
    }finally{setBusy(!1);}
  };
  let hasAny=info&&(info.telp1||info.telp2||info.has_email||info.telegram_bot_username);
  let inpSt={width:"100%",padding:"0.52rem 0.68rem",borderRadius:8,border:"1px solid #cbd5e1",fontSize:"0.82rem",color:"#0f172a",background:"#ffffff",boxSizing:"border-box"};
  let lblSt={display:"block",fontSize:"0.74rem",fontWeight:700,color:"#334155",marginBottom:"0.22rem"};
  return(0,a.jsxs)("div",{
    style:{marginTop:"1.25rem",paddingTop:"0.9rem",borderTop:"1px solid #e2e8f0",textAlign:"center",fontSize:"0.78rem",color:"#64748b"},
    children:[
      hasAny&&(0,a.jsxs)(a.Fragment,{children:[
        (0,a.jsx)("div",{style:{fontWeight:700,marginBottom:"0.42rem"},children:"Butuh bantuan?"}),
        (0,a.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",gap:"0.45rem 0.65rem",justifyContent:"center",alignItems:"center"},children:[
          info.telp1&&(0,a.jsxs)("span",{style:{display:"inline-flex",alignItems:"center",gap:"0.3rem"},children:[(0,a.jsx)(s.Phone,{size:13})," ",info.telp1]}),
          info.telp2&&(0,a.jsxs)("span",{style:{display:"inline-flex",alignItems:"center",gap:"0.3rem"},children:[(0,a.jsx)(s.Phone,{size:13})," ",info.telp2]}),
          info.has_email&&(0,a.jsxs)("button",{
            type:"button",
            onClick:openModal,
            style:{display:"inline-flex",alignItems:"center",gap:"0.35rem",padding:"0.32rem 0.72rem",borderRadius:999,border:"1px solid rgba(185,28,28,0.34)",background:"rgba(185,28,28,0.06)",color:"#991b1b",fontSize:"0.75rem",fontWeight:700,cursor:"pointer"},
            children:[(0,a.jsx)(r.Mail,{size:13})," Hubungi Pusat Bantuan"]
          }),
          info.telegram_bot_username&&(0,a.jsx)("a",{
            href:"https://t.me/"+info.telegram_bot_username,
            target:"_blank",
            rel:"noopener noreferrer",
            style:{display:"inline-flex",alignItems:"center",gap:"0.32rem",padding:"0.32rem 0.72rem",borderRadius:999,border:"1px solid rgba(2,132,199,0.34)",background:"rgba(2,132,199,0.07)",color:"#0369a1",fontSize:"0.75rem",fontWeight:700,textDecoration:"none"},
            children:"Bot Telegram"
          })
        ]})
      ]}),
      (0,a.jsxs)("div",{style:{marginTop:hasAny?"0.55rem":0,fontSize:"0.68rem",color:"#94a3b8",fontWeight:700,letterSpacing:"0.03em"},children:["BDB v",l.APP_VERSION]}),
      open&&(0,a.jsx)("div",{
        role:"dialog","aria-modal":"true","aria-label":"Formulir Pusat Bantuan CAS",
        onClick:()=>setOpen(!1),
        style:{position:"fixed",inset:0,zIndex:9999,background:"rgba(9,11,16,0.68)",backdropFilter:"blur(3px)",display:"flex",alignItems:"center",justifyContent:"center",padding:"1rem"},
        children:(0,a.jsxs)("div",{
          onClick:ev=>ev.stopPropagation(),
          style:{width:"min(460px,100%)",maxHeight:"90vh",overflowY:"auto",background:"#ffffff",color:"#0f172a",borderRadius:12,borderTop:"3px solid #b91c1c",boxShadow:"0 24px 60px rgba(0,0,0,0.35)",padding:"1.05rem 1.2rem",textAlign:"left"},
          children:[
            (0,a.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:"0.5rem",borderBottom:"1px solid #e2e8f0",paddingBottom:"0.55rem",marginBottom:"0.75rem"},children:[
              (0,a.jsxs)("div",{children:[
                (0,a.jsx)("strong",{style:{fontSize:"0.94rem",color:"#0f172a",display:"block"},children:"Hubungi Pusat Bantuan CAS"}),
                (0,a.jsx)("span",{style:{fontSize:"0.72rem",color:"#64748b"},children:"Pesan diteruskan tertutup ke Admin CAS Bareskrim Polri."})
              ]}),
              (0,a.jsx)("button",{type:"button",onClick:()=>setOpen(!1),"aria-label":"Tutup",style:{background:"none",border:"none",fontSize:"1.25rem",cursor:"pointer",color:"#64748b",lineHeight:1},children:"×"})
            ]}),
            sentRef?(0,a.jsxs)("div",{style:{display:"grid",gap:"0.65rem",padding:"0.4rem 0"},children:[
              (0,a.jsxs)("div",{style:{padding:"0.75rem 0.85rem",borderRadius:9,background:"#f0fdf4",border:"1px solid #bbf7d0",color:"#166534",fontSize:"0.8rem",lineHeight:1.5},children:[
                (0,a.jsx)("strong",{style:{display:"block",marginBottom:"0.2rem"},children:"Laporan Bantuan Terkirim"}),
                "Nomor Tiket: ",(0,a.jsx)("strong",{children:sentRef}),". Pesan Anda sudah diteruskan ke Admin CAS Bareskrim. Mohon pantau kontak balasan Anda."
              ]}),
              (0,a.jsx)("button",{type:"button",onClick:()=>setOpen(!1),style:{padding:"0.5rem 1rem",borderRadius:8,border:"none",background:"#b91c1c",color:"#fff",fontWeight:700,fontSize:"0.8rem",cursor:"pointer",justifySelf:"end"},children:"Tutup"})
            ]}):(0,a.jsxs)("form",{onSubmit:submitForm,style:{display:"grid",gap:"0.62rem"},children:[
              err&&(0,a.jsx)("div",{role:"alert",style:{padding:"0.5rem 0.7rem",borderRadius:8,background:"#fef2f2",border:"1px solid #fecaca",color:"#b91c1c",fontSize:"0.76rem",fontWeight:600},children:err}),
              (0,a.jsx)("input",{type:"text",name:"website",value:hp,onChange:ev=>setHp(ev.target.value),tabIndex:-1,autoComplete:"off",style:{display:"none"}}),
              (0,a.jsxs)("div",{children:[
                (0,a.jsx)("label",{style:lblSt,children:"Nama & Pangkat / NRP *"}),
                (0,a.jsx)("input",{type:"text",required:!0,value:nama,onChange:ev=>setNama(ev.target.value),placeholder:"Contoh: AIPTU Budi / 85080731",style:inpSt})
              ]}),
              (0,a.jsxs)("div",{children:[
                (0,a.jsx)("label",{style:lblSt,children:"Satker (Polda / Polres / Polsek) *"}),
                (0,a.jsx)("input",{type:"text",required:!0,value:satker,onChange:ev=>setSatker(ev.target.value),placeholder:"Contoh: Polres Lampung Tengah",style:inpSt})
              ]}),
              (0,a.jsxs)("div",{children:[
                (0,a.jsx)("label",{style:lblSt,children:"Kontak Balasan (Email atau No. WA) *"}),
                (0,a.jsx)("input",{type:"text",required:!0,value:kontak,onChange:ev=>setKontak(ev.target.value),placeholder:"Email aktif atau No. WA",style:inpSt})
              ]}),
              (0,a.jsxs)("div",{children:[
                (0,a.jsx)("label",{style:lblSt,children:"Kategori Kendala"}),
                (0,a.jsxs)("select",{value:kategori,onChange:ev=>setKategori(ev.target.value),style:inpSt,children:[
                  (0,a.jsx)("option",{value:"Tidak Bisa Login / Lupa Password",children:"Tidak Bisa Login / Lupa Password"}),
                  (0,a.jsx)("option",{value:"OTP Email Tidak Masuk",children:"OTP Email Tidak Masuk"}),
                  (0,a.jsx)("option",{value:"Kendala 2FA / Authenticator / PIN",children:"Kendala 2FA / Authenticator / PIN"}),
                  (0,a.jsx)("option",{value:"Akun Terkunci / Mutasi Satker",children:"Akun Terkunci / Mutasi Satker"}),
                  (0,a.jsx)("option",{value:"Lainnya",children:"Lainnya"})
                ]})
              ]}),
              (0,a.jsxs)("div",{children:[
                (0,a.jsx)("label",{style:lblSt,children:"Uraian Singkat Kendala *"}),
                (0,a.jsx)("textarea",{rows:3,required:!0,value:pesan,onChange:ev=>setPesan(ev.target.value),placeholder:"Jelaskan kendala login/OTP yang dialami...",style:{...inpSt,resize:"vertical"}})
              ]}),
              (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.5rem",flexWrap:"wrap"},children:[
                (0,a.jsx)("span",{style:{fontSize:"0.76rem",fontWeight:800,padding:"0.38rem 0.6rem",borderRadius:7,background:"#f1f5f9",border:"1px solid #cbd5e1",color:"#0f172a",fontFamily:"monospace"},children:ch?.question||"Memuat…"}),
                (0,a.jsx)("input",{type:"text",inputMode:"numeric",required:!0,value:ans,onChange:ev=>setAns(ev.target.value.replace(/[^0-9]/g,"")),placeholder:"Hasil",style:{...inpSt,width:84,textAlign:"center",fontWeight:700}}),
                (0,a.jsx)("button",{type:"button",onClick:loadChallenge,title:"Ganti hitungan",style:{padding:"0.42rem 0.6rem",borderRadius:7,border:"1px solid #cbd5e1",background:"#f8fafc",color:"#334155",fontSize:"0.74rem",fontWeight:700,cursor:"pointer"},children:"↻"})
              ]}),
              (0,a.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:"0.45rem",marginTop:"0.2rem"},children:[
                (0,a.jsx)("button",{type:"button",onClick:()=>setOpen(!1),style:{padding:"0.48rem 0.85rem",borderRadius:8,border:"1px solid #cbd5e1",background:"#ffffff",color:"#334155",fontWeight:700,fontSize:"0.78rem",cursor:"pointer"},children:"Batal"}),
                (0,a.jsx)("button",{type:"submit",disabled:busy||!ch,style:{padding:"0.48rem 1rem",borderRadius:8,border:"none",background:"#b91c1c",color:"#ffffff",fontWeight:700,fontSize:"0.78rem",cursor:(busy||!ch)?"not-allowed":"pointer",opacity:(busy||!ch)?0.65:1},children:busy?"Mengirim…":"Kirim ke Admin CAS"})
              ]})
            ]})
          ]
        })
      })
    ]
  });
}])},80860,e=>{"use strict";let a=(0,e.i(56420).default)("eye-off",[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",key:"ct8e1f"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242",key:"151rxh"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",key:"13bj9a"}],["path",{d:"m2 2 20 20",key:"1ooewy"}]]);e.s(["EyeOff",0,a],80860)},40003,30554,e=>{"use strict";var a=e.i(43476),t=e.i(71645),s=e.i(54858);let r=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0xfc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x6ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];function i(e,a){return e>>>a|e<<32-a}let l=e=>new Promise(a=>setTimeout(a,e)),n=(0,t.forwardRef)(function({onChange:e},n){let[c,d]=(0,t.useState)(!1),[o,u]=(0,t.useState)(!1),[x,b]=(0,t.useState)("");async function p(e){let a=e.difficulty||16,t=0,s=Date.now();for(;Date.now()-s<2e4;){for(let s=0;s<2e3;s++,t++)if(function(e){let a=0;for(let t of e){let e=parseInt(t,16);if(0===e){a+=4;continue}e<2?a+=3:e<4?a+=2:e<8&&(a+=1);break}return a}(function(e){let a=[];for(let t=0;t<e.length;t++){let s=e.charCodeAt(t);s<128?a.push(s):s<2048?a.push(192|s>>6,128|63&s):s<55296||s>=57344?a.push(224|s>>12,128|s>>6&63,128|63&s):(t++,s=65536+((1023&s)<<10|1023&e.charCodeAt(t)),a.push(240|s>>18,128|s>>12&63,128|s>>6&63,128|63&s))}let t=8*a.length;for(a.push(128);a.length%64!=56;)a.push(0);for(let e=7;e>=0;e--)a.push((e<4?t>>>8*e:0)&255);let s=0x6a09e667,l=0xbb67ae85,n=0x3c6ef372,c=0xa54ff53a,d=0x510e527f,o=0x9b05688c,u=0x1f83d9ab,x=0x5be0cd19,b=Array(64);for(let e=0;e<a.length;e+=64){for(let t=0;t<16;t++)b[t]=a[e+4*t]<<24|a[e+4*t+1]<<16|a[e+4*t+2]<<8|a[e+4*t+3];for(let e=16;e<64;e++){let a=i(b[e-15],7)^i(b[e-15],18)^b[e-15]>>>3,t=i(b[e-2],17)^i(b[e-2],19)^b[e-2]>>>10;b[e]=b[e-16]+a+b[e-7]+t|0}let t=s,p=l,h=n,m=c,f=d,g=o,j=u,y=x;for(let e=0;e<64;e++){let a=y+(i(f,6)^i(f,11)^i(f,25))+(f&g^~f&j)+r[e]+b[e]|0,s=(i(t,2)^i(t,13)^i(t,22))+(t&p^t&h^p&h)|0;y=j,j=g,g=f,f=m+a|0,m=h,h=p,p=t,t=a+s|0}s=s+t|0,l=l+p|0,n=n+h|0,c=c+m|0,d=d+f|0,o=o+g|0,u=u+j|0,x=x+y|0}let p=e=>(e>>>0).toString(16).padStart(8,"0");return p(s)+p(l)+p(n)+p(c)+p(d)+p(o)+p(u)+p(x)}(`${e.prefix}:${t}`))>=a)return String(t);await l(0)}return null}async function h(){if(!o&&!c){d(!0),b("");try{let a=await s.api.get("/Authentication/captcha");if(a.data?.status!==1)return void b("Captcha gagal dimuat");let t=a.data.data,r=await p(t);if(!r)return void b("Verifikasi terlalu lama, coba lagi.");u(!0),e({captcha_id:t.id,captcha:r})}catch(e){b(function(e){if("object"==typeof e&&e&&"response"in e){let a=e.response;return a?.data?.message||""}return""}(e)||"Verifikasi gagal, coba lagi.")}finally{d(!1)}}}function m(){u(!1),b(""),e(null)}return(0,t.useImperativeHandle)(n,()=>({reset:m})),(0,a.jsxs)("div",{className:"rc-wrap",children:[(0,a.jsxs)("div",{className:`rc-box${o?" rc-done":""}`,children:[(0,a.jsx)("button",{type:"button",className:"rc-check",disabled:c,onClick:h,"aria-checked":o,role:"checkbox",children:o?(0,a.jsx)("span",{className:"rc-tick",children:"✓"}):c?(0,a.jsx)("span",{className:"rc-spin"}):(0,a.jsx)("span",{className:"rc-empty"})}),(0,a.jsx)("span",{className:"rc-label",children:o?"Terverifikasi":c?"Memverifikasi…":"I'm not a robot"}),(0,a.jsxs)("div",{className:"rc-brand",children:[(0,a.jsx)("img",{src:"/bdb-mark.svg",alt:"BDB",className:"rc-brand-mark"}),(0,a.jsxs)("div",{className:"rc-brand-text",children:["Captcha",(0,a.jsx)("br",{}),(0,a.jsx)("small",{children:"Privasi & Ketentuan"})]})]})]}),x&&!o&&(0,a.jsx)("div",{className:"rc-error rc-error-inline",children:x})]})});e.s(["default",0,n],40003);var c=e.i(72382),d=e.i(80860);e.s(["default",0,function({style:e,...s}){let[r,i]=(0,t.useState)(!1);return(0,a.jsxs)("div",{style:{position:"relative"},children:[(0,a.jsx)("input",{id:"fld-1upo18rh7-k78-1",name:"field_1upo18rh7_k78_1",...s,type:r?"text":"password",style:{...e,paddingRight:"2.4rem"}}),(0,a.jsx)("button",{type:"button",onClick:()=>i(e=>!e),tabIndex:-1,"aria-label":r?"Sembunyikan password":"Lihat password",style:{position:"absolute",right:"0.6rem",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"#94a3b8",display:"flex",padding:0},children:r?(0,a.jsx)(d.EyeOff,{size:17}):(0,a.jsx)(c.Eye,{size:17})})]})}],30554)},72519,e=>{"use strict";
var a=e.i(43476),t=e.i(71645),s=e.i(18566),r=e.i(40003),i=e.i(30554),l=e.i(24439),n=e.i(54858);

function ForgotPasswordAbcdPage(){
  let router=(0,s.useRouter)(),
    capRef=(0,t.useRef)(null),
    [step,setStep]=(0,t.useState)("request"),
    [email,setEmail]=(0,t.useState)(""),
    [cap,setCap]=(0,t.useState)(null),
    [opts,setOpts]=(0,t.useState)(null),
    [channel,setChannel]=(0,t.useState)("email_polri"),
    [otpId,setOtpId]=(0,t.useState)(""),
    [otpToken,setOtpToken]=(0,t.useState)(""),
    [totpToken,setTotpToken]=(0,t.useState)(""),
    [sentInfo,setSentInfo]=(0,t.useState)(null),
    [magicAuto,setMagicAuto]=(0,t.useState)(!1),
    [cooldown,setCooldown]=(0,t.useState)(0),
    [pw,setPw]=(0,t.useState)(""),
    [pwc,setPwc]=(0,t.useState)(""),
    [errs,setErrs]=(0,t.useState)(null),
    [busy,setBusy]=(0,t.useState)(!1),
    [zimbraOpened,setZimbraOpened]=(0,t.useState)(!1),
    [copiedWa,setCopiedWa]=(0,t.useState)(!1);

  (0,t.useEffect)(()=>{
    try{
      let p=new URLSearchParams(window.location.search);
      let m=p.get("mode"),em=p.get("email"),oid=p.get("otp_id"),cd=p.get("code");
      if(m==="magic"&&oid&&cd){
        if(em)setEmail(em);
        setOtpId(oid);
        setOtpToken(cd);
        setMagicAuto(!0);
        setSentInfo({channel:"email",sent_to_masked:em||"Email Terdaftar",otp_ttl_minutes:15,message:"Tautan 1-Klik terverifikasi — kode OTP sudah terisi otomatis. Silakan buat kata sandi baru."});
        setStep("confirm");
        try{window.history.replaceState({},document.title,window.location.pathname);}catch{}
      }
    }catch{}
  },[]);

  (0,t.useEffect)(()=>{
    if(cooldown<=0)return;
    let id=setInterval(()=>setCooldown(v=>v>1?v-1:0),1000);
    return()=>clearInterval(id);
  },[cooldown]);

  function errOf(k){return errs?.[k]?.[0]||"";}
  function resetCap(){setCap(null);capRef.current?.reset();}

  async function handleIdentify(ev){
    ev.preventDefault();
    if(!String(email||"").trim())return void setErrs({email:["Masukkan Email Dinas, Email Google, Username, atau NRP akun Anda"]});
    if(!cap)return void setErrs({captcha:['Selesaikan captcha "I\'m not a robot" terlebih dahulu']});
    setBusy(!0);setErrs(null);
    try{
      let res=await n.api.post("/Authentication/forgot-password/options",{email:email.trim(),captcha:cap.captcha,captcha_id:cap.captcha_id});
      if(res.data?.status===1&&res.data?.data?.session_token){
        setOpts(res.data.data);
        setStep("choose");
        return;
      }
      setErrs(res.data?.errors||{email:["Akun tidak ditemukan"]});resetCap();
    }catch(ex){
      setErrs(ex.response?.data?.errors||{email:[ex.response?.data?.message||"Gagal memeriksa akun"]});resetCap();
    }finally{setBusy(!1);}
  }

  async function handleSendChannel(targetCh){
    if(!opts?.session_token)return void setStep("request");
    setBusy(!0);setErrs(null);setChannel(targetCh);
    try{
      let res=await n.api.post("/Authentication/forgot-password/request",{
        email:email.trim(),
        session_token:opts.session_token,
        channel:targetCh
      });
      if(res.data?.status===1&&res.data?.data?.requires_otp){
        setOtpId(res.data.data.otp_id);
        setSentInfo(res.data.data);
        setMagicAuto(!1);
        setCooldown(45);
        setStep("confirm");
        return;
      }
      setErrs(res.data?.errors||{email:["Gagal mengirim OTP"]});
    }catch(ex){
      setErrs(ex.response?.data?.errors||{email:[ex.response?.data?.message||"Gagal mengirim OTP"]});
    }finally{setBusy(!1);}
  }

  async function handleConfirmOtp(ev){
    ev.preventDefault();setBusy(!0);setErrs(null);
    try{
      let res=await n.api.post("/Authentication/forgot-password/confirm",{
        email:email.trim(),
        otp_id:otpId,
        otp_token:otpToken.trim(),
        password:pw,
        password_confirmation:pwc
      });
      if(res.data?.status===1)return void setStep("done");
      setErrs(res.data?.errors||{otp_token:["Reset password gagal"]});
    }catch(ex){
      setErrs(ex.response?.data?.errors||{otp_token:[ex.response?.data?.message||"Reset password gagal"]});
    }finally{setBusy(!1);}
  }

  async function handleConfirmTotp(ev){
    ev.preventDefault();setBusy(!0);setErrs(null);
    try{
      let res=await n.api.post("/Authentication/forgot-password/confirm-totp",{
        email:email.trim(),
        session_token:opts?.session_token,
        totp_token:totpToken.trim(),
        password:pw,
        password_confirmation:pwc
      });
      if(res.data?.status===1)return void setStep("done");
      setErrs(res.data?.errors||{totp_token:["Reset password via Authenticator gagal"]});
    }catch(ex){
      setErrs(ex.response?.data?.errors||{totp_token:[ex.response?.data?.message||"Reset password via Authenticator gagal"]});
    }finally{setBusy(!1);}
  }

  let cardRowStyle=(enabled)=>({
    padding:"0.85rem 0.95rem",borderRadius:10,border:"1px solid "+(enabled?"#e2e8f0":"#f1f5f9"),
    background:enabled?"#ffffff":"#f8fafc",display:"grid",gap:"0.45rem",opacity:enabled?1:0.72
  });
  let badgeStyle=(bg,fg)=>({fontSize:"0.68rem",fontWeight:800,padding:"0.15rem 0.5rem",borderRadius:6,background:bg,color:fg,whiteSpace:"nowrap"});
  let subBtnStyle=(bg,fg,bd)=>({
    padding:"0.52rem 0.85rem",borderRadius:8,fontSize:"0.8rem",fontWeight:700,cursor:busy?"wait":"pointer",
    background:bg,color:fg,border:"1px solid "+(bd||bg),display:"inline-flex",alignItems:"center",justifyContent:"center",gap:"0.4rem",textDecoration:"none"
  });

  return(0,a.jsxs)("main",{className:"bdb-auth-page",children:[
    (0,a.jsxs)("div",{className:"bdb-brand-corner",children:[
      (0,a.jsx)("img",{src:"/bdb-mark.svg",alt:"BDB",className:"bdb-brand-logo-img"}),
      (0,a.jsxs)("div",{children:[
        (0,a.jsx)("div",{className:"bdb-brand-name",children:"BIG DATA BINOPS"}),
        (0,a.jsx)("div",{className:"bdb-brand-caption",children:"Account Portal"})
      ]})
    ]}),
    (0,a.jsxs)("section",{className:"bdb-account-shell",style:{width:"min(100%,34rem)",maxWidth:"34rem"},children:[
      (0,a.jsxs)("header",{className:"bdb-form-heading",children:[
        (0,a.jsx)("h1",{children:"Reset Password Akun CAS"}),
        (0,a.jsx)("p",{children:step==="choose"?"Pilih metode pemulihan yang paling cepat & mudah untuk akun Anda.":step==="confirm_totp"?"Verifikasi 6 digit kode Google Authenticator — tanpa perlu tunggu email.":step==="confirm"?"Masukkan kode OTP (berlaku 15 menit) dan buat kata sandi baru.":"Masukkan Email Dinas, Email Google, Username, atau NRP akun Anda."})
      ]}),

      /* STEP 1: IDENTIFIKASI AKUN + CAPTCHA */
      "request"===step&&(0,a.jsxs)("form",{className:"bdb-account-card",onSubmit:handleIdentify,children:[
        (0,a.jsxs)("div",{className:"bdb-card-topline",children:[
          (0,a.jsx)("span",{children:"Langkah 1 · Identifikasi Akun"}),
          (0,a.jsx)("strong",{children:"Multi-Kanal OTP"})
        ]}),
        (0,a.jsxs)("div",{className:"bdb-field",children:[
          (0,a.jsx)("label",{htmlFor:"email",children:"Email Dinas / Email Google / Username / NRP"}),
          (0,a.jsx)("input",{id:"email",className:"bdb-input",type:"text",placeholder:"Email Dinas / Gmail / @username / NRP",autoComplete:"username",value:email,onChange:ev=>setEmail(ev.target.value)}),
          errOf("email")&&(0,a.jsx)("small",{className:"bdb-error",children:errOf("email")})
        ]}),
        (0,a.jsxs)("div",{className:"bdb-field",children:[
          (0,a.jsx)("label",{children:"Verifikasi Keamanan"}),
          (0,a.jsx)(r.default,{ref:capRef,onChange:setCap}),
          errOf("captcha")&&(0,a.jsx)("small",{className:"bdb-error",children:errOf("captcha")})
        ]}),
        (0,a.jsx)("button",{type:"submit",className:"bdb-primary-button",disabled:busy,children:busy?"Memeriksa Akun…":"Lanjut Pilih Metode Reset"}),
        (0,a.jsx)("div",{className:"bdb-auth-footer",children:(0,a.jsx)("button",{type:"button",onClick:()=>router.push("/login"),children:"Kembali ke halaman login"})})
      ]}),

      /* STEP 2: PILIH METODE PEMULIHAN (A / B / C / D) */
      "choose"===step&&opts&&(0,a.jsxs)("div",{className:"bdb-account-card",style:{display:"grid",gap:"0.75rem"},children:[
        (0,a.jsxs)("div",{className:"bdb-card-topline",style:{marginBottom:"0.2rem"},children:[
          (0,a.jsx)("span",{children:"Akun: "+opts.account_label}),
          (0,a.jsx)("strong",{children:"Pilih 1 Metode"})
        ]}),
        errOf("email")&&(0,a.jsx)("div",{style:{padding:"0.6rem 0.75rem",borderRadius:8,background:"#fef2f2",border:"1px solid #fecaca",color:"#b91c1c",fontSize:"0.8rem",fontWeight:600},children:errOf("email")}),

        /* B: GOOGLE AUTHENTICATOR (INSTAN TANPA EMAIL) */
        (0,a.jsxs)("div",{style:opts.has_totp?{...cardRowStyle(!0),borderColor:"#86efac",background:"#f0fdf4"}:cardRowStyle(!1),children:[
          (0,a.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:"0.5rem"},children:[
            (0,a.jsx)("strong",{style:{fontSize:"0.86rem",color:"#0f172a"},children:"Google Authenticator (TOTP)"}),
            (0,a.jsx)("span",{style:opts.has_totp?badgeStyle("#dcfce7","#166534"):badgeStyle("#f1f5f9","#64748b"),children:opts.has_totp?"Tercepat · Tanpa Email":"Belum Aktif"})
          ]}),
          (0,a.jsx)("div",{style:{fontSize:"0.76rem",color:"#475569"},children:opts.has_totp?"Langsung masukkan kode 6 digit dari aplikasi Authenticator Anda tanpa perlu menunggu email masuk.":"Google Authenticator belum diaktifkan pada akun ini. Aktifkan di menu Keamanan Akun → 2FA agar bisa reset sandi instan tanpa email."}),
          opts.has_totp&&(0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>{setErrs(null);setStep("confirm_totp");},style:subBtnStyle("#15803d","#ffffff","#166534"),children:"Reset Langsung Pakai Authenticator"})
        ]}),

        /* A2: EMAIL GOOGLE SEKUNDER */
        opts.has_email_sekunder&&(0,a.jsxs)("div",{style:cardRowStyle(!0),children:[
          (0,a.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:"0.5rem"},children:[
            (0,a.jsx)("strong",{style:{fontSize:"0.86rem",color:"#0f172a"},children:"Email Google Sekunder"}),
            (0,a.jsx)("span",{style:badgeStyle("#fef3c7","#92400e"),children:"Cepat ~2 Detik"})
          ]}),
          (0,a.jsx)("div",{style:{fontSize:"0.76rem",color:"#475569"},children:"Kirim OTP 15 menit + tautan 1-klik ke "+opts.email_sekunder_masked}),
          (0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>handleSendChannel("email_google"),style:subBtnStyle("#b91c1c","#ffffff","#991b1b"),children:busy&&channel==="email_google"?"Mengirim…":"Kirim OTP & Link 1-Klik ke Gmail"})
        ]}),

        /* A1: EMAIL DINAS ZIMBRA POLRI (GUIDED 2-STEP + 1-KLIK MAGIC LINK) */
        opts.has_email_polri&&(0,a.jsxs)("div",{style:cardRowStyle(!0),children:[
          (0,a.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:"0.5rem"},children:[
            (0,a.jsx)("strong",{style:{fontSize:"0.86rem",color:"#0f172a"},children:"Email Dinas Polri (Zimbra)"}),
            (0,a.jsx)("span",{style:badgeStyle("#f1f5f9","#334155"),children:"OTP 15 Menit + Link 1-Klik"})
          ]}),
          (0,a.jsx)("div",{style:{fontSize:"0.76rem",color:"#475569"},children:"Tujuan: "+opts.email_polri_masked+". Buka webmail Zimbra dulu agar begitu email masuk tinggal klik tombol 1-klik untuk otomatis balik ke CAS."}),
          (0,a.jsxs)("div",{style:{display:"flex",gap:"0.45rem",flexWrap:"wrap"},children:[
            (0,a.jsx)("a",{href:"https://mail.polri.go.id",target:"_blank",rel:"noopener noreferrer",onClick:()=>setZimbraOpened(!0),style:subBtnStyle("#f8fafc","#0f172a","#cbd5e1"),children:"1. Buka Webmail Zimbra ↗"}),
            (0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>handleSendChannel("email_polri"),style:subBtnStyle(zimbraOpened?"#b91c1c":"#18181b","#ffffff"),children:busy&&channel==="email_polri"?"Mengirim…":"2. Kirim OTP & Link 1-Klik"})
          ]})
        ]}),

        /* C: TELEGRAM BOT RESMI */
        (0,a.jsxs)("div",{style:cardRowStyle(Boolean(opts.telegram?.system_ready&&opts.telegram?.linked)),children:[
          (0,a.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:"0.5rem"},children:[
            (0,a.jsx)("strong",{style:{fontSize:"0.86rem",color:"#0f172a"},children:"Telegram Bot Resmi CAS"}),
            (0,a.jsx)("span",{style:badgeStyle(opts.telegram?.system_ready&&opts.telegram?.linked?"#dbeafe":"#f1f5f9",opts.telegram?.system_ready&&opts.telegram?.linked?"#1e40af":"#64748b"),children:opts.telegram?.system_ready?(opts.telegram?.linked?"Gratis · <1 Detik":"Belum Ditautkan"):"Segera Hadir"})
          ]}),
          (0,a.jsx)("div",{style:{fontSize:"0.76rem",color:"#475569"},children:opts.telegram?.system_ready?(opts.telegram?.linked?"Kirim kode OTP & tautan 1-klik instan ke Telegram terhubung ("+(opts.telegram.username_masked||"Terhubung")+").":"Telegram belum ditautkan pada akun ini. Tautkan nanti di menu Keamanan Akun setelah login."):"Kanal Telegram Bot sedang menunggu aktivasi token bot oleh Admin di Pengaturan Sistem."}),
          opts.telegram?.system_ready&&opts.telegram?.linked&&(0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>handleSendChannel("telegram"),style:subBtnStyle("#0284c7","#ffffff","#0369a1"),children:busy&&channel==="telegram"?"Mengirim…":"Kirim OTP Instan ke Telegram"})
        ]}),

        /* D: WHATSAPP RESMI (USER-INITIATED RP 0!) */
        (0,a.jsxs)("div",{style:cardRowStyle(Boolean(opts.whatsapp?.system_enabled&&opts.whatsapp?.otp_phone_number&&opts.whatsapp?.linked)),children:[
          (0,a.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:"0.5rem"},children:[
            (0,a.jsx)("strong",{style:{fontSize:"0.86rem",color:"#0f172a"},children:"WhatsApp Resmi CAS (Gratis Rp 0)"}),
            (0,a.jsx)("span",{style:badgeStyle(opts.whatsapp?.system_enabled&&opts.whatsapp?.otp_phone_number&&opts.whatsapp?.linked?"#dcfce7":"#f1f5f9",opts.whatsapp?.system_enabled&&opts.whatsapp?.otp_phone_number&&opts.whatsapp?.linked?"#166534":"#64748b"),children:opts.whatsapp?.system_enabled&&opts.whatsapp?.otp_phone_number?(opts.whatsapp?.linked?"Gratis · WA Anda":"Belum Terdaftar"):"Segera Hadir"})
          ]}),
          (0,a.jsx)("div",{style:{fontSize:"0.76rem",color:"#475569"},children:opts.whatsapp?.system_enabled&&opts.whatsapp?.otp_phone_number?(opts.whatsapp?.linked?"Kirim 1 pesan verifikasi dari nomor WA terdaftar Anda ("+(opts.whatsapp.number_masked||"Terdaftar")+"), lalu bot resmi CAS langsung membalas kode OTP GRATIS (Rp 0).":"Nomor WA belum didaftarkan di menu Keamanan Akun."):"Kanal WhatsApp OTP sedang menunggu aktivasi nomor WA khusus oleh Admin di Pengaturan Sistem."}),
          opts.whatsapp?.system_enabled&&opts.whatsapp?.otp_phone_number&&opts.whatsapp?.linked&&(0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>handleSendChannel("whatsapp"),style:subBtnStyle("#16a34a","#ffffff","#15803d"),children:busy&&channel==="whatsapp"?"Menyiapkan…":"Minta OTP via WhatsApp (Gratis)"})
        ]}),

        (0,a.jsx)("div",{className:"bdb-auth-footer",children:(0,a.jsx)("button",{type:"button",onClick:()=>{setStep("request");setOpts(null);resetCap();},children:"← Ganti akun / kembali"})})
      ]}),

      /* STEP 3A: KONFIRMASI TOTP (TANPA EMAIL) */
      "confirm_totp"===step&&(0,a.jsxs)("form",{className:"bdb-account-card",onSubmit:handleConfirmTotp,children:[
        (0,a.jsxs)("div",{className:"bdb-card-topline",children:[
          (0,a.jsx)("span",{children:opts?.account_label||email}),
          (0,a.jsx)("strong",{style:{color:"#15803d"},children:"Google Authenticator"})
        ]}),
        (0,a.jsxs)("div",{className:"bdb-field",children:[
          (0,a.jsx)("label",{htmlFor:"totp",children:"Kode 6 Digit Google Authenticator"}),
          (0,a.jsx)("input",{id:"totp",className:"bdb-input",inputMode:"numeric",maxLength:6,placeholder:"Masukkan 6 digit dari aplikasi Authenticator",value:totpToken,onChange:ev=>setTotpToken(ev.target.value.replace(/\D+/g,""))}),
          errOf("totp_token")&&(0,a.jsx)("small",{className:"bdb-error",children:errOf("totp_token")})
        ]}),
        (0,a.jsxs)("div",{className:"bdb-field",children:[
          (0,a.jsx)("label",{htmlFor:"pw_totp",children:"Password Baru"}),
          (0,a.jsx)(i.default,{id:"pw_totp",className:"bdb-input",placeholder:"Minimal 8 karakter (huruf besar, kecil, angka, simbol)",value:pw,onChange:ev=>setPw(ev.target.value)}),
          errOf("password")&&(0,a.jsx)("small",{className:"bdb-error",children:errOf("password")})
        ]}),
        (0,a.jsxs)("div",{className:"bdb-field",children:[
          (0,a.jsx)("label",{htmlFor:"pwc_totp",children:"Konfirmasi Password Baru"}),
          (0,a.jsx)(i.default,{id:"pwc_totp",className:"bdb-input",placeholder:"Ulangi password baru",value:pwc,onChange:ev=>setPwc(ev.target.value)}),
          errOf("password_confirmation")&&(0,a.jsx)("small",{className:"bdb-error",children:errOf("password_confirmation")})
        ]}),
        (0,a.jsx)("button",{type:"submit",className:"bdb-primary-button",disabled:busy,children:busy?"Memproses…":"Simpan Password Baru"}),
        (0,a.jsx)("div",{className:"bdb-auth-footer",children:(0,a.jsx)("button",{type:"button",onClick:()=>setStep("choose"),children:"← Pilih metode lain"})})
      ]}),

      /* STEP 3B: KONFIRMASI OTP (EMAIL / MAGIC LINK / TELEGRAM / WHATSAPP) */
      "confirm"===step&&(0,a.jsxs)("form",{className:"bdb-account-card",onSubmit:handleConfirmOtp,children:[
        (0,a.jsxs)("div",{className:"bdb-card-topline",children:[
          (0,a.jsx)("span",{children:sentInfo?.sent_to_masked||opts?.account_label||email}),
          (0,a.jsx)("strong",{children:"Berlaku "+(sentInfo?.otp_ttl_minutes||15)+" menit"})
        ]}),

        magicAuto&&(0,a.jsx)("div",{style:{padding:"0.65rem 0.8rem",borderRadius:8,background:"#f0fdf4",border:"1px solid #86efac",color:"#166534",fontSize:"0.78rem",fontWeight:700,marginBottom:"0.9rem"},children:"✓ Tautan 1-Klik terdeteksi — kode OTP sudah terisi otomatis. Langsung buat kata sandi baru di bawah ini."}),

        sentInfo?.requires_user_wa_send&&sentInfo?.wa_link&&(0,a.jsxs)("div",{style:{padding:"0.85rem",borderRadius:10,background:"#f0fdf4",border:"1px solid #86efac",marginBottom:"0.95rem",display:"grid",gap:"0.55rem"},children:[
          (0,a.jsx)("div",{style:{fontSize:"0.82rem",fontWeight:800,color:"#166534"},children:"Langkah WhatsApp Gratis (Rp 0):"}),
          (0,a.jsx)("div",{style:{fontSize:"0.76rem",color:"#334155",lineHeight:1.45},children:"Klik tombol di bawah dari HP dengan nomor WA terdaftar Anda ("+(sentInfo.sent_to_masked||"")+"), lalu tekan Kirim. Bot resmi CAS ("+sentInfo.wa_otp_number+") akan langsung membalas kode OTP 6 digit."}),
          (0,a.jsxs)("div",{style:{display:"flex",gap:"0.45rem",flexWrap:"wrap"},children:[
            (0,a.jsx)("a",{href:sentInfo.wa_link,target:"_blank",rel:"noopener noreferrer",style:subBtnStyle("#16a34a","#ffffff","#15803d"),children:"Buka WhatsApp & Kirim Kode ↗"}),
            (0,a.jsx)("button",{type:"button",onClick:()=>{try{navigator.clipboard.writeText(sentInfo.wa_code);setCopiedWa(!0);setTimeout(()=>setCopiedWa(!1),2000);}catch{}},style:subBtnStyle("#ffffff","#0f172a","#cbd5e1"),children:copiedWa?"✓ Tersalin":("Salin Kode: "+sentInfo.wa_code)})
          ]})
        ]}),

        !magicAuto&&!sentInfo?.requires_user_wa_send&&(0,a.jsxs)("div",{style:{padding:"0.6rem 0.78rem",borderRadius:8,background:"#f8fafc",border:"1px solid #e2e8f0",color:"#475569",fontSize:"0.75rem",lineHeight:1.45,marginBottom:"0.9rem"},children:[
          sentInfo?.message||"Kode OTP telah dikirim.",
          sentInfo?.channel?.startsWith("email")&&" Cek juga folder Junk/Spam jika belum tampak di Kotak Masuk, atau klik tombol 1-Klik di dalam email."
        ]}),

        (0,a.jsxs)("div",{className:"bdb-field",children:[
          (0,a.jsx)("label",{htmlFor:"otp",children:"Kode OTP 6 Digit"}),
          (0,a.jsx)("input",{id:"otp",className:"bdb-input",inputMode:"numeric",maxLength:6,placeholder:"Masukkan 6 digit OTP",value:otpToken,readOnly:magicAuto,onChange:ev=>setOtpToken(ev.target.value.replace(/\D+/g,""))}),
          errOf("otp_token")&&(0,a.jsx)("small",{className:"bdb-error",children:errOf("otp_token")})
        ]}),
        (0,a.jsxs)("div",{className:"bdb-field",children:[
          (0,a.jsx)("label",{htmlFor:"pw",children:"Password Baru"}),
          (0,a.jsx)(i.default,{id:"pw",className:"bdb-input",placeholder:"Minimal 8 karakter (huruf besar, kecil, angka, simbol)",value:pw,onChange:ev=>setPw(ev.target.value)}),
          errOf("password")&&(0,a.jsx)("small",{className:"bdb-error",children:errOf("password")})
        ]}),
        (0,a.jsxs)("div",{className:"bdb-field",children:[
          (0,a.jsx)("label",{htmlFor:"pwc",children:"Konfirmasi Password Baru"}),
          (0,a.jsx)(i.default,{id:"pwc",className:"bdb-input",placeholder:"Ulangi password baru",value:pwc,onChange:ev=>setPwc(ev.target.value)}),
          errOf("password_confirmation")&&(0,a.jsx)("small",{className:"bdb-error",children:errOf("password_confirmation")})
        ]}),
        (0,a.jsx)("button",{type:"submit",className:"bdb-primary-button",disabled:busy,children:busy?"Memproses…":"Simpan Password Baru"}),
        (0,a.jsxs)("div",{className:"bdb-auth-footer",style:{justifyContent:"space-between",flexWrap:"wrap"},children:[
          opts?(0,a.jsx)("button",{type:"button",onClick:()=>setStep("choose"),children:"← Pilih metode lain"}):(0,a.jsx)("button",{type:"button",onClick:()=>router.push("/login"),children:"← Ke login"}),
          opts&&!magicAuto&&(0,a.jsx)("button",{type:"button",disabled:busy||cooldown>0,onClick:()=>handleSendChannel(channel),style:{opacity:cooldown>0?0.55:1},children:cooldown>0?("Kirim ulang ("+cooldown+" dtk)"):"Kirim ulang OTP"})
        ]})
      ]}),

      /* STEP 4: SELESAI */
      "done"===step&&(0,a.jsxs)("div",{className:"bdb-account-card",style:{textAlign:"center"},children:[
        (0,a.jsx)("p",{style:{margin:"0 0 0.45rem",fontWeight:800,fontSize:"1.02rem",color:"#15803d"},children:"✓ Password berhasil diperbarui"}),
        (0,a.jsx)("p",{style:{color:"#64748b",fontSize:"0.84rem",margin:"0 0 1rem"},children:"Seluruh sesi perangkat lama telah dikeluarkan demi keamanan. Silakan masuk menggunakan kata sandi baru Anda."}),
        (0,a.jsx)("button",{type:"button",className:"bdb-primary-button",onClick:()=>router.push("/login"),children:"Masuk ke Halaman Login"})
      ]}),
      (0,a.jsx)(l.default,{})
    ]})
  ]});
}
e.s(["default",0,ForgotPasswordAbcdPage])
}]);
