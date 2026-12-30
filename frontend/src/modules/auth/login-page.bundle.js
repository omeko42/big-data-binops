(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,56420,e=>{"use strict";if(typeof document!=="undefined"&&!window.__casFaviconSynced){window.__casFaviconSynced=1;try{var _fv="20261213";document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach(function(el){el.remove()});[["icon","/bdb-mark.svg?v="+_fv,"image/svg+xml","any"],["icon","/favicon-32x32.png?v="+_fv,"image/png","32x32"],["shortcut icon","/favicon.ico?v="+_fv,"image/x-icon",""],["apple-touch-icon","/apple-touch-icon.png?v="+_fv,"image/png","180x180"]].forEach(function(it){var l=document.createElement("link");l.rel=it[0];l.href=it[1];if(it[2])l.type=it[2];if(it[3])l.sizes=it[3];document.head.appendChild(l)})}catch(_fe){}}var a=e.i(71645);let t=(...e)=>e.filter((e,a,t)=>!!e&&""!==e.trim()&&t.indexOf(e)===a).join(" ").trim(),s=e=>{let a=e.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,a,t)=>t?t.toUpperCase():a.toLowerCase());return a.charAt(0).toUpperCase()+a.slice(1)};var r={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};let i=(0,a.createContext)({}),l=(0,a.forwardRef)(({color:e,size:s,strokeWidth:l,absoluteStrokeWidth:n,className:c="",children:o,iconNode:d,...u},h)=>{let{size:p=24,strokeWidth:x=2,absoluteStrokeWidth:m=!1,color:f="currentColor",className:b=""}=(0,a.useContext)(i)??{},g=n??m?24*Number(l??x)/Number(s??p):l??x;return(0,a.createElement)("svg",{ref:h,...r,width:s??p??r.width,height:s??p??r.height,stroke:e??f,strokeWidth:g,className:t("lucide",b,c),...!o&&!(e=>{for(let a in e)if(a.startsWith("aria-")||"role"===a||"title"===a)return!0;return!1})(u)&&{"aria-hidden":"true"},...u},[...d.map(([e,t])=>(0,a.createElement)(e,t)),...Array.isArray(o)?o:[o]])});e.s(["default",0,(e,r)=>{let i=(0,a.forwardRef)(({className:i,...n},c)=>(0,a.createElement)(l,{ref:c,iconNode:r,className:t(`lucide-${s(e).replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()}`,`lucide-${e}`,i),...n}));return i.displayName=s(e),i}],56420)},72382,e=>{"use strict";let a=(0,e.i(56420).default)("eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);e.s(["Eye",0,a],72382)},18566,(e,a,t)=>{a.exports=e.r(76562)},26091,e=>{"use strict";let a=(0,e.i(56420).default)("file-text",[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",key:"1oefj6"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5",key:"wfsgrz"}],["path",{d:"M10 9H8",key:"b1mrlr"}],["path",{d:"M16 13H8",key:"t4e002"}],["path",{d:"M16 17H8",key:"z1uh3a"}]]);e.s(["FileText",0,a],26091)},38036,e=>{"use strict";var a=e.i(54858);function t(){try{return JSON.parse(localStorage.getItem("auth")||"null")}catch{return null}}function s(){try{return JSON.parse(localStorage.getItem("user")||"null")}catch{return null}}async function r(e){let s={role:{permission:[]}};if(e?.access_token){try{let p=JSON.parse(atob(e.access_token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));if(p?.user)s={...s,...p.user};else if(p?.id)s={...s,id:p.id,name:p.username,username:p.username}}catch(_e){}}try{let t=await a.api.get("/Authentication/user",{headers:{Authorization:`Bearer ${e.access_token||""}`}});if(t?.data?.data)s={...s,...t.data.data}}catch(_e){}return localStorage.setItem("user",JSON.stringify(s)),localStorage.setItem("auth",JSON.stringify(e)),e.expires_at&&localStorage.setItem("auth.expires_at",e.expires_at),e.access_token&&localStorage.setItem("auth.access_token",e.access_token),e.refresh_token&&localStorage.setItem("auth.refresh",e.refresh_token),s}let i="impersonator_stash";async function l(e){let a=t(),l=s();return a?.access_token&&l&&localStorage.setItem(i,JSON.stringify({auth:a,user:l})),r(e)}function n(){try{return JSON.parse(localStorage.getItem(i)||"null")}catch{return null}}e.s(["deriveRoles",0,function(e){let a=String(e?.role?.role_name||e?.role_name||"").toLowerCase(),t=String(e?.role_bdb||e?.requested_role_bdb||"").toLowerCase(),s="superadmin"===t||a.includes("super"),r="admin_binops"===t||!s&&("admin"===a||a.includes("binops"));return{isSuperadmin:s,isAdminBinops:r,canManageUsers:s||r,canUseBroadcaster:s||r,label:t||a||"viewer"}},"fetchAndStoreUser",0,r,"getAuth",0,t,"getImpersonatorStash",0,n,"getUser",0,s,"logout",0,function(){try{let _tok=localStorage.getItem("auth.access_token")||(JSON.parse(localStorage.getItem("auth")||"null")?.access_token)||"";if(_tok&&typeof fetch==="function"){fetch("/api/Authentication/logout",{method:"GET",headers:{Authorization:"Bearer "+_tok},keepalive:!0}).catch(()=>{})}}catch(_e){}try{window.bdbClearAllCache&&window.bdbClearAllCache()}catch(_e){}try{if(window.caches)caches.keys().then(k=>Promise.all(k.map(n=>caches.delete(n))))}catch(_e){}try{if(navigator.serviceWorker)navigator.serviceWorker.getRegistrations().then(r=>r.forEach(reg=>reg.unregister()))}catch(_e){}try{sessionStorage.clear()}catch(_e){}try{["auth.access_token","auth","user","auth.expires_at","auth.refresh","impersonator_stash","bdb.auth.last_activity"].forEach(k=>localStorage.removeItem(k));localStorage.setItem("bdb.auth.logout_broadcast",String(Date.now()));localStorage.clear()}catch(_e){}try{if(typeof BroadcastChannel!=="undefined"){let bc=new BroadcastChannel("bdb_auth_channel");bc.postMessage({type:"LOGOUT",ts:Date.now()});bc.close()}}catch(_e){}try{if(window.indexedDB){indexedDB.deleteDatabase("bdb_offline_db");indexedDB.deleteDatabase("keyval-store")}}catch(_e){}},"startImpersonation",0,l,"stopImpersonation",0,function(){let e=n();return!!e?.auth?.access_token&&(localStorage.setItem("user",JSON.stringify(e.user)),localStorage.setItem("auth",JSON.stringify(e.auth)),e.auth.expires_at&&localStorage.setItem("auth.expires_at",String(e.auth.expires_at)),e.auth.access_token&&localStorage.setItem("auth.access_token",String(e.auth.access_token)),e.auth.refresh_token&&localStorage.setItem("auth.refresh",String(e.auth.refresh_token)),localStorage.removeItem(i),!0)}])},96315,e=>{"use strict";let a=(0,e.i(56420).default)("mail",[["path",{d:"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",key:"132q7q"}],["rect",{x:"2",y:"4",width:"20",height:"16",rx:"2",key:"izxlao"}]]);e.s(["Mail",0,a],96315)},75387,e=>{"use strict";let a=(0,e.i(56420).default)("phone",[["path",{d:"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384",key:"9njp5v"}]]);e.s(["Phone",0,a],75387)},45868,e=>{"use strict";e.s(["APP_VERSION",0,"1.1.0"])},24439,e=>{"use strict";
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
}])},9584,e=>{"use strict";let a=(0,e.i(56420).default)("database",[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3",key:"msslwz"}],["path",{d:"M3 5V19A9 3 0 0 0 21 19V5",key:"1wlel7"}],["path",{d:"M3 12A9 3 0 0 0 21 12",key:"mv7ke4"}]]);e.s(["Database",0,a],9584)},80860,e=>{"use strict";let a=(0,e.i(56420).default)("eye-off",[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",key:"ct8e1f"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242",key:"151rxh"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",key:"13bj9a"}],["path",{d:"m2 2 20 20",key:"1ooewy"}]]);e.s(["EyeOff",0,a],80860)},40003,30554,e=>{"use strict";var a=e.i(43476),t=e.i(71645),s=e.i(54858);let r=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0xfc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x6ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];function i(e,a){return e>>>a|e<<32-a}let l=e=>new Promise(a=>setTimeout(a,e)),n=(0,t.forwardRef)(function({onChange:e},n){let[c,o]=(0,t.useState)(!1),[d,u]=(0,t.useState)(!1),[h,p]=(0,t.useState)("");async function x(e){let a=e.difficulty||16,t=0,s=Date.now();for(;Date.now()-s<2e4;){for(let s=0;s<2e3;s++,t++)if(function(e){let a=0;for(let t of e){let e=parseInt(t,16);if(0===e){a+=4;continue}e<2?a+=3:e<4?a+=2:e<8&&(a+=1);break}return a}(function(e){let a=[];for(let t=0;t<e.length;t++){let s=e.charCodeAt(t);s<128?a.push(s):s<2048?a.push(192|s>>6,128|63&s):s<55296||s>=57344?a.push(224|s>>12,128|s>>6&63,128|63&s):(t++,s=65536+((1023&s)<<10|1023&e.charCodeAt(t)),a.push(240|s>>18,128|s>>12&63,128|s>>6&63,128|63&s))}let t=8*a.length;for(a.push(128);a.length%64!=56;)a.push(0);for(let e=7;e>=0;e--)a.push((e<4?t>>>8*e:0)&255);let s=0x6a09e667,l=0xbb67ae85,n=0x3c6ef372,c=0xa54ff53a,o=0x510e527f,d=0x9b05688c,u=0x1f83d9ab,h=0x5be0cd19,p=Array(64);for(let e=0;e<a.length;e+=64){for(let t=0;t<16;t++)p[t]=a[e+4*t]<<24|a[e+4*t+1]<<16|a[e+4*t+2]<<8|a[e+4*t+3];for(let e=16;e<64;e++){let a=i(p[e-15],7)^i(p[e-15],18)^p[e-15]>>>3,t=i(p[e-2],17)^i(p[e-2],19)^p[e-2]>>>10;p[e]=p[e-16]+a+p[e-7]+t|0}let t=s,x=l,m=n,f=c,b=o,g=d,j=u,y=h;for(let e=0;e<64;e++){let a=y+(i(b,6)^i(b,11)^i(b,25))+(b&g^~b&j)+r[e]+p[e]|0,s=(i(t,2)^i(t,13)^i(t,22))+(t&x^t&m^x&m)|0;y=j,j=g,g=b,b=f+a|0,f=m,m=x,x=t,t=a+s|0}s=s+t|0,l=l+x|0,n=n+m|0,c=c+f|0,o=o+b|0,d=d+g|0,u=u+j|0,h=h+y|0}let x=e=>(e>>>0).toString(16).padStart(8,"0");return x(s)+x(l)+x(n)+x(c)+x(o)+x(d)+x(u)+x(h)}(`${e.prefix}:${t}`))>=a)return String(t);await l(0)}return null}async function m(){if(!d&&!c){o(!0),p("");try{let a=await s.api.get("/Authentication/captcha");if(a.data?.status!==1)return void p("Captcha gagal dimuat");let t=a.data.data,r=await x(t);if(!r)return void p("Verifikasi terlalu lama, coba lagi.");u(!0),e({captcha_id:t.id,captcha:r})}catch(e){p(function(e){if("object"==typeof e&&e&&"response"in e){let a=e.response;return a?.data?.message||""}return""}(e)||"Verifikasi gagal, coba lagi.")}finally{o(!1)}}}function f(){u(!1),p(""),e(null)}return(0,t.useImperativeHandle)(n,()=>({reset:f})),(0,a.jsxs)("div",{className:"rc-wrap",children:[(0,a.jsxs)("div",{className:`rc-box${d?" rc-done":""}`,children:[(0,a.jsx)("button",{type:"button",className:"rc-check",disabled:c,onClick:m,"aria-checked":d,role:"checkbox",children:d?(0,a.jsx)("span",{className:"rc-tick",children:"✓"}):c?(0,a.jsx)("span",{className:"rc-spin"}):(0,a.jsx)("span",{className:"rc-empty"})}),(0,a.jsx)("span",{className:"rc-label",children:d?"Terverifikasi":c?"Memverifikasi…":"I'm not a robot"}),(0,a.jsxs)("div",{className:"rc-brand",children:[(0,a.jsx)("img",{src:"/bdb-mark.svg",alt:"BDB",className:"rc-brand-mark"}),(0,a.jsxs)("div",{className:"rc-brand-text",children:["Captcha",(0,a.jsx)("br",{}),(0,a.jsx)("small",{children:"Privasi & Ketentuan"})]})]})]}),h&&!d&&(0,a.jsx)("div",{className:"rc-error rc-error-inline",children:h})]})});e.s(["default",0,n],40003);var c=e.i(72382),o=e.i(80860);e.s(["default",0,function({style:e,...s}){let[r,i]=(0,t.useState)(!1);return(0,a.jsxs)("div",{style:{position:"relative"},children:[(0,a.jsx)("input",{id:s.id||s.name||"login-password",name:s.name||"password",...s,type:r?"text":"password",style:{...e,paddingRight:"2.4rem"}}),(0,a.jsx)("button",{type:"button",onClick:()=>i(e=>!e),tabIndex:-1,"aria-label":r?"Sembunyikan password":"Lihat password",style:{position:"absolute",right:"0.6rem",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"#94a3b8",display:"flex",padding:0},children:r?(0,a.jsx)(o.EyeOff,{size:17}):(0,a.jsx)(c.Eye,{size:17})})]})}],30554)},89954,e=>{"use strict";var a=e.i(43476),t=e.i(71645),s=e.i(18566),r=e.i(26091);let i=(0,e.i(56420).default)("chart-column",[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16",key:"c24i48"}],["path",{d:"M18 17V9",key:"2bz60n"}],["path",{d:"M13 17V5",key:"1frdt8"}],["path",{d:"M8 17v-3",key:"17ska0"}]]);var l=e.i(9584),n=e.i(40003),c=e.i(30554),o=e.i(24439),d=e.i(54858),u=e.i(38036);e.s(["default",0,function(){let e=(0,s.useRouter)(),h=(0,t.useRef)(null),[p,x]=(0,t.useState)(""),[m,f]=(0,t.useState)(""),[b,g]=(0,t.useState)(null),[j,y]=(0,t.useState)(null),[k,v]=(0,t.useState)(!1),[passkeyLoading,setPasskeyLoading]=(0,t.useState)(!1),[showDisclaimer,setShowDisclaimer]=(0,t.useState)(!1);function N(e){return j?.[e]?.[0]||""}function S(){g(null),h.current?.reset()}function b64ToUint8Array(b64url){
if(!b64url)return new Uint8Array(0);
var pad="=".repeat((4-(b64url.length%4))%4);
var b64=(b64url+pad).replace(/\-/g,"+").replace(/_/g,"/");
var raw=window.atob(b64);
var arr=new Uint8Array(raw.length);
for(var i=0;i<raw.length;++i)arr[i]=raw.charCodeAt(i);
return arr;
}
function u8ToB64Url(buf){
if(!buf)return"";
var bytes=new Uint8Array(buf);
var bin="";
for(var i=0;i<bytes.byteLength;i++)bin+=String.fromCharCode(bytes[i]);
return window.btoa(bin).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"");
}
async function handlePasskeyLogin(){
if(typeof window==='undefined'||!window.PublicKeyCredential){
return void y({password:["Peramban atau perangkat Anda belum mendukung otentikasi biometrik WebAuthn."]});
}
setPasskeyLoading(!0);
y(null);
try{
var url="/Authentication/passkey/login-options"+(p?("?username="+encodeURIComponent(p.trim())):"");
var res=await d.api.get(url);
var opt=res.data?.data||res.data;
if(!opt||!opt.challenge)throw new Error("Gagal memuat opsi biometrik dari server.");
opt.challenge=b64ToUint8Array(opt.challenge);
if(opt.allowCredentials&&Array.isArray(opt.allowCredentials)){
opt.allowCredentials=opt.allowCredentials.map(function(c){
return Object.assign({},c,{id:b64ToUint8Array(c.id)});
});
}
var assertion=await navigator.credentials.get({publicKey:opt});
if(!assertion)throw new Error("Otentikasi biometrik dibatalkan.");
var authResponse={
id:assertion.id,
rawId:u8ToB64Url(assertion.rawId),
response:{
clientDataJSON:u8ToB64Url(assertion.response.clientDataJSON),
authenticatorData:u8ToB64Url(assertion.response.authenticatorData),
signature:u8ToB64Url(assertion.response.signature),
userHandle:assertion.response.userHandle?u8ToB64Url(assertion.response.userHandle):null
},
type:assertion.type,
clientExtensionResults:(assertion.getClientExtensionResults?assertion.getClientExtensionResults():{})
};
var verifyRes=(await d.api.post("/Authentication/passkey/login-verify",{
challenge:u8ToB64Url(opt.challenge),
authResponse:authResponse
})).data;
if(verifyRes?.status===1&&verifyRes?.data){
var authData=verifyRes.data;
localStorage.setItem("auth",JSON.stringify(authData));
try{await (0,u.fetchAndStoreUser)(authData);}catch(_e){};
e.replace("/cms/dashboard/main");
}else{
throw new Error(verifyRes?.message||"Verifikasi biometrik gagal.");
}
}catch(err){
if(err?.name==="NotAllowedError"){
y({password:["Verifikasi biometrik dibatalkan oleh pengguna atau waktu habis."]});
}else{
var errMsg=err.response?.data?.message||err.message||"Gagal masuk dengan biometrik.";
y({password:[errMsg]});
}
}finally{
setPasskeyLoading(!1);
}
}
async function _(a){if(a.preventDefault(),!b)return void y({captcha:['Selesaikan captcha "I\'m not a robot" terlebih dahulu']});v(!0),y(null);try{let a=(await d.api.post("/Authentication/login",{email:p,password:m,checked:!0,captcha:b.captcha,captcha_id:b.captcha_id})).data;if(a?.status===1){if(a.data?.requires_pin){sessionStorage.setItem("bdb_login",JSON.stringify({email:p,password:m,requires_totp:!0===a.data.requires_totp,has_email_otp:!0===a.data.has_email_otp,totp_secret:!0===a.data.totp_secret?"validation":"registration"})),e.replace("/pin");return}if(a.data?.requires_totp){sessionStorage.setItem("bdb_login",JSON.stringify({email:p,password:m,has_email_otp:!0===a.data.has_email_otp,totp_secret:!0===a.data.totp_secret?"validation":"registration"})),e.replace("/totp");return}if(a.data?.requires_otp){sessionStorage.setItem("bdb_login_otp",JSON.stringify({otp_id:a.data.otp_id,email:a.data.otp_email_masked||a.data.otp_email||p,email_polri_masked:a.data.email_polri_masked||null,email_sekunder_masked:a.data.email_sekunder_masked||null,expired_at:a.data.expired_at||null,cooldown_seconds:Number(a.data.cooldown_seconds||60)})),e.replace("/login-otp");return}localStorage.setItem("auth",JSON.stringify(a.data));try{await (0,u.fetchAndStoreUser)(a.data)}catch(_e){};e.replace("/cms/dashboard/main")}else a?.data?.maintenance?e.replace("/maintenance"):(y(a?.errors||{password:["Login gagal"]}),S())}catch(e){y(e.response?.data?.errors||{password:[e.response?.data?.message||"Login gagal"]}),S()}finally{v(!1)}}return(0,a.jsxs)("main",{className:"bdb-split",children:[(0,a.jsxs)("aside",{className:"bdb-split-brand",children:[(0,a.jsx)("div",{className:"bdb-brand-owner",children:(0,a.jsxs)("div",{className:"ot",children:[(0,a.jsx)("div",{className:"l",children:"BIRO PEMBINAAN OPERASIONAL"}),(0,a.jsx)("div",{className:"l",children:"BARESKRIM POLRI"})]})}),(0,a.jsxs)("div",{className:"bdb-split-brand-inner",children:[(0,a.jsx)("img",{src:"/bdb-mark.svg",alt:"BDB",className:"bdb-split-logo"}),(0,a.jsx)("h2",{className:"bdb-split-title",children:"BIG DATA BINOPS"}),(0,a.jsx)("div",{className:"bdb-split-accent"}),(0,a.jsx)("p",{className:"bdb-split-tag",children:"Console analitik & manajemen Laporan — satu pintu untuk data, rekap, dan integrasi."}),(0,a.jsxs)("ul",{className:"bdb-split-features",children:[(0,a.jsxs)("li",{children:[(0,a.jsx)("span",{className:"dot",children:(0,a.jsx)(r.FileText,{size:15})})," Manajemen Laporan terpadu"]}),(0,a.jsxs)("li",{children:[(0,a.jsx)("span",{className:"dot",children:(0,a.jsx)(i,{id:"fld-3jkbfmy5u6eqq-1",name:"field_3jkbfmy5u6eqq_1",size:15})})," Rekap & Anev "]}),(0,a.jsxs)("li",{children:[(0,a.jsx)("span",{className:"dot",children:(0,a.jsx)(l.Database,{size:15})})," Data Terintegrasi"]})]})]}),(0,a.jsx)("div",{className:"bdb-split-foot",children:"Sistem resmi — aktivitas dapat dicatat dan diaudit."})]}),(0,a.jsx)("section",{className:"bdb-split-form",children:(0,a.jsxs)("div",{className:"bdb-account-shell",children:[(0,a.jsx)("div",{className:"bdb-split-mobilebar",children:(0,a.jsxs)("div",{children:[(0,a.jsx)("div",{className:"t",children:"BIRO PEMBINAAN OPERASIONAL BARESKRIM POLRI"}),(0,a.jsx)("div",{className:"s",children:"BIG DATA BINOPS"})]})}),(0,a.jsxs)("header",{className:"bdb-form-heading",children:[(0,a.jsx)("h1",{children:"Masuk ke Akun"}),(0,a.jsx)("p",{children:"Gunakan akun yang sudah aktif atau sudah disetujui."})]}),(0,a.jsxs)("form",{className:"bdb-account-card",onSubmit:_,children:[(0,a.jsxs)("div",{className:"bdb-field",children:[(0,a.jsx)("label",{htmlFor:"email",children:"Username atau Email Dinas Polri"}),(0,a.jsx)("input",{id:"email",className:"bdb-input",type:"text",placeholder:"username atau nama@polri.go.id",autoComplete:"username",value:p,onChange:e=>x(e.target.value)}),N("email")&&(0,a.jsx)("small",{className:"bdb-error",children:N("email")})]}),(0,a.jsxs)("div",{className:"bdb-field",children:[(0,a.jsxs)("div",{className:"bdb-password-row",children:[(0,a.jsx)("label",{htmlFor:"password",children:"Password"}),(0,a.jsx)("button",{type:"button",onClick:()=>e.push("/forgot-password"),children:"Lupa password?"})]}),(0,a.jsx)(c.default,{id:"password",className:"bdb-input",placeholder:"Password",autoComplete:"current-password",value:m,onChange:e=>f(e.target.value)}),N("password")&&(0,a.jsx)("small",{className:"bdb-error",children:N("password")}),N("account")&&(0,a.jsx)("small",{className:"bdb-error",children:N("account")})]}),(0,a.jsxs)("div",{className:"bdb-field",children:[(0,a.jsx)("label",{children:"Verifikasi Keamanan"}),(0,a.jsx)(n.default,{ref:h,onChange:g}),N("captcha")&&(0,a.jsx)("small",{className:"bdb-error",children:N("captcha")})]}),(0,a.jsx)("button",{type:"submit",className:"bdb-primary-button",disabled:k,children:k?"Memproses…":"Masuk"}),(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.75rem",margin:"0.75rem 0 0.5rem"},children:[(0,a.jsx)("div",{style:{flex:1,height:"1px",background:"rgba(226,232,240,0.8)"}}),(0,a.jsx)("span",{style:{fontSize:"0.72rem",color:"#94a3b8",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.5px"},children:"atau"}),(0,a.jsx)("div",{style:{flex:1,height:"1px",background:"rgba(226,232,240,0.8)"}})]}),(0,a.jsxs)("button",{type:"button",onClick:handlePasskeyLogin,disabled:passkeyLoading||k,style:{display:"flex",alignItems:"center",justifyContent:"center",gap:"0.6rem",width:"100%",padding:"0.65rem 1rem",background:"#f8fafc",border:"1.5px solid #cbd5e1",borderRadius:"8px",color:"#0f172a",fontSize:"0.84rem",fontWeight:700,cursor:(passkeyLoading||k)?"not-allowed":"pointer",transition:"all 0.15s ease",boxShadow:"0 1px 2px rgba(0,0,0,0.05)"},children:[(0,a.jsx)("svg",{xmlns:"http://www.w3.org/2000/svg",width:18,height:18,viewBox:"0 0 24 24",fill:"none",stroke:"#b91c1c",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round",children:[(0,a.jsx)("path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}),(0,a.jsx)("path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}),(0,a.jsx)("path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}),(0,a.jsx)("path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}),(0,a.jsx)("path",{d:"M8 14s1.5 2 4 2 4-2 4-2"}),(0,a.jsx)("path",{d:"M9 9h.01"}),(0,a.jsx)("path",{d:"M15 9h.01"})]}),(0,a.jsx)("span",{children:passkeyLoading?"Memverifikasi Biometrik…":"Masuk dengan Biometrik / PIN / HP"})]})]}),(0,a.jsx)("p",{className:"bdb-warning",children:"Sistem ini hanya untuk penggunaan resmi. Aktivitas dapat dicatat dan diaudit."}),(0,a.jsx)("div",{style:{textAlign:"center",marginTop:"0.35rem"},children:(0,a.jsx)("button",{type:"button",onClick:()=>setShowDisclaimer(!0),style:{background:"none",border:"none",padding:0,color:"#b91c1c",fontSize:"0.75rem",fontWeight:700,cursor:"pointer",textDecoration:"underline"},children:"Baca Penafian & Kerahasiaan Data"})}),showDisclaimer&&(0,a.jsx)("div",{role:"dialog","aria-modal":"true",onClick:()=>setShowDisclaimer(!1),style:{position:"fixed",inset:0,zIndex:9999,background:"rgba(9,11,16,0.68)",backdropFilter:"blur(3px)",display:"flex",alignItems:"center",justifyContent:"center",padding:"1rem"},children:(0,a.jsxs)("div",{onClick:ev=>ev.stopPropagation(),style:{width:"min(540px,100%)",maxHeight:"86vh",overflowY:"auto",background:"#ffffff",color:"#0f172a",borderRadius:12,borderTop:"3px solid #b91c1c",boxShadow:"0 24px 60px rgba(0,0,0,0.35)",padding:"1.15rem 1.25rem",display:"grid",gap:"0.7rem",textAlign:"left"},children:[(0,a.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:"0.5rem",borderBottom:"1px solid #e2e8f0",paddingBottom:"0.55rem"},children:[(0,a.jsx)("strong",{style:{fontSize:"0.95rem",color:"#0f172a"},children:"Penafian Resmi (Disclaimer) — CAS Bareskrim Polri"}),(0,a.jsx)("button",{type:"button",onClick:()=>setShowDisclaimer(!1),style:{background:"none",border:"none",fontSize:"1.25rem",cursor:"pointer",color:"#64748b",lineHeight:1},children:"×"})]}),(0,a.jsxs)("div",{style:{display:"grid",gap:"0.5rem",fontSize:"0.78rem",lineHeight:1.5,color:"#334155"},children:[(0,a.jsxs)("p",{style:{margin:0},children:[(0,a.jsx)("strong",{children:"1. Sifat Data Terbatas: "}),"Data LP, pihak terlibat, barang bukti, dan peta kejahatan khusus untuk kepentingan operasional internal Reserse Polri — dilarang disebarluaskan kepada pihak tidak berwenang."]}),(0,a.jsxs)("p",{style:{margin:0},children:[(0,a.jsx)("strong",{children:"2. Validitas Data Sumber: "}),"CAS mengagregasi data dari DORS & input Satker; kekuatan pembuktian hukum tetap mengacu pada berkas penyidikan resmi di masing-masing Satker."]}),(0,a.jsxs)("p",{style:{margin:0},children:[(0,a.jsx)("strong",{children:"3. Penafian Coserse AI & Larangan Shadow AI: "}),"Jawaban Coserse AI adalah alat bantu analisis (decision support), dapat keliru, dan bukan produk hukum atau gelar perkara resmi. Dilarang menyalin atau mengunggah data LP, NIK, maupun berkas CAS ke layanan AI publik eksternal (shadow AI seperti ChatGPT/Gemini publik) — gunakan hanya Coserse AI internal (on-premise)."]}),(0,a.jsxs)("p",{style:{margin:0},children:[(0,a.jsx)("strong",{children:"4. Tanggung Jawab Akun & Perangkat: "}),"Pemegang akun bertanggung jawab penuh atas kerahasiaan sandi, 2FA, dan perangkat login. Pengelola tidak bertanggung jawab atas kebocoran akibat kelalaian pengguna (PC umum, phishing, software bajakan/infostealer, atau berbagi akun)."]}),(0,a.jsxs)("p",{style:{margin:0},children:[(0,a.jsx)("strong",{children:"5. Audit Permanen & Dasar Hukum: "}),"Seluruh akses, ekspor, dan watermark dinamis mencatat identitas personel, IP, perangkat, & waktu WIB serta tunduk pada kode etik Polri, UU PDP (UU No. 27/2022) jo. PP No. 33/2026, dan UU ITE. Dugaan kebocoran/insiden data wajib segera dilaporkan ke Admin CAS (maks. 3×24 jam)."]})]}),(0,a.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",marginTop:"0.2rem"},children:(0,a.jsx)("button",{type:"button",onClick:()=>setShowDisclaimer(!1),style:{padding:"0.48rem 1rem",borderRadius:8,border:"none",background:"#b91c1c",color:"#fff",fontWeight:700,fontSize:"0.8rem",cursor:"pointer"},children:"Saya Mengerti"})})]})}),(0,a.jsx)(o.default,{})]})})]})}],89954)}]);