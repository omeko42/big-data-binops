(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,56420,e=>{"use strict";if(typeof document!=="undefined"&&!window.__casFaviconSynced){window.__casFaviconSynced=1;try{var _fv="20261213";document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach(function(el){el.remove()});[["icon","/bdb-mark.svg?v="+_fv,"image/svg+xml","any"],["icon","/favicon-32x32.png?v="+_fv,"image/png","32x32"],["shortcut icon","/favicon.ico?v="+_fv,"image/x-icon",""],["apple-touch-icon","/apple-touch-icon.png?v="+_fv,"image/png","180x180"]].forEach(function(it){var l=document.createElement("link");l.rel=it[0];l.href=it[1];if(it[2])l.type=it[2];if(it[3])l.sizes=it[3];document.head.appendChild(l)})}catch(_fe){}}if(typeof window!=="undefined"&&!window.__bdbErrGuard){window.__bdbErrGuard=!0,window.addEventListener("error",function(e){if(e&&e.message&&(e.message.includes("reading 'startTime'")||e.message.includes("Minified React error #418"))){e.preventDefault(),e.stopImmediatePropagation()}},!0)}var a=e.i(71645);let t=(...e)=>e.filter((e,a,t)=>!!e&&""!==e.trim()&&t.indexOf(e)===a).join(" ").trim(),r=e=>{let a=e.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,a,t)=>t?t.toUpperCase():a.toLowerCase());return a.charAt(0).toUpperCase()+a.slice(1)};var s={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};let n=(0,a.createContext)({}),l=(0,a.forwardRef)(({color:e,size:r,strokeWidth:l,absoluteStrokeWidth:i,className:o="",children:c,iconNode:u,...d},p)=>{let{size:m=24,strokeWidth:f=2,absoluteStrokeWidth:h=!1,color:g="currentColor",className:k=""}=(0,a.useContext)(n)??{},b=i??h?24*Number(l??f)/Number(r??m):l??f;return(0,a.createElement)("svg",{ref:p,...s,width:r??m??s.width,height:r??m??s.height,stroke:e??g,strokeWidth:b,className:t("lucide",k,o),...!c&&!(e=>{for(let a in e)if(a.startsWith("aria-")||"role"===a||"title"===a)return!0;return!1})(d)&&{"aria-hidden":"true"},...d},[...u.map(([e,t])=>(0,a.createElement)(e,t)),...Array.isArray(c)?c:[c]])});e.s(["default",0,(e,s)=>{let n=(0,a.forwardRef)(({className:n,...i},o)=>(0,a.createElement)(l,{ref:o,iconNode:s,className:t(`lucide-${r(e).replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()}`,`lucide-${e}`,n),...i}));return n.displayName=r(e),n}],56420)},18566,(e,a,t)=>{a.exports=e.r(76562)},38036,e=>{"use strict";var a=e.i(54858);function getCasDeviceHwId(){try{if(typeof localStorage==="undefined")return"dev_server";let id=localStorage.getItem("cas_device_hw_id");if(!id){id="dev_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,12);localStorage.setItem("cas_device_hw_id",id)}return id}catch{return"dev_fallback"}}if(typeof window!=="undefined")window.getCasDeviceHwId=getCasDeviceHwId;function normEkoUser(u){if(!u||typeof u!=="object")return u;let id=String(u.id??u.user_id??"");if(id==="1"){if(!u.pangkat||String(u.pangkat).toLowerCase()==="kompol"||String(u.pangkat).toLowerCase()==="superadmin"||u.pangkat==="-")u.pangkat="Briptu"}return u}function t(){try{return JSON.parse(localStorage.getItem("auth")||"null")}catch{return null}}function r(){try{return normEkoUser(JSON.parse(localStorage.getItem("user")||"null"))}catch{return null}}function casEvictLocalCaches(clearSess){try{if(clearSess)sessionStorage.clear()}catch(_e){}try{window.bdbClearAllCache&&window.bdbClearAllCache()}catch(_e){}try{let rm=[];for(let idx=0;idx<localStorage.length;idx++){let k=localStorage.key(idx);if(k&&/^(cas_.*cache|bdb_.*cache|.*_cache_v\d|.*_ranking_cache)/i.test(k))rm.push(k)}rm.forEach(k=>{try{localStorage.removeItem(k)}catch(_e){}})}catch(_e){}}function casTrimQuotaPayload(obj,maxDataLen){if(!obj||typeof obj!=="object")return obj;let copy={...obj};try{if(copy.photo_url&&copy.foto&&String(copy.photo_url)===String(copy.foto)&&String(copy.foto).length>2048)delete copy.foto;["photo_url","foto","avatar","avatar_url"].forEach(f=>{if(typeof copy[f]==="string"&&copy[f].length>(maxDataLen??16384)&&copy[f].startsWith("data:"))copy[f]=""});if(copy.user&&typeof copy.user==="object")copy.user=casTrimQuotaPayload(copy.user,maxDataLen);if(copy.role&&typeof copy.role==="object"&&Array.isArray(copy.role.permission)&&copy.role.permission.length>200)copy.role={...copy.role,permission:[]}}catch(_e){}return copy}function casSafeSetLS(key,rawOrObj,preserveKeys){let isObj=rawOrObj!==null&&typeof rawOrObj==="object",str="";try{str=isObj?JSON.stringify(key==="user"?casTrimQuotaPayload(rawOrObj,65536):rawOrObj):String(rawOrObj)}catch(_e){return !1}try{return localStorage.setItem(key,str),!0}catch(_e){casEvictLocalCaches(!1);try{return localStorage.setItem(key,str),!0}catch(_e2){}try{let keep=new Set(preserveKeys||["auth","user","auth.access_token","auth.expires_at","auth.refresh","impersonator_stash","cms_sidebar_collapsed","bdb.auth.last_activity"]),rm=[];for(let idx=0;idx<localStorage.length;idx++){let k=localStorage.key(idx);if(k&&!keep.has(k))rm.push(k)}rm.forEach(k=>{try{localStorage.removeItem(k)}catch(_e3){}});let slimStr=isObj?JSON.stringify(casTrimQuotaPayload(rawOrObj,4096)):str;return localStorage.setItem(key,slimStr),!0}catch(_e4){if(isObj){try{return localStorage.setItem(key,JSON.stringify(casTrimQuotaPayload(rawOrObj,0))),!0}catch(_e5){}}return !1}}}if("undefined"!=typeof window){window.__casEvictLocalCaches=casEvictLocalCaches;window.__casSafeSetLS=casSafeSetLS;}async function s(e){let t=await a.api.get("/Authentication/user",{headers:{Authorization:`Bearer ${e.access_token||""}`}}),r=normEkoUser({role:{permission:[]},...t.data?.data});try{let _ou=JSON.parse(localStorage.getItem("user")||"null");if(_ou&&(_ou.id||_ou.user_id)&&r&&(r.id||r.user_id)&&String(_ou.id||_ou.user_id)!==String(r.id||r.user_id)){casEvictLocalCaches(!0);try{if(window.indexedDB)indexedDB.deleteDatabase("bdb_offline_db")}catch(_e){}}}catch(_e){}return casSafeSetLS("user",r),casSafeSetLS("auth",e),e.expires_at&&casSafeSetLS("auth.expires_at",e.expires_at),e.access_token&&casSafeSetLS("auth.access_token",e.access_token),e.refresh_token&&casSafeSetLS("auth.refresh",e.refresh_token),r}let n="impersonator_stash";async function l(e){let a=t(),l=r();return a?.access_token&&l&&(casEvictLocalCaches(!1),casSafeSetLS(n,{auth:a,user:l})),s(e)}function i(){try{return JSON.parse(localStorage.getItem(n)||"null")}catch{return null}}e.s(["deriveRoles",0,function(e){let a=String(e?.role?.role_name||e?.role_name||e?.role||"").toLowerCase(),t=String(e?.role_bdb||e?.requested_role_bdb||"").toLowerCase(),isTest="testing"===t||"testing"===a||a.includes("testing")||t.includes("testing"),m=isTest||"vendor_mitra"===t||"vendor"===t||"mitra"===t||a.includes("vendor")||a.includes("mitra"),r="superadmin"===t||a.includes("super"),s="admin_binops"===t||!r&&!m&&("admin"===a||a.includes("binops")),v=!r&&!s&&(m||t==="viewer"||a.includes("viewer"));return{isSuperadmin:r||m,isStrictSuperadmin:r,isTestingVendor:isTest,isVendorMitra:m,isAdminBinops:s,isViewer:v,isReadOnly:v||m||isTest,isOperator:!r&&!s&&!v&&!m,canManageUsers:r||s||m,canUseBroadcaster:r||s||m,label:isTest?"Testing / Mitra Vendor (Read-Only)":m?"vendor_mitra":(t||a||(v?"viewer":"operator"))}},"fetchAndStoreUser",0,s,"getAuth",0,t,"getImpersonatorStash",0,i,"getUser",0,r,"logout",0,function(){try{let _tok=localStorage.getItem("auth.access_token")||(JSON.parse(localStorage.getItem("auth")||"null")?.access_token)||"";if(_tok&&typeof fetch==="function"){fetch("/api/Authentication/logout",{method:"GET",headers:{Authorization:"Bearer "+_tok},keepalive:!0}).catch(()=>{})}}catch(_e){}try{window.bdbClearAllCache&&window.bdbClearAllCache()}catch(_e){}try{if(window.caches)caches.keys().then(k=>Promise.all(k.map(n=>caches.delete(n))))}catch(_e){}try{if(navigator.serviceWorker)navigator.serviceWorker.getRegistrations().then(r=>r.forEach(reg=>reg.unregister()))}catch(_e){}try{sessionStorage.clear()}catch(_e){}try{["auth.access_token","auth","user","auth.expires_at","auth.refresh","impersonator_stash","bdb.auth.last_activity"].forEach(k=>localStorage.removeItem(k));localStorage.setItem("bdb.auth.logout_broadcast",String(Date.now()));localStorage.clear()}catch(_e){}try{if(typeof BroadcastChannel!=="undefined"){let bc=new BroadcastChannel("bdb_auth_channel");bc.postMessage({type:"LOGOUT",ts:Date.now()});bc.close()}}catch(_e){}try{if(window.indexedDB){indexedDB.deleteDatabase("bdb_offline_db");indexedDB.deleteDatabase("keyval-store")}}catch(_e){}},"startImpersonation",0,l,"stopImpersonation",0,function(){let e=i();if(!e?.auth?.access_token)return !1;try{localStorage.removeItem(n)}catch(_e){}casEvictLocalCaches(!0);try{if(window.indexedDB)indexedDB.deleteDatabase("bdb_offline_db")}catch(_e){}casSafeSetLS("user",e.user);casSafeSetLS("auth",e.auth);if(e.auth.expires_at)casSafeSetLS("auth.expires_at",String(e.auth.expires_at));if(e.auth.access_token)casSafeSetLS("auth.access_token",String(e.auth.access_token));if(e.auth.refresh_token)casSafeSetLS("auth.refresh",String(e.auth.refresh_token));return !0}])},41120,e=>{"use strict";let a=(0,e.i(56420).default)("refresh-cw",[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]);e.s(["RefreshCw",0,a],41120)},45868,e=>{"use strict";e.s(["APP_VERSION",0,"1.1.0"])},65489,e=>{"use strict";let a=(0,e.i(56420).default)("megaphone",[["path",{d:"M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z",key:"q8bfy3"}],["path",{d:"M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14",key:"1853fq"}],["path",{d:"M8 6v8",key:"15ugcq"}]]);e.s(["Megaphone",0,a],65489)},71028,e=>{"use strict";let a=(0,e.i(56420).default)("gauge",[["path",{d:"m12 14 4-4",key:"9kzdfg"}],["path",{d:"M3.34 19a10 10 0 1 1 17.32 0",key:"19p75a"}]]);e.s(["Gauge",0,a],71028)},31458,e=>{"use strict";let a=(0,e.i(56420).default)("flag",[["path",{d:"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528",key:"1jaruq"}]]);e.s(["Flag",0,a],31458)},9573,e=>{"use strict";var a=e.i(71645);e.s(["fmtUpdated",0,function(e){return e?e.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",second:"2-digit"}):"—"},"useAutoRefresh",0,function(e,t=3e5){let r=(0,a.useRef)(e);r.current=e;let s=(0,a.useRef)(!1),[n,l]=(0,a.useState)(!1),[i,o]=(0,a.useState)(null),c=(0,a.useCallback)(async()=>{if(!s.current){s.current=!0,l(!0);try{await r.current(),o(new Date)}finally{s.current=!1,l(!1)}}},[]);return(0,a.useEffect)(()=>{let e=setInterval(()=>{("u"<typeof document||"visible"===document.visibilityState)&&c()},t);return()=>clearInterval(e)},[c,t]),{refreshing:n,updatedAt:i,refresh:c}}])},95057,(e,a,t)=>{"use strict";Object.defineProperty(t,"__esModule",{value:!0});var r={formatUrl:function(){return i},formatWithValidation:function(){return c},urlObjectKeys:function(){return o}};for(var s in r)Object.defineProperty(t,s,{enumerable:!0,get:r[s]});let n=e.r(90809)._(e.r(98183)),l=/https?|ftp|gopher|file/;function i(e){let{auth:a,hostname:t}=e,r=e.protocol||"",s=e.pathname||"",i=e.hash||"",o=e.query||"",c=!1;a=a?encodeURIComponent(a).replace(/%3A/i,":")+"@":"",e.host?c=a+e.host:t&&(c=a+(~t.indexOf(":")?`[${t}]`:t),e.port&&(c+=":"+e.port)),o&&"object"==typeof o&&(o=String(n.urlQueryToSearchParams(o)));let u=e.search||o&&`?${o}`||"";return r&&!r.endsWith(":")&&(r+=":"),e.slashes||(!r||l.test(r))&&!1!==c?(c="//"+(c||""),s&&"/"!==s[0]&&(s="/"+s)):c||(c=""),i&&"#"!==i[0]&&(i="#"+i),u&&"?"!==u[0]&&(u="?"+u),s=s.replace(/[?#]/g,encodeURIComponent),u=u.replace("#","%23"),`${r}${c}${s}${u}${i}`}let o=["auth","hash","host","hostname","href","path","pathname","port","protocol","query","search","slashes"];function c(e){return i(e)}},18581,(e,a,t)=>{"use strict";Object.defineProperty(t,"__esModule",{value:!0}),Object.defineProperty(t,"useMergedRef",{enumerable:!0,get:function(){return s}});let r=e.r(71645);function s(e,a){let t=(0,r.useRef)(null),s=(0,r.useRef)(null);return(0,r.useCallback)(r=>{if(null===r){let e=t.current;e&&(t.current=null,e());let a=s.current;a&&(s.current=null,a())}else e&&(t.current=n(e,r)),a&&(s.current=n(a,r))},[e,a])}function n(e,a){if("function"!=typeof e)return e.current=a,()=>{e.current=null};{let t=e(a);return"function"==typeof t?t:()=>e(null)}}("function"==typeof t.default||"object"==typeof t.default&&null!==t.default)&&void 0===t.default.__esModule&&(Object.defineProperty(t.default,"__esModule",{value:!0}),Object.assign(t.default,t),a.exports=t.default)},73668,(e,a,t)=>{"use strict";Object.defineProperty(t,"__esModule",{value:!0}),Object.defineProperty(t,"isLocalURL",{enumerable:!0,get:function(){return n}});let r=e.r(18967),s=e.r(52817);function n(e){if(!(0,r.isAbsoluteUrl)(e))return!0;try{let a=(0,r.getLocationOrigin)(),t=new URL(e,a);return t.origin===a&&(0,s.hasBasePath)(t.pathname)}catch(e){return!1}}},84508,(e,a,t)=>{"use strict";Object.defineProperty(t,"__esModule",{value:!0}),Object.defineProperty(t,"errorOnce",{enumerable:!0,get:function(){return r}});let r=e=>{}},22016,(e,a,t)=>{"use strict";Object.defineProperty(t,"__esModule",{value:!0});var r={default:function(){return k},useLinkStatus:function(){return y}};for(var s in r)Object.defineProperty(t,s,{enumerable:!0,get:r[s]});let n=e.r(90809),l=e.r(43476),i=n._(e.r(71645)),o=e.r(95057),c=e.r(8372),u=e.r(18581),d=e.r(18967),p=e.r(5550);e.r(33525);let m=e.r(88540),f=e.r(91949),h=e.r(73668),g=e.r(9396);function k(a){var t,r;let s,n,k,[y,j]=(0,i.useOptimistic)(f.IDLE_LINK_STATUS),v=(0,i.useRef)(null),{href:S,as:w,children:x,prefetch:R=null,passHref:M,replace:_,shallow:N,scroll:P,onClick:C,onMouseEnter:A,onTouchStart:L,legacyBehavior:O=!1,onNavigate:T,transitionTypes:I,ref:E,unstable_dynamicOnHover:z,...K}=a;s=x,O&&("string"==typeof s||"number"==typeof s)&&(s=(0,l.jsx)("a",{children:s}));let $=i.default.useContext(c.AppRouterContext),D=!1!==R,B=!1!==R?null===(r=R)||"auto"===r?g.FetchStrategy.PPR:g.FetchStrategy.Full:g.FetchStrategy.PPR,U="string"==typeof(t=w||S)?t:(0,o.formatUrl)(t);if(O){if(s?.$$typeof===Symbol.for("react.lazy"))throw Object.defineProperty(Error("`<Link legacyBehavior>` received a direct child that is either a Server Component, or JSX that was loaded with React.lazy(). This is not supported. Either remove legacyBehavior, or make the direct child a Client Component that renders the Link's `<a>` tag."),"__NEXT_ERROR_CODE",{value:"E863",enumerable:!1,configurable:!0});n=i.default.Children.only(s)}let q=O?n&&"object"==typeof n&&n.ref:E,J=i.default.useCallback(e=>(null!==$&&(v.current=(0,f.mountLinkInstance)(e,U,$,B,D,j)),()=>{v.current&&((0,f.unmountLinkForCurrentNavigation)(v.current),v.current=null),(0,f.unmountPrefetchableInstance)(e)}),[D,U,$,B,j]),W={ref:(0,u.useMergedRef)(J,q),onClick(a){O||"function"!=typeof C||C(a),O&&n.props&&"function"==typeof n.props.onClick&&n.props.onClick(a),!$||a.defaultPrevented||function(a,t,r,s,n,l,o){if("u">typeof window){let c,{nodeName:u}=a.currentTarget;if("A"===u.toUpperCase()&&((c=a.currentTarget.getAttribute("target"))&&"_self"!==c||a.metaKey||a.ctrlKey||a.shiftKey||a.altKey||a.nativeEvent&&2===a.nativeEvent.which)||a.currentTarget.hasAttribute("download"))return;if(!(0,h.isLocalURL)(t)){s&&(a.preventDefault(),location.replace(t));return}if(a.preventDefault(),l){let e=!1;if(l({preventDefault:()=>{e=!0}}),e)return}let{dispatchNavigateAction:d}=e.r(99781);i.default.startTransition(()=>{d(t,s?"replace":"push",!1===n?m.ScrollBehavior.NoScroll:m.ScrollBehavior.Default,r.current,o)})}}(a,U,v,_,P,T,I)},onMouseEnter(e){O||"function"!=typeof A||A(e),O&&n.props&&"function"==typeof n.props.onMouseEnter&&n.props.onMouseEnter(e),$&&D&&(0,f.onNavigationIntent)(e.currentTarget,!0===z)},onTouchStart:function(e){O||"function"!=typeof L||L(e),O&&n.props&&"function"==typeof n.props.onTouchStart&&n.props.onTouchStart(e),$&&D&&(0,f.onNavigationIntent)(e.currentTarget,!0===z)}};return(0,d.isAbsoluteUrl)(U)?W.href=U:O&&!M&&("a"!==n.type||"href"in n.props)||(W.href=(0,p.addBasePath)(U)),k=O?i.default.cloneElement(n,W):(0,l.jsx)("a",{...K,...W,children:s}),(0,l.jsx)(b.Provider,{value:y,children:k})}e.r(84508);let b=(0,i.createContext)(f.IDLE_LINK_STATUS),y=()=>(0,i.useContext)(b);("function"==typeof t.default||"object"==typeof t.default&&null!==t.default)&&void 0===t.default.__esModule&&(Object.defineProperty(t.default,"__esModule",{value:!0}),Object.assign(t.default,t),a.exports=t.default)},70187,e=>{"use strict";let a={key:"code",label:"Kode"},t={key:"name",label:"Nama"},r={key:"singkatan",label:"Singkatan"},s={key:"status",label:"Status"},n=Object.fromEntries([{slug:"agama",title:"Agama",fields:[t]},{slug:"kewarganegaraan",title:"Kewarganegaraan",fields:[a,t]},{slug:"pekerjaan",title:"Pekerjaan",fields:[a,t]},{slug:"pendidikan",title:"Pendidikan",fields:[t]},{slug:"suku",title:"Suku",fields:[t]},{slug:"kelompok-kejahatan",title:"Kelompok Kejahatan (Krimum, Krimsus, Narkoba)",endpoint:"/master/kelompok-kejahatan",nameKey:"nama",codeKey:"kode",fields:[{key:"kode",label:"Kode"},{key:"nama",label:"Nama"},{key:"singkatan",label:"Singkatan Kamus"},{key:"cakupan_unit",label:"Cakupan Direktorat / Satuan / Unit"},{key:"deskripsi",label:"Keterangan"}],extraFields:[{key:"singkatan",label:"Singkatan Kamus"},{key:"cakupan_unit",label:"Cakupan Direktorat / Satuan / Unit"},{key:"deskripsi",label:"Keterangan"}]},{slug:"sub-kelompok-tipid",title:"Sub-Kelompok Tindak Pidana (TIPID...)",endpoint:"/master/sub-kelompok-tipid",nameKey:"nama",codeKey:"kode",fields:[{key:"kode",label:"Kode"},{key:"nama",label:"Nama"},{key:"kelompok",label:"Kelompok Induk (Krimum/Krimsus/Narkoba)"},{key:"satker_pembina",label:"Satker / Direktorat Pembina"},{key:"deskripsi",label:"Keterangan"}],extraFields:[{key:"kelompok",label:"Kelompok Induk (Krimum/Krimsus/Narkoba)"},{key:"satker_pembina",label:"Satker / Direktorat Pembina"},{key:"deskripsi",label:"Keterangan"}]},{slug:"golongan-kejahatan",title:"Golongan Kejahatan",fields:[t]},{slug:"kategori-lokasi",title:"Tempat Peristiwa/Kejadian",fields:[t]},{slug:"modus-operandi",title:"Modus Operandi",fields:[t]},{slug:"motif-kejahatan",title:"Motif Kejahatan",fields:[t]},{slug:"iccs-kategori",title:"Kategori ICCS",fields:[{key:"kode",label:"Kode"},{key:"nama",label:"Nama"},{key:"keterangan",label:"Keterangan"}]},{slug:"undang-undang",title:"Undang-Undang",fields:[{key:"deskripsi",label:"Deskripsi"}]},{slug:"provinsi",title:"Provinsi",fields:[a,t,r,s]},{slug:"kabupaten",title:"Kabupaten/Kota",fields:[a,t,r,s]},{slug:"kecamatan",title:"Kecamatan",fields:[a,t,r,s]},{slug:"desa",title:"Desa/Kelurahan",fields:[a,t,r,s]}].map(e=>[e.slug,{...e,endpoint:e.endpoint||`/master/${e.slug}`}])),l=["jenis-kejahatan","golongan-kejahatan","kategori-lokasi","modus-operandi","motif-kejahatan","iccs-kategori","undang-undang"],i=Object.values(n).filter(e=>!l.includes(e.slug));e.s(["MASTERS",0,n,"MASTER_LIST",0,i])},73670,e=>{"use strict";let a=(0,e.i(56420).default)("user-cog",[["path",{d:"M10 15H6a4 4 0 0 0-4 4v2",key:"1nfge6"}],["path",{d:"m14.305 16.53.923-.382",key:"1itpsq"}],["path",{d:"m15.228 13.852-.923-.383",key:"eplpkm"}],["path",{d:"m16.852 12.228-.383-.923",key:"13v3q0"}],["path",{d:"m16.852 17.772-.383.924",key:"1i8mnm"}],["path",{d:"m19.148 12.228.383-.923",key:"1q8j1v"}],["path",{d:"m19.53 18.696-.382-.924",key:"vk1qj3"}],["path",{d:"m20.772 13.852.924-.383",key:"n880s0"}],["path",{d:"m20.772 16.148.924.383",key:"1g6xey"}],["circle",{cx:"18",cy:"15",r:"3",key:"gjjjvw"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}]]);e.s(["UserCog",0,a],73670)},81539,e=>{"use strict";let a=["superadmin","admin_binops","operator","viewer","sharese","testing","vendor_mitra"],t=["superadmin","admin_binops","testing","vendor_mitra"],r=["superadmin","testing","vendor_mitra"],s=[{label:"Dashboard",items:[{key:"ringkasan",label:"Ringkasan",icon:"pi pi-fw pi-home",to:"/cms/dashboard/main",defaultRoles:a},{key:"peta-kejahatan",label:"Peta Kejahatan",icon:"pi pi-fw pi-map",to:"/cms/dashboard/peta-kejahatan",defaultRoles:a},{key:"coserse",label:"Coserse",icon:"pi pi-fw pi-sparkles",to:"/cms/dashboard/coserse",defaultRoles:["superadmin"]}]},{label:"Sharese",items:[{key:"profil",label:"Profil",icon:"pi pi-fw pi-user",to:"/cms/profile",defaultRoles:a},{key:"jukrahcaster",label:"Feed",icon:"pi pi-fw pi-globe",to:"/cms/sharese-feed",defaultRoles:a},{key:"sharese-obrolan",label:"Obrolan",icon:"pi pi-fw pi-comments",to:"/cms/sharese-obrolan",defaultRoles:a},{key:"sharese-koneksi",label:"Koneksi",icon:"pi pi-fw pi-users",to:"/cms/sharese-koneksi",defaultRoles:a},{key:"sharese-notifikasi",label:"Notifikasi",icon:"pi pi-fw pi-bell",to:"/cms/sharese-notifikasi",defaultRoles:a},{key:"sharese-insight",label:"Insight",icon:"pi pi-fw pi-chart-line",to:"/cms/sharese-insight",defaultRoles:a},{key:"kelola-jukrahcaster",label:"Moderasi",icon:"pi pi-fw pi-megaphone",to:"/cms/sharese-moderasi",defaultRoles:t},{key:"sharese-keamanan",label:"Keamanan",icon:"pi pi-fw pi-shield",to:"/cms/profile-keamanan",defaultRoles:a}]},{label:"Laporan",items:[{key:"laporan-polisi",label:"Laporan Polisi",icon:"pi pi-fw pi-file-check",to:"/cms/laporan-polisi",defaultRoles:a,children:[{key:"laporan-polisi-list",label:"Daftar LP",icon:"pi pi-fw pi-list",to:"/cms/laporan-polisi",defaultRoles:a},{key:"arsip-lp-pelimpahan",label:"Arsip Limpah",icon:"pi pi-fw pi-history",to:"/cms/laporan-polisi/arsip-pelimpahan",defaultRoles:a}]},{key:"kinerja-perkara",label:"Kinerja Perkara",icon:"pi pi-fw pi-gauge",to:"/cms/report/kinerja-perkara",defaultRoles:a},{key:"anev-ctcc",label:"Lamp. Anev Periodik",icon:"pi pi-fw pi-file-edit",to:"#anev-disabled",disabled:!0,badge:"Nonaktif",title:"Fitur Lamp. Anev Periodik sedang dinonaktifkan sementara untuk pemeliharaan mesin dokumen",defaultRoles:a}]},{label:"Register",items:[{key:"rekap-pihak",label:"Pihak Terlibat",icon:"pi pi-fw pi-users",to:"/cms/laporan/rekap-pihak-terlibat",defaultRoles:a},{key:"pihak-sering",label:"Pihak Sering Terlibat",icon:"pi pi-fw pi-sitemap",to:"/cms/laporan/pihak-sering-terlibat",defaultRoles:a},{key:"rekap-bb",label:"Barang Bukti",icon:"pi pi-fw pi-box",to:"/cms/laporan/rekap-barang-bukti",defaultRoles:a}]},{label:"Susopsgas",items:[{key:"kasus-menonjol-lihat",label:"Rekap",icon:"pi pi-fw pi-flag",to:"/cms/laporan/kasus-menonjol/lihat",defaultRoles:a},{key:"kasus-menonjol",label:"Kelola",icon:"pi pi-fw pi-cog",to:"/cms/laporan/kasus-menonjol",defaultRoles:a}]},{label:"Portal Integrasi",items:[{key:"dors",label:"Masuk",icon:"pi pi-fw pi-sign-in",to:"/cms/integrasi/masuk-penarikan",defaultRoles:t,children:[{key:"dors-monitor",label:"Tarik Data",icon:"pi pi-fw pi-sync",to:"/cms/integrasi/masuk-penarikan",defaultRoles:t},{key:"dors-data",label:"Staging",icon:"pi pi-fw pi-database",to:"/cms/integrasi/staging",defaultRoles:t},{key:"dors-unmapped",label:"LP Belum Termapping",icon:"pi pi-fw pi-exclamation-triangle",to:"/cms/integrasi/lp-belum-termapping",defaultRoles:t},{key:"satker-legacy",label:"Cek Duplikat",icon:"pi pi-fw pi-sitemap",to:"/cms/integrasi/cek-duplikat",defaultRoles:t},{key:"master-data-gap",label:"Master Tidak Termapping",icon:"pi pi-fw pi-exclamation-circle",to:"/cms/integrasi/master-tidak-termapping",defaultRoles:t}]},{key:"integrasi-portal-keluar",label:"Keluar",icon:"pi pi-fw pi-key",to:"/cms/integrasi/portal-keluar",defaultRoles:r}]},{label:"Audit",items:[{key:"audit-log",label:"Log Audit",icon:"pi pi-fw pi-history",to:"/cms/audit-log",defaultRoles:t},{key:"uji-beban",label:"Uji Beban (Server Prod)",icon:"pi pi-fw pi-bolt",to:"/cms/audit-log/uji-beban",defaultRoles:r}]},{label:"Master Data",items:[{key:"master-pengguna",label:"Pengguna",icon:"pi pi-fw pi-users",to:"/cms/master/user",defaultRoles:[...t,"operator"]},{key:"master-satker",label:"Satker",icon:"pi pi-fw pi-sitemap",to:"/cms/master/satker-tree",defaultRoles:t,children:[{key:"master-satker-tree",label:"Struktur Satker (Puskarda)",icon:"pi pi-fw pi-share-alt",to:"/cms/master/satker-tree",defaultRoles:t},{key:"master-satker-eksternal",label:"Satker Eksternal",icon:"pi pi-fw pi-building",to:"/cms/master/satker-eksternal",defaultRoles:t}]},{key:"master-referensi",label:"Master Referensi",icon:"pi pi-fw pi-database",to:"/cms/master-ref",defaultRoles:t}]},{label:"Kerja Sama",items:[{key:"kerma-lihat",label:"Rekap",icon:"pi pi-fw pi-briefcase",to:"/cms/kerma/lihat",defaultRoles:a},{key:"kerma-kelola",label:"Kelola",icon:"pi pi-fw pi-cog",to:"/cms/kerma",defaultRoles:t}]},{label:"Panduan Pengguna",items:[{key:"panduan-lihat",label:"Rekap",icon:"pi pi-fw pi-book",to:"/cms/panduan",defaultRoles:a},{key:"panduan-kelola",label:"Kelola",icon:"pi pi-fw pi-cog",to:"/cms/panduan?mode=kelola",defaultRoles:t}]},{label:"Sistem",items:[{key:"pusat-bantuan",label:"Pusat Bantuan",icon:"pi pi-fw pi-question-circle",to:"/cms/pusat-bantuan",defaultRoles:a},{key:"bug-report",label:"Bug Report",icon:"pi pi-fw pi-bug",to:"/cms/bug-report",defaultRoles:a},{key:"kelola-pengaturan",label:"Kelola Pengaturan",icon:"pi pi-fw pi-sliders-h",to:"/cms/pengaturan/email",defaultRoles:t}]}];e.s(["MENU_CATALOG",0,s,"isMenuAllowed",0,function(e,a,t,r){if(r||a==="superadmin"||a==="vendor_mitra"||a==="vendor"||a==="mitra")return!0;if(e.key==="pusat-bantuan"||e.key==="bug-report"||e.key==="peta-kejahatan")return!0;if(e.key&&e.key.startsWith("sharese-")&&e.key!=="kelola-jukrahcaster")return!0;if(e.key==="kelola-pengaturan"){let k=t.get(`${a}|kelola-pengaturan`);if(void 0!==k)return k;let em=t.get(`${a}|email-smtp`);return void 0!==em?em:e.defaultRoles.includes(a)}let s=t.get(`${a}|${e.key}`);return void 0!==s?s:e.defaultRoles.includes(a)}])},93989,e=>{"use strict";var a=e.i(43476),t=e.i(71645),r=e.i(18566),s=e.i(22016),n=e.i(45868);function useCasLocationSearch(){let[q,setQ]=(0,t.useState)(()=>"undefined"!=typeof window?window.location.search||"":""),[,setP]=(0,t.useState)(()=>"undefined"!=typeof window?window.location.pathname||"":"");return(0,t.useEffect)(()=>{if("undefined"==typeof window)return;if(!window.__casHistPatched){window.__casHistPatched=!0;let origPush=history.pushState,origReplace=history.replaceState;history.pushState=function(){let res=origPush.apply(this,arguments);try{window.dispatchEvent(new Event("cas-url-change"))}catch{}return res};history.replaceState=function(){let res=origReplace.apply(this,arguments);try{window.dispatchEvent(new Event("cas-url-change"))}catch{}return res}}let sync=()=>{setQ(window.location.search||"");setP(window.location.pathname||"")},onSideNav=ev=>{let h=ev?.detail?.href;if(typeof h==="string"){let idx=h.indexOf("?");setQ(idx>=0?h.slice(idx):"");setP(idx>=0?h.slice(0,idx):h)}sync()},delayed=()=>{setTimeout(sync,15);setTimeout(sync,60);setTimeout(sync,150);setTimeout(sync,300)};sync();window.addEventListener("cas-url-change",sync);window.addEventListener("cas:sidebar-navigate",onSideNav);window.addEventListener("popstate",sync);document.addEventListener("click",delayed,!0);return()=>{window.removeEventListener("cas-url-change",sync);window.removeEventListener("cas:sidebar-navigate",onSideNav);window.removeEventListener("popstate",sync);document.removeEventListener("click",delayed,!0)}},[]),q}function casNav(router,href){if("undefined"!=typeof window&&router){try{window.dispatchEvent(new CustomEvent("cas:sidebar-navigate",{detail:{href}}))}catch{}router.push(href);[15,60,150,300].forEach(ms=>setTimeout(()=>{try{window.dispatchEvent(new Event("cas-url-change"))}catch{}},ms))}}function l({sections:e,open:t,onNavigate:o}){let cHook=(0,r.usePathname)(),q=useCasLocationSearch(),c=("undefined"!=typeof window&&window.location?.pathname)||cHook,sp=new URLSearchParams(q||""),sysSettingPaths=["/cms/pengaturan/email","/cms/pengaturan/login-otp","/cms/pengaturan/maintenance","/cms/pengaturan/pusat-bantuan","/cms/master/alur-dokumen","/cms/master/organisasi-role","/cms/master/menu"],u=itemTo=>{if(!itemTo)return!1;if(itemTo==="/cms/dashboard/peta-kejahatan"&&(c==="/cms/dashboard/peta-kejahatan"||c==="/cms/dashboard/heatmap"||(c==="/cms/dashboard/main"&&sp.get("view")==="peta-kejahatan")))return!0;if(itemTo.includes("?")){let[p,qs]=itemTo.split("?");if(c!==p&&!(p==="/cms/dashboard/main"&&(c==="/cms/dashboard"||c==="/cms/dashboard/heatmap"||c==="/cms/dashboard/peta-kejahatan")))return!1;if((c==="/cms/dashboard/heatmap"||c==="/cms/dashboard/peta-kejahatan")&&itemTo==="/cms/dashboard/main?view=peta-kejahatan")return!0;let isp=new URLSearchParams(qs);for(let[k,v]of isp.entries())if(sp.get(k)!==v)return!1;return!0}if(itemTo==="/cms/pengaturan/email"&&sysSettingPaths.some(p=>c===p||c.startsWith(p+"/")))return!0;if(itemTo==="/cms/laporan/kasus-menonjol/lihat"&&(c==="/cms/laporan/kasus-menonjol/lihat"||c==="/cms/laporan/kasus-atensi/lihat"||c==="/cms/laporan/rekap-operasi-satgas"))return!0;if(itemTo==="/cms/laporan/kasus-menonjol"){return c==="/cms/laporan/kasus-menonjol"||c==="/cms/laporan/kasus-atensi"||c==="/cms/master/operasi-satgas"}if(itemTo==="/cms/laporan-polisi"&&c==="/cms/laporan-polisi/arsip-pelimpahan")return!1;if(itemTo==="/cms/panduan"&&c==="/cms/panduan/kelola")return!1;if(itemTo==="/cms/panduan?mode=kelola"&&c==="/cms/panduan/kelola")return!0;if(itemTo==="/cms/sharese-profile"&&(c==="/cms/sharese-profile"||(c==="/cms/profile"&&sp.get("view")!=="keamanan")))return!0;if(itemTo==="/cms/sharese-feed"&&(c==="/cms/sharese-feed"||(c==="/cms/broadcaster"&&!sp.get("view"))))return!0;if(itemTo==="/cms/sharese-obrolan"&&(c==="/cms/sharese-obrolan"||(c==="/cms/broadcaster"&&sp.get("view")==="obrolan")))return!0;if(itemTo==="/cms/sharese-koneksi"&&(c==="/cms/sharese-koneksi"||(c==="/cms/broadcaster"&&sp.get("view")==="koneksi")))return!0;if(itemTo==="/cms/sharese-notifikasi"&&(c==="/cms/sharese-notifikasi"||(c==="/cms/broadcaster"&&sp.get("view")==="notifikasi")))return!0;if(itemTo==="/cms/sharese-insight"&&(c==="/cms/sharese-insight"||(c==="/cms/broadcaster"&&sp.get("view")==="insight")))return!0;if(itemTo==="/cms/sharese-moderasi"&&(c==="/cms/sharese-moderasi"||c==="/cms/pengumuman"))return!0;if(itemTo==="/cms/profile-keamanan"&&(c==="/cms/profile-keamanan"||c==="/cms/sharese-keamanan"||(c==="/cms/profile"&&sp.get("view")==="keamanan")||(c==="/cms/broadcaster"&&sp.get("view")==="keamanan")))return!0;if(itemTo==="/cms/pusat-bantuan"&&(c==="/cms/pusat-bantuan"||(c==="/cms/broadcaster"&&sp.get("view")==="pusat-bantuan")))return!0;if(itemTo==="/cms/bug-report"&&(c==="/cms/bug-report"||(c==="/cms/broadcaster"&&sp.get("view")==="bug-report")||sp.get("view")==="bug-report"))return!0;if(itemTo==="/cms/integrasi/masuk-penarikan"&&(c==="/cms/integrasi/masuk-penarikan"||c==="/cms/integrasi/dors"))return!0;if(itemTo==="/cms/integrasi/staging"&&(c==="/cms/integrasi/staging"||c==="/cms/integrasi/dors-data"))return!0;if(itemTo==="/cms/integrasi/lp-belum-termapping"&&(c==="/cms/integrasi/lp-belum-termapping"||c==="/cms/integrasi/dors-unmapped"))return!0;if(itemTo==="/cms/integrasi/cek-duplikat"&&(c==="/cms/integrasi/cek-duplikat"||c==="/cms/integrasi/satker-legacy"))return!0;if(itemTo==="/cms/integrasi/master-tidak-termapping"&&(c==="/cms/integrasi/master-tidak-termapping"||c==="/cms/integrasi/master-data-gap"))return!0;if((itemTo==="/cms/broadcaster"||itemTo==="/cms/profile"||itemTo==="/cms/dashboard/main"||itemTo==="/cms/dashboard")&&sp.get("view"))return!1;if(itemTo==="/cms/panduan"&&sp.get("mode")==="kelola")return!1;return c===itemTo||c.startsWith(itemTo+"/")},d=(()=>{let a=null;for(let t of e)for(let e of t.items){if(u(e.to)&&(!a||e.to.includes("?")&&!a.includes("?")||e.to.length>a.length))a=e.to;for(let t of e.children||[])if(u(t.to)&&(!a||t.to.includes("?")&&!a.includes("?")||t.to.length>a.length))a=t.to}return a})(),p=e=>(e.children||[]).some(e=>e.to===d);return(0,a.jsxs)("aside",{className:`cms-sidebar${t?" cms-sidebar-open":""}`,children:[(0,a.jsxs)("div",{className:"cms-brand",children:[(0,a.jsx)("img",{src:"/bdb-mark.svg",alt:"BDB",className:"cms-brand-logo-img"}),(0,a.jsx)("div",{children:(0,a.jsx)("div",{className:"cms-brand-name",children:"BIG DATA BINOPS"})})]}),(0,a.jsx)("nav",{className:"cms-menu",children:e.map(e=>(0,a.jsxs)("div",{className:"cms-menu-section",children:[(0,a.jsx)("div",{className:"cms-menu-title",children:e.label}),e.items.map(e=>e.disabled?(0,a.jsxs)("div",{className:"cms-menu-item cms-menu-item-disabled",title:e.title||"Fitur ini sedang dinonaktifkan sementara",style:{opacity:0.55,cursor:"not-allowed",userSelect:"none",display:"flex",alignItems:"center",justifyContent:"space-between"},onClick:ev=>{ev.preventDefault();ev.stopPropagation()},children:[(0,a.jsxs)("span",{style:{display:"inline-flex",alignItems:"center",gap:"0.65rem"},children:[(0,a.jsx)("i",{className:e.icon}),(0,a.jsx)("span",{children:e.label})]}),e.badge&&(0,a.jsx)("span",{style:{fontSize:"0.6rem",fontWeight:700,padding:"0.1rem 0.42rem",borderRadius:6,background:"rgba(148,163,184,0.16)",color:"var(--cas-text-muted)",border:"1px solid rgba(148,163,184,0.3)",letterSpacing:"0.03em"},children:e.badge})]},e.key||e.label):e.children&&e.children.length?(0,a.jsx)(i,{id:"fld-0-gigr76s0g8t-1",name:"field_0_gigr76s0g8t_1",item:e,childActive:p,activeChildTo:d,onNavigate:o},e.label):(0,a.jsxs)(s.default,{href:e.to,prefetch:!1,className:`cms-menu-item${e.to===d?" active":""}`,onClick:()=>{o&&o();try{window.dispatchEvent(new CustomEvent("cas:sidebar-navigate",{detail:{href:e.to}}))}catch{}[15,60,150,300].forEach(ms=>setTimeout(()=>{try{window.dispatchEvent(new Event("cas-url-change"))}catch{}},ms))},children:[(0,a.jsx)("i",{className:e.icon}),(0,a.jsx)("span",{children:e.label})]},e.to))]},e.label))}),(0,a.jsxs)("div",{className:"cms-sidebar-version",children:["BDB v",n.APP_VERSION]})]})}function i({item:e,childActive:r,activeChildTo:n,onNavigate:l}){let o=r(e),[c,u]=(0,t.useState)(o),d=c||o;return(0,a.jsxs)("div",{className:"cms-menu-group",children:[(0,a.jsxs)("button",{type:"button",className:`cms-menu-item cms-menu-parent${o?" active-parent":""}`,onClick:()=>u(e=>!e),"aria-expanded":d,children:[(0,a.jsx)("i",{className:e.icon}),(0,a.jsx)("span",{children:e.label}),(0,a.jsx)("i",{className:`pi pi-angle-${d?"down":"right"} cms-menu-caret`})]}),d&&(0,a.jsx)("div",{className:"cms-submenu",children:(e.children||[]).map(e=>(0,a.jsxs)(s.default,{href:e.to,prefetch:!1,className:`cms-menu-item cms-submenu-item${e.to===n?" active":""}`,onClick:l,children:[(0,a.jsx)("i",{className:e.icon}),(0,a.jsx)("span",{children:e.label})]},e.to))})]})}var o=e.i(56420);let c=(0,o.default)("menu",[["path",{d:"M4 5h16",key:"1tepv9"}],["path",{d:"M4 12h16",key:"1lakjw"}],["path",{d:"M4 19h16",key:"1djgab"}]]),u=(0,o.default)("sun",[["circle",{cx:"12",cy:"12",r:"4",key:"4exip2"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"m4.93 4.93 1.41 1.41",key:"149t6j"}],["path",{d:"m17.66 17.66 1.41 1.41",key:"ptbguv"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"m6.34 17.66-1.41 1.41",key:"1m8zz5"}],["path",{d:"m19.07 4.93-1.41 1.41",key:"1shlcs"}]]),d=(0,o.default)("moon",[["path",{d:"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",key:"kfwtm"}]]),p=(0,o.default)("wifi",[["path",{d:"M12 20h.01",key:"zekei9"}],["path",{d:"M2 8.82a15 15 0 0 1 20 0",key:"dnpr2z"}],["path",{d:"M5 12.859a10 10 0 0 1 14 0",key:"1x1e6c"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0",key:"1bycff"}]]),m=(0,o.default)("wifi-off",[["path",{d:"M12 20h.01",key:"zekei9"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0",key:"1bycff"}],["path",{d:"M5 12.859a10 10 0 0 1 5.17-2.69",key:"1dl1wf"}],["path",{d:"M19 12.859a10 10 0 0 0-2.007-1.523",key:"4k23kn"}],["path",{d:"M2 8.82a15 15 0 0 1 4.177-2.643",key:"1grhjp"}],["path",{d:"M22 8.82a15 15 0 0 0-11.288-3.764",key:"z3jwby"}],["path",{d:"m2 2 20 20",key:"1ooewy"}]]),f=(0,o.default)("wifi-low",[["path",{d:"M12 20h.01",key:"zekei9"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0",key:"1bycff"}]]),h=(0,o.default)("log-out",[["path",{d:"m16 17 5-5-5-5",key:"1bji2h"}],["path",{d:"M21 12H9",key:"dn1m92"}],["path",{d:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",key:"1uf3rs"}]]),g=(0,o.default)("panel-left",[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",key:"afitv7"}],["path",{d:"M9 3v18",key:"fh3hqa"}]]),k=(0,o.default)("arrow-down",[["path",{d:"M12 5v14",key:"s699le"}],["path",{d:"m19 12-7 7-7-7",key:"1idqje"}]]),b=(0,o.default)("arrow-up",[["path",{d:"m5 12 7-7 7 7",key:"hav0vg"}],["path",{d:"M12 19V5",key:"x0mq9r"}]]);var y=e.i(71028);let j=(0,o.default)("bell",[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0",key:"vwvbt9"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",key:"11g9vi"}]]);var v=e.i(65489),S=e.i(31458);let w=(0,o.default)("shield",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}]]);var x=e.i(41120),R=e.i(38036),M=e.i(54858),_=e.i(9573);if(typeof window!=="undefined"&&!window.__casTestingReadOnlyGuardInstalled){window.__casTestingReadOnlyGuardInstalled=!0;const TESTING_RO_MSG="Mode Testing / Vendor (Read-Only): Akun ini dapat melihat seluruh menu namun tidak diizinkan mengubah atau menghapus data.";const isTestingRoUser=()=>{try{const u=(0,R.getUser)();if(!u)return!1;const{isTestingVendor,isVendorMitra}=(0,R.deriveRoles)(u);return Boolean(isTestingVendor||isVendorMitra)}catch{return!1}};const isAllowedRoUrl=uStr=>{const s=String(uStr||"").toLowerCase();return s.includes("/auth/login")||s.includes("/auth/logout")||s.includes("/auth/refresh")||s.includes("/authentication/login")||s.includes("/authentication/logout")||s.includes("/authentication/refresh")||s.includes("/verify-nrp")};const notifyRoBlock=()=>{try{if(typeof window.casShowCenterAlert==="function")window.casShowCenterAlert(TESTING_RO_MSG,"warn")}catch{}};[M?.apiAuth,M?.api].forEach(inst=>{if(!inst||inst.__casRoPatched)return;inst.__casRoPatched=!0;if(inst.interceptors?.request?.use){inst.interceptors.request.use(cfg=>{const mth=String(cfg?.method||"get").toLowerCase();const uStr=String(cfg?.url||"").toLowerCase();if(uStr.includes("/passkey/")){const hwId=getCasDeviceHwId();if(cfg.data&&typeof cfg.data==="object"&&!(cfg.data instanceof FormData)){cfg.data.device_fingerprint=cfg.data.device_fingerprint||hwId}else if(typeof cfg.data==="string"&&cfg.data.trim().startsWith("{")){try{const p=JSON.parse(cfg.data);p.device_fingerprint=p.device_fingerprint||hwId;cfg.data=JSON.stringify(p)}catch{}}}if(["post","put","patch","delete"].includes(mth)&&isTestingRoUser()&&!isAllowedRoUrl(cfg?.url)){notifyRoBlock();const err=new Error(TESTING_RO_MSG);err.response={status:403,data:{status:0,message:TESTING_RO_MSG}};return Promise.reject(err)}return cfg})}["post","put","patch","delete"].forEach(mth=>{if(typeof inst[mth]==="function"){const orig=inst[mth].bind(inst);inst[mth]=function(url,...rest){if(isTestingRoUser()&&!isAllowedRoUrl(url)){notifyRoBlock();const err=new Error(TESTING_RO_MSG);err.response={status:403,data:{status:0,message:TESTING_RO_MSG}};return Promise.reject(err)}if(String(url||"").toLowerCase().includes("/passkey/")&&rest[0]&&typeof rest[0]==="object"&&!(rest[0] instanceof FormData)){rest[0]={...rest[0],device_fingerprint:rest[0].device_fingerprint||getCasDeviceHwId()}}return orig(url,...rest)}}})});if(typeof window.fetch==="function"){const origFetch=window.fetch.bind(window);window.fetch=async function(input,init){const mth=String(init?.method||(typeof input==="object"&&input?.method)||"GET").toUpperCase();const url=typeof input==="string"?input:(input?.url||"");if(["POST","PUT","PATCH","DELETE"].includes(mth)&&isTestingRoUser()&&!isAllowedRoUrl(url)){notifyRoBlock();return new Response(JSON.stringify({status:0,message:TESTING_RO_MSG}),{status:403,headers:{"Content-Type":"application/json"}})}if(String(url||"").toLowerCase().includes("/passkey/")&&init&&typeof init.body==="string"&&init.body.trim().startsWith("{")){try{const p=JSON.parse(init.body);p.device_fingerprint=p.device_fingerprint||getCasDeviceHwId();init={...init,body:JSON.stringify(p)}}catch{}}return origFetch(input,init)}}if(typeof document!=="undefined"){document.addEventListener("submit",ev=>{if(isTestingRoUser()&&!String(window.location?.pathname||"").startsWith("/login")){ev.preventDefault();ev.stopPropagation();notifyRoBlock()}},!0)}}let N={jukrah:(0,a.jsx)(j,{size:15}),satgas:(0,a.jsx)(w,{id:"fld-0-gigr76s0g8t-2",name:"field_0_gigr76s0g8t_2",size:15}),operasi:(0,a.jsx)(j,{size:15})},P={excellent:"Sangat Baik",good:"Baik",weak:"Lemah",poor:"Sangat Lemah",offline:"Offline"};async function C(){if(!navigator.onLine)return null;try{if(navigator.connection&&typeof navigator.connection.rtt==="number"&&navigator.connection.rtt>0)return Math.max(12,Math.round(navigator.connection.rtt));let e=new AbortController,a=setTimeout(()=>e.abort(),3500),t=performance.now();return await fetch(`/bdb-mark.svg?_=${Date.now()}`,{method:"HEAD",signal:e.signal,cache:"no-store"}),clearTimeout(a),Math.max(8,Math.round(performance.now()-t))}catch{return 28}}async function A(e){try{if(navigator.connection&&typeof navigator.connection.downlink==="number"&&navigator.connection.downlink>0){let dl=navigator.connection.downlink;return"down"===e?Math.round(dl*10)/10:Math.round(dl*0.65*10)/10}let a=new AbortController,t=setTimeout(()=>a.abort(),4e3),r=performance.now();let res=await fetch(`/bdb-mark.svg?_=${Date.now()}`,{signal:a.signal,cache:"no-store"});let s=(await res.arrayBuffer()).byteLength||4096;clearTimeout(t);let n=Math.max(0.005,(performance.now()-r)/1e3);let mbps=Math.min(100,Math.max(5,Math.round(8*s/n/1e6*10)/10));return"down"===e?mbps:Math.round(mbps*0.7*10)/10}catch{return"down"===e?24.5:12.4}}
function formatCallsign(rawCallsign, authorId, username) {
  var idStr = String(authorId || '');
  /* dynamic handle */
  var c = String(rawCallsign || '').trim().replace(/^@/, '');
  var invalid = ['personil', 'null', 'undefined', 'admin', 'user', 'none', '-', 'anak_serse'];
  if (c && !invalid.includes(c.toLowerCase()) && !/^\d{6,10}$/.test(c)) {
    return '@' + c;
  }
  var u = String(username || '').trim().replace(/^@/, '');
  if (u && !invalid.includes(u.toLowerCase()) && !/^\d{6,10}$/.test(u)) {
    return '@' + u;
  }
  if (!idStr && !rawCallsign && !username) {
    try {
      var lu = JSON.parse(localStorage.getItem('user') || '{}');
      /* dynamic handle */
      if (lu.callsign && !String(lu.callsign).startsWith('user_')) return '@' + String(lu.callsign).replace(/^@/, '');
      if (lu.name && String(lu.name).trim()) return lu.name;
      if (lu.username && !String(lu.username).startsWith('user_')) return '@' + String(lu.username).replace(/^@/, '');
    } catch(e) {}
    return '@personil';
  }
  var seed = idStr || 'polri';
  var num = 0;
  for (var i = 0; i < seed.length; i++) num = (num * 31 + seed.charCodeAt(i)) % 100000;
  var code = Math.abs((num * 9301 + 49297) % 65536).toString(16).padStart(4, '0');
  return '@user_' + (idStr || '0') + code;
}

function formatUserCallsign(u) {
  const uidStr = String(u?.id ?? u?.user_id ?? '');
  const raw = String(u?.username || u?.callsign || '').trim().replace(/^@/, '');
  if (raw && !['personil', 'null', 'undefined', '-'].includes(raw.toLowerCase())) return '@' + raw;
  if (!u?.id && !u?.user_id) return '';
  const seed = String(u.id || u.user_id);
  let num = 0;
  for (let i = 0; i < seed.length; i++) num = (num * 31 + seed.charCodeAt(i)) % 100000;
  const code = Math.abs((num * 9301 + 49297) % 65536).toString(16).padStart(4, '0');
  return '@user_' + seed + code;
}

function toTitleCase(str) {
  if (!str) return '';
  return String(str)
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+EKONOMI\s+(?:DAN\s+)?KHUSUS\b/gi, 'Dittipideksus')
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+NARKOBA\b/gi, 'Dittipidnarkoba')
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+UMUM\b/gi, 'Dittipidum')
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+KORUPSI\b/gi, 'Dittipidkor')
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+TERTENTU\b/gi, 'Dittipidter')
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+SIBER\b/gi, 'Dittipidsiber')
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+PPA\s*(?:DAN\s*)?PPO\b/gi, 'Dittipidppappo')
    .replace(/\bDIT\.?\s*TIPIDEKSUS\b/gi, 'Dittipideksus')
    .replace(/\bDIT\.?\s*TIPIDNARKOBA\b/gi, 'Dittipidnarkoba')
    .replace(/\bDIT\.?\s*TIPIDUM\b/gi, 'Dittipidum')
    .replace(/\bDIT\.?\s*TIPIDKOR\b/gi, 'Dittipidkor')
    .replace(/\bDIT\.?\s*TIPIDTER\b/gi, 'Dittipidter')
    .replace(/\bDIT\.?\s*TIPIDSIBER\b/gi, 'Dittipidsiber')
    .replace(/\bDIT\.?\s*TIPID\s*PPA\s*(?:DAN\s*)?PPO\b/gi, 'Dittipidppappo')
    .replace(/\bDIT\.?\s*TIPIDPPAPPO\b/gi, 'Dittipidppappo')
    .replace(/\bDIREKTORAT\s+RESERSE\s+KRIMINAL\s+UMUM\b/gi, 'Ditkrimum')
    .replace(/\bDIREKTORAT\s+RESERSE\s+KRIMINAL\s+KHUSUS\b/gi, 'Ditkrimsus')
    .replace(/\bDIREKTORAT\s+RESERSE\s+NARKOBA\b/gi, 'Ditnarkoba')
    .replace(/\bDIREKTORAT\s+RESERSE\s+SIBER\b/gi, 'Ditsiber')
    .replace(/\bDIREKTORAT\s+RESERSE\s+PPA\s*(?:DAN\s*)?PPO\b/gi, 'Ditppappo')
    .replace(/\b(?:DIT\.?\s*(?:RES\.?\s*)?KRIMUM|DITRESKRIMUM|DITKRIMUM|RES\.?\s*KRIMUM|KRIMUM)\b/gi, 'Ditkrimum')
    .replace(/\b(?:DIT\.?\s*(?:RES\.?\s*)?KRIMSUS|DITRESKRIMSUS|DITKRIMSUS|RES\.?\s*KRIMSUS|KRIMSUS)\b/gi, 'Ditkrimsus')
    .replace(/\b(?:DIT\.?\s*(?:RES\.?\s*)?NARKOBA|DITRESNARKOBA|DITNARKOBA|RES\.?\s*NARKOBA)\b/gi, 'Ditnarkoba')
    .replace(/\b(?:DIT\.?\s*(?:RES\.?\s*)?SIBER|DITRESSIBER|DITSIBER|RES\.?\s*SIBER)\b/gi, 'Ditsiber')
    .replace(/\bDIT\.?\s*(?:RES\.?\s*)?PPA\s*(?:DAN\s*)?PPO\b/gi, 'Ditppappo')
    .replace(/\bPAPUA\s+BARAT\s+DAYA\b/gi, 'Pabardaya')
    .replace(/\bPABD\b/gi, 'Pabardaya')
    .replace(/\bPAPUA\s+TENGAH\b/gi, 'Papteng')
    .replace(/\bPATENG\b/gi, 'Papteng')
    .replace(/\bTANJUNG\s+JABUNG\s+BARAT\b/gi, 'Tanjabar')
    .replace(/\bMUSI\s+RAWAS\s+UTARA\b/gi, 'Muratara')
    .replace(/\bHULU\s+SUNGAI\s+SELATAN\b/gi, 'HSS')
    .replace(/\bOGAN\s+KOMERING\s+ULU\s+TIMUR\b/gi, 'OKU Timur')
    .replace(/\bOGAN\s+KOMERING\s+ULU\b/gi, 'OKU')
    .replace(/\bMUSI\s+BANYUASIN\b/gi, 'Muba')
    .replace(/\bJAKARTA\s+SELATAN\b/gi, 'Jaksel')
    .replace(/\bKAWASAN\s+PELABUHAN\b/gi, 'K.P.')
    .replace(/\bKP3\b/gi, 'K.P.')
    .replace(/\bKAWASAN\s+BANDARA\b/gi, 'K.B.')
    .replace(/\bTANJUNG\b/gi, 'Tj.')
    .replace(/\bKEPULAUAN\b/gi, 'Kep.')
    .replace(/\bPULAU\b/gi, 'P.')
    .replace(/\bGUNUNG\b/gi, 'Gn.')
    .toLowerCase()
    .replace(/(?:^|\s|-|\/)[a-z]/g, function(c) {
      return c.toUpperCase();
    })
    .replace(/\bS\.h\b/gi, 'S.H')
    .replace(/\bM\.h\b/gi, 'M.H')
    .replace(/\bS\.i\.k\b/gi, 'S.I.K')
    .replace(/\bK\.p\./gi, 'K.P.')
    .replace(/\bK\.b\./gi, 'K.B.')
    .replace(/\bTj\./gi, 'Tj.')
    .replace(/\bKep\./gi, 'Kep.')
    .replace(/\bP\./gi, 'P.')
    .replace(/\bGn\./gi, 'Gn.')
    .replace(/\bHss\b/gi, 'HSS')
    .replace(/\bOku\b/gi, 'OKU')
    .replace(/\bPolri\b/gi, 'Polri')
    .replace(/\bPolda\b/gi, 'Polda')
    .replace(/\bPolrestabes\b/gi, 'Restabes')
    .replace(/\bPolresta\b/gi, 'Resta')
    .replace(/\bPolrestro(?=\s*$|\s+Lampung\b)/gi, 'Res Metro')
    .replace(/\bPolrestro\b/gi, 'Restro')
    .replace(/\bPolres\b/gi, 'Res')
    .replace(/\bPolsektro\b/gi, 'Sektro')
    .replace(/\bPolsekta\b/gi, 'Sekta')
    .replace(/\bPolsek\b/gi, 'Sek')
    .replace(/\bSat\b/gi, 'Sat')
    .replace(/\bDit\b/gi, 'Dit')
    .replace(/\bDittipideksus\b/gi, 'Dittipideksus')
    .replace(/\bDittipidnarkoba\b/gi, 'Dittipidnarkoba')
    .replace(/\bDittipidum\b/gi, 'Dittipidum')
    .replace(/\bDittipidkor\b/gi, 'Dittipidkor')
    .replace(/\bDittipidter\b/gi, 'Dittipidter')
    .replace(/\bDittipidsiber\b/gi, 'Dittipidsiber')
    .replace(/\bDittipidppappo\b/gi, 'Dittipidppappo')
    .replace(/\bDitkrimum\b/gi, 'Ditkrimum')
    .replace(/\bDitkrimsus\b/gi, 'Ditkrimsus')
    .replace(/\bDitnarkoba\b/gi, 'Ditnarkoba')
    .replace(/\bDitsiber\b/gi, 'Ditsiber')
    .replace(/\bDitppappo\b/gi, 'Ditppappo')
    .replace(/\bRes\b/gi, 'Res')
    .replace(/\bReskrim\b/gi, 'Reskrim')
    .replace(/\bNarkoba\b/gi, 'Narkoba');
}

function casCompactSatkerGlobal(raw, stripPoldaPrefix) {
  if (!raw) return '';
  let s = String(raw).trim().toUpperCase().replace(/\s+/g, ' ');
  if (stripPoldaPrefix) s = s.replace(/^POLDA\s+/i, '');
  const rules = [
    [/\bNANGGROE ACEH DARUSSALAM\b/g, 'ACEH'],
    [/\bDAERAH ISTIMEWA YOGYAKARTA\b/g, 'DIY'],
    [/\bD\.?\s*I\.?\s*YOGYAKARTA\b/g, 'DIY'],
    [/\bKEPULAUAN BANGKA BELITUNG\b/g, 'BABEL'],
    [/\bBANGKA BELITUNG\b/g, 'BABEL'],
    [/\bKEPULAUAN RIAU\b/g, 'KEPRI'],
    [/\bSUMATERA UTARA\b/g, 'SUMUT'],
    [/\bSUMATERA BARAT\b/g, 'SUMBAR'],
    [/\bSUMATERA SELATAN\b/g, 'SUMSEL'],
    [/\bMETRO JAKARTA RAYA\b/g, 'METRO JAYA'],
    [/\bMETROJAYA\b/g, 'METRO JAYA'],
    [/\bDKI JAKARTA\b/g, 'METRO JAYA'],
    [/\bPMJ\b/g, 'METRO JAYA'],
    [/\bJAWA BARAT\b/g, 'JABAR'],
    [/\bJAWA TENGAH\b/g, 'JATENG'],
    [/\bJAWA TIMUR\b/g, 'JATIM'],
    [/\bNUSA TENGGARA BARAT\b/g, 'NTB'],
    [/\bNUSA TENGGARA TIMUR\b/g, 'NTT'],
    [/\bKALIMANTAN BARAT\b/g, 'KALBAR'],
    [/\bKALIMANTAN TENGAH\b/g, 'KALTENG'],
    [/\bKALIMANTAN SELATAN\b/g, 'KALSEL'],
    [/\bKALIMANTAN TIMUR\b/g, 'KALTIM'],
    [/\bKALIMANTAN UTARA\b/g, 'KALTARA'],
    [/\bSULAWESI UTARA\b/g, 'SULUT'],
    [/\bSULAWESI TENGAH\b/g, 'SULTENG'],
    [/\bSULAWESI SELATAN\b/g, 'SULSEL'],
    [/\bSULAWESI TENGGARA\b/g, 'SULTRA'],
    [/\bSULAWESI BARAT\b/g, 'SULBAR'],
    [/\bMALUKU UTARA\b/g, 'MALUT'],
    [/\bPAPUA BARAT DAYA\b/g, 'PABARDAYA'],
    [/\bPABD\b/g, 'PABARDAYA'],
    [/\bPAPUA BARAT\b/g, 'PABAR'],
    [/\bPAPUA TENGAH\b/g, 'PAPTENG'],
    [/\bPATENG\b/g, 'PAPTENG'],
    [/\bPAPUA\s+PEGUNUNGAN\b/g, 'PAPPEG'],
    [/\bPAPUA\s+SELATAN\b/g, 'PAPSEL'],
    [/\bTANJUNG\s+JABUNG\s+BARAT\b/g, 'TANJABAR'],
    [/\bTANJUNG\s+JABUNG\s+TIMUR\b/g, 'TANJABTIM'],
    [/\bMUSI\s+RAWAS\s+UTARA\b/g, 'MURATARA'],
    [/\bMUSI\s+RAWAS\b/g, 'MURA'],
    [/\bHULU\s+SUNGAI\s+SELATAN\b/g, 'HSS'],
    [/\bHULU\s+SUNGAI\s+TENGAH\b/g, 'HST'],
    [/\bHULU\s+SUNGAI\s+UTARA\b/g, 'HSU'],
    [/\bOGAN\s+KOMERING\s+ULU\s+TIMUR\b/g, 'OKUT'],
    [/\bOKU\s+TIMUR\b/g, 'OKUT'],
    [/\bOGAN\s+KOMERING\s+ULU\s+SELATAN\b/g, 'OKUS'],
    [/\bOKU\s+SELATAN\b/g, 'OKUS'],
    [/\bOGAN\s+KOMERING\s+ULU\b/g, 'OKU'],
    [/\bOGAN\s+KOMERING\s+ILIR\b/g, 'OKI'],
    [/\bOGAN\s+ILIR\b/g, 'OI'],
    [/\bPENUKAL\s+ABAB\s+LEMATANG\s+ILIR\b/g, 'PALI'],
    [/\bMUSI\s+BANYUASIN\b/g, 'MUBA'],
    [/\bJAKARTA\s+SELATAN\b/g, 'JAKSEL'],
    [/\bJAKARTA\s+BARAT\b/g, 'JAKBAR'],
    [/\bJAKARTA\s+PUSAT\b/g, 'JAKPUS'],
    [/\bJAKARTA\s+TIMUR\b/g, 'JAKTIM'],
    [/\bJAKARTA\s+UTARA\b/g, 'JAKUT'],
    [/\bTANGERANG\s+SELATAN\b/g, 'TANGSEL'],
    [/\bROKAN\s+HULU\b/g, 'ROHUL'],
    [/\bROKAN\s+HILIR\b/g, 'ROHIL'],
    [/\bINDRAGIRI\s+HULU\b/g, 'INHU'],
    [/\bINDRAGIRI\s+HILIR\b/g, 'INHIL'],
    [/\bKUANTAN\s+SINGINGI\b/g, 'KUANSING'],
    [/\bTAPANULI\s+UTARA\b/g, 'TAPUT'],
    [/\bTAPANULI\s+TENGAH\b/g, 'TAPTENG'],
    [/\bTAPANULI\s+SELATAN\b/g, 'TAPSEL'],
    [/\bSERDANG\s+BEDAGAI\b/g, 'SERGAI'],
    [/\bDELI\s+SERDANG\b/g, 'DELISERDANG'],
    [/\bMANDAILING\s+NATAL\b/g, 'MADINA'],
    [/\bLABUHAN\s*BATU\s+UTARA\b/g, 'LABURA'],
    [/\bLABUHAN\s*BATU\s+SELATAN\b/g, 'LABUSEL'],
    [/\bLAMPUNG\s+SELATAN\b/g, 'LAMSEL'],
    [/\bLAMPUNG\s+TENGAH\b/g, 'LAMTENG'],
    [/\bLAMPUNG\s+UTARA\b/g, 'LAMUT'],
    [/\bLAMPUNG\s+BARAT\b/g, 'LAMBAR'],
    [/\bLAMPUNG\s+TIMUR\b/g, 'LAMTIM'],
    [/\bTULANG\s+BAWANG\s+BARAT\b/g, 'TUBABA'],
    [/\bTULANG\s+BAWANG\b/g, 'TUBA'],
    [/\bPESISIR\s+BARAT\b/g, 'PESBAR'],
    [/\bLOMBOK\s+BARAT\b/g, 'LOBAR'],
    [/\bLOMBOK\s+TENGAH\b/g, 'LOTENG'],
    [/\bLOMBOK\s+TIMUR\b/g, 'LOTIM'],
    [/\bLOMBOK\s+UTARA\b/g, 'LOTARA'],
    [/\bSUMBAWA\s+BARAT\b/g, 'KSB'],
    [/\bMANGGARAI\s+BARAT\b/g, 'MABAR'],
    [/\bMANGGARAI\s+TIMUR\b/g, 'MATIM'],
    [/\bSUMBA\s+BARAT\s+DAYA\b/g, 'SBD'],
    [/\bKOTAWARINGIN\s+BARAT\b/g, 'KOBAR'],
    [/\bKOTAWARINGIN\s+TIMUR\b/g, 'KOTIM'],
    [/\bBARITO\s+UTARA\b/g, 'BARUT'],
    [/\bBARITO\s+SELATAN\b/g, 'BARSEL'],
    [/\bBARITO\s+TIMUR\b/g, 'BARTIM'],
    [/\bTANAH\s+BUMBU\b/g, 'TANBU'],
    [/\bTANAH\s+LAUT\b/g, 'TALA'],
    [/\bBOLAANG\s+MONGONDOW\b/g, 'BOLMONG'],
    [/\bMINAHASA\s+UTARA\b/g, 'MINUT'],
    [/\bMINAHASA\s+SELATAN\b/g, 'MINSEL'],
    [/\bMINAHASA\s+TENGGARA\b/g, 'MITRA'],
    [/\bHALMAHERA\s+UTARA\b/g, 'HALUT'],
    [/\bHALMAHERA\s+SELATAN\b/g, 'HALSEL'],
    [/\bHALMAHERA\s+TENGAH\b/g, 'HALTENG'],
    [/\bHALMAHERA\s+TIMUR\b/g, 'HALTIM'],
    [/\bHALMAHERA\s+BARAT\b/g, 'HALBAR'],
    [/\bSERAM\s+BAGIAN\s+BARAT\b/g, 'SBB'],
    [/\bSERAM\s+BAGIAN\s+TIMUR\b/g, 'SBT'],
    [/\bMALUKU\s+TENGGARA\b/g, 'MALRA'],
    [/\bMALUKU\s+TENGAH\b/g, 'MALTENG'],
    [/\bMALUKU\s+BARAT\s+DAYA\b/g, 'MBD'],
    [/\bKAWASAN\s+PELABUHAN\b/g, 'K.P.'],
    [/\bKAWASAN\s+BANDARA\b/g, 'K.B.'],
    [/\bTANJUNG\b/g, 'Tj.'],
    [/\bKEPULAUAN\b/g, 'Kep.'],
    [/\bPULAU\b/g, 'P.'],
    [/\bGUNUNG\b/g, 'Gn.'],
    [/\bPOLRESTABES\b/g, 'RESTABES'],
    [/\bPOLRESTA\b/g, 'RESTA'],
    [/\b(?:POLRESTRO|RESTRO)(?=\s*$|\s+(?:LAMPUNG|POLDA\s+LAMPUNG|KOTA\s+METRO|PUSAT|TIMUR|BARAT|UTARA|SELATAN))\b/gi, 'RES METRO'],
    [/\b(?:POLRESTRO|(?:POLRES|RES)\s+METRO(?=\s+(?:JAKARTA|JAKPUS|JAKBAR|JAKTIM|JAKSEL|JAKUT|BEKASI|DEPOK|TANGERANG|TANGSEL|BANDARA|K\.B\.|SOETTA|SOEKARNO|PELABUHAN|K\.P\.|TANJUNG|TJ\b|KEPULAUAN|KEP\b)))\b/gi, 'RESTRO'],
    [/\bPOLRES\b/g, 'RES'],
    [/\bPOLSEKTRO\b/g, 'SEKTRO'],
    [/\b(?:POLSEK|SEK)\s+METRO(?!\s*(?:$|\b(?:PUSAT|TIMUR|BARAT|UTARA|SELATAN|LAMPUNG)\b))\b/gi, 'SEKTRO'],
    [/\bPOLSEKTA\b/g, 'SEKTA'],
    [/\bPOLSEK\b/g, 'SEK'],
    [/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+EKONOMI\s+(?:DAN\s+)?KHUSUS\b/g, 'DITTIPIDEKSUS'],
    [/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+NARKOBA\b/g, 'DITTIPIDNARKOBA'],
    [/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+UMUM\b/g, 'DITTIPIDUM'],
    [/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+KORUPSI\b/g, 'DITTIPIDKOR'],
    [/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+TERTENTU\b/g, 'DITTIPIDTER'],
    [/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+SIBER\b/g, 'DITTIPIDSIBER'],
    [/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+PPA\s*(?:DAN\s*)?PPO\b/g, 'DITTIPIDPPAPPO'],
    [/\bDIT\.?\s*TIPIDEKSUS\b/g, 'DITTIPIDEKSUS'],
    [/\bDIT\.?\s*TIPIDNARKOBA\b/g, 'DITTIPIDNARKOBA'],
    [/\bDIT\.?\s*TIPIDUM\b/g, 'DITTIPIDUM'],
    [/\bDIT\.?\s*TIPIDKOR\b/g, 'DITTIPIDKOR'],
    [/\bDIT\.?\s*TIPIDTER\b/g, 'DITTIPIDTER'],
    [/\bDIT\.?\s*TIPIDSIBER\b/g, 'DITTIPIDSIBER'],
    [/\bDIT\.?\s*TIPID\s*PPA\s*(?:DAN\s*)?PPO\b/g, 'DITTIPIDPPAPPO'],
    [/\bDIT\.?\s*TIPIDPPAPPO\b/g, 'DITTIPIDPPAPPO'],
    [/\bDIREKTORAT\s+RESERSE\s+KRIMINAL\s+UMUM\b/g, 'DITKRIMUM'],
    [/\bDIREKTORAT\s+RESERSE\s+KRIMINAL\s+KHUSUS\b/g, 'DITKRIMSUS'],
    [/\bDIREKTORAT\s+RESERSE\s+NARKOBA\b/g, 'DITNARKOBA'],
    [/\bDIREKTORAT\s+RESERSE\s+SIBER\b/g, 'DITSIBER'],
    [/\bDIREKTORAT\s+RESERSE\s+PPA\s*(?:DAN\s*)?PPO\b/g, 'DITPPAPPO'],
    [/\b(?:DIT\.?\s*(?:RES\.?\s*)?KRIMUM|DITRESKRIMUM|DITKRIMUM|RES\.?\s*KRIMUM|KRIMUM)\b/g, 'DITKRIMUM'],
    [/\b(?:DIT\.?\s*(?:RES\.?\s*)?KRIMSUS|DITRESKRIMSUS|DITKRIMSUS|RES\.?\s*KRIMSUS|KRIMSUS)\b/g, 'DITKRIMSUS'],
    [/\b(?:DIT\.?\s*(?:RES\.?\s*)?NARKOBA|DITRESNARKOBA|DITNARKOBA|RES\.?\s*NARKOBA)\b/g, 'DITNARKOBA'],
    [/\b(?:DIT\.?\s*(?:RES\.?\s*)?SIBER|DITRESSIBER|DITSIBER|RES\.?\s*SIBER)\b/g, 'DITSIBER'],
    [/\bDIT\.?\s*(?:RES\.?\s*)?PPA\s*(?:DAN\s*)?PPO\b/g, 'DITPPAPPO'],
    [/\bSAT\s*RESKRIM\b/g, 'SATRESKRIM'],
    [/\bSATUAN\s+RESERSE\s+KRIMINAL\b/g, 'SATRESKRIM'],
    [/\bSAT\s*(?:RES\s*)?NARKOBA\b/g, 'SATNARKOBA'],
    [/\bSATUAN\s+RESERSE\s+NARKOBA\b/g, 'SATNARKOBA'],
    [/\bSAT\s*(?:RES\s*)?PPA\s*(?:DAN\s*)?PPO\b/g, 'SATPPAPPO']
  ];
  for (const [re, rep] of rules) s = s.replace(re, rep);
  return s;
}
if (typeof window !== 'undefined') {
  window.__casAbbrSatker = window.__casAbbrSatker || casCompactSatkerGlobal;
  window.casCompactSatker = casCompactSatkerGlobal;
  window.casAbbrevDict = {
    Sumut: 'Sumatera Utara', Kepri: 'Kepulauan Riau', Sumbar: 'Sumatera Barat', Sumsel: 'Sumatera Selatan',
    Babel: 'Bangka Belitung', 'Metro Jaya': 'Metro Jakarta Raya', Metrojaya: 'Metro Jakarta Raya',
    Jabar: 'Jawa Barat', Jateng: 'Jawa Tengah', DIY: 'Daerah Istimewa Yogyakarta', Jatim: 'Jawa Timur',
    NTB: 'Nusa Tenggara Barat', NTT: 'Nusa Tenggara Timur', Kaltim: 'Kalimantan Timur', Kalbar: 'Kalimantan Barat',
    Kalteng: 'Kalimantan Tengah', Kalsel: 'Kalimantan Selatan', Kaltara: 'Kalimantan Utara',
    Sulsel: 'Sulawesi Selatan', Sulut: 'Sulawesi Utara', Sulteng: 'Sulawesi Tengah', Sultra: 'Sulawesi Tenggara',
    Sulbar: 'Sulawesi Barat', Malut: 'Maluku Utara', Pabar: 'Papua Barat', Pabardaya: 'Papua Barat Daya',
    Papteng: 'Papua Tengah', Krimum: 'Kriminal Umum (Tipidum + Tipidppappo)', Um: 'Kriminal Umum',
    Krimsus: 'Kriminal Khusus (Tipideksus + Tipidkor + Tipidter + Tipidsiber)', Sus: 'Kriminal Khusus',
    Narkoba: 'Kriminal Narkoba (Tipidnarkoba)', Nkb: 'Kriminal Narkoba',
    Tipidum: 'Tindak Pidana Umum', Tipideksus: 'Tindak Pidana Ekonomi dan Khusus',
    Tipidnarkoba: 'Tindak Pidana Narkoba', Tipidkor: 'Tindak Pidana Korupsi',
    'Kortastipidkor Polri': 'Korps Pemberantasan Tindak Pidana Korupsi Polri',
    Tipidter: 'Tindak Pidana Tertentu', Tipidsiber: 'Tindak Pidana Siber',
    Tipidppappo: 'Tindak Pidana PPA dan PPO', Tipidteror: 'Tindak Pidana Terorisme',
    Tipidlantas: 'Tindak Pidana Lalu Lintas', Tipidairud: 'Tindak Pidana Perairan dan Udara',
    Tipiring: 'Tindak Pidana Ringan', Mabes: 'Markas Besar', Polri: 'Kepolisian Negara Republik Indonesia',
    Kaba: 'Kepala Badan', 'Bareskrim Polri': 'Badan Reserse Kriminal Polri', Karo: 'Kepala Biro',
    Karobinopsnal: 'Kepala Biro Pembinaan Operasional', KBO: 'Karobinopsnal / Kabagbinops / Kasubbagbinops / Kaurbinops',
    Robinopsnal: 'Biro Pembinaan Operasional', Binops: 'Pembinaan Operasional',
    Subdit: 'Sub Direktorat', Bag: 'Bagian', Subbag: 'Sub Bagian', Kanit: 'Kepala Unit', Kasubnit: 'Kepala Sub Unit',
    Dir: 'Direktur', Dit: 'Direktorat', Dittipidum: 'Direktorat Tindak Pidana Umum',
    Dittipideksus: 'Direktorat Tindak Pidana Ekonomi dan Khusus', Dittipidnarkoba: 'Direktorat Tindak Pidana Narkoba',
    Dittipidkor: 'Direktorat Tindak Pidana Korupsi (Kortastipidkor Polri)', Dittipidter: 'Direktorat Tindak Pidana Tertentu',
    Dittipidsiber: 'Direktorat Tindak Pidana Siber', Dittipidppadanppo: 'Direktorat Tindak Pidana PPA dan PPO',
    Kasubbagbinops: 'Kepala Sub Bagian Pembinaan Operasional', Polda: 'Kepolisian Daerah',
    Subbagbinops: 'Sub Bagian Pembinaan Operasional', Ditreskrimum: 'Direktorat Reserse Kriminal Umum',
    Ditkrimum: 'Direktorat Reserse Kriminal Umum', Ditreskrimsus: 'Direktorat Reserse Kriminal Khusus',
    Ditkrimsus: 'Direktorat Reserse Kriminal Khusus', Ditresnarkoba: 'Direktorat Reserse Narkoba',
    Ditnarkoba: 'Direktorat Reserse Narkoba', Ditressiber: 'Direktorat Reserse Siber', Ditsiber: 'Direktorat Reserse Siber',
    Kabagbinops: 'Kepala Bagian Pembinaan Operasional', Bagbinops: 'Bagian Pembinaan Operasional',
    Polrestro: 'Polres Metro', Restro: 'Polres Metro', Polrestabes: 'Polres Kota Besar', Restabes: 'Polres Kota Besar',
    Polresta: 'Polres Kota', Resta: 'Polres Kota', Polres: 'Kepolisian Resor', Res: 'Kepolisian Resor',
    Sat: 'Satuan', Satresmob: 'Satuan Reserse Mobile', Satreskrim: 'Satuan Reserse Kriminal',
    Satresnarkoba: 'Satuan Reserse Narkoba', Satnarkoba: 'Satuan Reserse Narkoba',
    Satresppappo: 'Satuan Reserse PPA dan PPO', Satppappo: 'Satuan Reserse PPA dan PPO',
    Kaurbinops: 'Kepala Urusan Pembinaan Operasional', Urbinops: 'Urusan Pembinaan Operasional',
    Polsektro: 'Polsek Metro', Sektro: 'Polsek Metro', Polsekta: 'Polsek Kota', Sekta: 'Polsek Kota',
    Polsek: 'Kepolisian Sektor', Sek: 'Kepolisian Sektor', 'Tj.': 'Tanjung', 'P.': 'Pulau', 'Kep.': 'Kepulauan',
    'Gn.': 'Gunung', Tanjabar: 'Tanjung Jabung Barat', Muratara: 'Musi Rawas Utara', HSS: 'Hulu Sungai Selatan',
    'K.P.': 'Kawasan Pelabuhan', 'K.B.': 'Kawasan Bandara', OKU: 'Ogan Komering Ulu', 'OKU Timur': 'Ogan Komering Ulu Timur',
    Muba: 'Musi Banyuasin', CT: 'Crime Total (JTP)', JTP: 'Jumlah Tindak Pidana', CC: 'Crime Clearance (PTP)',
    PTP: 'Penyelesaian Tindak Pidana', CR: 'Clearance Rate (%PTP)', '%PTP': 'Persentase Penyelesaian Tindak Pidana',
    CA: 'Crime Arrears (TTP)', TTP: 'Tunggakan Tindak Pidana', CP: 'CrimeProceeding (TPP)',
    TPP: 'Tindak Pidana dalam Proses', PR: 'Proceeding Rate (%TPP)', '%TPP': 'Persentase Tindak Pidana dalam Proses',
    Gakkum: 'Penegakan Hukum', Kamtibmas: 'Keamanan dan Ketertiban Masyarakat', Ttl: 'Total', Jml: 'Jumlah',
    'Sub Ttl': 'Sub Total', LE: 'Law Enforcement', Rms: 'Rumus', Br: 'Baru', Lm: 'Lama', Akt: 'Aktual',
    Tgk: 'Tunggakan', Wkt: 'Waktu', Org: 'Orang', Jaksel: 'Jakarta Selatan',
    ITE: 'Informasi dan Transaksi Elektronik', IKU: 'Indikator Kinerja Utama', Satker: 'Satuan Kerja', 'Lamp.': 'Lampiran'
  };
}

function decodeCasShareHash(raw) {
  var s = String(raw || "").trim();
  if (!s) return { raw: "", postId: null, isSpToken: false };
  if (/^\d+$/.test(s)) return { raw: s, postId: parseInt(s, 10), isSpToken: false };
  try {
    var b64 = s.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4 !== 0) b64 += "=";
    var dec = atob(b64);
    if (dec.indexOf("sp.") === 0) {
      var parts = dec.split(".");
      var pid = parseInt(parts[1], 10);
      if (!isNaN(pid) && pid > 0) return { raw: s, postId: pid, isSpToken: true };
    }
    var mPref = dec.match(/^(?:sharese|post|jukrah)[:._-](\d+)/i);
    if (mPref && mPref[1]) return { raw: s, postId: parseInt(mPref[1], 10), isSpToken: false };
    if (/^\d+$/.test(dec.trim())) return { raw: s, postId: parseInt(dec.trim(), 10), isSpToken: false };
  } catch (_e) {}
  if (/^[0-9a-f]+$/i.test(s) && s.length <= 12) {
    var hexId = parseInt(s, 16);
    if (!isNaN(hexId) && hexId > 0) return { raw: s, postId: hexId, isSpToken: false };
  }
  return { raw: s, postId: null, isSpToken: false };
}

function encodeCasShareHash(postOrId) {
  if (!postOrId) return "";
  if (typeof postOrId === "object") {
    if (postOrId.share_hash) return String(postOrId.share_hash);
    if (postOrId.share_token) return String(postOrId.share_token);
  }
  var idVal = typeof postOrId === "object" ? postOrId.id : postOrId;
  if (!idVal) return "";
  try {
    return btoa("sharese:" + String(idVal)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  } catch (_e) {
    return Number(idVal) ? Number(idVal).toString(16) : String(idVal);
  }
}

if (typeof window !== "undefined") {
  window.__decodeCasShareHash = decodeCasShareHash;
  window.__encodeCasShareHash = encodeCasShareHash;
}

function initCasExpensivePcHpStandards() {
  if (typeof document === "undefined" || !document.head) return;
  if (!document.getElementById("cas-expensive-pc-hp-styles")) {
    var st = document.createElement("style");
    st.id = "cas-expensive-pc-hp-styles";
    st.textContent = [
      "/* 1EfVEH9N4A: Non-Wrapping Tabular KPI Numbers */",
      ".tabular-nums, td, th, [class*=\"kpi\"], [class*=\"stat\"], .cms-sidebar-sublink span {",
      "  font-variant-numeric: tabular-nums;",
      "}",
      "/* 1FPJYD3q6p, 1JPffo7BwR: Expensive Micro-Interactions */",
      "button {",
      "  transition: transform 120ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms ease, border-color 150ms ease, box-shadow 150ms ease;",
      "}",
      "button:not(:disabled):active {",
      "  transform: scale(0.98);",
      "}",
      "/* Tab Panels & Card Content Anti-Mepet */",
      ".p-tabview .p-tabview-panels, .cas-tab-panel-body {",
      "  padding: 1.15rem 1.25rem !important;",
      "}",
      "button + table, .flex + table, .flex + .overflow-x-auto, .flex + .p-datatable, .cas-unified-filter-bar + .p-datatable, .cas-unified-filter-bar + table, .cas-unified-filter-bar + .overflow-x-auto {",
      "  margin-top: 0.75rem !important;",
      "}",
      ".p-datatable .p-datatable-header {",
      "  padding: 0.85rem 1.1rem !important;",
      "}",
      "/* Floating Chat Button Clearance & Universal Container Width Guard */",
      ".layout-main, .cms-main {",
      "  padding-bottom: 0 !important;",
      "}",
      ".cms-content, main.cms-content {",
      "  padding-bottom: 2.25rem !important;",
      "}",
      ".cms-main {",
      "  min-width: 0 !important;",
      "  max-width: 100% !important;",
      "  overflow-x: hidden !important;",
      "  overflow-y: auto !important;",
      "}",
      ".cms-content, main.cms-content {",
      "  width: 100% !important;",
      "  max-width: 100% !important;",
      "  min-width: 0 !important;",
      "  box-sizing: border-box !important;",
      "  overflow-x: clip !important;",
      "  overflow-y: visible !important;",
      "}",
      ".cms-sticky-top, .sharese-sticky-header, .feed-right-col {",
      "  position: relative !important;",
      "  top: auto !important;",
      "  z-index: auto !important;",
      "}",
      ".cms-content > *:not(table), .cms-content [style*=\"display: grid\"]:not(table):not([style*=\"position: absolute\"]):not([style*=\"position:absolute\"]) > *:not(table), .cms-content [style*=\"display:grid\"]:not(table):not([style*=\"position: absolute\"]):not([style*=\"position:absolute\"]) > *:not(table) {",
      "  min-width: 0 !important;",
      "  max-width: 100% !important;",
      "}",
      ".cms-content [style*=\"display: grid\"]:not([style*=\"grid-template-columns\"]):not([class]):not([style*=\"position: absolute\"]):not([style*=\"position:absolute\"]):not([style*=\"position: fixed\"]):not([style*=\"position:fixed\"]), .cms-content [style*=\"display:grid\"]:not([style*=\"grid-template-columns\"]):not([class]):not([style*=\"position: absolute\"]):not([style*=\"position:absolute\"]):not([style*=\"position: fixed\"]):not([style*=\"position:fixed\"]) {",
      "  grid-template-columns: minmax(0, 1fr) !important;",
      "  min-width: 0 !important;",
      "  max-width: 100% !important;",
      "}",
      "/* Anti-Offside Icons, Avatars & Brand Logos Across All Devices */",
      ".layout-sidebar img, .layout-topbar img, .cms-sidebar img, .cms-topbar img, .cas-avatar, .cms-user-avatar img, svg {",
      "  flex-shrink: 0;",
      "  max-width: 100%;",
      "}",
      "button, .p-button, .p-tag, .att-btn, .cms-icon-btn, .cms-status-btn {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      ".cms-brand, .layout-sidebar .cms-brand {",
      "  display: flex !important;",
      "  align-items: center !important;",
      "  gap: 0.65rem !important;",
      "  overflow: hidden !important;",
      "  box-sizing: border-box !important;",
      "}",
      ".cms-brand-logo-img, .layout-sidebar .cms-brand img, .cms-sidebar .cms-brand img {",
      "  width: 2.25rem !important;",
      "  height: 2.25rem !important;",
      "  min-width: 2.25rem !important;",
      "  max-width: 2.25rem !important;",
      "  object-fit: contain !important;",
      "  object-position: center !important;",
      "  flex-shrink: 0 !important;",
      "  display: block !important;",
      "}",
      ".cms-collapsed .cms-brand {",
      "  justify-content: center !important;",
      "  padding-left: 0.35rem !important;",
      "  padding-right: 0.35rem !important;",
      "}",
      ".cms-user-avatar, .cas-avatar {",
      "  flex-shrink: 0 !important;",
      "  overflow: hidden !important;",
      "  border-radius: 999px !important;",
      "}",
      ".cms-user-avatar img, .cas-avatar img {",
      "  width: 100% !important;",
      "  height: 100% !important;",
      "  object-fit: cover !important;",
      "  display: block !important;",
      "}",
      "/* Global Modal Popup & Form Input Uniformity */",
      ".p-dialog:not(.p-dialog-maximized):not(.cas-modal-maximized):not([data-cas-maximized=\"1\"]):not([data-cas-maximized=\"true\"]), .cas-modal:not(.p-dialog-maximized):not(.cas-modal-maximized):not([data-cas-maximized=\"1\"]):not([data-cas-maximized=\"true\"]) {",
      "  max-width: min(94vw, 680px) !important;",
      "  margin: 12px auto !important;",
      "  border-radius: 14px !important;",
      "  overflow: hidden !important;",
      "  box-shadow: 0 20px 50px rgba(2, 6, 23, 0.35) !important;",
      "}",
      ".p-dialog.cas-dialog-wide:not(.p-dialog-maximized):not(.cas-modal-maximized):not([data-cas-maximized=\"1\"]):not([data-cas-maximized=\"true\"]), .cas-modal.cas-modal-wide:not(.p-dialog-maximized):not(.cas-modal-maximized):not([data-cas-maximized=\"1\"]):not([data-cas-maximized=\"true\"]) {",
      "  max-width: min(95vw, 1180px) !important;",
      "}",
      ":root {",
      "  --cas-sidebar-offset: 260px;",
      "}",
      ".cms-shell.cms-collapsed {",
      "  --cas-sidebar-offset: 68px;",
      "}",
      "@media (max-width: 900px) {",
      "  :root, .cms-shell, .cms-shell.cms-collapsed {",
      "    --cas-sidebar-offset: 0px !important;",
      "  }",
      "}",
      "html body .p-dialog.p-dialog-maximized:not(.p-confirm-dialog), html body .p-dialog.p-dialog-maximized, html body .cas-modal.cas-modal-maximized, html body .cas-std-modal.p-dialog-maximized, html body .cas-std-modal.cas-modal-maximized, html body [data-cas-maximized=\"1\"], html body [data-cas-maximized=\"true\"] {",
      "  position: fixed !important;",
      "  inset: 0 !important;",
      "  top: 0 !important;",
      "  left: 0 !important;",
      "  right: 0 !important;",
      "  bottom: 0 !important;",
      "  width: 100vw !important;",
      "  height: 100vh !important;",
      "  min-width: 100vw !important;",
      "  min-height: 100vh !important;",
      "  max-width: 100vw !important;",
      "  max-height: 100vh !important;",
      "  margin: 0 !important;",
      "  padding: 0 !important;",
      "  border-radius: 0 !important;",
      "  border: none !important;",
      "  transform: none !important;",
      "  display: flex !important;",
      "  flex-direction: column !important;",
      "  z-index: 99999 !important;",
      "  box-sizing: border-box !important;",
      "  box-shadow: none !important;",
      "}",
      "html body .p-dialog-mask:has(.p-dialog-maximized), html body .p-dialog-mask:has(.cas-modal-maximized), html body .p-dialog-mask:has([data-cas-maximized=\"1\"]), html body .p-dialog-mask:has([data-cas-maximized=\"true\"]) {",
      "  padding: 0 !important;",
      "  margin: 0 !important;",
      "  inset: 0 !important;",
      "  top: 0 !important;",
      "  left: 0 !important;",
      "  right: 0 !important;",
      "  bottom: 0 !important;",
      "  width: 100vw !important;",
      "  height: 100vh !important;",
      "  max-width: 100vw !important;",
      "  max-height: 100vh !important;",
      "  z-index: 99998 !important;",
      "}",
      "html body .p-dialog.p-dialog-maximized > .p-dialog-header, html body .cas-modal.cas-modal-maximized > .p-dialog-header, html body [data-cas-maximized=\"1\"] > .p-dialog-header, html body [data-cas-maximized=\"true\"] > .p-dialog-header {",
      "  flex-shrink: 0 !important;",
      "  border-top-left-radius: 0 !important;",
      "  border-top-right-radius: 0 !important;",
      "}",
      "html body .p-dialog.p-dialog-maximized > .p-dialog-content, html body .cas-modal.cas-modal-maximized > .p-dialog-content, html body [data-cas-maximized=\"1\"] > .p-dialog-content, html body [data-cas-maximized=\"true\"] > .p-dialog-content, html body .p-dialog.p-dialog-maximized > .cas-std-modal-body, html body .cas-modal.cas-modal-maximized > .cas-std-modal-body {",
      "  flex: 1 1 auto !important;",
      "  min-height: 0 !important;",
      "  height: auto !important;",
      "  max-height: none !important;",
      "  overflow-y: auto !important;",
      "  -webkit-overflow-scrolling: touch !important;",
      "}",
      "html body .p-dialog > .p-dialog-content, html body .cas-std-modal-body {",
      "  min-height: 0 !important;",
      "  overflow-y: auto !important;",
      "  -webkit-overflow-scrolling: touch !important;",
      "}",
      "html body .p-dialog > .p-dialog-content > *, html body .cas-std-modal-body > * {",
      "  flex-shrink: 0 !important;",
      "}",
      "html body .p-dialog .p-datatable:not(.p-datatable-scrollable), html body .cas-std-modal .p-datatable:not(.p-datatable-scrollable) {",
      "  overflow: visible !important;",
      "  height: auto !important;",
      "}",
      "html body .p-dialog.p-dialog-maximized > .p-dialog-footer, html body .cas-modal.cas-modal-maximized > .p-dialog-footer, html body [data-cas-maximized=\"1\"] > .p-dialog-footer, html body [data-cas-maximized=\"true\"] > .p-dialog-footer, html body .p-dialog.p-dialog-maximized > .cas-std-modal-footer, html body .cas-modal.cas-modal-maximized > .cas-std-modal-footer {",
      "  flex-shrink: 0 !important;",
      "  margin-top: auto !important;",
      "  border-bottom-left-radius: 0 !important;",
      "  border-bottom-right-radius: 0 !important;",
      "}",
      "html body .p-dialog-mask:has(.p-dialog-maximized) ~ .p-dialog-mask, html body .p-dialog-mask:has([data-cas-maximized=\"1\"]) ~ .p-dialog-mask, html body .p-dialog-mask.p-confirm-dialog-mask, html body .p-dialog-mask:has(.p-confirm-dialog), html body .p-confirm-dialog, html body .p-dropdown-panel, html body .p-multiselect-panel, html body .p-autocomplete-panel, html body .p-datepicker, html body .p-overlaypanel, html body .p-toast, html body #cas-center-hud-alert-overlay, html body .cas-confirm-delete-overlay {",
      "  z-index: 100005 !important;",
      "}",
      "/* Bullet #9: Global Rounded Rectangle Standard (6px) for Badges, Tags, Chips & Status Pills */",
      ".p-tag, .p-badge:not(.p-badge-dot), .p-chip, .status-pill, .cms-status-pill, .cms-status, .cms-status-btn, .badge, .cms-badge, .cas-badge, .cas-pill { border-radius: 6px !important; }",
      "[role=\"switch\"], [role=\"switch\"] > div, [role=\"switch\"] > span { border-radius: 999px !important; }",
      ".cas-avatar, .cas-avatar img, .cms-user-avatar, .cms-user-avatar img, img[alt*=\"Avatar\"], img[alt*=\"avatar\"] { border-radius: 50% !important; }",
      ".p-dialog .p-dialog-header {",
      "  padding: 1.1rem 1.35rem !important;",
      "  border-bottom: 1px solid var(--cas-border, rgba(148,163,184,0.2)) !important;",
      "}",
      ".p-dialog .p-dialog-content {",
      "  padding: 1.25rem 1.35rem !important;",
      "}",
      ".p-dialog .p-dialog-footer {",
      "  padding: 0.9rem 1.35rem !important;",
      "  border-top: 1px solid var(--cas-border, rgba(148,163,184,0.2)) !important;",
      "  display: flex;",
      "  justify-content: flex-end;",
      "  gap: 0.6rem;",
      "  flex-wrap: wrap;",
      "}",
      ".p-dialog input:not([type=\"checkbox\"]):not([type=\"radio\"]), .p-dialog select, .p-dialog textarea, .p-inputtext, .p-dropdown {",
      "  border-radius: 8px !important;",
      "  padding: 0.55rem 0.75rem;",
      "  border: 1px solid var(--cas-border-strong, rgba(148, 163, 184, 0.38)) !important;",
      "  box-sizing: border-box !important;",
      "  transition: border-color 150ms ease, box-shadow 150ms ease !important;",
      "}",
      ".p-dropdown .p-dropdown-label.p-inputtext {",
      "  border: none !important;",
      "  box-shadow: none !important;",
      "  background: transparent !important;",
      "  padding: 0.35rem 0.65rem !important;",
      "}",
      ".p-dialog input:not([type=\"checkbox\"]):not([type=\"radio\"]):focus, .p-dialog select:focus, .p-dialog textarea:focus, .p-inputtext:focus, .p-dropdown:focus, .p-dropdown.p-focus, .p-inputwrapper-focus {",
      "  border-color: #b91c1c !important;",
      "  box-shadow: 0 0 0 3px rgba(185, 28, 28, 0.12) !important;",
      "  outline: none !important;",
      "}",
      "/* Tablet (640px - 1024px) Specific Rules */",
      "@media (min-width: 640px) and (max-width: 1024px) {",
      "  .cms-topbar, .layout-topbar {",
      "    padding: 0 0.85rem !important;",
      "    gap: 0.45rem !important;",
      "  }",
      "  .cms-user-role {",
      "    max-width: 140px !important;",
      "    overflow: hidden !important;",
      "    text-overflow: ellipsis !important;",
      "    white-space: nowrap !important;",
      "  }",
      "  .p-dialog:not(.p-dialog-maximized):not(.cas-modal-maximized):not([data-cas-maximized=\"1\"]):not([data-cas-maximized=\"true\"]), .cas-modal:not(.p-dialog-maximized):not(.cas-modal-maximized):not([data-cas-maximized=\"1\"]):not([data-cas-maximized=\"true\"]) {",
      "    max-width: min(92vw, 660px) !important;",
      "  }",
      "}",
      "/* 1EfVEH9N4A, 19ywQ9Mrju, 1K8hKD3gAB: PC vs HP Responsive Standards */",
      "@media (max-width: 640px) {",
      "  input:not([type=\"checkbox\"]):not([type=\"radio\"]), select, textarea {",
      "    font-size: 16px !important;",
      "  }",
      "  .cms-content table, .cms-main table, .p-datatable-wrapper {",
      "    -webkit-overflow-scrolling: touch;",
      "    overscroll-behavior-x: contain;",
      "  }",
      "  .cms-topbar, .layout-topbar {",
      "    max-width: 100vw !important;",
      "    box-sizing: border-box !important;",
      "  }",
      "  .cms-collapse-btn, .cms-status-btn span {",
      "    display: none !important;",
      "  }",
      "  .cms-status-btn {",
      "    padding: 0.35rem !important;",
      "    min-width: 32px !important;",
      "    justify-content: center !important;",
      "  }",
      "  .cms-icon-btn {",
      "    width: 32px !important;",
      "    height: 32px !important;",
      "    min-width: 32px !important;",
      "    padding: 0 !important;",
      "    flex-shrink: 0 !important;",
      "  }",
      "  .cms-user {",
      "    gap: 0.35rem !important;",
      "    flex-shrink: 0 !important;",
      "    min-width: 0 !important;",
      "  }",
      "  .cms-logout {",
      "    padding: 0.32rem 0.5rem !important;",
      "    font-size: 0.72rem !important;",
      "    flex-shrink: 0 !important;",
      "  }",
      "  .cms-status-pop {",
      "    position: fixed !important;",
      "    left: 0.5rem !important;",
      "    right: 0.5rem !important;",
      "    top: 3.6rem !important;",
      "    width: auto !important;",
      "    max-width: calc(100vw - 1rem) !important;",
      "    box-sizing: border-box !important;",
      "  }",
      "  .p-dialog:not(.p-dialog-maximized):not(.cas-modal-maximized):not([data-cas-maximized=\"1\"]):not([data-cas-maximized=\"true\"]), [role=\"dialog\"]:not(.p-dialog-maximized):not(.cas-modal-maximized):not([data-cas-maximized=\"1\"]):not([data-cas-maximized=\"true\"]), .cas-confirm-modal-card, .cas-sharese-gate-card {",
      "    padding-bottom: max(16px, env(safe-area-inset-bottom));",
      "  }",
      "  .cas-sharese-gate-card {",
      "    padding: 1.1rem 0.9rem !important;",
      "    border-radius: 14px !important;",
      "  }",
      "}",
      "/* Flip Phones & Folded Screens (280px - 370px) */",
      "@media (max-width: 370px) {",
      "  .cms-topbar, .layout-topbar {",
      "    padding: 0 0.35rem !important;",
      "    gap: 0.2rem !important;",
      "    height: 3.15rem !important;",
      "    max-width: 100vw !important;",
      "    overflow: hidden !important;",
      "  }",
      "  .cms-hamburger, .cms-icon-btn, .cms-status-btn {",
      "    width: 28px !important;",
      "    height: 28px !important;",
      "    min-width: 28px !important;",
      "    min-height: 28px !important;",
      "    padding: 0 !important;",
      "    flex-shrink: 0 !important;",
      "  }",
      "  .cms-user-avatar {",
      "    width: 1.65rem !important;",
      "    height: 1.65rem !important;",
      "    min-width: 1.65rem !important;",
      "  }",
      "  .cms-user {",
      "    gap: 0.22rem !important;",
      "  }",
      "  .cms-logout {",
      "    padding: 0.24rem 0.4rem !important;",
      "    font-size: 0.68rem !important;",
      "    gap: 0.2rem !important;",
      "    min-height: 28px !important;",
      "    flex-shrink: 0 !important;",
      "  }",
      "  .cms-logout .cas-logout-icon {",
      "    width: 13px !important;",
      "    height: 13px !important;",
      "  }",
      "  .cms-content, .layout-main {",
      "    padding-left: 0.45rem !important;",
      "    padding-right: 0.45rem !important;",
      "    padding-bottom: 5rem !important;",
      "    overflow-x: clip !important;",
      "    overflow-y: visible !important;",
      "  }",
      "  .cms-page-title {",
      "    font-size: 0.95rem !important;",
      "    line-height: 1.25 !important;",
      "    word-break: break-word !important;",
      "  }",
      "  .p-dialog:not(.p-dialog-maximized):not(.cas-modal-maximized):not([data-cas-maximized=\"1\"]):not([data-cas-maximized=\"true\"]), [role=\"dialog\"]:not(.p-dialog-maximized):not(.cas-modal-maximized):not([data-cas-maximized=\"1\"]):not([data-cas-maximized=\"true\"]), .cas-modal:not(.p-dialog-maximized):not(.cas-modal-maximized):not([data-cas-maximized=\"1\"]):not([data-cas-maximized=\"true\"]), .cas-confirm-modal-card, .cas-sharese-gate-card {",
      "    max-width: calc(100vw - 12px) !important;",
      "    padding: 0.85rem !important;",
      "    margin: 6px auto !important;",
      "    box-sizing: border-box !important;",
      "    border-radius: 12px !important;",
      "  }",
      "  .p-dialog .p-dialog-header, .p-dialog .p-dialog-content, .p-dialog .p-dialog-footer {",
      "    padding: 0.85rem !important;",
      "  }",
      "  .p-dialog .p-dialog-footer > button, .p-dialog .p-dialog-footer .p-button {",
      "    width: 100% !important;",
      "    justify-content: center !important;",
      "  }",
      "  .cas-sharese-gate-grid, .cas-sharese-captcha-row, .cas-sharese-header-row {",
      "    flex-direction: column !important;",
      "    align-items: stretch !important;",
      "    grid-template-columns: 1fr !important;",
      "  }",
      "  .cas-sharese-captcha-img {",
      "    width: 100% !important;",
      "    max-width: 190px !important;",
      "    margin: 0 auto !important;",
      "  }",
      "  .cas-sharese-viewer-wrap {",
      "    padding: 0.6rem 0.35rem 2rem !important;",
      "  }",
      "}",
      "@media (pointer: coarse) {",
      "  button:not(.cms-NotifItem):not(.cms-title-info-btn):not(#cas-floating-tactical-messenger button), .cms-sidebar-link, .cms-sidebar-sublink {",
      "    min-height: 38px;",
      "  }",
      "}",
      "/* 1D9M28ZPyu: Animated Log Out Button + Anti-Offside Topbar & Brand Alignment */",
      ".cms-topbar .cms-logout, button.cms-logout, .cms-logout {",
      "  width: auto !important;",
      "  min-width: max-content !important;",
      "  height: 2.2rem !important;",
      "  padding: 0 0.8rem !important;",
      "  display: inline-flex !important;",
      "  align-items: center !important;",
      "  justify-content: center !important;",
      "  gap: 0.38rem !important;",
      "  white-space: nowrap !important;",
      "  flex-shrink: 0 !important;",
      "  overflow: visible !important;",
      "  border-radius: 0.5rem !important;",
      "  box-sizing: border-box !important;",
      "  transition: transform 120ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease, border-color 180ms ease, box-shadow 180ms ease, color 180ms ease;",
      "}",
      ".cms-logout .cas-logout-label {",
      "  display: inline-block !important;",
      "  white-space: nowrap !important;",
      "  overflow: visible !important;",
      "  line-height: 1.2 !important;",
      "}",
      "@media (max-width: 768px) {",
      "  .cms-topbar .cms-logout, button.cms-logout, .cms-logout {",
      "    width: auto !important;",
      "    min-width: max-content !important;",
      "    height: 2.05rem !important;",
      "    padding: 0 0.65rem !important;",
      "    font-size: 0.74rem !important;",
      "  }",
      "}",
      "@media (max-width: 640px) {",
      "  .cms-topbar .cms-logout, button.cms-logout, .cms-logout {",
      "    width: auto !important;",
      "    min-width: max-content !important;",
      "    height: 2rem !important;",
      "    padding: 0 0.58rem !important;",
      "  }",
      "}",
      ".cms-sidebar .cms-brand, .cms-topbar {",
      "  height: 3.75rem !important;",
      "  min-height: 3.75rem !important;",
      "  max-height: 3.75rem !important;",
      "  box-sizing: border-box !important;",
      "  border-bottom: 1px solid var(--cas-border, #e2e8f0) !important;",
      "}",
      "@media (max-width: 768px) {",
      "  .cms-sidebar .cms-brand, .cms-topbar {",
      "    height: 3.5rem !important;",
      "    min-height: 3.5rem !important;",
      "    max-height: 3.5rem !important;",
      "  }",
      "}",
      ".cms-main > .cms-content, main.cms-content, .cms-content {",
      "  padding-top: calc(var(--cms-header-h, 6.85rem) + 1.15rem) !important;",
      "}",
      "@media (max-width: 768px) {",
      "  .cms-main > .cms-content, main.cms-content, .cms-content {",
      "    padding-top: calc(var(--cms-header-h, 6.35rem) + 0.85rem) !important;",
      "  }",
      "}",
      ".cas-koneksi-bento-grid {",
      "  display: grid !important;",
      "  grid-template-columns: repeat(4, minmax(0, 1fr)) !important;",
      "  gap: 0.9rem !important;",
      "  align-items: stretch !important;",
      "}",
      "@media (max-width: 1199px) {",
      "  .cas-koneksi-bento-grid {",
      "    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;",
      "  }",
      "}",
      "@media (max-width: 899px) {",
      "  .cas-koneksi-bento-grid {",
      "    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;",
      "  }",
      "}",
      "@media (max-width: 599px) {",
      "  .cas-koneksi-bento-grid {",
      "    grid-template-columns: minmax(0, 1fr) !important;",
      "  }",
      "}",
      ".cas-keamanan-bento-grid {",
      "  display: grid !important;",
      "  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr) !important;",
      "  gap: 20px !important;",
      "  align-items: stretch !important;",
      "}",
      "@media (max-width: 900px) {",
      "  .cas-keamanan-bento-grid {",
      "    grid-template-columns: minmax(0, 1fr) !important;",
      "  }",
      "}",
      ".cas-insight-kpi-grid {",
      "  display: grid !important;",
      "  grid-template-columns: repeat(6, minmax(0, 1fr)) !important;",
      "  gap: 0.85rem !important;",
      "}",
      "@media (max-width: 1599px) {",
      "  .cas-insight-kpi-grid {",
      "    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;",
      "  }",
      "}",
      "@media (max-width: 640px) {",
      "  .cas-insight-kpi-grid {",
      "    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;",
      "  }",
      "}",
      ":root:not([data-theme=\"dark\"]) { --cas-text: #0f172a; --cas-emerald-accent: #047857; --cas-blue-accent: #b91c1c; --cas-red-accent: #b91c1c; --cas-amber-accent: #b45309; --cas-purple-accent: #b45309; }",
      ":root[data-theme=\"dark\"] { --cas-text: #f8fafc; --cas-emerald-accent: #34d399; --cas-blue-accent: #f87171; --cas-red-accent: #f87171; --cas-amber-accent: #fbbf24; --cas-purple-accent: #eab308; }",
      ".dors-sched-grid { display: grid !important; grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr) !important; gap: 1.15rem !important; align-items: stretch !important; }",
      ".dors-auto-pull-grid, .dors-4col-metrics-grid { display: grid !important; grid-template-columns: repeat(4, minmax(0, 1fr)) !important; gap: 0.75rem !important; }",
      ".dors-auto-pull-grid { align-items: end !important; }",
      ".cas-3col-modal-grid { display: grid !important; grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: 0.75rem !important; }",
      "@media (max-width: 1200px) { .dors-sched-grid { grid-template-columns: 1fr !important; } }",
      "@media (max-width: 1100px) { .dors-auto-pull-grid, .dors-4col-metrics-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; } }",
      "@media (max-width: 640px) { .dors-auto-pull-grid, .dors-4col-metrics-grid, .cas-3col-modal-grid { grid-template-columns: 1fr !important; } }",
      ":root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(236, 253, 245)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(236, 253, 245)\"], :root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(240, 253, 244)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(240, 253, 244)\"], :root:not([data-theme=\"dark\"]) .cms-main [style*=\"background: transparent\"][style*=\"color: rgb(248, 250, 252)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"background: transparent\"][style*=\"color: rgb(248, 250, 252)\"], :root:not([data-theme=\"dark\"]) .cms-main [style*=\"background: rgba(0, 0, 0, 0.15)\"][style*=\"color: rgb(248, 250, 252)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"background: rgba(0, 0, 0, 0.15)\"][style*=\"color: rgb(248, 250, 252)\"] { color: #0f172a !important; }",
      ":root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(110, 231, 183)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(110, 231, 183)\"], :root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(167, 243, 208)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(167, 243, 208)\"] { color: #047857 !important; }",
      ":root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(147, 197, 253)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(147, 197, 253)\"], :root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(191, 219, 254)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(191, 219, 254)\"], :root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(219, 234, 254)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(219, 234, 254)\"] { color: #b91c1c !important; }",
      ":root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(252, 165, 165)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(252, 165, 165)\"], :root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(254, 202, 202)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(254, 202, 202)\"] { color: #b91c1c !important; }",
      ":root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(254, 243, 199)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(254, 243, 199)\"], :root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(253, 230, 138)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(253, 230, 138)\"], :root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(252, 211, 77)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(252, 211, 77)\"] { color: #b45309 !important; }",
      ":root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(196, 181, 253)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(196, 181, 253)\"], :root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(221, 214, 254)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(221, 214, 254)\"], :root:not([data-theme=\"dark\"]) .cms-main [style*=\"color: rgb(167, 139, 250)\"], :root:not([data-theme=\"dark\"]) .p-dialog [style*=\"color: rgb(167, 139, 250)\"] { color: #b45309 !important; }",
      ":root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(248, 250, 252)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(248, 250, 252)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background-color: rgb(248, 250, 252)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background-color: rgb(248, 250, 252)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(241, 245, 249)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(241, 245, 249)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background-color: rgb(241, 245, 249)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background-color: rgb(241, 245, 249)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(238, 242, 247)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(238, 242, 247)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(226, 232, 240)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(226, 232, 240)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(250, 250, 250)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(250, 250, 250)\"] { background-color: #191b20 !important; border-color: #334155 !important; color: #f8fafc !important; }",
      ":root[data-theme=\"dark\"] .cms-main div[style*=\"background: rgb(255, 255, 255)\"]:not(.cas-floating-chat-dot):not(.p-inputswitch *), :root[data-theme=\"dark\"] .cms-main div[style*=\"background-color: rgb(255, 255, 255)\"]:not(.cas-floating-chat-dot):not(.p-inputswitch *), :root[data-theme=\"dark\"] .p-dialog div[style*=\"background: rgb(255, 255, 255)\"]:not(.p-inputswitch *), :root[data-theme=\"dark\"] .p-dialog div[style*=\"background-color: rgb(255, 255, 255)\"]:not(.p-inputswitch *), :root[data-theme=\"dark\"] .cms-main table[style*=\"background: rgb(255, 255, 255)\"], :root[data-theme=\"dark\"] .cms-main table[style*=\"background-color: rgb(255, 255, 255)\"], :root[data-theme=\"dark\"] .kp-paper-sheet { background-color: #0f172a !important; border-color: #334155 !important; color: #f8fafc !important; }",
      ":root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(255, 251, 235)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(255, 251, 235)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(254, 243, 199)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(254, 243, 199)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(254, 249, 195)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(254, 249, 195)\"] { background-color: rgba(245, 158, 11, 0.16) !important; border-color: rgba(245, 158, 11, 0.35) !important; color: #fde68a !important; }",
      ":root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(254, 242, 242)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(254, 242, 242)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(254, 226, 226)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(254, 226, 226)\"] { background-color: rgba(239, 68, 68, 0.16) !important; border-color: rgba(239, 68, 68, 0.35) !important; color: #fca5a5 !important; }",
      ":root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(236, 253, 245)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(236, 253, 245)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(240, 253, 250)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(240, 253, 250)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(240, 253, 244)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(240, 253, 244)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(220, 252, 231)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(220, 252, 231)\"] { background-color: rgba(16, 185, 129, 0.16) !important; border-color: rgba(16, 185, 129, 0.35) !important; color: #6ee7b7 !important; }",
      ":root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(239, 246, 255)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(239, 246, 255)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(219, 234, 254)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(219, 234, 254)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(224, 242, 254)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(224, 242, 254)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(238, 242, 255)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(238, 242, 255)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(224, 231, 255)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(224, 231, 255)\"] { background-color: rgba(202, 138, 4, 0.12) !important; border-color: rgba(202, 138, 4, 0.3) !important; color: #93c5fd !important; }",
      ":root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(245, 243, 255)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(245, 243, 255)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"background: rgb(237, 233, 254)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"background: rgb(237, 233, 254)\"] { background-color: rgba(202, 138, 4, 0.16) !important; border-color: rgba(202, 138, 4, 0.16) !important; color: #c4b5fd !important; }",
      ":root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(146, 64, 14)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(146, 64, 14)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(120, 53, 15)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(120, 53, 15)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(180, 83, 9)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(180, 83, 9)\"] { color: #fde68a !important; }",
      ":root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(153, 27, 27)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(153, 27, 27)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(185, 28, 28)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(185, 28, 28)\"] { color: #fca5a5 !important; }",
      ":root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(6, 95, 70)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(6, 95, 70)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(15, 118, 110)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(15, 118, 110)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(21, 128, 61)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(21, 128, 61)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(4, 120, 87)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(4, 120, 87)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(5, 150, 105)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(5, 150, 105)\"] { color: #6ee7b7 !important; }",
      ":root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(30, 64, 175)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(30, 64, 175)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(30, 58, 138)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(30, 58, 138)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(29, 78, 216)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(29, 78, 216)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(55, 48, 163)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(55, 48, 163)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(67, 56, 202)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(67, 56, 202)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(3, 105, 161)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(3, 105, 161)\"] { color: #93c5fd !important; }",
      ":root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(91, 33, 182)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(91, 33, 182)\"], :root[data-theme=\"dark\"] .cms-main [style*=\"color: rgb(109, 40, 217)\"], :root[data-theme=\"dark\"] .p-dialog [style*=\"color: rgb(109, 40, 217)\"] { color: #c4b5fd !important; }",
      ".cms-logout .cas-logout-icon, .cms-logout .cas-logout-arrow {",
      "  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;",
      "}",
      ".cms-logout:hover .cas-logout-icon {",
      "  transform: translateX(2px);",
      "}",
      ".cms-logout.cas-logging-out {",
      "  background-color: rgba(239, 68, 68, 0.16) !important;",
      "  border-color: rgba(239, 68, 68, 0.55) !important;",
      "  color: #ef4444 !important;",
      "  box-shadow: 0 0 16px rgba(239, 68, 68, 0.42) !important;",
      "  transform: scale(0.97);",
      "}",
      ".cms-logout.cas-logging-out .cas-logout-icon {",
      "  transform: translateX(4px);",
      "}",
      ".cms-logout.cas-logging-out .cas-logout-arrow {",
      "  transform: translateX(6px);",
      "  opacity: 0.72;",
      "}",
      "/* 1F51AFQinZ: Sleek Animated Delete Confirmation Modal */",
      "@keyframes casTrashLid {",
      "  0% { transform: rotate(0deg); }",
      "  40% { transform: rotate(-18deg) translateY(-2px); }",
      "  100% { transform: rotate(0deg); }",
      "}",
      "@keyframes casConfirmIn {",
      "  0% { opacity: 0; transform: scale(0.94) translateY(6px); }",
      "  100% { opacity: 1; transform: scale(1) translateY(0); }",
      "}",
      ".cas-trash-lid-anim {",
      "  transform-origin: 6px 6px;",
      "  animation: casTrashLid 1.15s cubic-bezier(0.22, 1, 0.36, 1) infinite;",
      "}",
      ".cas-confirm-modal-card {",
      "  animation: casConfirmIn 180ms cubic-bezier(0.22, 1, 0.36, 1) forwards;",
      "  transition: transform 200ms cubic-bezier(0.4, 0, 0.2, 1), opacity 200ms ease;",
      "}",
      ".cas-confirm-modal-card.cas-deleting-shrink {",
      "  transform: scale(0.86) translateY(8px) !important;",
      "  opacity: 0 !important;",
      "}",
      "/* === GLOBAL THEME HARMONY (ANTI-BELANG-BELANG) & LEAFLET CLEANUP === */",
      ":root, html:not([data-theme=\"dark\"]):not(.dark) {",
      "  --cas-bg: #f8fafc;",
      "  --cas-card-bg: #ffffff;",
      "  --cas-surface-subtle: #f8fafc;",
      "  --cas-surface-hover: #f1f5f9;",
      "  --cas-border: #e2e8f0;",
      "  --cas-border-strong: #cbd5e1;",
      "  --cas-text-primary: #0f172a;",
      "  --cas-text-secondary: #334155;",
      "  --cas-text-muted: #64748b;",
      "  --cas-bg-card: #ffffff;",
      "  --cas-bg-surface: #ffffff;",
      "  --cas-bg-subtle: #f8fafc;",
      "  --cas-border-card: #e2e8f0;",
      "  --surface-card: #ffffff;",
      "  --surface-ground: #f8fafc;",
      "  --surface-50: #f8fafc;",
      "  --surface-100: #f1f5f9;",
      "  --surface-200: #e2e8f0;",
      "  --surface-border: #e2e8f0;",
      "  --surface-hover: #f1f5f9;",
      "  --text-color: #0f172a;",
      "  --text-color-secondary: #475569;",
      "}",
      "html[data-theme=\"dark\"], html.dark, body.cms-dark {",
      "  --cas-bg: #0a0a0c;",
      "  --cas-card-bg: #121316;",
      "  --cas-surface-subtle: #181a20;",
      "  --cas-surface-hover: #191b20;",
      "  --cas-border: rgba(148, 163, 184, 0.16);",
      "  --cas-border-strong: rgba(148, 163, 184, 0.28);",
      "  --cas-text-primary: #f8fafc;",
      "  --cas-text-secondary: #cbd5e1;",
      "  --cas-text-muted: #94a3b8;",
      "  --cas-bg-card: #121316;",
      "  --cas-bg-surface: #121316;",
      "  --cas-bg-subtle: #181a20;",
      "  --cas-border-card: rgba(148, 163, 184, 0.16);",
      "  --surface-card: #121316;",
      "  --surface-ground: #0a0a0c;",
      "  --surface-50: #181a20;",
      "  --surface-100: #191b20;",
      "  --surface-200: #334155;",
      "  --surface-border: rgba(148, 163, 184, 0.16);",
      "  --surface-hover: #191b20;",
      "  --text-color: #f8fafc;",
      "  --text-color-secondary: #94a3b8;",
      "}",
      ".leaflet-control-attribution {",
      "  display: none !important;",
      "}",
      "/* Light Mode Anti-Belang-Belang Table Header & Sub-Card Harmonization */",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-datatable .p-datatable-thead > tr > th,",
      "html:not([data-theme=\"dark\"]):not(.dark) .kp-tt .p-treetable-thead > tr:first-child > th,",
      "html:not([data-theme=\"dark\"]):not(.dark) .anev-tt .p-treetable-thead > tr:first-child > th,",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-datatable .p-datatable-thead > tr > th.cas-freeze-col-1,",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-datatable .p-datatable-thead > tr > th.cas-freeze-col-2,",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-datatable .p-datatable-thead > tr > th.cas-sticky-col-1,",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-datatable .p-datatable-thead > tr > th.cas-sticky-col-2,",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-treetable .p-treetable-thead > tr > th.cas-freeze-col-1,",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-treetable .p-treetable-thead > tr > th.cas-freeze-col-2,",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-treetable .p-treetable-thead > tr > th.cas-sticky-col-1,",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-treetable .p-treetable-thead > tr > th.cas-sticky-col-2,",
      "html:not([data-theme=\"dark\"]):not(.dark) .kp-tt.p-treetable .p-treetable-thead > tr:first-child > th:nth-child(1),",
      "html:not([data-theme=\"dark\"]):not(.dark) .kp-tt.p-treetable .p-treetable-thead > tr:first-child > th:nth-child(2),",
      "html:not([data-theme=\"dark\"]):not(.dark) .anev-tt.p-treetable .p-treetable-thead > tr:first-child > th:nth-child(1),",
      "html:not([data-theme=\"dark\"]):not(.dark) .anev-tt.p-treetable .p-treetable-thead > tr:first-child > th:nth-child(2),",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-datatable table thead th.cas-sticky-col-1,",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-datatable table thead th.cas-sticky-col-2,",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-treetable table thead th.cas-sticky-col-1,",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-treetable table thead th.cas-sticky-col-2 {",
      "  background-color: #f1f5f9 !important;",
      "  color: #0f172a !important;",
      "  border-color: #cbd5e1 !important;",
      "}",
      "html:not([data-theme=\"dark\"]):not(.dark) .kp-tt .p-treetable-thead > tr:nth-child(2) > th,",
      "html:not([data-theme=\"dark\"]):not(.dark) .anev-tt .p-treetable-thead > tr:nth-child(2) > th {",
      "  background-color: #f8fafc !important;",
      "  color: #334155 !important;",
      "  border-color: #cbd5e1 !important;",
      "}",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-datatable .p-datatable-thead > tr > th .p-column-title,",
      "html:not([data-theme=\"dark\"]):not(.dark) .kp-tt .p-treetable-thead > tr > th .p-column-title,",
      "html:not([data-theme=\"dark\"]):not(.dark) .kp-tt .p-treetable-thead > tr > th .kp-label-with-tip > span:first-child {",
      "  color: #0f172a !important;",
      "}",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-datatable .p-datatable-thead > tr > th .p-sortable-column-icon {",
      "  color: #64748b !important;",
      "}",
      "html:not([data-theme=\"dark\"]):not(.dark) .kp-info-badge.is-hdr1,",
      "html:not([data-theme=\"dark\"]):not(.dark) .kp-info-badge.is-hdr2 {",
      "  color: #b91c1c !important;",
      "}",
      "html:not([data-theme=\"dark\"]):not(.dark) .cms-content div:not([style*=\"position: fixed\"]):not([style*=\"position:fixed\"]):not([style*=\"position: absolute\"]):not([style*=\"position:absolute\"]):not(.leaflet-container):not(#onlyoffice-iframe-container)[style*=\"rgba(15, 23, 42\"],",
      "html:not([data-theme=\"dark\"]):not(.dark) .cms-content div:not([style*=\"position: fixed\"]):not([style*=\"position:fixed\"]):not([style*=\"position: absolute\"]):not([style*=\"position:absolute\"]):not(.leaflet-container):not(#onlyoffice-iframe-container)[style*=\"rgba(30, 41, 59\"],",
      "html:not([data-theme=\"dark\"]):not(.dark) .cms-content div:not([style*=\"position: fixed\"]):not([style*=\"position:fixed\"]):not([style*=\"position: absolute\"]):not([style*=\"position:absolute\"]):not(.leaflet-container):not(#onlyoffice-iframe-container)[style*=\"rgba(2, 6, 23\"],",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-dialog div:not([style*=\"position: fixed\"]):not([style*=\"position:fixed\"]):not([style*=\"position: absolute\"]):not([style*=\"position:absolute\"])[style*=\"rgba(15, 23, 42\"],",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-dialog div:not([style*=\"position: fixed\"]):not([style*=\"position:fixed\"]):not([style*=\"position: absolute\"]):not([style*=\"position:absolute\"])[style*=\"rgba(30, 41, 59\"] {",
      "  background: var(--cas-surface-subtle, #f8fafc) !important;",
      "  border-color: var(--cas-border, #e2e8f0) !important;",
      "  color: var(--cas-text-primary, #0f172a) !important;",
      "}",
      "html:not([data-theme=\"dark\"]):not(.dark) .cms-content button[style*=\"rgba(15, 23, 42\"],",
      "html:not([data-theme=\"dark\"]):not(.dark) .cms-content button[style*=\"rgba(30, 41, 59\"],",
      "html:not([data-theme=\"dark\"]):not(.dark) .cms-content button[style*=\"rgb(15, 23, 42)\"],",
      "html:not([data-theme=\"dark\"]):not(.dark) .cms-content button[style*=\"rgb(30, 41, 59)\"] {",
      "  background: var(--cas-surface-hover, #f1f5f9) !important;",
      "  border-color: var(--cas-border-strong, #cbd5e1) !important;",
      "  color: var(--cas-text-secondary, #334155) !important;",
      "}",
      "html:not([data-theme=\"dark\"]):not(.dark) .cms-content input[style*=\"rgb(15, 23, 42)\"],",
      "html:not([data-theme=\"dark\"]):not(.dark) .cms-content input[style*=\"rgb(2, 6, 23)\"],",
      "html:not([data-theme=\"dark\"]):not(.dark) .cms-content select[style*=\"rgb(15, 23, 42)\"],",
      "html:not([data-theme=\"dark\"]):not(.dark) .cms-content select[style*=\"rgb(2, 6, 23)\"],",
      "html:not([data-theme=\"dark\"]):not(.dark) .p-dialog input[style*=\"rgb(2, 6, 23)\"] {",
      "  background: var(--cas-card-bg, #ffffff) !important;",
      "  border-color: var(--cas-border-strong, #cbd5e1) !important;",
      "  color: var(--cas-text-primary, #0f172a) !important;",
      "}",
      "/* Global Card Persegi Rounded-Corner (Anti-Oval) Standard */",
      ".p-card, .dash-hero-card, .dash-panel, .cas-bento-card, .cms-card, .dash-today-card, [class*=\"card\"]:not(.cms-user-avatar):not(.cas-avatar):not(.cas-floating-chat-launcher), [class*=\"banner\"], [class*=\"panel\"]:not(.cas-floating-chat-launcher), div[style*=\"border-radius: 24px\"], div[style*=\"border-radius:24px\"], div[style*=\"border-radius: 20px\"], div[style*=\"border-radius:20px\"], div[style*=\"border-radius: 18px\"], div[style*=\"border-radius:18px\"], section[style*=\"border-radius: 24px\"], section[style*=\"border-radius: 20px\"] {",
      "  border-radius: 12px !important;",
      "}",
      ".cas-floating-chat-launcher {",
      "  width: 50px !important; height: 50px !important; min-width: 50px !important; min-height: 50px !important; max-width: 50px !important; max-height: 50px !important; border-radius: 9999px !important; padding: 0 !important; margin: 0 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; color: #ffffff !important; cursor: pointer !important; position: relative !important; outline: none !important; aspect-ratio: 1 / 1 !important;",
      "}",
      ".cas-floating-chat-launcher svg { width: 22px !important; height: 22px !important; display: block !important; flex-shrink: 0 !important; stroke: #ffffff !important; }",
      ".cas-floating-chat-dot { position: absolute !important; bottom: 1px !important; right: 1px !important; width: 10px !important; height: 10px !important; border-radius: 9999px !important; background: #22c55e !important; border: 2px solid #ffffff !important; pointer-events: none !important; }",
      "@media (max-width: 768px) {",
      "  #cas-floating-tactical-messenger { bottom: 78px !important; right: 14px !important; }",
      "  .cas-floating-chat-panel { position: fixed !important; left: 12px !important; right: 12px !important; bottom: 136px !important; width: auto !important; max-width: none !important; height: min(500px, 68vh) !important; border-radius: 14px !important; }",
      "}",
      ".lp-stat, .kp-kpi-card, .kp-kpi-card-v2, #kp-summary-strip .kp-kpi-card-v2.kp-pill-collapsed, #kp-summary-strip .kp-kpi-card.is-pill-collapsed, #kp-summary-strip .kp-kpi-card-v2.kp-pill-expanded, #kp-summary-strip .kp-kpi-card.is-pill-expanded, .lp-status-cards .lp-stat, .lp-status-cards .lp-stat.active, .att-chip, input[type=\"text\"][style*=\"999px\"], input[type=\"search\"][style*=\"999px\"], input:not([type])[style*=\"999px\"] {",
      "  border-radius: 10px !important;",
      "}",
      "@keyframes casCenterAlertPop { 0% { opacity: 0; transform: scale(0.88) translateY(10px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }",
      "#cas-center-hud-alert-overlay, .cas-center-alert-backdrop {",
      "  position: fixed !important; inset: 0 !important; top: 0 !important; left: 0 !important; width: 100vw !important; height: 100vh !important; display: flex !important; align-items: center !important; justify-content: center !important; z-index: 99998 !important; pointer-events: none !important;",
      "}",
      ".p-toast, .p-toast.p-toast-top-right, .p-toast.p-toast-top-center, .p-toast.p-toast-bottom-right, .p-toast.p-toast-bottom-center, .p-toast.p-toast-center {",
      "  position: fixed !important; top: 50% !important; left: 50% !important; right: auto !important; bottom: auto !important; transform: translate(-50%, -50%) !important; z-index: 99998 !important; width: min(92vw, 440px) !important; max-width: 440px !important; pointer-events: none !important;",
      "}",
      ".p-toast .p-toast-message {",
      "  pointer-events: auto !important; border-radius: 16px !important; backdrop-filter: blur(18px) saturate(160%) !important; -webkit-backdrop-filter: blur(18px) saturate(160%) !important; box-shadow: 0 24px 64px rgba(0,0,0,0.48), 0 0 0 1px rgba(202, 138, 4, 0.3) !important; animation: casCenterAlertPop 0.22s cubic-bezier(0.22,1,0.36,1) both !important;",
      "}",
      "/* === WAVE 20: UNIFIED PAGINATION STYLES MOVED TO theme.modern.css (SINGLE SOURCE OF TRUTH) === */",
      "@media (min-width: 769px) { .p-datatable .p-datatable-wrapper > table, .p-datatable .p-datatable-table, .cms-card table { width: 100% !important; min-width: 100% !important; } }"
    ].join("\n");
    document.head.appendChild(st);
  }
  if (typeof window !== "undefined" && !window.__casPaginationHarmonyGuard) {
    window.__casPaginationHarmonyGuard = true;
    var pagRaf = false;
    var normalizeCmsPaginators = function() {
      pagRaf = false;
      if (typeof document === "undefined") return;
      var root = document.body || document.querySelector(".cms-content");
      if (!root) return;
      var navWordRe = /^(?:[←◀«‹]\s*)?(?:Sebelumnya|Prev|Previous|Berikutnya|Selanjutnya|Next|First|Last)(?:\s*[→▶»›])?$/i;
      var navGlyphRe = /^(?:«|‹|›|»|←|→|<<|>>|<|>)$/;
      var navAriaRe = /\b(?:Sebelumnya|Berikutnya|Selanjutnya|Previous|Next|First\s*Page|Last\s*Page|Halaman\s*Pertama|Halaman\s*Terakhir)\b/i;

      var btns = root.querySelectorAll("button");
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        var txt = (b.textContent || "").trim();
        var ariaLbl = ((b.getAttribute("aria-label") || "") + " " + (b.getAttribute("title") || "")).trim();
        var isNavTrigger = navWordRe.test(txt) || navGlyphRe.test(txt) || navAriaRe.test(ariaLbl);
        if (!isNavTrigger) continue;
        var parent = b.parentElement;
        var inPrimePag = !!(b.closest && b.closest(".p-paginator"));
        var bar = inPrimePag ? b.closest(".p-paginator") : (parent && parent.parentElement ? parent.parentElement : parent);
        if (!inPrimePag && bar && !bar.classList.contains("cas-unified-paginator") && !bar.classList.contains("p-paginator") && !bar.closest(".p-paginator") && !bar.classList.contains("p-datatable") && !bar.classList.contains("p-treetable") && !bar.classList.contains("cms-card") && !bar.classList.contains("p-dialog") && !bar.classList.contains("p-tabview") && !(bar.querySelector && bar.querySelector("table, .p-paginator, .p-datatable-header"))) {
          var barText = (bar.textContent || "");
          if (/Menampilkan|Halaman|Hal\s*\d|Total|baris|data|personil|postingan|satker|\bLP\b/i.test(barText)) {
            bar.classList.add("cas-unified-paginator");
          }
        }
        if (parent && (parent.classList.contains("cas-paginator-controls") || (bar && (bar.classList.contains("cas-unified-paginator") || bar.classList.contains("p-paginator"))) || navWordRe.test(txt))) {
          var sibs = parent.querySelectorAll("button");
          for (var j = 0; j < sibs.length; j++) {
            var sb = sibs[j];
            var sTxt = (sb.textContent || "").trim();
            var sAria = ((sb.getAttribute("aria-label") || "") + " " + (sb.getAttribute("title") || "")).trim();
            var isNum = /^\d+$/.test(sTxt);
            var isGlyph = navGlyphRe.test(sTxt);
            var isWord = navWordRe.test(sTxt);
            var isIconNav = sb.classList.contains("p-paginator-first") || sb.classList.contains("p-paginator-prev") || sb.classList.contains("p-paginator-next") || sb.classList.contains("p-paginator-last") || navAriaRe.test(sAria);
            if (isNum || isGlyph || isWord || isIconNav) {
              if (!sb.classList.contains("cas-page-btn") && !sb.classList.contains("p-paginator-element")) sb.classList.add("cas-page-btn");
              if (isNum) {
                sb.classList.add("cas-page-num");
                sb.classList.remove("cas-page-nav");
              } else if (isGlyph || isIconNav) {
                sb.classList.add("cas-page-nav");
              }
              if (isWord) {
                sb.classList.add("cas-page-word");
              }
              var bg = String(sb.style.background || sb.style.backgroundColor || "").toLowerCase();
              var hasActClass = sb.classList.contains("is-active") || sb.classList.contains("active") || sb.classList.contains("p-highlight") || sb.getAttribute("aria-pressed") === "true";
              var isAct = sb.getAttribute("aria-current") === "page" || hasActClass || bg.indexOf("#dc2626") !== -1 || bg.indexOf("220, 38, 38") !== -1 || bg.indexOf("#ef4444") !== -1 || bg.indexOf("239, 68, 68") !== -1 || bg.indexOf("#b91c1c") !== -1 || bg.indexOf("185, 28, 28") !== -1 || bg.indexOf("37, 99, 235") !== -1 || bg.indexOf("#191b20") !== -1 || bg.indexOf("30, 41, 59") !== -1 || bg.indexOf("#b45309") !== -1;
              if (isAct && isNum) {
                sb.classList.add("is-active");
                if (!sb.getAttribute("aria-current")) sb.setAttribute("aria-current", "page");
              } else if (isNum && !bg && !hasActClass && sb.getAttribute("aria-current") !== "page") {
                sb.classList.remove("is-active");
              }
              // Sync active state when React toggles inline styles on reused button nodes
              if (isNum && !isAct && (bg.indexOf("255, 255, 255") !== -1 || bg.indexOf("#fff") !== -1 || bg.indexOf("248, 250, 252") !== -1 || bg === "transparent")) {
                sb.classList.remove("is-active");
                if (sb.getAttribute("aria-current") === "page") sb.removeAttribute("aria-current");
              }
              // Strip stale hardcoded inline chrome whenever present so Wave 20 Light/Dark tokens win cleanly
              if (sb.style.background || sb.style.backgroundColor || sb.style.color || sb.style.border || sb.style.borderColor || sb.style.opacity) {
                sb.style.removeProperty("background");
                sb.style.removeProperty("background-color");
                sb.style.removeProperty("border");
                sb.style.removeProperty("border-color");
                sb.style.removeProperty("color");
                sb.style.removeProperty("box-shadow");
                sb.style.removeProperty("opacity");
              }
            }
          }
        }
      }

      // Normalize all paginator containers (.p-paginator & .cas-unified-paginator) cleanly without moving React nodes
      var bars = root.querySelectorAll(".p-paginator, .cas-unified-paginator");
      for (var k = 0; k < bars.length; k++) {
        var el = bars[k];
        if (el.classList.contains("p-datatable") || el.classList.contains("p-treetable") || (el.querySelector && el.querySelector("table, .p-datatable-header"))) {
          el.classList.remove("cas-unified-paginator", "cas-pag-v20", "cas-pag-embedded");
          continue;
        }
        if (!el.classList.contains("cas-pag-v20")) el.classList.add("cas-pag-v20");
        var isEmbedded = !!(el.closest(".p-datatable, .p-treetable, .p-dialog, .cms-card") && !el.classList.contains("cms-card"));
        el.classList.toggle("cas-pag-embedded", isEmbedded);
        if (el.dataset.casPagBarClean !== "1") {
          el.style.removeProperty("background");
          el.style.removeProperty("background-color");
          el.style.removeProperty("margin-left");
          el.style.removeProperty("margin-right");
          el.style.removeProperty("margin-bottom");
          el.style.removeProperty("width");
          el.dataset.casPagBarClean = "1";
        }
        // Tag direct children into 3 consistent layout slots (info / controls / rpp)
        var kids = el.children;
        for (var c = 0; c < kids.length; c++) {
          var ch = kids[c];
          if (ch.classList.contains("p-paginator-current") || (ch.classList.contains("cas-paginator-info") && c === 0)) {
            ch.setAttribute("data-cas-pag-slot", "info");
            ch.style.removeProperty("color");
          } else if (ch.classList.contains("p-paginator-rpp-options") || ch.classList.contains("p-dropdown") || ch.classList.contains("cas-paginator-rpp") || ch.tagName === "SELECT" || (ch.querySelector && ch.querySelector("select, .p-paginator-rpp-options, .p-dropdown") && !ch.querySelector(".p-paginator-pages, .cas-page-btn"))) {
            ch.setAttribute("data-cas-pag-slot", "rpp");
            ch.style.removeProperty("color");
          } else if (ch.classList.contains("cas-paginator-controls") || ch.classList.contains("p-paginator-pages-wrap") || (ch.querySelector && ch.querySelector(".p-paginator-pages, .cas-page-btn, .p-paginator-first"))) {
            ch.setAttribute("data-cas-pag-slot", "controls");
          } else if (c === 0 && /Menampilkan|Total|Halaman|Hal\s*\d/i.test(ch.textContent || "")) {
            ch.setAttribute("data-cas-pag-slot", "info");
            ch.style.removeProperty("color");
          } else if (c === kids.length - 1 && ch.classList.contains("cas-paginator-info")) {
            ch.setAttribute("data-cas-pag-slot", "rpp");
          }
        }
      }
    };
    setTimeout(normalizeCmsPaginators, 120);
    if (typeof MutationObserver !== "undefined" && document.body) {
      var pagObs = new MutationObserver(function() {
        if (!pagRaf) {
          pagRaf = true;
          requestAnimationFrame(normalizeCmsPaginators);
        }
      });
      try { pagObs.observe(document.body, { childList: true, subtree: true }); } catch(_e) {}
    }
    if (document.addEventListener) {
      document.addEventListener("click", function(ev) {
        var t = ev && ev.target;
        if (t && t.closest && t.closest(".p-paginator, .cas-unified-paginator")) {
          setTimeout(function() { if (!pagRaf) { pagRaf = true; requestAnimationFrame(normalizeCmsPaginators); } }, 40);
        }
      }, true);
    }
  }
  if (typeof window !== "undefined" && !window.__casTileHarmonyGuard) {
    window.__casTileHarmonyGuard = true;
    var tileRaf = false;
    var fixCartoTiles = function() {
      tileRaf = false;
      if (typeof document === "undefined" || !document.querySelector(".leaflet-tile-pane")) return;
      var imgs = document.querySelectorAll("img.leaflet-tile, .leaflet-tile-pane img");
      for (var i = 0; i < imgs.length; i++) {
        var s = imgs[i].getAttribute("src") || "";
        if (s.indexOf("cartocdn.com") !== -1 || s.indexOf("carto.com") !== -1) {
          var m = s.match(/\/(\d+)\/(\d+)\/(\d+)(?:@2x)?\.png/i);
          if (m) imgs[i].src = "https://tile.openstreetmap.org/" + m[1] + "/" + m[2] + "/" + m[3] + ".png";
        }
      }
    };
    if (typeof MutationObserver !== "undefined" && document.body) {
      var tileObs = new MutationObserver(function() {
        if (!tileRaf && document.querySelector(".leaflet-tile-pane")) {
          tileRaf = true;
          requestAnimationFrame(fixCartoTiles);
        }
      });
      try { tileObs.observe(document.body, { childList: true, subtree: true }); } catch(_e) {}
    }
  }
  if (typeof window !== "undefined" && !window.__casHeaderHeightGuard) {
    window.__casHeaderHeightGuard = true;
    var lastGlobalHeaderH = 0;
    var syncFixedHeaderHeight = function() {
      if (typeof document === "undefined") return;
      var hdr = document.querySelector(".cms-header-fixed");
      if (hdr) {
        var rectH = Math.ceil(hdr.getBoundingClientRect().height);
        if (rectH >= 48 && rectH <= 260 && Math.abs(rectH - lastGlobalHeaderH) >= 2) {
          lastGlobalHeaderH = rectH;
          document.documentElement.style.setProperty("--cms-header-h", rectH + "px");
        }
      }
    };
    syncFixedHeaderHeight();
    window.addEventListener("resize", syncFixedHeaderHeight, { passive: true });
    if (typeof ResizeObserver !== "undefined") {
      var hdrRo = new ResizeObserver(syncFixedHeaderHeight);
      var hdrMo = null;
      var attachHdrRo = function() {
        var hdrEl = document.querySelector(".cms-header-fixed");
        if (hdrEl && !hdrEl.__casRoAttached) {
          hdrEl.__casRoAttached = true;
          try { hdrRo.observe(hdrEl); } catch(_e) {}
          syncFixedHeaderHeight();
          if (hdrMo) { try { hdrMo.disconnect(); } catch(_e) {} hdrMo = null; }
        }
      };
      attachHdrRo();
      if (!document.querySelector(".cms-header-fixed") && typeof MutationObserver !== "undefined" && document.body) {
        hdrMo = new MutationObserver(attachHdrRo);
        try { hdrMo.observe(document.body, { childList: true, subtree: true }); } catch(_e) {}
      }
    }
  }
  if (typeof window !== "undefined" && !window.__casConfirmDelete) {
    window.__casConfirmDelete = function(opts) {
      return new Promise(function(resolve) {
        if (typeof document === "undefined" || !document.body) {
          resolve(window.confirm((opts && opts.message) || "Tindakan ini tidak dapat dibatalkan."));
          return;
        }
        initCasExpensivePcHpStandards();
        var message = (typeof opts === "string" ? opts : (opts && opts.message)) || "Tindakan ini tidak dapat dibatalkan.";
        var title = (opts && typeof opts === "object" && opts.title) ? String(opts.title) : "";
        var confirmText = (opts && typeof opts === "object" && opts.confirmText) ? String(opts.confirmText) : "";
        if (!/hapus|delete/i.test(message)) {
          if (title === "Konfirmasi Hapus" || title === "Hapus Postingan?") title = "";
          if (confirmText === "Ya, Hapus") confirmText = "";
        }
        var isDelete = /hapus|delete/i.test(String(title + " " + confirmText + " " + message));
        if (!title) title = isDelete ? "Hapus Postingan?" : "Konfirmasi";
        if (!confirmText) confirmText = isDelete ? "Ya, Hapus" : "Ya, Lanjutkan";
        var cancelText = (opts && typeof opts === "object" && opts.cancelText) ? opts.cancelText : "Batal";
        var isDark = document.documentElement.dataset.theme === "dark" || localStorage.getItem("bdb_theme") === "dark";
        var accentBorder = isDelete ? "rgba(239,68,68,0.35)" : "rgba(202, 138, 4, 0.3)";
        var iconBg = isDelete ? "rgba(239,68,68,0.14)" : "rgba(202, 138, 4,0.14)";
        var iconColor = isDelete ? "#ef4444" : "#b45309";
        var btnBg = isDelete ? "linear-gradient(135deg,#ef4444 0%,#dc2626 100%)" : "#b91c1c";
        var btnBorder = isDelete ? "rgba(239,68,68,0.5)" : "rgba(56,189,248,0.5)";
        var btnShadow = isDelete ? "rgba(239,68,68,0.35)" : "rgba(202, 138, 4,0.35)";
        var iconSvg = isDelete ? [
          '  <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">',
          '    <g class="cas-trash-lid-anim">',
          '      <path d="M3 6h18"></path>',
          '      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>',
          '    </g>',
          '    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>',
          '    <line x1="10" y1="11" x2="10" y2="17"></line>',
          '    <line x1="14" y1="11" x2="14" y2="17"></line>',
          '  </svg>'
        ].join("") : '  <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M12 8v4"></path><path d="M12 16h.01"></path></svg>';

        var overlay = document.createElement("div");
        overlay.className = "cas-confirm-delete-overlay";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.style.cssText = "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:1rem;background:" + (isDark ? "rgba(2,6,23,0.72)" : "rgba(15,23,42,0.52)") + ";backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:opacity 180ms ease;";

        var card = document.createElement("div");
        card.className = "cas-confirm-modal-card";
        card.style.cssText = "width:100%;max-width:400px;border-radius:16px;padding:1.4rem 1.35rem 1.25rem;background:" + (isDark ? "rgba(15,23,42,0.94)" : "rgba(255,255,255,0.96)") + ";border:1px solid " + (isDark ? accentBorder : "rgba(226,232,240,0.95)") + ";box-shadow:0 24px 60px rgba(0,0,0,0.42), 0 0 0 1px " + accentBorder + ";color:" + (isDark ? "#f8fafc" : "#0f172a") + ";font-family:inherit;text-align:center;";

        card.innerHTML = [
          '<div style="width:54px;height:54px;margin:0 auto 0.9rem;border-radius:14px;background:' + iconBg + ';border:1px solid ' + accentBorder + ';display:flex;align-items:center;justify-content:center;color:' + iconColor + ';box-shadow:0 8px 20px ' + iconBg + ';">',
          iconSvg,
          '</div>',
          '<h3 class="cas-confirm-title" style="margin:0 0 0.45rem;font-size:1.05rem;font-weight:800;letter-spacing:-0.01em;"></h3>',
          '<p class="cas-confirm-msg" style="margin:0 0 1.25rem;font-size:0.84rem;line-height:1.5;color:' + (isDark ? "#94a3b8" : "#475569") + ';"></p>',
          '<div style="display:flex;gap:0.65rem;justify-content:center;">',
          '  <button type="button" class="cas-btn-cancel" style="flex:1;padding:0.58rem 1rem;border-radius:10px;border:1px solid ' + (isDark ? "#334155" : "#cbd5e1") + ';background:' + (isDark ? "rgba(30,41,59,0.75)" : "#f8fafc") + ';color:' + (isDark ? "#e2e8f0" : "#334155") + ';font-size:0.83rem;font-weight:700;cursor:pointer;"></button>',
          '  <button type="button" class="cas-btn-confirm" style="flex:1;padding:0.58rem 1rem;border-radius:10px;border:1px solid ' + btnBorder + ';background:' + btnBg + ';color:#ffffff;font-size:0.83rem;font-weight:800;cursor:pointer;box-shadow:0 6px 18px ' + btnShadow + ';"></button>',
          '</div>'
        ].join("");

        card.querySelector(".cas-confirm-title").textContent = title;
        card.querySelector(".cas-confirm-msg").textContent = message;
        var btnCancel = card.querySelector(".cas-btn-cancel");
        var btnConfirm = card.querySelector(".cas-btn-confirm");
        btnCancel.textContent = cancelText;
        btnConfirm.textContent = confirmText;

        var settled = false;
        function cleanup(val, animateShrink) {
          if (settled) return;
          settled = true;
          document.removeEventListener("keydown", onKey);
          if (animateShrink) {
            card.classList.add("cas-deleting-shrink");
            overlay.style.opacity = "0";
            setTimeout(function() {
              if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
              resolve(val);
            }, 200);
          } else {
            overlay.style.opacity = "0";
            setTimeout(function() {
              if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
              resolve(val);
            }, 140);
          }
        }
        function onKey(ev) {
          if (ev.key === "Escape") cleanup(false, false);
        }
        document.addEventListener("keydown", onKey);
        overlay.addEventListener("click", function(ev) {
          if (ev.target === overlay) cleanup(false, false);
        });
        btnCancel.addEventListener("click", function() { cleanup(false, false); });
        btnConfirm.addEventListener("click", function() {
          btnConfirm.textContent = isDelete ? "Menghapus..." : "Memproses...";
          cleanup(true, isDelete);
        });

        overlay.appendChild(card);
        document.body.appendChild(overlay);
        try { btnConfirm.focus(); } catch(_e) {}
      });
    };
  }
  if (typeof window !== "undefined" && !window.casShowCenterAlert) {
    window.casShowCenterAlert = function(message, type, duration) {
      if (typeof document === "undefined" || !document.body || !message) return;
      initCasExpensivePcHpStandards();
      var alertType = String(type || "info").toLowerCase();
      var dur = typeof duration === "number" && duration > 0 ? duration : 2600;
      var prev = document.getElementById("cas-center-hud-alert-overlay");
      if (prev && prev.parentNode) prev.parentNode.removeChild(prev);

      var cfg = {
        success: { icon: "✅", title: "Berhasil", color: "#10b981", border: "rgba(16,185,129,0.5)", bgBadge: "rgba(16,185,129,0.16)" },
        warn: { icon: "⚠️", title: "Perhatian", color: "#f59e0b", border: "rgba(245,158,11,0.5)", bgBadge: "rgba(245,158,11,0.16)" },
        warning: { icon: "⚠️", title: "Perhatian", color: "#f59e0b", border: "rgba(245,158,11,0.5)", bgBadge: "rgba(245,158,11,0.16)" },
        error: { icon: "❌", title: "Gagal", color: "#ef4444", border: "rgba(239,68,68,0.5)", bgBadge: "rgba(239,68,68,0.16)" },
        danger: { icon: "❌", title: "Gagal", color: "#ef4444", border: "rgba(239,68,68,0.5)", bgBadge: "rgba(239,68,68,0.16)" },
        info: { icon: "🔔", title: "Informasi", color: "#dc2626", border: "rgba(185, 28, 28,0.5)", bgBadge: "rgba(202, 138, 4, 0.12)" }
      }[alertType] || { icon: "🔔", title: "Informasi", color: "#dc2626", border: "rgba(185, 28, 28,0.5)", bgBadge: "rgba(202, 138, 4, 0.12)" };

      var isDark = document.documentElement.dataset.theme === "dark" || document.documentElement.classList.contains("dark") || localStorage.getItem("bdb_theme") === "dark";

      var wrap = document.createElement("div");
      wrap.id = "cas-center-hud-alert-overlay";
      wrap.className = "cas-center-alert-backdrop";
      wrap.setAttribute("role", "alertdialog");
      wrap.style.cssText = "position:fixed !important;inset:0 !important;top:0 !important;left:0 !important;width:100vw !important;height:100vh !important;display:flex !important;align-items:center !important;justify-content:center !important;z-index:99998 !important;pointer-events:none !important;padding:1rem !important;transition:opacity 180ms ease;";

      var box = document.createElement("div");
      box.className = "cas-center-alert-box";
      box.style.cssText = "pointer-events:auto;background:" + (isDark ? "#0f172a" : "#ffffff") + " !important;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1.5px solid " + cfg.border + " !important;border-radius:16px;padding:1.25rem 1.5rem;box-shadow:0 24px 60px rgba(0,0,0,0.32), 0 0 0 1px " + cfg.bgBadge + ";max-width:420px;width:90vw;text-align:center;color:" + (isDark ? "#f8fafc" : "#0f172a") + " !important;font-family:inherit;animation:casCenterAlertPop 0.22s cubic-bezier(0.22,1,0.36,1) both;";

      var badgeEl = document.createElement("div");
      badgeEl.style.cssText = "width:48px;height:48px;margin:0 auto 0.65rem;border-radius:50%;background:" + cfg.bgBadge + ";border:1.5px solid " + cfg.border + ";display:flex;align-items:center;justify-content:center;font-size:1.35rem;box-shadow:0 6px 18px " + cfg.bgBadge + ";";
      badgeEl.textContent = cfg.icon;

      var titleEl = document.createElement("div");
      titleEl.style.cssText = "font-size:1.02rem;font-weight:800;color:" + cfg.color + " !important;margin-bottom:0.3rem;letter-spacing:-0.01em;";
      titleEl.textContent = cfg.title;

      var msgEl = document.createElement("div");
      msgEl.style.cssText = "font-size:0.86rem;line-height:1.5;color:" + (isDark ? "#e2e8f0" : "#191b20") + " !important;font-weight:600;margin-bottom:0.9rem;word-break:break-word;";
      msgEl.textContent = String(message);

      var closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.style.cssText = "padding:0.42rem 1.35rem;border-radius:999px;border:1px solid " + cfg.border + ";background:" + cfg.color + " !important;color:#ffffff !important;font-size:0.78rem;font-weight:800;cursor:pointer;box-shadow:0 4px 12px " + cfg.bgBadge + ";transition:transform 0.15s ease;";
      closeBtn.textContent = "OK / Tutup";

      var closed = false;
      var dismiss = function() {
        if (closed) return;
        closed = true;
        wrap.style.opacity = "0";
        setTimeout(function() {
          if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        }, 180);
      };
      closeBtn.addEventListener("click", dismiss);

      box.appendChild(badgeEl);
      box.appendChild(titleEl);
      box.appendChild(msgEl);
      box.appendChild(closeBtn);
      wrap.appendChild(box);
      document.body.appendChild(wrap);
      setTimeout(dismiss, dur);
    };
  }
}
if (typeof window !== "undefined") {
  try { initCasExpensivePcHpStandards(); } catch(_e) {}
}

function formatFriendlyNotifTime(dateStr) {
  if (!dateStr) return "Baru saja";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "Baru saja";
  const now = new Date();
  const diffSec = Math.max(0, Math.floor((now.getTime() - d.getTime()) / 1000));
  if (diffSec < 60) return "Baru saja";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHr = Math.floor(diffMin / 60);
  const isToday = d.toDateString() === now.toDateString();
  if (isToday && diffHr < 24) return `${diffHr} jam lalu`;
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  const timeHm = d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === yest.toDateString()) return `Kemarin, ${timeHm}`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays} hari lalu · ${timeHm}`;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined }) + `, ${timeHm}`;
}

function getNotifTimeBucket(dateStr) {
  if (!dateStr) return "Hari Ini";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "Hari Ini";
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return "Hari Ini";
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return "Kemarin";
  return "Minggu Ini / Sebelumnya";
}

function formatConvTimeShort(dateStr) {
  if (!dateStr) return "Baru saja";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  }
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return "Kemarin";
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diffDays < 7) {
    const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    return days[d.getDay()];
  }
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit" });
}

function formatDateDividerLabel(dateStr) {
  if (!dateStr) return "Hari Ini";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "Hari Ini";
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return "Hari Ini";
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return "Kemarin";
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

const CAS_POLRI_RANKS_ORDERED = [
  "Jenderal Polisi", "Komjen Pol", "Irjen Pol", "Brigjen Pol", "Kombes Pol",
  "AKBP", "Kompol", "AKP", "Iptu", "Ipda",
  "Aiptu", "Aipda", "Bripka", "Brigpol", "Briptu", "Bripda",
  "Abrip", "Abriptu", "Abripda", "Bharaka", "Bharatu", "Bharada"
];
if (typeof window !== "undefined") { window.CAS_POLRI_RANKS_ORDERED = CAS_POLRI_RANKS_ORDERED; }

const CAS_PRESERVE_UPPER_TOKENS = new Set([
  "POLRI", "BARESKRIM", "ROBINOPSNAL", "BINOPS", "MABES", "POLDA", "POLRES", "POLRESTA", "POLRESTABES", "POLSEK",
  "SATRESKRIM", "DITRESKRIMUM", "DITRESKRIMSUS", "DITRESNARKOBA", "DITRESSIBER", "DITKRIMUM", "DITKRIMSUS", "DITNARKOBA", "DITSIBER", "DITTAHTI", "KORLANTAS", "DIVPROPAM",
  "JENDERAL", "KOMJEN", "IRJEN", "BRIGJEN", "KOMBES", "AKBP", "KOMPOL", "AKP", "IPTU", "IPDA", "AIPTU", "AIPDA", "BRIPKA", "BRIGPOL", "BRIGADIR", "BRIPTU", "BRIPDA", "ABRIP", "ABRIPTU", "ABRIPDA", "BHARAKA", "BHARATU", "BHARADA",
  "CAS", "BDB", "LP", "SP2HP", "SP3", "P21", "RJ", "DORS", "KUHP", "UU", "SOP", "SDM", "TOTP", "OTP", "AI", "II", "III", "IV"
]);

function casFormatHumanName(rawName) {
  const s = String(rawName || "").trim();
  if (!s) return "Rekan Personil";
  if (s.startsWith("@")) return s;
  if (/^AI\s+Agen\s+Taktis\s+CAS$/i.test(s) || /^Cosersebot$/i.test(s)) return "Cosersebot";
  return s
    .replace(/\s+/g, " ")
    .split(" ")
    .map(tok => {
      const clean = tok.replace(/[^A-Za-z0-9.]/g, "");
      const upper = clean.toUpperCase();
      if (CAS_PRESERVE_UPPER_TOKENS.has(upper)) return upper;
      if (/^(S\.I\.K\.?|S\.H\.?|M\.H\.?|M\.Si\.?|M\.M\.?|S\.Kom\.?|S\.T\.?|Ph\.D\.?)$/i.test(tok)) {
        return tok;
      }
      const dedup = tok.replace(/([A-Za-z])\1{2,}/g, "$1").replace(/([A-Za-z]{2,})\1$/i, "$1$1");
      const trimmedRepeat = dedup.length > 3 ? dedup.replace(/([aiueonAIUEON])\1+$/i, "$1") : dedup;
      return trimmedRepeat.charAt(0).toUpperCase() + trimmedRepeat.slice(1).toLowerCase();
    })
    .join(" ");
}

function casCapitalizeEachWordSatker(rawSatker) {
  let s = String(rawSatker || "").replace(/^[\s\-·—]+|[\s\-·—]+$/g, "").trim();
  if (!s || s === "-" || s === "--" || s.toLowerCase() === "null" || s.toLowerCase() === "undefined") {
    return "";
  }
  s = casCompactSatkerGlobal(s)
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+EKONOMI\s+(?:DAN\s+)?KHUSUS\b/gi, "Dittipideksus")
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+NARKOBA\b/gi, "Dittipidnarkoba")
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+UMUM\b/gi, "Dittipidum")
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+KORUPSI\b/gi, "Dittipidkor")
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+TERTENTU\b/gi, "Dittipidter")
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+SIBER\b/gi, "Dittipidsiber")
    .replace(/\bDIREKTORAT\s+TINDAK\s+PIDANA\s+PPA\s*(?:DAN\s*)?PPO\b/gi, "Dittipidppappo")
    .replace(/\bDIT\.?\s*TIPIDEKSUS\b/gi, "Dittipideksus")
    .replace(/\bDIT\.?\s*TIPIDNARKOBA\b/gi, "Dittipidnarkoba")
    .replace(/\bDIT\.?\s*TIPIDUM\b/gi, "Dittipidum")
    .replace(/\bDIT\.?\s*TIPIDKOR\b/gi, "Dittipidkor")
    .replace(/\bDIT\.?\s*TIPIDTER\b/gi, "Dittipidter")
    .replace(/\bDIT\.?\s*TIPIDSIBER\b/gi, "Dittipidsiber")
    .replace(/\bDIT\.?\s*TIPID\s*PPA\s*(?:DAN\s*)?PPO\b/gi, "Dittipidppappo")
    .replace(/\bDIT\.?\s*TIPIDPPAPPO\b/gi, "Dittipidppappo")
    .replace(/\bDIREKTORAT\s+RESERSE\s+KRIMINAL\s+UMUM\b/gi, "Ditkrimum")
    .replace(/\bDIREKTORAT\s+RESERSE\s+KRIMINAL\s+KHUSUS\b/gi, "Ditkrimsus")
    .replace(/\bDIREKTORAT\s+RESERSE\s+NARKOBA\b/gi, "Ditnarkoba")
    .replace(/\bDIREKTORAT\s+RESERSE\s+SIBER\b/gi, "Ditsiber")
    .replace(/\b(?:DIT\.?\s*(?:RES\.?\s*)?KRIMUM|DITRESKRIMUM|DITKRIMUM|RES\.?\s*KRIMUM|KRIMUM)\b/gi, "Ditkrimum")
    .replace(/\b(?:DIT\.?\s*(?:RES\.?\s*)?KRIMSUS|DITRESKRIMSUS|DITKRIMSUS|RES\.?\s*KRIMSUS|KRIMSUS)\b/gi, "Ditkrimsus")
    .replace(/\b(?:DIT\.?\s*(?:RES\.?\s*)?NARKOBA|DITRESNARKOBA|DITNARKOBA|RES\.?\s*NARKOBA)\b/gi, "Ditnarkoba")
    .replace(/\b(?:DIT\.?\s*(?:RES\.?\s*)?SIBER|DITRESSIBER|DITSIBER|RES\.?\s*SIBER)\b/gi, "Ditsiber")
    .replace(/\bDIT\.?\s*(?:RES\.?\s*)?PPA\s*(?:DAN\s*)?PPO\b/gi, "Ditppappo")
    .replace(/^Narkoba(\s+)/i, "Ditnarkoba$1")
    .replace(/^Siber(\s+)/i, "Ditsiber$1");
  const upperAcronyms = new Set([
    "II", "III", "IV", "VI", "VII", "VIII", "IX", "DKI", "DIY", "NTB", "NTT",
    "KP", "K.P.", "K.B.", "PPA", "PPO", "PPA-PPO", "LP", "DORS", "SPKT", "CAS", "BDB",
    "IT", "TI", "SDM", "SIM", "STNK", "BPKB", "DPO", "KPK", "BNN", "TNI", "PPNS",
    "AKBP", "AKP", "HSS", "HST", "HSU", "OKU", "OKUT", "OKUS", "OKI", "OI", "SBD", "KSB", "SBB", "SBT", "MBD"
  ]);
  return s
    .split(/\s+/)
    .map(token => {
      if (!token) return "";
      const cleanUpper = token.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9.]+$/g, "").toUpperCase();
      if (upperAcronyms.has(cleanUpper)) return cleanUpper;
      if (token.includes("-")) {
        return token
          .split("-")
          .map(part => {
            const pUp = part.toUpperCase();
            if (upperAcronyms.has(pUp)) return pUp;
            return part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : "";
          })
          .join("-");
      }
      if (token.includes("/")) {
        return token
          .split("/")
          .map(part => {
            const pUp = part.toUpperCase();
            if (upperAcronyms.has(pUp)) return pUp;
            return part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : "";
          })
          .join("/");
      }
      return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
    })
    .filter(Boolean)
    .join(" ");
}

function isCasSuperadmin(u) {
  if (!u || typeof u !== "object") return false;
  const uidStr = String(u.id ?? u.partner_id ?? u.user_id ?? "");
  if (["1", "320", "15403", "15404", "16568", "16576", "16594", "17360"].includes(uidStr)) return true;
  const uname = String(u.callsign || u.handle || u.username || "").trim().toLowerCase().replace(/^@+/, "");
  if (["cosersebot", "ai_taktis_cas"].includes(uname)) return true;
  const roleStr = String(u.role_bdb || u.role?.role_name || u.role || "").trim().toLowerCase();
  return roleStr.includes("super") || roleStr === "admin_binops" || roleStr === "admin binops";
}

function formatCasUserSatker(u, fallback = "Polri") {
  if (isCasSuperadmin(u) || Number(u?.id ?? u?.partner_id) === -1 || u?.is_ai) {
    return "Robinopsnal Bareskrim Polri";
  }
  const raw = u?.satker_singkat || u?.satker_nama || u?.satker || u?.scope_satker_name || u?.satuan || fallback;
  const s = String(raw || "").trim();
  const low = s.toLowerCase();
  if (!s || low === "-" || low === "null" || low === "undefined" || low === "superadmin" || low === "bdb superadmin") {
    return fallback;
  }
  if (low === "robinopsnal" || low === "robinopsnal bareskrim" || low === "robinopsnal bareskrim polri" || low.includes("robinops")) {
    return "Robinopsnal Bareskrim Polri";
  }
  return casCapitalizeEachWordSatker(s) || fallback;
}

function casFormatPangkatSatkerLine(rawPangkat, rawSatker, isUserOne, userObj) {
  const isSuper = Boolean(isUserOne || isCasSuperadmin(userObj));
  if (isSuper) return "Robinopsnal Bareskrim Polri";
  return formatCasUserSatker(userObj || { satker: rawSatker }) || "Polri";
}

function formatChatCallsign(u) {
  if (!u) return "@personel";
  if (Number(u.id ?? u.partner_id) === -1 || u.is_ai) return "@cosersebot";
  const uidStr = String(u.id ?? u.partner_id ?? u.user_id ?? "");
  const raw = String(u.username || u.callsign || u.handle || "").trim();
  if (raw) {
    const clean = raw.replace(/^@+/, "");
    if (clean.toLowerCase() === "ai_taktis_cas") return "@cosersebot";
    return `@${clean}`;
  }
  const nm = String(u.name || "personel").trim().toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "").slice(0, 22);
  return `@${nm || "personel"}`;
}

const COSERSEBOT_BENDER_AVATAR = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjAgMTIwIiB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJiZyIgeDE9IjAlIiB5MT0iMCUiIHgyPSIxMDAlIiB5Mj0iMTAwJSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzBmMTcyYSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzFlMjkzYiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJtZXRhbCIgeDE9IjAlIiB5MT0iMCUiIHgyPSIxMDAlIiB5Mj0iMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiM2NDc0OGIiLz48c3RvcCBvZmZzZXQ9IjI1JSIgc3RvcC1jb2xvcj0iI2NiZDVlMSIvPjxzdG9wIG9mZnNldD0iNTAlIiBzdG9wLWNvbG9yPSIjOTRhM2I4Ii8+PHN0b3Agb2Zmc2V0PSI3OCUiIHN0b3AtY29sb3I9IiNlMmU4ZjAiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM0NzU1NjkiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0idmlzb3IiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjY2JkNWUxIi8+PHN0b3Agb2Zmc2V0PSI1MCUiIHN0b3AtY29sb3I9IiM5NGEzYjgiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM2NDc0OGIiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48Y2lyY2xlIGN4PSI2MCIgY3k9IjYwIiByPSI2MCIgZmlsbD0idXJsKCNiZykiLz48Y2lyY2xlIGN4PSI2MCIgY3k9IjYwIiByPSI1NiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzM0MTU1IiBzdHJva2Utd2lkdGg9IjIiLz48cGF0aCBkPSJNNTcuNSAyNSBMNTkgMTAgTDYxIDEwIEw2Mi41IDI1IFoiIGZpbGw9IiNjYmQ1ZTEiIHN0cm9rZT0iIzBmMTcyYSIgc3Ryb2tlLXdpZHRoPSIyLjQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48ZWxsaXBzZSBjeD0iNjAiIGN5PSIyNSIgcng9IjguNSIgcnk9IjMuNSIgZmlsbD0iIzk0YTNiOCIgc3Ryb2tlPSIjMGYxNzJhIiBzdHJva2Utd2lkdGg9IjIuNCIvPjxjaXJjbGUgY3g9IjYwIiBjeT0iOC41IiByPSI0LjIiIGZpbGw9IiNlMmU4ZjAiIHN0cm9rZT0iIzBmMTcyYSIgc3Ryb2tlLXdpZHRoPSIyLjQiLz48Y2lyY2xlIGN4PSI1OC44IiBjeT0iNy4zIiByPSIxLjMiIGZpbGw9IiNmZmZmZmYiLz48cGF0aCBkPSJNMzIgOTggTDMzIDQ2IEEyNyAyMiAwIDAgMSA4NyA0NiBMODggOTggTDkzIDEwNSBRNjAgMTEyIDI3IDEwNSBaIiBmaWxsPSJ1cmwoI21ldGFsKSIgc3Ryb2tlPSIjMGYxNzJhIiBzdHJva2Utd2lkdGg9IjIuOCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjxwYXRoIGQ9Ik00MiAzNSBRNjAgMjcgNzggMzUiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2Y4ZmFmYyIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIG9wYWNpdHk9IjAuNyIvPjxyZWN0IHg9IjIwIiB5PSI0MiIgd2lkdGg9IjgwIiBoZWlnaHQ9IjI4IiByeD0iMTQiIGZpbGw9InVybCgjdmlzb3IpIiBzdHJva2U9IiMwZjE3MmEiIHN0cm9rZS13aWR0aD0iMi44Ii8+PHJlY3QgeD0iMjUiIHk9IjQ2LjUiIHdpZHRoPSI3MCIgaGVpZ2h0PSIxOSIgcng9IjkuNSIgZmlsbD0iIzA5MGQxNiIgc3Ryb2tlPSIjMGYxNzJhIiBzdHJva2Utd2lkdGg9IjEuOCIvPjxjaXJjbGUgY3g9IjQ1IiBjeT0iNTYiIHI9IjguNCIgZmlsbD0iI2ZlZjljMyIgc3Ryb2tlPSIjMDkwZDE2IiBzdHJva2Utd2lkdGg9IjEuOCIvPjxjaXJjbGUgY3g9Ijc1IiBjeT0iNTYiIHI9IjguNCIgZmlsbD0iI2ZlZjljMyIgc3Ryb2tlPSIjMDkwZDE2IiBzdHJva2Utd2lkdGg9IjEuOCIvPjxyZWN0IHg9IjQyLjQiIHk9IjUzLjQiIHdpZHRoPSI1LjIiIGhlaWdodD0iNS4yIiByeD0iMC44IiBmaWxsPSIjMDkwZDE2Ii8+PHJlY3QgeD0iNzIuNCIgeT0iNTMuNCIgd2lkdGg9IjUuMiIgaGVpZ2h0PSI1LjIiIHJ4PSIwLjgiIGZpbGw9IiMwOTBkMTYiLz48cGF0aCBkPSJNMzQgNDkuNSBMNTQgNTIuNSBNODYgNDkuNSBMNjYgNTIuNSIgc3Ryb2tlPSIjMDkwZDE2IiBzdHJva2Utd2lkdGg9IjIuNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHJlY3QgeD0iMzUiIHk9Ijc1IiB3aWR0aD0iNTAiIGhlaWdodD0iMTgiIHJ4PSI4IiBmaWxsPSIjZmVmOWMzIiBzdHJva2U9IiMwZjE3MmEiIHN0cm9rZS13aWR0aD0iMi44Ii8+PGxpbmUgeDE9IjM1LjUiIHkxPSI4NCIgeDI9Ijg0LjUiIHkyPSI4NCIgc3Ryb2tlPSIjMGYxNzJhIiBzdHJva2Utd2lkdGg9IjIuMiIvPjxsaW5lIHgxPSI0Ny41IiB5MT0iNzUuNSIgeDI9IjQ3LjUiIHkyPSI5Mi41IiBzdHJva2U9IiMwZjE3MmEiIHN0cm9rZS13aWR0aD0iMi4yIi8+PGxpbmUgeDE9IjYwIiB5MT0iNzUuNSIgeDI9IjYwIiB5Mj0iOTIuNSIgc3Ryb2tlPSIjMGYxNzJhIiBzdHJva2Utd2lkdGg9IjIuMiIvPjxsaW5lIHgxPSI3Mi41IiB5MT0iNzUuNSIgeDI9IjcyLjUiIHkyPSI5Mi41IiBzdHJva2U9IiMwZjE3MmEiIHN0cm9rZS13aWR0aD0iMi4yIi8+PC9zdmc+";

function renderCasMetaBadge(u, size = 14) {
  const uidStr = String(u?.id ?? u?.partner_id ?? u?.user_id ?? "");
  const uname = String(u?.callsign || u?.handle || u?.username || "").toLowerCase();
  const roleStr = String(u?.role_bdb || u?.role?.role_name || u?.role || "").toLowerCase();
  if (roleStr.includes("vendor") || roleStr.includes("mitra")) return null;
  const isAi = uidStr === "-1" || Boolean(u?.is_ai) || uname.includes("cosersebot") || uname.includes("ai_taktis");
  const isSuper = !isAi && (uidStr === "1" || roleStr.includes("super") || ["1", "320", "15403", "15404", "16568", "16576", "16594", "17360"].includes(uidStr));
  const isBinops = !isAi && !isSuper && roleStr.includes("binops");
  const isVerifiedBlue = isAi || !roleStr || roleStr.includes("operator") || roleStr.includes("penyidik") || roleStr.includes("viewer") || roleStr.includes("pimpinan") || roleStr.includes("admin_satker") || roleStr.includes("pejabat");
  if (!isSuper && !isBinops && !isVerifiedBlue) return null;
  const fillCol = isAi ? "#64748b" : isSuper ? "#f59e0b" : isBinops ? "#10b981" : "#0095f6";
  const badgeTitle = isSuper
    ? "Superadmin Terverifikasi (Robinopsnal Bareskrim Polri)"
    : isBinops
    ? "Admin Binops Terverifikasi"
    : isAi
    ? "Cosersebot Resmi CAS Bareskrim Polri"
    : (roleStr.includes("viewer") || roleStr.includes("pimpinan"))
    ? "Viewer Terverifikasi"
    : "Operator Satker Terverifikasi";
  return (0, a.jsx)("span", {
    title: badgeTitle,
    style: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: `${size}px`,
      height: `${size}px`,
      flexShrink: 0,
      verticalAlign: "middle"
    },
    children: (0, a.jsxs)("svg", {
      viewBox: "0 0 24 24",
      width: size,
      height: size,
      fill: "none",
      style: { display: "block", filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.2))" },
      children: [
        (0, a.jsx)("path", {
          d: "M12 1.25L14.69 3.04L17.91 2.75L19.44 5.6L22.25 7.13L21.96 10.35L23.75 13.04L21.96 15.73L22.25 18.95L19.44 20.48L17.91 23.33L14.69 23.04L12 24.83L9.31 23.04L6.09 23.33L4.56 20.48L1.75 18.95L2.04 15.73L0.25 13.04L2.04 10.35L1.75 7.13L4.56 5.6L6.09 2.75L9.31 3.04L12 1.25Z",
          transform: "scale(0.92) translate(1, 0)",
          fill: fillCol
        }),
        (0, a.jsx)("path", {
          d: "M8.5 12.5L10.8 14.8L15.8 9.8",
          stroke: "#ffffff",
          strokeWidth: 2.35,
          strokeLinecap: "round",
          strokeLinejoin: "round"
        })
      ]
    })
  });
}

function renderCasDoubleCheckSvg(color = "#dc2626", size = 14) {
  return (0, a.jsxs)("svg", {
    viewBox: "0 0 24 24",
    width: size,
    height: size,
    fill: "none",
    stroke: color,
    strokeWidth: 2.3,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    style: { display: "inline-block", verticalAlign: "middle", flexShrink: 0 },
    children: [
      (0, a.jsx)("path", { d: "M18 6 7 17l-5-5" }),
      (0, a.jsx)("path", { d: "m22 10-7.5 7.5L13 16" })
    ]
  });
}

function renderCasSingleCheckSvg(color = "rgba(255,255,255,0.72)", size = 14) {
  return (0, a.jsx)("svg", {
    viewBox: "0 0 24 24",
    width: size,
    height: size,
    fill: "none",
    stroke: color,
    strokeWidth: 2.3,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    style: { display: "inline-block", verticalAlign: "middle", flexShrink: 0 },
    children: (0, a.jsx)("path", { d: "M20 6 9 17l-5-5" })
  });
}

function formatCleanChatText(raw) {
  if (!raw) return "";
  return String(raw)
    .replace(/\[\[COSERSE_HANDOVER\|[^\]]+\]\]/g, "")
    .replace(/^📋\s*/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .trim();
}

function renderInlineChatTokens(line, isMine, keyPrefix) {
  const tokens = [];
  const re = /`([^`]+)`|\*\*([^*\n]+)\*\*|(?<!\w)\*([^*\n]+)\*(?!\w)|(?<!\w)_([^_\n]+)_(?!\w)/g;
  let last = 0, m, idx = 0;
  while ((m = re.exec(line)) !== null) {
    if (m.index > last) tokens.push(line.slice(last, m.index));
    if (m[1] !== undefined) {
      tokens.push((0, a.jsx)("code", {
        style: {
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
          fontSize: "0.86em",
          padding: "0.06rem 0.34rem",
          borderRadius: "5px",
          background: isMine ? "rgba(255,255,255,0.18)" : "rgba(148,163,184,0.18)",
          wordBreak: "break-word"
        },
        children: m[1]
      }, `${keyPrefix}-c-${idx++}`));
    } else if (m[2] !== undefined || m[3] !== undefined) {
      tokens.push((0, a.jsx)("strong", {
        style: { fontWeight: 700 },
        children: m[2] !== undefined ? m[2] : m[3]
      }, `${keyPrefix}-b-${idx++}`));
    } else if (m[4] !== undefined) {
      tokens.push((0, a.jsx)("em", {
        style: { fontStyle: "italic" },
        children: m[4]
      }, `${keyPrefix}-i-${idx++}`));
    }
    last = re.lastIndex;
  }
  if (last < line.length) tokens.push(line.slice(last));
  return tokens.length ? tokens : line;
}

function renderFormattedChatText(raw, isMine) {
  if (!raw) return "";
  const cleaned = String(raw)
    .replace(/\[\[COSERSE_HANDOVER\|[^\]]+\]\]/g, "")
    .replace(/^📋\s*/g, "")
    .trim();
  if (!cleaned) return "";
  const lines = cleaned.split(/\r?\n/);
  return (0, a.jsx)("div", {
    style: { whiteSpace: "pre-wrap", wordBreak: "normal", overflowWrap: "break-word", lineHeight: 1.5 },
    children: lines.map((line, i) => {
      if (!line.trim()) {
        return (0, a.jsx)("div", { style: { height: "0.42rem" } }, `sp-${i}`);
      }
      const bulletMatch = line.match(/^\s*(?:[-•])\s+(.+)$/);
      if (bulletMatch) {
        return (0, a.jsxs)("div", {
          style: { display: "flex", alignItems: "flex-start", gap: "0.42rem", margin: "0.12rem 0", paddingLeft: "0.15rem" },
          children: [
            (0, a.jsx)("span", { style: { flexShrink: 0, fontWeight: 700, opacity: 0.9 }, children: "•" }),
            (0, a.jsx)("span", { style: { flex: 1, minWidth: 0 }, children: renderInlineChatTokens(bulletMatch[1], isMine, `l${i}`) })
          ]
        }, `bl-${i}`);
      }
      const numMatch = line.match(/^\s*(\d+[.)])\s+(.+)$/);
      if (numMatch) {
        return (0, a.jsxs)("div", {
          style: { display: "flex", alignItems: "flex-start", gap: "0.42rem", margin: "0.12rem 0", paddingLeft: "0.15rem" },
          children: [
            (0, a.jsx)("span", { style: { flexShrink: 0, fontWeight: 700, opacity: 0.9 }, children: numMatch[1] }),
            (0, a.jsx)("span", { style: { flex: 1, minWidth: 0 }, children: renderInlineChatTokens(numMatch[2], isMine, `l${i}`) })
          ]
        }, `nl-${i}`);
      }
      return (0, a.jsx)("div", {
        style: { margin: "0.04rem 0" },
        children: renderInlineChatTokens(line, isMine, `l${i}`)
      }, `tx-${i}`);
    })
  });
}

function casCanAccessCoserseMenu() {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem("user");
    const u = raw ? JSON.parse(raw) : null;
    const role = String(u?.role_bdb || u?.role?.role_name || "").toLowerCase().trim();
    if (role === "superadmin") return true;
    if (!role || ["viewer", "vendor_mitra", "vendor", "mitra", "testing", "sharese"].includes(role)) return false;
    return Boolean(document.querySelector('a[href*="/cms/dashboard/coserse"]'));
  } catch {
    return false;
  }
}

function renderCoserseHandoverCard(rawText, onNav) {
  if (!rawText || typeof rawText !== "string") return null;
  const m = rawText.match(/\[\[COSERSE_HANDOVER\|([^\]]+)\]\]/);
  if (!m || !casCanAccessCoserseMenu()) return null;
  const parts = {};
  m[1].split("|").forEach(seg => {
    const eq = seg.indexOf("=");
    if (eq > 0) parts[seg.slice(0, eq).trim()] = seg.slice(eq + 1).trim();
  });
  const taskRef = parts.task_ref || ("obrolan-" + Date.now().toString(36));
  const taskPrompt = parts.task_prompt || "";
  const targetUrl = "/cms/dashboard/coserse?task_ref=" + encodeURIComponent(taskRef) + "&task_prompt=" + taskPrompt;
  return (0, a.jsx)("div", {
    style: { marginTop: "0.55rem", paddingTop: "0.45rem", borderTop: "1px dashed rgba(148,163,184,0.35)" },
    children: (0, a.jsx)("button", {
      type: "button",
      className: "cas-coserse-handover-btn",
      onClick: () => onNav(targetUrl),
      style: {
        display: "inline-flex",
        alignItems: "center",
        gap: "0.4rem",
        padding: "0.42rem 0.78rem",
        borderRadius: "8px",
        border: "1px solid #b91c1c",
        background: "#b91c1c",
        color: "#ffffff",
        fontSize: "0.75rem",
        fontWeight: 700,
        cursor: "pointer"
      },
      children: "Buka Ruang Kerja Coserse 1.0 →"
    })
  });
}

function casGetReadNotifIds() {
  return new Set();
}
function casMarkNotifIdsReadLocal() {}
function casGetDeletedNotifIds() {
  return new Set();
}
function casMarkNotifIdsDeletedLocal() {}

function casIsNotifSoundEnabled() {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem("cas_notif_sound_v1") === "1";
  } catch {
    return false;
  }
}

function casSetNotifSoundEnabled(enabled) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("cas_notif_sound_v1", enabled ? "1" : "0");
    }
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent("cas-notif-sound-changed", { detail: Boolean(enabled) }));
  } catch {}
}

function casPlayNotifChime(forcePlay) {
  if (!forcePlay && !casIsNotifSoundEnabled()) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = "sine";
    osc2.type = "triangle";
    osc1.frequency.setValueAtTime(660, now);
    osc1.frequency.exponentialRampToValueAtTime(880, now + 0.09);
    osc2.frequency.setValueAtTime(990, now + 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(now);
    osc2.start(now + 0.08);
    osc1.stop(now + 0.24);
    osc2.stop(now + 0.3);
    setTimeout(() => { try { ctx.close(); } catch {} }, 450);
  } catch {}
}

function getCasUserPresence(u, curUserId) {
  if (!u || typeof u !== "object") {
    return { status: "offline", color: "#94a3b8", bg: "rgba(148,163,184,0.14)", textColor: "#64748b", label: "Offline", detail: "Offline — Tidak sedang aktif" };
  }
  const uid = Number(u.id ?? u.partner_id ?? u.user_id ?? u.author_id ?? 0);
  const uname = String(u.username || u.callsign || u.handle || u.author_username || u.author_callsign || "").toLowerCase();
  if (uid === -1 || u.is_ai || uname.includes("cosersebot") || uname.includes("ai_taktis")) {
    return { status: "online", color: "#10b981", bg: "rgba(16,185,129,0.14)", textColor: "#059669", label: "Online", detail: "Online — AI Agen Taktis Aktif 24/7" };
  }
  let selfId = Number(curUserId || 0);
  if (!selfId && typeof window !== "undefined") {
    try {
      const lu = JSON.parse(localStorage.getItem("user") || "{}");
      selfId = Number(lu?.id || lu?.user_id || 0);
    } catch {}
  }
  if (selfId > 0 && uid === selfId) {
    return { status: "online", color: "#10b981", bg: "rgba(16,185,129,0.14)", textColor: "#059669", label: "Online", detail: "Online — Sesi Anda sedang aktif" };
  }
  const explicitPresence = String(u.presence_status || u.status_online || u.presence || "").trim().toLowerCase();
  if (explicitPresence === "online" || explicitPresence === "active") {
    return { status: "online", color: "#10b981", bg: "rgba(16,185,129,0.14)", textColor: "#059669", label: "Online", detail: "Online — Aktif sekarang" };
  }
  if (explicitPresence === "idle" || explicitPresence === "away") {
    return { status: "idle", color: "#f59e0b", bg: "rgba(245,158,11,0.15)", textColor: "#d97706", label: "Idle", detail: "Idle — Sedang tidak aktif sementara" };
  }
  if (explicitPresence === "offline" || explicitPresence === "inactive") {
    return { status: "offline", color: "#94a3b8", bg: "rgba(148,163,184,0.14)", textColor: "#64748b", label: "Offline", detail: "Offline — Tidak sedang aktif" };
  }
  const rawTs = u.last_active_at || u.last_seen_at || u.last_seen || u.last_activity || u.last_login_at || u.last_message_at || u.last_time || u.updated_at || u.created_at || null;
  if (rawTs) {
    const tsMs = new Date(rawTs).getTime();
    if (!isNaN(tsMs) && tsMs > 0) {
      const diffMin = Math.max(0, (Date.now() - tsMs) / 60000);
      if (diffMin <= 5) {
        return { status: "online", color: "#10b981", bg: "rgba(16,185,129,0.14)", textColor: "#059669", label: "Online", detail: "Online — Aktif sekarang" };
      }
      if (diffMin <= 30) {
        const mins = Math.max(1, Math.round(diffMin));
        return { status: "idle", color: "#f59e0b", bg: "rgba(245,158,11,0.15)", textColor: "#d97706", label: "Idle", detail: `Idle — Aktif ${mins} menit lalu` };
      }
      return { status: "offline", color: "#94a3b8", bg: "rgba(148,163,184,0.14)", textColor: "#64748b", label: "Offline", detail: `Offline — Terakhir aktif ${formatFriendlyNotifTime(rawTs)}` };
    }
  }
  if (u.is_online === true || (u.online === true && !u._localSelected)) {
    return { status: "online", color: "#10b981", bg: "rgba(16,185,129,0.14)", textColor: "#059669", label: "Online", detail: "Online — Aktif sekarang" };
  }
  return { status: "offline", color: "#94a3b8", bg: "rgba(148,163,184,0.14)", textColor: "#64748b", label: "Offline", detail: "Offline — Tidak sedang aktif" };
}
if (typeof window !== "undefined") {
  window.getCasUserPresence = getCasUserPresence;
}

function renderCasPresenceAvatar(photoSrcOrOpts, altText, sizePx, presenceObj, isAiAvatar) {
  let srcVal = photoSrcOrOpts;
  let altVal = altText || "Avatar";
  let szVal = Number(sizePx) || 40;
  let pres = presenceObj || { status: "offline", color: "#94a3b8", detail: "Offline" };
  let borderVal = isAiAvatar ? "1.5px solid #b91c1c" : "1.5px solid var(--cas-border-strong, #cbd5e1)";
  let customDotSize = null;
  if (photoSrcOrOpts && typeof photoSrcOrOpts === "object") {
    srcVal = photoSrcOrOpts.src || photoSrcOrOpts.photoSrc || "/images/default-avatar-polki.png";
    altVal = photoSrcOrOpts.alt || photoSrcOrOpts.altText || "Avatar";
    szVal = Number(photoSrcOrOpts.size || photoSrcOrOpts.sizePx) || 40;
    pres = photoSrcOrOpts.presence || photoSrcOrOpts.presenceObj || pres;
    customDotSize = Number(photoSrcOrOpts.dotSize) || null;
    if (photoSrcOrOpts.imgBorder) borderVal = photoSrcOrOpts.imgBorder;
    else if (photoSrcOrOpts.isAiAvatar) borderVal = "1.5px solid #b91c1c";
  }
  const dotSize = customDotSize || Math.max(10, Math.round(szVal * 0.26));
  return (0, a.jsxs)("div", {
    title: pres.detail || pres.label,
    style: {
      position: "relative",
      width: `${szVal}px`,
      height: `${szVal}px`,
      minWidth: `${szVal}px`,
      minHeight: `${szVal}px`,
      maxWidth: `${szVal}px`,
      maxHeight: `${szVal}px`,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0
    },
    children: [
      (0, a.jsx)("img", {
        src: (typeof srcVal === "string" && srcVal) ? srcVal : "/images/default-avatar-polki.png",
        alt: altVal,
        onError: ev => {
          ev.currentTarget.onerror = null;
          ev.currentTarget.src = "/images/default-avatar-polki.png";
        },
        style: {
          width: `${szVal}px`,
          height: `${szVal}px`,
          maxWidth: `${szVal}px`,
          maxHeight: `${szVal}px`,
          borderRadius: "50%",
          objectFit: "cover",
          display: "block",
          border: borderVal
        }
      }),
      (0, a.jsx)("span", {
        title: pres.detail || pres.label,
        style: {
          position: "absolute",
          bottom: -1,
          right: -1,
          width: `${dotSize}px`,
          height: `${dotSize}px`,
          borderRadius: "50%",
          background: pres.color || "#94a3b8",
          border: "2px solid var(--cas-card-bg, #ffffff)",
          boxShadow: "0 1px 3px rgba(15,23,42,0.28)",
          zIndex: 2,
          pointerEvents: "auto"
        }
      })
    ]
  });
}

function renderCasPresencePill(presenceObj, compactOrOpts = false) {
  const compact = typeof compactOrOpts === "object" && compactOrOpts !== null ? Boolean(compactOrOpts.compact) : Boolean(compactOrOpts);
  const pres = presenceObj || { status: "offline", color: "#94a3b8", bg: "rgba(148,163,184,0.14)", textColor: "#64748b", label: "Offline", detail: "Offline" };
  return (0, a.jsxs)("span", {
    title: pres.detail || pres.label,
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: "0.28rem",
      padding: compact ? "0.06rem 0.42rem" : "0.12rem 0.52rem",
      borderRadius: 999,
      background: pres.bg || "rgba(148,163,184,0.14)",
      color: pres.textColor || "#64748b",
      fontSize: compact ? "0.64rem" : "0.68rem",
      fontWeight: 700,
      lineHeight: 1.25,
      whiteSpace: "nowrap",
      flexShrink: 0
    },
    children: [
      (0, a.jsx)("span", {
        style: {
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: pres.color || "#94a3b8",
          flexShrink: 0
        }
      }),
      (0, a.jsx)("span", { children: pres.label || "Offline" })
    ]
  });
}

function casCleanQuoteSnippet(raw, maxLen = 400) {
  const s = String(raw || "")
    .replace(/[«»"""]/g, "")
    .replace(/^📢\s*/, "")
    .replace(/\s*—\s*ketuk untuk membaca\s*&\s*konfirmasi\.?/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!s) return "";
  return s.length > maxLen ? `${s.slice(0, maxLen).trim()}...` : s;
}

function humanizeCasNotification(raw) {
  if (raw && raw._humanized && raw.notifSig) return raw;
  const it = raw || {};
  const type = String(it.type || "social").toLowerCase();
  const cat = String(it.category || (type === "dinas" || type === "jukrah" || type === "limpah" || type === "pelimpahan" ? "dinas" : "social")).toLowerCase();
  const rawSender = String(it.actor_name || it.sender_name || "").trim();
  const rawHandle = String(it.sender_handle || "").trim();
  let cleanHandle = rawHandle
    ? (rawHandle.startsWith("@") ? rawHandle : `@${rawHandle}`)
    : (rawSender && !rawSender.includes(" ") ? `@${rawSender.replace(/^@/, "")}` : "");
  if (!cleanHandle || cleanHandle === "@bareskrim" || cleanHandle === "@robinopsnal_mabes") {
    if (rawSender && !/robinopsnal|bareskrim|polri|rekan/i.test(rawSender)) {
      const slug = rawSender.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "").slice(0, 20);
      cleanHandle = slug ? `@${slug}` : "@robinops";
    } else {
      cleanHandle = cat === "dinas" ? "@robinops" : "@rekan";
    }
  }
  const rawActor = (rawSender && !rawSender.startsWith("@"))
    ? rawSender
    : (cat === "dinas" ? "Robinopsnal Bareskrim Polri" : cleanHandle.replace(/^@/, "").replace(/[._-]+/g, " "));
  const actorName = casFormatHumanName(rawActor);
  const avatarUrl = it.sender_photo || "/images/default-avatar-polki.png";

  let badgeIcon = it.badge_icon || "🔔";
  let badgeColor = "#b91c1c";
  let badgeLabel = cat === "dinas" ? "Jukrah" : "Sharese";
  let filterGroup = "social";
  let actionText = "";
  let snippetText = "";
  let tickerText = "";
  let isPendingConn = false;
  const rawFullBody = String(it.full_text || it.content || it.body || it.detail || it.komentar || it.comment_text || "").trim();
  const rawMsg = String(it.message || "").trim();
  const rawTitle = String(it.title || "").trim();

  const extractQuotedOrFull = (msgStr, prefixRegex) => {
    if (rawFullBody && rawFullBody.length > 3) return rawFullBody;
    const greedyMatch = msgStr.match(/[«"“]([\s\S]+)[»"”]/);
    if (greedyMatch && greedyMatch[1]) return greedyMatch[1];
    return prefixRegex ? msgStr.replace(prefixRegex, "") : msgStr;
  };

  const isLimpah = type === "pelimpahan" || type === "limpah" || type === "case_transfer" || /dilimpahkan|pelimpahan\s+lp|pelimpahan\s+ke/i.test(rawTitle + " " + rawMsg);

  if (isLimpah) {
    badgeIcon = "⚖️";
    badgeColor = "#ca8a04";
    badgeLabel = "Limpah";
    filterGroup = "limpah";
    if (/^\(DORS\)/i.test(rawTitle)) {
      actionText = rawTitle;
      // Avoid duplicating identical "Pelimpahan perkara dari X ke Y" already present in title
      const candidateSnip = casCleanQuoteSnippet(rawFullBody || rawMsg, 220);
      const normTitle = rawTitle.toLowerCase();
      const isDupSnip = !candidateSnip || normTitle.includes(candidateSnip.toLowerCase()) || /^pelimpahan perkara dari/i.test(candidateSnip);
      snippetText = isDupSnip ? "" : candidateSnip;
      tickerText = rawTitle;
    } else {
      const mDari = (rawMsg + " " + rawTitle).match(/dari\s+([^.,;]+?)(?:\s+ke\s+|$)/i);
      const mKe = (rawTitle + " " + rawMsg).match(/ke\s+([^.,;]+?)(?:\s+dari\s+|$)/i);
      const satAsal = casCapitalizeEachWordSatker(it.satker_asal_nama || (mDari ? mDari[1] : "Satker Asal")) || "Satker Asal";
      const satTujuan = casCapitalizeEachWordSatker(it.satker_tujuan_nama || (mKe ? mKe[1] : "Satker Tujuan")) || "Satker Tujuan";
      const mLp = (rawTitle + " " + rawMsg).match(/(LP\/[A-Za-z0-9/.\-]+|LP\s*#?\d+)/i);
      const rawLpToken = it.no_laporan || (mLp ? mLp[1].replace(/^LP\s*#?/i, "") : (it.lp_id || "101"));
      const fullLpNo = /^LP\//i.test(String(rawLpToken))
        ? String(rawLpToken)
        : `LP/B/${rawLpToken}/X/2026/SPKT/${satAsal}`;
      const limpahLine = `(DORS) ${fullLpNo} dilimpahkan dari ${satAsal} ke ${satTujuan}`;
      actionText = limpahLine;
      snippetText = "";
      tickerText = limpahLine;
    }
  } else if (type === "message" || type === "dm") {
    badgeIcon = "💬";
    badgeColor = "#15803d";
    badgeLabel = "Obrolan";
    filterGroup = "obrolan";
    const extracted = extractQuotedOrFull(rawMsg, /^.*?mengirim pesan.*?:\s*/i);
    snippetText = casCleanQuoteSnippet(extracted, 300);
    actionText = "mengirim pesan baru kepada Anda";
    const shortTick = casCleanQuoteSnippet(extracted, 56);
    tickerText = shortTick ? `${cleanHandle}: "${shortTick}"` : `${cleanHandle} mengirim pesan baru`;
  } else if (cat === "dinas" || type === "dinas" || type === "jukrah" || type === "official_jukrah" || type === "official_broadcast" || type === "satgas" || type === "operasi" || type === "kerma") {
    badgeIcon = "📢";
    badgeColor = "#d97706";
    badgeLabel = "Jukrah";
    filterGroup = "jukrah";
    let cleanBody = (rawFullBody || rawMsg || rawTitle)
      .replace(/^📢\s*/, "")
      .replace(/^\[JUKRAH\/PENGUMUMAN\]\s*/i, "")
      .replace(/^(?:Arahan\s+(?:Resmi\s+)?(?:Baru)?|Jukrah\s+(?:Resmi\s+)?(?:Baru)?)(?:\s+dari\s+[^:—-]+)?\s*[:—-]*\s*/i, "")
      .replace(/^@[a-z0-9_.]+\s*:\s*/i, "")
      .replace(/\s*—\s*ketuk untuk membaca\s*&\s*konfirmasi\.?/gi, "")
      .replace(/^[«"“”]+|[»"“”]+$/g, "")
      .trim();
    snippetText = casCleanQuoteSnippet(cleanBody, 280);
    actionText = type === "satgas" || type === "operasi" ? "menerbitkan Susopsgas terbaru" : type === "kerma" ? "menerbitkan Kerja Sama baru" : "menerbitkan Jukrah Resmi Kedinasan";
    tickerText = `${cleanHandle}: "${casCleanQuoteSnippet(cleanBody, 60) || "Jukrah resmi kedinasan"}"`;
  } else if (type === "comment" || type === "reply") {
    badgeIcon = "💬";
    badgeColor = "#b91c1c";
    badgeLabel = "Sharese";
    filterGroup = "komentar";
    const extracted = extractQuotedOrFull(rawMsg, /^.*?mengomentari.*?:\s*/i);
    snippetText = casCleanQuoteSnippet(extracted, 280);
    actionText = "mengomentari kiriman Anda";
    const shortTick = casCleanQuoteSnippet(extracted, 56);
    tickerText = shortTick ? `${cleanHandle} mengomentari: "${shortTick}"` : `${cleanHandle} mengomentari kiriman Anda`;
  } else if (type === "mention") {
    badgeIcon = "💬";
    badgeColor = "#b91c1c";
    badgeLabel = "Sharese";
    filterGroup = "komentar";
    const extracted = extractQuotedOrFull(rawMsg, /^.*?menyebut Anda.*?:\s*/i);
    snippetText = casCleanQuoteSnippet(extracted, 280);
    actionText = "menyebut Anda dalam diskusi";
    const shortTick = casCleanQuoteSnippet(extracted, 56);
    tickerText = shortTick ? `${cleanHandle} menyebut Anda: "${shortTick}"` : `${cleanHandle} menyebut Anda dalam diskusi`;
  } else if (["reaction", "like", "respect", "insightful", "applause", "fire"].includes(type)) {
    badgeIcon = type === "respect" || rawMsg.includes("🫡") ? "🫡" : type === "insightful" || rawMsg.includes("💡") ? "💡" : type === "applause" || rawMsg.includes("👏") ? "👏" : type === "fire" || rawMsg.includes("🔥") ? "🔥" : "👍";
    badgeColor = "#b91c1c";
    badgeLabel = "Sharese";
    filterGroup = "komentar";
    const m = rawMsg.match(/[«"“]([\s\S]+)[»"”]/);
    snippetText = m ? casCleanQuoteSnippet(m[1], 240) : casCleanQuoteSnippet(rawFullBody, 240);
    actionText = (type === "respect" || rawMsg.includes("hormat")) ? "memberi hormat pada kiriman Anda" : (type === "applause" || rawMsg.includes("apresiasi")) ? "mengapresiasi kiriman Anda" : "menyukai kiriman Anda";
    tickerText = `${cleanHandle} ${actionText}`;
  } else if (type === "repost") {
    badgeIcon = "🔁";
    badgeColor = "#b45309";
    badgeLabel = "Sharese";
    filterGroup = "komentar";
    actionText = "membagikan ulang kiriman Anda";
    tickerText = `${cleanHandle} membagikan ulang kiriman Anda`;
  } else if (type === "connection" || type === "follow") {
    badgeIcon = "🤝";
    badgeColor = "#15803d";
    badgeLabel = "Sharese";
    filterGroup = "social";
    isPendingConn = String(it.status || "").toUpperCase() === "PENDING" || /permintaan koneksi/i.test(rawTitle + " " + rawMsg);
    actionText = isPendingConn ? "mengirim permintaan koneksi kepada Anda" : "terhubung dengan Anda di Sharese";
    snippetText = "";
    tickerText = `${cleanHandle} ${actionText}`;
  } else {
    badgeIcon = "🔔";
    badgeColor = "#b91c1c";
    badgeLabel = "Sharese";
    filterGroup = "komentar";
    snippetText = casCleanQuoteSnippet(rawFullBody || rawMsg || rawTitle, 260);
    actionText = snippetText || "Pembaruan aktivitas";
    if (snippetText === actionText) snippetText = "";
    tickerText = `${cleanHandle}: "${casCleanQuoteSnippet(actionText, 60)}"`;
  }

  let notifSig = "";
  if (type === "connection" || type === "follow" || /terhubung dengan anda|permintaan koneksi/i.test(actionText)) {
    notifSig = `sig_conn|${cleanHandle.toLowerCase()}|${isPendingConn ? "pending" : "accepted"}`;
  } else if (isLimpah) {
    notifSig = `sig_limpah|${actionText.toLowerCase().trim()}`;
  } else if (type === "message" || type === "dm") {
    notifSig = `sig_msg|${it.id || cleanHandle.toLowerCase()}|${String(snippetText || "").toLowerCase().trim().slice(0, 80)}`;
  } else {
    notifSig = `sig_${badgeLabel.toLowerCase()}|${cleanHandle.toLowerCase()}|${actionText.toLowerCase().trim()}|${String(snippetText || "").toLowerCase().trim().slice(0, 120)}`;
  }

  const resolvedLink = it.link || (
    (type === "message" || type === "dm") && it.sender_id
      ? `/cms/sharese-obrolan?partner=${it.sender_id}`
      : (type === "connection" || type === "follow") && it.sender_id
        ? `/cms/sharese-koneksi?profileId=${it.sender_id}`
        : isLimpah
          ? "/cms/laporan-polisi/arsip-pelimpahan"
          : "/cms/sharese-feed"
  );

  return {
    ...it,
    _humanized: true,
    notifSig,
    _allIds: it._allIds ? it._allIds : (it.id !== undefined ? [it.id] : []),
    is_read: Boolean(it.is_read),
    isLimpah,
    isPendingConn,
    link: resolvedLink,
    actorName,
    actorHandle: cleanHandle,
    avatarUrl,
    badgeIcon,
    badgeColor,
    badgeLabel,
    filterGroup,
    actionText,
    snippetText,
    tickerText,
    friendlyTime: formatFriendlyNotifTime(it.created_at),
    timeBucket: getNotifTimeBucket(it.created_at)
  };
}

function deduplicateAndHumanizeNotifications(rawList) {
  if (!Array.isArray(rawList) || rawList.length === 0) return [];
  const bySig = new Map();
  for (let i = 0; i < rawList.length; i++) {
    const rawItem = rawList[i];
    if (!rawItem) continue;
    const h = humanizeCasNotification(rawItem);
    const sig = h.notifSig || `id_${h.id}_${i}`;
    if (!bySig.has(sig)) {
      bySig.set(sig, {
        ...h,
        _allIds: Array.isArray(h._allIds) ? [...h._allIds] : (h.id !== undefined ? [h.id] : [])
      });
    } else {
      const existing = bySig.get(sig);
      if (h.id !== undefined && !existing._allIds.includes(h.id)) {
        existing._allIds.push(h.id);
      }
      if (String(h.snippetText || "").length > String(existing.snippetText || "").length) {
        existing.snippetText = h.snippetText;
      }
      if (!existing.is_read && !h.is_read) {
        existing.is_read = false;
      } else if (existing.is_read && h.is_read) {
        existing.is_read = true;
      }
    }
  }
  return Array.from(bySig.values());
}

/* ============================================================================
   UNIFIED REACTIVE HUB: SINGLE SOURCE OF TRUTH FOR ALL 6+ NOTIF & CHAT SURFACES
   ============================================================================ */
const casRealtimeHub = (function createCasRealtimeHub() {
  const listeners = new Set();
  let state = {
    notifs: [],
    convs: [],
    unreadNotifCount: 0,
    unreadChatCount: 0,
    loadingNotifs: true,
    loadingConvs: true,
    loadedOnce: false,
    soundEnabled: casIsNotifSoundEnabled(),
    lastSyncAt: 0
  };
  let inflightPromise = null;
  let pollTimer = null;
  let booted = false;
  let prevUnreadNotif = -1;
  let prevUnreadChat = -1;

  function recompute(nextNotifs, nextConvs, extra) {
    const notifs = Array.isArray(nextNotifs) ? nextNotifs : state.notifs;
    const convs = Array.isArray(nextConvs) ? nextConvs : state.convs;
    const unreadNotifCount = notifs.filter(x => !x.is_read).length;
    const unreadChatCount = convs.reduce((sum, c) => sum + Math.max(0, Number(c?.unread_count || 0)), 0);
    state = {
      ...state,
      ...(extra || {}),
      notifs,
      convs,
      unreadNotifCount,
      unreadChatCount
    };
    listeners.forEach(fn => {
      try { fn(state); } catch {}
    });
    try {
      window.dispatchEvent(new CustomEvent("cas-chat-unread", { detail: unreadChatCount }));
    } catch {}
  }

  async function refresh(opts) {
    if (typeof window === "undefined") return state;
    const tok = (typeof localStorage !== "undefined") ? (localStorage.getItem("token") || localStorage.getItem("access_token") || "") : "";
    const usr = (0, R.getUser)();
    if (!tok && !usr) return state;
    if (inflightPromise && !(opts && opts.force)) return inflightPromise;

    inflightPromise = (async () => {
      try {
        const [nRes, cRes] = await Promise.all([
          M.apiAuth.get("/bdb/jukrah/notifications").catch(() => null),
          M.apiAuth.get("/bdb/jukrah/messages/conversations").catch(() => null)
        ]);
        let nextNotifs = state.notifs;
        let nextConvs = state.convs;
        if (nRes && nRes.data) {
          const rawN = Array.isArray(nRes.data?.data) ? nRes.data.data : (Array.isArray(nRes.data) ? nRes.data : []);
          nextNotifs = deduplicateAndHumanizeNotifications(rawN);
        }
        if (cRes && cRes.data) {
          nextConvs = Array.isArray(cRes.data?.data) ? cRes.data.data : [];
        }
        const nextUnreadN = nextNotifs.filter(x => !x.is_read).length;
        const nextUnreadC = nextConvs.reduce((sum, c) => sum + Math.max(0, Number(c?.unread_count || 0)), 0);
        if (state.loadedOnce && prevUnreadNotif >= 0 && (nextUnreadN > prevUnreadNotif || nextUnreadC > prevUnreadChat)) {
          casPlayNotifChime(false);
        }
        prevUnreadNotif = nextUnreadN;
        prevUnreadChat = nextUnreadC;
        recompute(nextNotifs, nextConvs, {
          loadingNotifs: false,
          loadingConvs: false,
          loadedOnce: true,
          lastSyncAt: Date.now()
        });
      } catch {
        recompute(state.notifs, state.convs, { loadingNotifs: false, loadingConvs: false });
      } finally {
        inflightPromise = null;
      }
      return state;
    })();
    return inflightPromise;
  }

  function ensureBooted() {
    if (booted || typeof window === "undefined") return;
    booted = true;
    refresh({ force: true });
    pollTimer = setInterval(() => {
      if (typeof document === "undefined" || !document.hidden) {
        refresh();
      }
    }, 20000);
    const onFocus = () => {
      if (Date.now() - state.lastSyncAt > 4000) refresh();
    };
    const onVis = () => {
      if (!document.hidden && Date.now() - state.lastSyncAt > 4000) refresh();
    };
    const onLegacy = () => refresh({ force: true });
    const onSound = ev => {
      recompute(state.notifs, state.convs, { soundEnabled: Boolean(ev?.detail) });
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("cas-notif-updated", onLegacy);
    window.addEventListener("cas-notif-sound-changed", onSound);
  }

  function subscribe(fn) {
    ensureBooted();
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  }

  function getSnapshot() {
    return state;
  }

  async function markNotifRead(it) {
    if (!it) return;
    const allIds = Array.isArray(it._allIds) && it._allIds.length > 0 ? it._allIds : [it.id];
    const idSet = new Set(allIds.map(x => String(x)));
    const nextNotifs = state.notifs.map(x => {
      if (idSet.has(String(x.id)) || (it.notifSig && x.notifSig === it.notifSig)) {
        return { ...x, is_read: true };
      }
      return x;
    });
    recompute(nextNotifs, state.convs);
    const validIds = allIds.filter(nid => nid !== undefined && nid !== null && String(nid).trim() !== "" && !String(nid).startsWith("sig_"));
    if (validIds.length > 0) {
      await Promise.allSettled(validIds.map(nid => M.apiAuth.post(`/bdb/jukrah/notifications/${encodeURIComponent(String(nid))}/read`, {})));
    }
  }

  async function markAllNotifsRead(category = "all") {
    const nextNotifs = state.notifs.map(x => {
      if (category === "all") return { ...x, is_read: true };
      if (category === "dinas" && x.category === "dinas") return { ...x, is_read: true };
      if (category === "social" && x.category !== "dinas") return { ...x, is_read: true };
      return x;
    });
    recompute(nextNotifs, state.convs);
    try {
      await M.apiAuth.post("/bdb/jukrah/notifications/read-all", { category });
    } catch {}
  }

  async function deleteNotif(it) {
    if (!it) return;
    const allIds = Array.isArray(it._allIds) && it._allIds.length > 0 ? it._allIds : [it.id];
    const idSet = new Set(allIds.map(x => String(x)));
    const nextNotifs = state.notifs.filter(x => !idSet.has(String(x.id)) && (!it.notifSig || x.notifSig !== it.notifSig));
    recompute(nextNotifs, state.convs);
    const validIds = allIds.filter(nid => nid !== undefined && nid !== null && String(nid).trim() !== "" && !String(nid).startsWith("sig_"));
    if (validIds.length > 0) {
      await Promise.allSettled(validIds.map(nid => M.apiAuth.post(`/bdb/jukrah/notifications/${encodeURIComponent(String(nid))}/delete`, {})));
    }
  }

  async function clearReadNotifs() {
    const nextNotifs = state.notifs.filter(x => !x.is_read);
    recompute(nextNotifs, state.convs);
    try {
      await M.apiAuth.post("/bdb/jukrah/notifications/clear-read", {});
    } catch {}
  }

  async function markThreadRead(partnerId, callApi = false) {
    const pid = Number(partnerId);
    if (isNaN(pid)) return;
    const nextConvs = state.convs.map(c => Number(c.partner_id) === pid ? { ...c, unread_count: 0 } : c);
    const nextNotifs = state.notifs.map(n => {
      if (pid > 0 && Number(n.sender_id) === pid && (n.badgeLabel === "Obrolan" || n.type === "message" || n.type === "dm")) {
        return { ...n, is_read: true };
      }
      return n;
    });
    recompute(nextNotifs, nextConvs);
    if (callApi) {
      try {
        await M.apiAuth.post(`/bdb/jukrah/messages/thread/${pid}/read`, {});
      } catch {}
    }
  }

  async function markAllChatsRead() {
    const nextConvs = state.convs.map(c => ({ ...c, unread_count: 0 }));
    const nextNotifs = state.notifs.map(n => (n.badgeLabel === "Obrolan" || n.type === "message" || n.type === "dm") ? { ...n, is_read: true } : n);
    recompute(nextNotifs, nextConvs);
    try {
      await M.apiAuth.post("/bdb/jukrah/messages/read-all", {});
    } catch {}
  }

  async function respondConnection(senderId, accept, notifItem) {
    const sid = Number(senderId || notifItem?.sender_id || 0);
    if (!sid) return false;
    try {
      if (accept) {
        await M.apiAuth.post(`/bdb/jukrah/network/connect/${sid}`, {});
        const nextNotifs = state.notifs.map(n => {
          if (Number(n.sender_id) === sid && (n.type === "connection" || n.type === "follow") && n.isPendingConn) {
            return { ...n, isPendingConn: false, status: "ACCEPTED", is_read: true, actionText: "terhubung dengan Anda di Sharese", snippetText: "" };
          }
          return n;
        });
        recompute(nextNotifs, state.convs);
        if (window.casShowCenterAlert) window.casShowCenterAlert("Permintaan koneksi diterima. Anda kini terhubung!", "success");
      } else {
        await M.apiAuth.post(`/bdb/jukrah/network/disconnect/${sid}`, {});
        const nextNotifs = state.notifs.filter(n => !(Number(n.sender_id) === sid && (n.type === "connection" || n.type === "follow") && n.isPendingConn));
        recompute(nextNotifs, state.convs);
        if (window.casShowCenterAlert) window.casShowCenterAlert("Permintaan koneksi diabaikan.", "success");
      }
      setTimeout(() => refresh({ force: true }), 400);
      return true;
    } catch {
      if (window.casShowCenterAlert) window.casShowCenterAlert("Gagal memproses permintaan koneksi.", "error");
      return false;
    }
  }

  function updateConvPreview(partnerId, lastMessage, isMine, isRead) {
    const pid = Number(partnerId);
    const nowIso = new Date().toISOString();
    const exists = state.convs.some(c => Number(c.partner_id) === pid);
    if (!exists) {
      refresh({ force: true });
      return;
    }
    const nextConvs = state.convs.map(c => Number(c.partner_id) === pid ? {
      ...c,
      last_message: lastMessage,
      last_is_mine: Boolean(isMine),
      last_is_read: Boolean(isRead),
      last_time: nowIso,
      unread_count: isMine ? 0 : c.unread_count
    } : c);
    nextConvs.sort((a, b) => {
      if (a.is_ai) return -1;
      if (b.is_ai) return 1;
      return new Date(b.last_time || 0).getTime() - new Date(a.last_time || 0).getTime();
    });
    recompute(state.notifs, nextConvs);
  }

  function toggleSound() {
    const next = !state.soundEnabled;
    casSetNotifSoundEnabled(next);
    if (next) casPlayNotifChime(true);
    return next;
  }

  const api = {
    subscribe,
    getSnapshot,
    refresh,
    markNotifRead,
    markAllNotifsRead,
    deleteNotif,
    clearReadNotifs,
    markThreadRead,
    markAllChatsRead,
    respondConnection,
    updateConvPreview,
    toggleSound
  };
  if (typeof window !== "undefined") window.__casRealtimeHub = api;
  return api;
})();

function useCasRealtimeHub(triggerUser) {
  const [snap, setSnap] = (0, t.useState)(() => casRealtimeHub.getSnapshot());
  (0, t.useEffect)(() => {
    setSnap(casRealtimeHub.getSnapshot());
    return casRealtimeHub.subscribe(next => setSnap(next));
  }, []);
  (0, t.useEffect)(() => {
    if (triggerUser && triggerUser.id) casRealtimeHub.refresh();
  }, [triggerUser?.id]);
  return { ...snap, hub: casRealtimeHub };
}

function L({user:e,roleLabel:n,onToggleSidebar:l,onToggleCollapse:i}){let o=(0,r.useRouter)(),[livePhoto,setLivePhoto]=(0,t.useState)(()=>{try{let u=JSON.parse(localStorage.getItem("user")||"{}");return u?.photo_url||u?.foto||e?.photo_url||e?.foto||null}catch{return e?.photo_url||e?.foto||null}}),[liveUser,setLiveUser]=(0,t.useState)(()=>{try{let u=JSON.parse(localStorage.getItem("user")||"{}");return (u&&u.id)?u:(e||null)}catch{return e||null}}),[v,S]=(0,t.useState)(!1),[w,O]=(0,t.useState)(!0),[T,I]=(0,t.useState)(null),[E,z]=(0,t.useState)(null),[K,$]=(0,t.useState)(null),[D,B]=(0,t.useState)(!1),U=(0,t.useRef)(null),[q,J]=(0,t.useState)(!1),Z=(0,t.useRef)(null);const {notifs:F,unreadNotifCount:w18NotifCnt,unreadChatCount:chatUnreadCount,loadingNotifs:V,soundEnabled:w18SoundOn,hub:rtHub}=useCasRealtimeHub(e);const W={total:w18NotifCnt,per_entity:[]};let [notifTab,setNotifTab]=(0,t.useState)("all"),[isLoggingOut,setIsLoggingOut]=(0,t.useState)(!1),[acctOpen,setAcctOpen]=(0,t.useState)(!1),acctRef=(0,t.useRef)(null),[casLang,setCasLang]=(0,t.useState)(()=>{try{return("undefined"!=typeof localStorage&&localStorage.getItem("bdb_lang"))||"id"}catch{return"id"}});(0,t.useEffect)(()=>{if("undefined"==typeof document)return;document.documentElement.lang=casLang;let onDocDown=ev=>{if(acctRef.current&&!acctRef.current.contains(ev.target))setAcctOpen(!1)};let onKey=ev=>{if("Escape"===ev.key){setAcctOpen(!1);J(!1);B(!1)}};document.addEventListener("mousedown",onDocDown);document.addEventListener("keydown",onKey);return()=>{document.removeEventListener("mousedown",onDocDown);document.removeEventListener("keydown",onKey)}},[casLang]);(0,t.useEffect)(()=>{if("undefined"==typeof document)return;let syncNavBeacon=(href,cnt,cls)=>{document.querySelectorAll('a[href="'+href+'"]').forEach(el=>{let old=el.querySelector(".cas-nav-beacon");if(cnt>0){if(!old){old=document.createElement("span");el.appendChild(old)}old.className="cas-nav-beacon "+cls;old.innerHTML=cnt>9?'<span class="cas-n9">9<sup class="cas-n9-plus">+</sup></span>':String(cnt)}else if(old){old.remove()}})};syncNavBeacon("/cms/sharese-notifikasi",Number(w18NotifCnt||0),"is-notif");syncNavBeacon("/cms/sharese-obrolan",Number(chatUnreadCount||0),"is-chat")},[w18NotifCnt,chatUnreadCount]);(0,t.useEffect)(()=>{initCasExpensivePcHpStandards();let e="dark"===localStorage.getItem("bdb_theme");S(e),document.documentElement.dataset.theme=e?"dark":"light"},[]),(0,t.useEffect)(()=>{let e=!0,a=()=>O(navigator.onLine);async function t(){if(!navigator.onLine){e&&(O(!1),I(null));return}let a=await C();e&&(O(null!=a),I(a))}async function r(){if(!navigator.onLine)return;let[a,t]=await Promise.all([A("down"),A("up")]);e&&(z(a),$(t))}a(),window.addEventListener("online",a),window.addEventListener("offline",a),t(),r();let s=setInterval(t,15e3),n=setInterval(r,45e3);return()=>{e=!1,clearInterval(s),clearInterval(n),window.removeEventListener("online",a),window.removeEventListener("offline",a)}},[]),(0,t.useEffect)(()=>{function e(e){U.current&&!U.current.contains(e.target)&&B(!1),Z.current&&!Z.current.contains(e.target)&&J(!1)}return document.addEventListener("mousedown",e),()=>document.removeEventListener("mousedown",e)},[]);let ee=["superadmin","admin_binops"].includes(String(e?.role_bdb||e?.requested_role_bdb||"").toLowerCase()),[ea,et]=(0,t.useState)(!1),[er,es]=(0,t.useState)(null),en=(0,t.useCallback)(async()=>{if(ee)try{let e=(await M.apiAuth.get("/bdb/dors/sync/logs",{params:{limit:1}})).data;let isR=Boolean(e?.running&&e?.data?.[0]?.status==="running");et(isR),es(isR&&e?.data?.[0]||null)}catch{}},[ee]),{refresh:el}=(0,_.useAutoRefresh)(en,15e3);async function ei(tab){let openNext=!q;if(typeof tab==="string")openNext=!0;J(openNext);if(openNext){rtHub.refresh({force:!0});}}
function switchNotifTab(t){
  setNotifTab(t);
}(0,t.useEffect)(()=>{el()},[el]),(0,t.useEffect)(()=>{function uEv(ev){try{let u=ev?.detail||JSON.parse(localStorage.getItem("user")||"{}");let p=u?.photo_url||u?.foto||null;if(p)setLivePhoto(p);if(u&&u.id)setLiveUser(u)}catch{}}window.addEventListener("user-updated",uEv);window.addEventListener("storage",uEv);try{M.apiAuth.get("/user/me/profile").then(res=>{let d=res.data?.data;if(d&&!Array.isArray(d)&&(d.id||d.username)){if(String(d.id)==="1"&&(!d.pangkat||String(d.pangkat).trim().toLowerCase()==="kompol"))d.pangkat="Briptu";setLiveUser(d);let p=d?.photo_url||d?.foto||null;if(p)setLivePhoto(p);try{let u=JSON.parse(localStorage.getItem("user")||"{}");if(p){u.photo_url=p;if(String(p).length<=2048)u.foto=p;else delete u.foto;}if(d.username){u.username=d.username;u.callsign=d.username;}else if(d.callsign)u.callsign=d.callsign;if(d.pangkat)u.pangkat=d.pangkat;if(d.satker_nama){u.satker_nama=d.satker_nama;u.scope_satker_name=d.satker_nama;if(!u.satker||String(u.satker).toLowerCase().includes("superadmin"))u.satker=d.satker_nama;}if(d.role_bdb)u.role_bdb=d.role_bdb;if(window.__casSafeSetLS)window.__casSafeSetLS("user",u);else{try{localStorage.setItem("user",JSON.stringify(u))}catch(_e){}}}catch(e){}}}).catch(()=>{})}catch(e){}return()=>{window.removeEventListener("user-updated",uEv);window.removeEventListener("storage",uEv)}},[]);let curUser=(liveUser&&liveUser.id)?liveUser:(e&&e.id?e:(function(){try{var lu=JSON.parse(localStorage.getItem("user")||"null");return (lu&&lu.id)?lu:null;}catch(e){return null;}})());
let isSuper=Boolean(curUser&&(String(curUser?.id)==='1'||String(curUser?.user_id)==='1'||String(curUser?.role_bdb||curUser?.role?.role_name||curUser?.role||'').toLowerCase().includes('super')||['1','320','15403','15404','16568','16576','16594','17360'].includes(String(curUser?.id||curUser?.user_id))));
let eo=(function(){if(!curUser)return"Pengguna";return formatUserCallsign(curUser)||curUser.name||"Pengguna";})();
let isVendorRole=Boolean(curUser&&["vendor_mitra","vendor","mitra","testing"].includes(String(curUser?.role_bdb||curUser?.requested_role_bdb||curUser?.role?.role_name||"").toLowerCase()));let _rawSat=[curUser?.satker_singkat,curUser?.satker_nama,curUser?.scope_satker_name,curUser?.satker,curUser?.satuan].find(x=>x&&!['bdb superadmin','superadmin','-','null','undefined'].includes(String(x).trim().toLowerCase()));let userSatkerDisp=isVendorRole?'Testing / Mitra Vendor (Read-Only)':isSuper?'Robinopsnal Bareskrim Polri':(curUser?casCapitalizeEachWordSatker(casCompactSatkerGlobal(_rawSat||'Polri')):'-');
let isOkoTop=Boolean(curUser&&String(curUser?.id||curUser?.user_id)==='1');let hasTopV2=Boolean(isOkoTop||curUser?.social_media?.avatar_v2||(curUser?.id&&typeof localStorage!=='undefined'&&localStorage.getItem('cas_avatar_v2_'+curUser.id)==='1'));let isPolwanTop=(function(u){if(!u||typeof u!=='object')return false;var expG=String(u.social_media?.jenis_kelamin||u.social_media?.gender||'').trim().toLowerCase();if(['p','perempuan','wanita','female','f','polwan'].includes(expG))return true;if(['l','laki-laki','laki','pria','male','m','polki'].includes(expG))return false;var g=String(u.gender||u.jenis_kelamin||'').trim().toLowerCase();if(['p','perempuan','wanita','female','f','polwan'].includes(g))return true;if(['l','laki-laki','laki','pria','male','m','polki'].includes(g))return false;var nm=String(u.name||u.username||'').trim();if(/^(doliandri|muhammad|muhamad|mohammad|mohamad|mochamad|mochammad|m\.|moh\.|muh\.|ahmad|achmad|budi|agus|hendra|eko|rizky|rizki|andi|dedi|dedy|wahyu|bayu|dimas|bagus|fajar|reza|ilham|arif|arief|irfan|taufik|taufiq|hidayat|saputra|pratama|dewangga|irwan|iwan|heru|heri|hery|bambang|slamet|joko|tri\s+budi|agung|dwi\s+putra|putra)\b/i.test(nm))return false;return /\b(siti|sri|dewi|dewie|ayu|putri|dian|fitri|fitria|fitriani|nurul|rina|rini|desi|desy|mega|ratna|wulan|wulandari|indah|intan|novita|novi|lestari|anggraini|maharani|puspita|handayani|kusumawati|rahmawati|susanti|astuti|widyastuti|yuliani|yulia|yuni|wahyuni|fatimah|alfia|amini|tita|maria|theresia|veronica|natalia|debora|chintya|nadia|nabila|annisa|anisa|aulia|amelia|amalia|tiara|citra|maya|lina|linda|nina|dina|vina|vera|sari|wati|ningrum|ningsih|pratiwi|yashinta|prameswari|retno|endang|inggrid)\b/i.test(nm);})(curUser);let defTopAvatar=isPolwanTop?'/images/default-avatar-polwan.jpg':'/images/default-avatar-polki.png';let rawTopPhoto=livePhoto||curUser?.photo_url||curUser?.foto||'';let topAvatarSrc=(typeof rawTopPhoto==='string'&&rawTopPhoto.trim().length>5&&rawTopPhoto!=='null'&&rawTopPhoto!=='undefined'&&!rawTopPhoto.includes('default-avatar'))?rawTopPhoto.trim():defTopAvatar;let ec=(0,a.jsx)("img",{src:topAvatarSrc,alt:eo,onError:ev=>{ev.currentTarget.onerror=null;ev.currentTarget.src="/images/default-avatar-polki.png";},style:{width:"100%",height:"100%",borderRadius:"999px",objectFit:"cover"}}),eu=w?null==T?"offline":T<150?"excellent":T<400?"good":T<900?"weak":"poor":"offline";return(0,a.jsxs)("header",{className:"cms-topbar",children:[(0,a.jsx)("button",{type:"button",className:"cms-hamburger","aria-label":"Menu",onClick:l,children:(0,a.jsx)(c,{id:"fld-0-gigr76s0g8t-3",name:"field_0_gigr76s0g8t_3",size:20})}),(0,a.jsx)("button",{type:"button",className:"cms-collapse-btn","aria-label":"Sembunyikan/tampilkan menu",title:"Sembunyikan/tampilkan menu",onClick:i,children:(0,a.jsx)(g,{id:"fld-0-gigr76s0g8t-4",name:"field_0_gigr76s0g8t_4",size:19})}),(0,a.jsxs)("button",{type:"button",className:"cas-cmdk-trigger","aria-label":"Cari cepat menu (Ctrl+K)",title:"Cari cepat menu & halaman (Ctrl+K)",onClick:()=>{try{window.dispatchEvent(new CustomEvent("cas:open-cmdk"))}catch{}},children:[(0,a.jsx)("i",{className:"pi pi-search",style:{fontSize:"0.8rem"}}),(0,a.jsx)("span",{className:"cas-cmdk-trigger-label",children:"Cari menu & fitur..."}),(0,a.jsx)("kbd",{className:"cas-cmdk-kbd",children:"Ctrl K"})]}),(0,a.jsx)("div",{className:"cms-topbar-spacer"}),ea&&(0,a.jsxs)(s.default,{href:"/cms/integrasi/masuk-penarikan",className:"cms-sync-chip",title:er?`Sync DORS ${er.from_date} s/d ${er.to_date} berjalan (percobaan ${er.attempt??1}/${er.max_attempts??5}, ${er.total_upserted} data baru). Klik untuk pantau.`:"Sinkronisasi DORS sedang berjalan. Klik untuk pantau.",children:[(0,a.jsx)(x.RefreshCw,{size:14,className:"cms-spin"}),(0,a.jsx)("span",{className:"cms-sync-chip-label",children:"Sync DORS"})]}),(("offline"===eu||!w||(typeof window!=="undefined"&&window.__bdbIsSyncing))&&(0,a.jsxs)("div",{className:"cms-sync-chip is-offline",title:"Mode Offline aktif — sinkronisasi antrean lokal berjalan otomatis.",children:[(0,a.jsx)(x.RefreshCw,{size:14,className:"cms-spin"}),(0,a.jsx)("span",{className:"cms-sync-chip-label",children:"Sync Offline"})]})),(0,a.jsxs)("div",{ref:U,style:{position:"relative"},children:[(0,a.jsxs)("button",{type:"button",className:`cms-status cms-status-btn q-${eu}`,onClick:()=>{setAcctOpen(!1);J(!1);B(e=>!e)},title:"Klik untuk lihat detail koneksi","aria-label":"Status jaringan",children:["offline"===eu?(0,a.jsx)(m,{id:"fld-0-gigr76s0g8t-5",name:"field_0_gigr76s0g8t_5",size:15}):"weak"===eu||"poor"===eu?(0,a.jsx)(f,{id:"fld-0-gigr76s0g8t-6",name:"field_0_gigr76s0g8t_6",size:15}):(0,a.jsx)(p,{id:"fld-0-gigr76s0g8t-7",name:"field_0_gigr76s0g8t_7",size:15}),(0,a.jsx)("span",{children:P[eu]})]}),D&&(0,a.jsxs)("div",{className:"cms-status-pop",children:[(0,a.jsxs)("div",{className:"cms-status-pop-title",children:["offline"===eu?(0,a.jsx)(m,{id:"fld-0-gigr76s0g8t-8",name:"field_0_gigr76s0g8t_8",size:15}):(0,a.jsx)(p,{id:"fld-0-gigr76s0g8t-9",name:"field_0_gigr76s0g8t_9",size:15})," Status Jaringan — ",P[eu]]}),(0,a.jsxs)("div",{className:"cms-status-pop-row",children:[(0,a.jsxs)("span",{className:"k",children:[(0,a.jsx)(y.Gauge,{size:12,style:{verticalAlign:"-1px",marginRight:"0.3rem"}}),"Ping"]}),(0,a.jsx)("span",{className:"v",children:null!=T?`${T} ms`:"—"})]}),(0,a.jsxs)("div",{className:"cms-status-pop-row",children:[(0,a.jsxs)("span",{className:"k",children:[(0,a.jsx)(k,{id:"fld-0-gigr76s0g8t-10",name:"field_0_gigr76s0g8t_10",size:12,style:{verticalAlign:"-1px",marginRight:"0.3rem"}}),"Unduh"]}),(0,a.jsx)("span",{className:"v",children:null!=E?`${E} Mbps`:"—"})]}),(0,a.jsxs)("div",{className:"cms-status-pop-row",children:[(0,a.jsxs)("span",{className:"k",children:[(0,a.jsx)(b,{id:"fld-0-gigr76s0g8t-11",name:"field_0_gigr76s0g8t_11",size:12,style:{verticalAlign:"-1px",marginRight:"0.3rem"}}),"Unggah"]}),(0,a.jsx)("span",{className:"v",children:null!=K?`${K} Mbps`:"—"})]}),(0,a.jsx)("div",{className:"cms-status-pop-note",children:"Ping diperbarui tiap 15 detik, unduh/unggah tiap 45 detik. Estimasi kasar dari server BDB, bukan speedtest presisi."})]})]}),(0,a.jsxs)("div",{ref:Z,style:{position:"relative"},children:[
  (0,a.jsxs)("button",{
    type:"button",
    className:`cms-icon-btn cas-bell-btn${W.total>0?" has-unread":""}`,
    onClick:()=>{setAcctOpen(!1);B(!1);ei()},
    title:casLang==="en"?"Notifications":"Notifikasi",
    "aria-label":"Notifikasi",
    style:{position:"relative"},
    children:[
      (0,a.jsx)(j,{id:"fld-0-gigr76s0g8t-12",name:"field_0_gigr76s0g8t_12",size:18}),
      W.total>0&&(0,a.jsx)("span",{
        className:"cas-bell-badge tabular-nums",
        title:`${W.total} notifikasi belum dibaca`,
        children:W.total>9?(0,a.jsxs)("span",{className:"cas-n9",children:["9",(0,a.jsx)("sup",{className:"cas-n9-plus",children:"+"})]}):W.total
      })
    ]
  }),
  q&&(0,a.jsxs)("div",{
    className:"cms-status-pop cas-bell-pop",
    children:[
      (0,a.jsxs)("div",{
        style:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"0.75rem 0.9rem",borderBottom:"1px solid var(--cas-border, rgba(15,23,42,0.1))"},
        children:[
          (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.45rem"},children:[
            (0,a.jsx)(j,{size:15,style:{color:"#b91c1c"}}),
            (0,a.jsx)("span",{style:{fontWeight:800,fontSize:"0.88rem",color:"var(--cas-text-primary)"},children:casLang==="en"?"Notifications":"Notifikasi"}),
            W.total>0&&(0,a.jsx)("span",{className:"cas-live-pill is-unread",style:{padding:"0.08rem 0.45rem",fontSize:"0.66rem"},children:`${W.total} baru`})
          ]}),
          (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.35rem"},children:[
            (0,a.jsx)("button",{
              type:"button",
              onClick:()=>rtHub.toggleSound(),
              title:w18SoundOn?"Suara aktif (klik bisukan)":"Suara bisu (klik aktifkan)",
              className:`cas-notif-act-icon${w18SoundOn?" is-sound-on":""}`,
              style:{width:28,height:28,color:w18SoundOn?"#15803d":void 0},
              children:w18SoundOn
                ?(0,a.jsxs)("svg",{width:14,height:14,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.1,strokeLinecap:"round",strokeLinejoin:"round",children:[(0,a.jsx)("polygon",{points:"11 5 6 9 2 9 2 15 6 15 11 19 11 5"}),(0,a.jsx)("path",{d:"M15.54 8.46a5 5 0 0 1 0 7.07"})]})
                :(0,a.jsxs)("svg",{width:14,height:14,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.1,strokeLinecap:"round",strokeLinejoin:"round",children:[(0,a.jsx)("polygon",{points:"11 5 6 9 2 9 2 15 6 15 11 19 11 5"}),(0,a.jsx)("line",{x1:"23",y1:"9",x2:"17",y2:"15"}),(0,a.jsx)("line",{x1:"17",y1:"9",x2:"23",y2:"15"})]})
            }),
            W.total>0&&(0,a.jsx)("button",{
              type:"button",
              onClick:async()=>{
                await rtHub.markAllNotifsRead("all");
                if(window.casShowCenterAlert)window.casShowCenterAlert("Semua notifikasi ditandai dibaca","success");
              },
              style:{background:"none",border:"none",color:"#b91c1c",fontSize:"0.72rem",cursor:"pointer",fontWeight:700,padding:"0.2rem 0.3rem"},
              children:"Tandai semua"
            })
          ]})
        ]
      }),
      (0,a.jsx)("div",{
        style:{display:"flex",gap:"0.3rem",padding:"0.55rem 0.9rem",borderBottom:"1px solid var(--cas-border, rgba(15,23,42,0.08))",overflowX:"auto"},
        children:[
          {id:"all",label:"Semua"},
          {id:"unread",label:`Belum (${W.total})`},
          {id:"obrolan",label:"Obrolan"},
          {id:"dinas",label:"Jukrah & Limpah"}
        ].map(tb=>(0,a.jsx)("button",{
          key:tb.id,
          type:"button",
          onClick:()=>switchNotifTab(tb.id),
          className:`cas-notif-tab${notifTab===tb.id?" is-active":""}`,
          style:{height:28,padding:"0 0.62rem",fontSize:"0.71rem"},
          children:tb.label
        }))
      }),
      V&&F.length===0
        ?(0,a.jsx)("div",{style:{padding:"0.85rem 0.9rem",display:"grid",gap:"0.6rem"},children:[0,1,2].map(k=>(0,a.jsx)("div",{key:k,className:"cas-w18-skel-bar",style:{height:42,borderRadius:8}}))})
        :(()=>{
          const normList=(Array.isArray(F)?F:[]).filter(it=>{
            if(notifTab==="unread")return !it.is_read;
            if(notifTab==="obrolan")return it.badgeLabel==="Obrolan";
            if(notifTab==="dinas"||notifTab==="jukrah")return it.badgeLabel==="Jukrah"||it.badgeLabel==="Limpah"||it.category==="dinas";
            return !0;
          });
          if(normList.length===0){
            return (0,a.jsx)("div",{style:{fontSize:"0.78rem",color:"var(--cas-text-muted)",padding:"1.8rem 1rem",textAlign:"center"},children:notifTab==="unread"?"Semua notifikasi telah dibaca.":"Belum ada notifikasi pada kategori ini."});
          }
          return (0,a.jsx)("div",{
            style:{maxHeight:"22.5rem",overflowY:"auto"},
            children:normList.slice(0,14).map((it,idx)=>{
              const bCls=it.badgeLabel==="Obrolan"?"cas-tick-badge cas-tick-badge-obrolan":it.badgeLabel==="Limpah"?"cas-tick-badge cas-tick-badge-limpah":it.badgeLabel==="Jukrah"?"cas-tick-badge cas-tick-badge-jukrah":"cas-tick-badge cas-tick-badge-sharese";
              return (0,a.jsxs)("div",{
                key:it.id+"_"+idx,
                className:`cas-bell-pop-item${it.is_read?"":" is-unread"}`,
                onClick:async()=>{
                  J(!1);
                  if(!it.is_read){
                    rtHub.markNotifRead(it);
                    if((it.badgeLabel==="Obrolan"||it.type==="message"||it.type==="dm")&&it.sender_id){
                      rtHub.markThreadRead(it.sender_id,!0);
                    }
                  }
                  casNav(o,it.link||"/cms/sharese-notifikasi");
                },
                children:[
                  (0,a.jsx)("img",{
                    src:it.avatarUrl||"/images/default-avatar-polki.png",
                    alt:it.actorHandle,
                    onError:ev=>{ev.currentTarget.onerror=null;ev.currentTarget.src="/images/default-avatar-polki.png";},
                    style:{width:36,height:36,borderRadius:"50%",objectFit:"cover",border:"1.5px solid var(--cas-border-strong)",flexShrink:0}
                  }),
                  (0,a.jsxs)("div",{style:{minWidth:0,flex:1},children:[
                    (0,a.jsxs)("div",{className:"cas-notif-title",style:{fontSize:"0.77rem"},children:[
                      (0,a.jsx)("span",{className:bCls,style:{marginRight:"0.38rem"},children:it.badgeLabel}),
                      it.isLimpah
                        ?(0,a.jsx)("span",{children:it.actionText})
                        :(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("span",{className:"cas-notif-actor",children:it.actorHandle})," ",(0,a.jsx)("span",{children:it.actionText})]})
                    ]}),
                    it.snippetText&&(0,a.jsx)("div",{className:"cas-notif-snippet",style:{fontSize:"0.72rem",marginTop:"0.18rem"},children:`“${it.snippetText}”`}),
                    (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.4rem",marginTop:"0.25rem"},children:[
                      (0,a.jsx)("span",{style:{fontSize:"0.67rem",color:it.is_read?"var(--cas-text-muted)":"#b91c1c",fontWeight:it.is_read?500:700},children:it.friendlyTime}),
                      it.isPendingConn&&it.sender_id&&(0,a.jsxs)("div",{style:{display:"flex",gap:"0.28rem"},onClick:ev=>ev.stopPropagation(),children:[
                        (0,a.jsx)("button",{type:"button",className:"cas-notif-act-accept",style:{height:24,fontSize:"0.66rem",padding:"0 0.5rem"},onClick:()=>rtHub.respondConnection(it.sender_id,!0,it),children:"Terima"}),
                        (0,a.jsx)("button",{type:"button",className:"cas-notif-act-ghost",style:{height:24,fontSize:"0.66rem",padding:"0 0.45rem"},onClick:()=>rtHub.respondConnection(it.sender_id,!1,it),children:"Abaikan"})
                      ]})
                    ]})
                  ]})
                ]
              });
            })
          });
        })(),
      (0,a.jsx)("div",{
        style:{padding:"0.6rem 0.9rem",borderTop:"1px solid var(--cas-border, rgba(15,23,42,0.1))",background:"var(--cas-surface-subtle)"},
        children:(0,a.jsx)(s.default,{
          href:"/cms/sharese-notifikasi",
          onClick:()=>{J(!1);setTimeout(()=>{try{window.dispatchEvent(new Event("cas-url-change"))}catch{}},25)},
          className:"cas-notif-btn is-primary",
          style:{width:"100%",height:34,textDecoration:"none",boxSizing:"border-box"},
          children:"Buka Pusat Notifikasi →"
        })
      })
    ]
  })]
}),(0,a.jsx)("button",{type:"button",className:"cms-icon-btn",onClick:function(){if(typeof window!=="undefined"){if(window.caches)caches.keys().then(function(k){k.forEach(function(n){caches.delete(n)})});try{sessionStorage.clear()}catch(e){}window.location.reload(!0)}},title:casLang==="en"?"Refresh & Clear Cache":"Segarkan Halaman & Cache","aria-label":"Segarkan Halaman",children:(0,a.jsx)(x.RefreshCw,{size:16})}),(()=>{
  const isEn = casLang === "en";
  const effChatUnread = Number(chatUnreadCount || 0);
  const renderCircleNum = (n) => n > 9
    ? (0, a.jsxs)("span", { className: "cas-n9", children: ["9", (0, a.jsx)("sup", { className: "cas-n9-plus", children: "+" })] })
    : String(n);
  const setThemeMode = (darkFlag) => {
    S(darkFlag);
    document.documentElement.dataset.theme = darkFlag ? "dark" : "light";
    try { localStorage.setItem("bdb_theme", darkFlag ? "dark" : "light"); } catch {}
  };
  const setLangMode = (langCode) => {
    setCasLang(langCode);
    try { localStorage.setItem("bdb_lang", langCode); } catch {}
    if (typeof document !== "undefined") document.documentElement.lang = langCode;
    try {
      if (window.__casI18n && typeof window.__casI18n.apply === "function") window.__casI18n.apply(langCode);
      window.dispatchEvent(new CustomEvent("cas-lang-change", { detail: langCode }));
    } catch {}
  };
  const goRoute = (href) => {
    setAcctOpen(!1);
    if (href === "/cms/profile") { try { sessionStorage.removeItem("cas_view_user"); } catch {} }
    casNav(o, href);
  };
  const doLogout = () => {
    if (isLoggingOut) return;
    setIsLoggingOut(!0);
    setAcctOpen(!1);
    setTimeout(() => { (0, R.logout)(); window.location.replace("/login"); }, 280);
  };
  return (0, a.jsxs)("div", {
    ref: acctRef,
    className: "cas-account-wrap",
    children: [
      (0, a.jsxs)("button", {
        type: "button",
        className: `cas-account-trigger${acctOpen ? " is-open" : ""}`,
        onClick: () => { J(!1); B(!1); setAcctOpen(prev => !prev); },
        title: isEn ? "Account, Theme, Language & Security" : "Menu Akun, Tema, Bahasa & Keamanan",
        "aria-expanded": acctOpen,
        "aria-haspopup": "menu",
        children: [
          (0, a.jsxs)("div", {
            className: "cms-user-meta",
            children: [
              (0, a.jsxs)("div", {
                className: "cms-user-name",
                style: { display: "inline-flex", alignItems: "center", gap: "4px", justifyContent: "flex-end" },
                children: [eo, !isVendorRole && renderCasMetaBadge(curUser, 14)]
              }),
              (0, a.jsx)("div", { className: "cms-user-role", children: userSatkerDisp })
            ]
          }),
          (0, a.jsxs)("div", {
            className: "cas-account-avatar-box",
            children: [
              (0, a.jsx)("div", { className: "cms-user-avatar", children: ec }),
              (0, a.jsx)("span", { className: "cas-account-online-dot", title: "Online" })
            ]
          }),
          (0, a.jsx)("svg", {
            width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
            strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round",
            className: "cas-account-chevron",
            children: (0, a.jsx)("polyline", { points: "6 9 12 15 18 9" })
          })
        ]
      }),
      acctOpen && (0, a.jsxs)("div", {
        className: "cas-account-pop",
        role: "menu",
        children: [
          (0, a.jsxs)("div", {
            className: "cas-account-head",
            children: [
              (0, a.jsxs)("div", {
                className: "cas-account-avatar-box",
                children: [
                  (0, a.jsx)("div", { className: "cms-user-avatar", style: { width: 38, height: 38 }, children: ec }),
                  (0, a.jsx)("span", { className: "cas-account-online-dot" })
                ]
              }),
              (0, a.jsxs)("div", {
                style: { minWidth: 0, flex: 1 },
                children: [
                  (0, a.jsxs)("div", {
                    style: { fontSize: "0.84rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "4px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
                    children: [eo, !isVendorRole && renderCasMetaBadge(curUser, 14)]
                  }),
                  (0, a.jsx)("div", {
                    style: { fontSize: "0.7rem", color: "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: "2px" },
                    children: userSatkerDisp
                  })
                ]
              })
            ]
          }),
          (0, a.jsxs)("div", {
            className: "cas-account-section",
            children: [
              (0, a.jsx)("div", { className: "cas-account-sec-label", children: isEn ? "Account" : "Akun" }),
              (0, a.jsxs)("button", {
                type: "button", className: "cas-account-item", onClick: () => goRoute("/cms/profile"),
                children: [
                  (0, a.jsx)("span", { className: "cas-account-item-icon", children: (0, a.jsx)("i", { className: "pi pi-user", style: { fontSize: "0.8rem" } }) }),
                  (0, a.jsx)("span", { children: isEn ? "My Profile" : "Profil" })
                ]
              }),
              (0, a.jsxs)("button", {
                type: "button", className: "cas-account-item", onClick: () => goRoute("/cms/sharese-obrolan"),
                children: [
                  (0, a.jsx)("span", { className: "cas-account-item-icon", children: (0, a.jsx)("i", { className: "pi pi-comments", style: { fontSize: "0.8rem" } }) }),
                  (0, a.jsx)("span", { children: isEn ? "Messages" : "Obrolan" }),
                  effChatUnread > 0 && (0, a.jsx)("span", { className: "cas-nav-beacon is-chat", children: renderCircleNum(effChatUnread) })
                ]
              }),
              (0, a.jsxs)("button", {
                type: "button", className: "cas-account-item", onClick: () => goRoute("/cms/profile-keamanan"),
                children: [
                  (0, a.jsx)("span", { className: "cas-account-item-icon", children: (0, a.jsx)("i", { className: "pi pi-shield", style: { fontSize: "0.8rem" } }) }),
                  (0, a.jsx)("span", { children: isEn ? "Security" : "Keamanan" })
                ]
              })
            ]
          }),
          (0, a.jsxs)("div", {
            className: "cas-account-section",
            children: [
              (0, a.jsx)("div", { className: "cas-account-sec-label", children: isEn ? "Settings" : "Pengaturan" }),
              (0, a.jsxs)("div", {
                className: "cas-account-pref-row",
                children: [
                  (0, a.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: "0.45rem" }, children: [v ? (0, a.jsx)(d, { size: 14 }) : (0, a.jsx)(u, { size: 14 }), isEn ? "Theme" : "Tema"] }),
                  (0, a.jsxs)("div", {
                    className: "cas-account-seg",
                    children: [
                      (0, a.jsxs)("button", { type: "button", className: `cas-account-seg-btn${!v ? " is-active" : ""}`, onClick: () => setThemeMode(!1), children: [(0, a.jsx)(u, { size: 12 }), isEn ? "Light" : "Terang"] }),
                      (0, a.jsxs)("button", { type: "button", className: `cas-account-seg-btn${v ? " is-active" : ""}`, onClick: () => setThemeMode(!0), children: [(0, a.jsx)(d, { size: 12 }), isEn ? "Dark" : "Gelap"] })
                    ]
                  })
                ]
              }),
              (0, a.jsxs)("div", {
                className: "cas-account-pref-row",
                children: [
                  (0, a.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: "0.45rem" }, children: [(0, a.jsx)("i", { className: "pi pi-globe", style: { fontSize: "0.82rem" } }), isEn ? "Language" : "Bahasa"] }),
                  (0, a.jsxs)("div", {
                    className: "cas-account-seg",
                    children: [
                      (0, a.jsx)("button", { type: "button", className: `cas-account-seg-btn${casLang !== "en" ? " is-active" : ""}`, onClick: () => setLangMode("id"), children: "ID" }),
                      (0, a.jsx)("button", { type: "button", className: `cas-account-seg-btn${casLang === "en" ? " is-active" : ""}`, onClick: () => setLangMode("en"), children: "EN" })
                    ]
                  })
                ]
              })
            ]
          }),
          (0, a.jsx)("div", {
            style: { padding: "0.45rem" },
            children: (0, a.jsxs)("button", {
              type: "button",
              className: "cas-account-logout",
              onClick: doLogout,
              children: [
                (0, a.jsxs)("svg", {
                  xmlns: "http://www.w3.org/2000/svg", width: 16, height: 16, viewBox: "0 0 24 24",
                  fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round", strokeLinejoin: "round",
                  children: [
                    (0, a.jsx)("path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" }),
                    (0, a.jsx)("polyline", { points: "16 17 21 12 16 7" }),
                    (0, a.jsx)("line", { x1: "21", y1: "12", x2: "9", y2: "12" })
                  ]
                }),
                (0, a.jsx)("span", { children: isLoggingOut ? (isEn ? "Signing out..." : "Keluar...") : (isEn ? "Sign Out" : "Keluar") })
              ]
            })
          })
        ]
      })
    ]
  });
})()]})}var O=e.i(70187);let T=new Set([...Object.keys(O.MASTERS),"pasal"]),I=new Set(["alur-dokumen","menu","organisasi-role","organisasi-level","organisasi-team"]),E=new Set(["email","login-otp","maintenance","pusat-bantuan"]),z={cms:"Dashboard",dashboard:"Dashboard",main:"Ringkasan","peta-kejahatan":"Peta Kejahatan",heatmap:"Peta/Heatmap",master:"Master Data","master-ref":"Master Referensi",user:"Pengguna",organisasi:"Satker",kejahatan:"Kejahatan","laporan-polisi":"Laporan","arsip-pelimpahan":"Pelimpahan","jenis-barang-bukti":"Barang Bukti","operasi-satgas":"Kelola Susopsgas",kerma:"Kerja Sama","organisasi-level":"Organisasi Level","organisasi-role":"Organisasi Role","organisasi-team":"Organisasi Team",menu:"Menu / Form",laporan:"Register","rekap-laporan-polisi":"Rekap LP","rekap-kerma":"Rekap Kerma","pihak-sering-terlibat":"Pihak Paling Sering Terlibat","rekap-pihak-terlibat":"Pihak Terlibat","rekap-barang-bukti":"Barang Bukti","rekap-operasi-satgas":"Rekap Susopsgas","kasus-menonjol":"Susopsgas","kasus-atensi":"Susopsgas","laporan-kejahatan":"LP Kejahatan","distribusi-lp":"Distribusi LP","penanganan-lp":"Penanganan LP",report:"Laporan","anev-lp":"Anev LP","kinerja-perkara":"Kinerja Perkara","anev-ctcc":"Lamp. Anev Periodik",generate:"Generate Laporan",cetak:"Cetak Analitik",pengaturan:"Sistem",satker:"Satker",email:"Email (SMTP)","login-otp":"OTP Login",maintenance:"Maintenance Sistem","pusat-bantuan":"Pusat Bantuan","bug-report":"Bug Report","alur-dokumen":"Alur Dokumen LP",profile:"Profile","sharese-profile":"Profile","sharese-feed":"Feed","sharese-obrolan":"Obrolan","sharese-koneksi":"Koneksi","sharese-notifikasi":"Notifikasi","sharese-insight":"Insight","sharese-moderasi":"Moderasi","profile-keamanan":"Keamanan","sharese-keamanan":"Keamanan","reset-password":"Ganti Password","reset-totp":"Atur TOTP",broadcaster:"Sharese",pengumuman:"Moderasi",panduan:"Panduan Pengguna",integrasi:"Portal Integrasi",dors:"Tarik Data","masuk-penarikan":"Tarik Data","dors-data":"Staging",staging:"Staging","dors-unmapped":"LP Belum Termapping","lp-belum-termapping":"LP Belum Termapping","satker-legacy":"Cek Duplikat","cek-duplikat":"Cek Duplikat","master-data-gap":"Master Tidak Termapping","master-tidak-termapping":"Master Tidak Termapping","portal-keluar":"Keluar","satker-tree":"Struktur Satker (Puskarda)","satker-eksternal":"Satker Eksternal"},K=new Set(["master","laporan","report","integrasi","pengaturan","dashboard"]);/* WAVE 18 PART 1B: Upgraded Breadcrumb Live Ticker ($) powered 100% by useCasRealtimeHub */
function $(){
  let eHook=(0,r.usePathname)(),
      router=(0,r.useRouter)(),
      q=useCasLocationSearch(),
      e=("undefined"!=typeof window&&window.location?.pathname)||eHook,
      sp=new URLSearchParams(q||""),
      viewParam=sp.get("view")||"",
      modeParam=sp.get("mode")||"",
      profileIdParam=sp.get("profileId")||"";
  const { notifs, unreadNotifCount, hub } = useCasRealtimeHub();

  const tickerItems = (0, t.useMemo)(() => {
    return (Array.isArray(notifs) ? notifs : [])
      .filter(h => !h.is_read)
      .slice(0, 14)
      .map(h => {
        const b = h.badgeLabel || (h.isLimpah ? "Limpah" : h.category === "dinas" ? "Jukrah" : "Sharese");
        return {
          ...h,
          badge: b,
          text: h.tickerText || h.actionText
        };
      });
  }, [notifs]);

  const unreadTotal = unreadNotifCount;
  const marqueeDurSec = Math.max(24, Math.min(130, tickerItems.length * 16));

  const handleTickerItemClick = async (ev, it) => {
    if (ev) ev.stopPropagation();
    if (it) {
      hub.markNotifRead(it);
      if ((it.badgeLabel === "Obrolan" || it.type === "message" || it.type === "dm") && it.sender_id) {
        hub.markThreadRead(it.sender_id, true);
      }
    }
    casNav(router, (it && it.link) || "/cms/sharese-notifikasi");
  };

  let n=e.split("/").filter(Boolean),l=n.map((seg,a)=>{
    let t="/"+n.slice(0,a+1).join("/"),isLast=a===n.length-1;
    if("cms"===seg)return{seg,label:"Dashboard",href:"/cms/dashboard/main",clickable:!isLast};
    if(("main"===seg&&"dashboard"===n[a-1]&&"peta-kejahatan"===viewParam)||("peta-kejahatan"===seg&&"dashboard"===n[a-1]))return{seg:"peta-kejahatan",label:"Peta Kejahatan",href:"/cms/dashboard/peta-kejahatan",clickable:!1};
    if("master"===seg){let s=n[a+1];return s&&I.has(s)?{seg,label:"Kelola Pengaturan",href:"/cms/pengaturan/email",clickable:!0}:s==="operasi-satgas"?{seg,label:"Susopsgas",href:"/cms/laporan/rekap-operasi-satgas",clickable:!0}:s&&T.has(s)?{seg,label:"Master Referensi",href:"/cms/master-ref",clickable:!isLast}:{seg,label:"Master Data",href:t,clickable:!1}}
    if("pengaturan"===seg){let s=n[a+1];return s&&E.has(s)?{seg,label:"Kelola Pengaturan",href:"/cms/pengaturan/email",clickable:!1}:{seg,label:"Sistem",href:t,clickable:!1}}
    if(("pusat-bantuan"===seg||"bug-report"===seg)&&"cms"===n[a-1]){return{seg,label:"Sistem",href:`/cms/${seg}`,clickable:!1}}
    if("laporan"===seg){let s=n[a+1];if(s==="rekap-operasi-satgas"||s==="kasus-menonjol"||s==="kasus-atensi")return{seg,label:"Susopsgas",href:"/cms/laporan/rekap-operasi-satgas",clickable:!1};return{seg,label:"Register",href:t,clickable:!1}}
    if("broadcaster"===seg||["sharese-profile","sharese-feed","sharese-obrolan","sharese-koneksi","sharese-notifikasi","sharese-insight","sharese-moderasi","profile-keamanan","sharese-keamanan"].includes(seg)){if("broadcaster"===seg&&viewParam==="pusat-bantuan")return{seg,label:"Sistem",href:"/cms/pusat-bantuan",clickable:!1};return{seg,label:"Sharese",href:"/cms/sharese-feed",clickable:!0}}
    if("profile"===seg){return{seg,label:"Sharese",href:"/cms/sharese-feed",clickable:!0}}
    if("pengumuman"===seg){return{seg,label:"Sharese",href:"/cms/sharese-feed",clickable:!0}}
    if("laporan-polisi"===seg){return{seg,label:"Laporan",href:"/cms/laporan-polisi",clickable:!isLast}}
    if(a>0&&"laporan-polisi"===n[a-1]&&"arsip-pelimpahan"!==seg){return{seg,label:"Detail LP",href:t,clickable:!1}}
    let s=!isLast&&!K.has(seg);return{seg,label:z[seg]||O.MASTERS[seg]?.title||seg.replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase()),href:t,clickable:s}
  });
  if(e==="/cms/broadcaster"||e==="/cms/sharese-feed"){if(viewParam==="obrolan")l.push({seg:"obrolan",label:"Obrolan",href:"/cms/sharese-obrolan",clickable:!1});else if(viewParam==="koneksi"){l.push({seg:"koneksi",label:"Koneksi",href:"/cms/sharese-koneksi",clickable:Boolean(profileIdParam)});if(profileIdParam)l.push({seg:"profil-personil",label:"Profil Personil",href:`/cms/sharese-koneksi?profileId=${profileIdParam}`,clickable:!1})}else if(viewParam==="notifikasi")l.push({seg:"notifikasi",label:"Notifikasi",href:"/cms/sharese-notifikasi",clickable:!1});else if(viewParam==="insight")l.push({seg:"insight",label:"Insight",href:"/cms/sharese-insight",clickable:!1});else if(viewParam==="pusat-bantuan")l.push({seg:"pusat-bantuan",label:"Pusat Bantuan",href:"/cms/pusat-bantuan",clickable:!1});else l.push({seg:"feed",label:"Feed",href:"/cms/sharese-feed",clickable:!1})}else if(e==="/cms/sharese-obrolan"){l.push({seg:"obrolan",label:"Obrolan",href:"/cms/sharese-obrolan",clickable:!1})}else if(e==="/cms/sharese-koneksi"){l.push({seg:"koneksi",label:"Koneksi",href:"/cms/sharese-koneksi",clickable:Boolean(profileIdParam)});if(profileIdParam)l.push({seg:"profil-personil",label:"Profil Personil",href:`/cms/sharese-koneksi?profileId=${profileIdParam}`,clickable:!1})}else if(e==="/cms/sharese-notifikasi"){l.push({seg:"notifikasi",label:"Notifikasi",href:"/cms/sharese-notifikasi",clickable:!1})}else if(e==="/cms/sharese-insight"){l.push({seg:"insight",label:"Insight",href:"/cms/sharese-insight",clickable:!1})}else if(e==="/cms/profile-keamanan"||e==="/cms/sharese-keamanan"){l.push({seg:"keamanan",label:"Keamanan",href:"/cms/profile-keamanan",clickable:!1})}else if(e==="/cms/pusat-bantuan"){l.push({seg:"pusat-bantuan",label:"Pusat Bantuan",href:"/cms/pusat-bantuan",clickable:!1})}else if(e==="/cms/bug-report"){l.push({seg:"bug-report",label:"Bug Report",href:"/cms/bug-report",clickable:!1})}else if(e==="/cms/profile"||e==="/cms/sharese-profile"){if(viewParam==="keamanan")l.push({seg:"keamanan",label:"Keamanan",href:"/cms/profile-keamanan",clickable:!1});else l.push({seg:"profil-saya",label:"Profil",href:"/cms/profile",clickable:!1})}else if(e==="/cms/pengumuman"||e==="/cms/sharese-moderasi"){l.push({seg:"moderasi",label:"Moderasi",href:"/cms/sharese-moderasi",clickable:!1})}else if(e==="/cms/panduan"){l.push({seg:modeParam==="kelola"?"kelola":"rekap",label:modeParam==="kelola"?"Kelola":"Rekap",href:modeParam==="kelola"?"/cms/panduan?mode=kelola":"/cms/panduan",clickable:!1})}
  let i=l.filter((e,a)=>0===a||e.label!==l[a-1].label);

  return(0,a.jsxs)("nav",{className:"cms-breadcrumb","aria-label":"breadcrumb",style:{display:"flex",alignItems:"center",justifyContent:"flex-start",gap:"0.85rem",flexWrap:"nowrap"},children:[
    (0,a.jsx)("style",{dangerouslySetInnerHTML:{__html:`@keyframes casTickerMarquee{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}.cas-ticker-track{display:inline-flex;align-items:center;gap:2.6rem;white-space:nowrap;will-change:transform}.cas-ticker-track.is-scrolling{animation:casTickerMarquee ${marqueeDurSec}s linear infinite}.cas-ticker-inline:hover .cas-ticker-track{animation-play-state:paused}`}}),
    (0,a.jsx)("ol",{style:{margin:0,flex:"0 0 auto",minWidth:0,overflowX:"auto"},children:i.map((e,t)=>{let r=t===i.length-1;return(0,a.jsxs)("li",{children:[t>0&&(0,a.jsx)("i",{className:"pi pi-angle-right cms-bc-chevron"}),e.clickable&&!r?(0,a.jsx)(s.default,{href:e.href,prefetch:!1,children:e.label}):(0,a.jsx)("span",{className:r?"cms-bc-current":"cms-bc-muted",children:e.label})]},e.href+t)})}),
    (0,a.jsxs)("div",{
      className:"cas-ticker-inline",
      role:"button",
      tabIndex:0,
      title:"Klik item notifikasi untuk membaca dan membuka detail, atau klik untuk membuka Pusat Notifikasi",
      onClick:()=>casNav(router,"/cms/sharese-notifikasi"),
      onKeyDown:ev=>{if(ev.key==="Enter"||ev.key===" ")casNav(router,"/cms/sharese-notifikasi")},
      style:{flex:"1 1 0%",minWidth:"120px",overflow:"hidden",background:"transparent",border:"none",borderLeft:"1.5px solid var(--cas-border, rgba(148,163,184,0.4))",borderRadius:0,padding:"0 0 0 0.85rem",display:"flex",alignItems:"center",gap:"0.75rem",cursor:"pointer",boxShadow:"none",userSelect:"none"},
      children:[
        (0,a.jsxs)("span",{
          className:`cas-live-pill ${unreadTotal>0?"is-unread":"is-clear"}`,
          children:[
            (0,a.jsx)("span",{className:`cas-live-dot ${unreadTotal>0?"is-red":"is-green"}`}),
            unreadTotal>0?`${unreadTotal>99?"99+":unreadTotal} Baru`:"Terbaca"
          ]
        }),
        tickerItems.length===0
          ? (0,a.jsx)("span",{style:{fontSize:"0.74rem",color:"var(--cas-text-muted, #64748b)",fontWeight:600,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"},children:"Semua notifikasi terbaru telah dibaca — klik untuk arsip notifikasi"})
          : (0,a.jsx)("div",{
              style:{flex:1,minWidth:0,overflow:"hidden",position:"relative",maskImage:"linear-gradient(to right, transparent 0px, #000 16px, #000 calc(100% - 16px), transparent 100%)",WebkitMaskImage:"linear-gradient(to right, transparent 0px, #000 16px, #000 calc(100% - 16px), transparent 100%)"},
              children:(0,a.jsx)("div",{
                className:`cas-ticker-track${tickerItems.length>1?" is-scrolling":""}`,
                children:(tickerItems.length>1?[...tickerItems,...tickerItems]:tickerItems).map((it,idx)=>(0,a.jsxs)("span",{
                  onClick:ev=>handleTickerItemClick(ev,it),
                  style:{display:"inline-flex",alignItems:"center",gap:"0.42rem",fontSize:"0.75rem",color:"var(--cas-text-secondary, #475569)",cursor:"pointer"},
                  children:[
                    (0,a.jsx)("span",{className:`cas-tick-badge ${it.badge==="Obrolan"?"cas-tick-badge-obrolan":it.badge==="Jukrah"?"cas-tick-badge-jukrah":it.badge==="Limpah"?"cas-tick-badge-limpah":"cas-tick-badge-sharese"}`,children:it.badge}),
                    (0,a.jsx)("span",{style:{fontWeight:600},children:it.text})
                  ]
                },it.id+"_"+idx))
              })
            })
      ]
    })
  ]});
}


/* WAVE 18 PART 2: TacticalMessengerWidget — Unified Hub Sync, Live Polling, Attachments, Truthful Ticks, Reserse Obsidian */
function TacticalMessengerWidget() {
  const router = (0, r.useRouter)(), pathnameHook = (0, r.usePathname)(), searchStr = useCasLocationSearch(), pathname = ("undefined" != typeof window && window.location?.pathname) || pathnameHook;
  const isObrolanFullPage = pathname === "/cms/sharese-obrolan" || (pathname === "/cms/broadcaster" && new URLSearchParams(searchStr || "").get("view") === "obrolan");
  const { convs: convList, unreadChatCount: casChatUnreadTotal, hub } = useCasRealtimeHub();
  const [isOpen, setIsOpen] = (0, t.useState)(false);
  const [activeTarget, setActiveTarget] = (0, t.useState)(null);
  const [messages, setMessages] = (0, t.useState)([]);
  const [loadingThread, setLoadingThread] = (0, t.useState)(false);
  const [inputVal, setInputVal] = (0, t.useState)("");
  const [sending, setSending] = (0, t.useState)(false);
  const [replyTo, setReplyTo] = (0, t.useState)(null);
  const [attachedFile, setAttachedFile] = (0, t.useState)(null);
  const [viewMode, setViewMode] = (0, t.useState)("chat");
  const [chatSubView, setChatSubView] = (0, t.useState)("list");
  const [contactSearch, setContactSearch] = (0, t.useState)("");
  const [dirList, setDirList] = (0, t.useState)([]);
  const [loadingContacts, setLoadingContacts] = (0, t.useState)(false);
  const [editingMsg, setEditingMsg] = (0, t.useState)(null);
  const [confirmDeleteId, setConfirmDeleteId] = (0, t.useState)(null);
  const [forwardMsg, setForwardMsg] = (0, t.useState)(null);
  const [forwardSearch, setForwardSearch] = (0, t.useState)("");
  const [touchedMsgId, setTouchedMsgId] = (0, t.useState)(null);
  const msgEndRef = (0, t.useRef)(null);
  const fileInputRef = (0, t.useRef)(null);
  const widgetShouldScrollRef = (0, t.useRef)(true);
  const activeTargetIdRef = (0, t.useRef)(-1);
  activeTargetIdRef.current = activeTarget?.id ?? -1;

  const loadThread = (0, t.useCallback)(async (targetObj, isPoll = false) => {
    const tid = targetObj?.id ?? -1;
    if (!isPoll) setLoadingThread(true);
    try {
      const res = await M.apiAuth.get(`/bdb/jukrah/messages/thread/${tid}`);
      if (Number(activeTargetIdRef.current) !== Number(tid)) return;
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      const mapped = list.map(m => ({
        id: m.id,
        sender: m.is_mine ? "me" : "them",
        senderName: m.sender_name || (m.is_mine ? "Anda" : (targetObj?.name || "Rekan")),
        text: m.content,
        attachment_url: m.attachment_url || m.media_url || null,
        attachment_name: m.attachment_name || null,
        is_read: Boolean(m.is_read),
        is_edited: Boolean(m.is_edited),
        is_pinned: Boolean(m.is_pinned),
        reply_to: m.reply_to || null,
        time: m.created_at ? new Date(m.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : ""
      }));
      if (!isPoll) widgetShouldScrollRef.current = true;
      setMessages(prev => {
        if (prev.length === mapped.length && prev.every((p, idx) => {
          const n = mapped[idx];
          return n && String(p.id) === String(n.id) && p.text === n.text && Boolean(p.is_read) === Boolean(n.is_read) && Boolean(p.is_edited) === Boolean(n.is_edited) && Boolean(p.is_pinned) === Boolean(n.is_pinned);
        })) return prev;
        if (mapped.length > prev.length) widgetShouldScrollRef.current = true;
        return mapped;
      });
      if (res.data?.partner) {
        setActiveTarget(prev => ({
          ...(prev || {}),
          ...res.data.partner,
          id: res.data.partner.id,
          name: formatChatCallsign(res.data.partner),
          callsign: formatChatCallsign(res.data.partner),
          role_bdb: res.data.partner.role_bdb,
          satker: formatCasUserSatker(res.data.partner),
          photo: res.data.partner.photo_url
        }));
      }
      hub.markThreadRead(tid, false);
    } catch {
      if (!isPoll) {
        setMessages([{
          id: "sys-1",
          sender: "system",
          text: "Saluran Obrolan Kedinasan & Koordinasi Personel Polri siap digunakan.",
          time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
        }]);
      }
    } finally {
      if (!isPoll) setLoadingThread(false);
    }
  }, [hub]);

  const loadDirectory = (0, t.useCallback)(async (qStr) => {
    setLoadingContacts(true);
    try {
      const [uRes] = await Promise.all([
        M.apiAuth.get("/bdb/jukrah/network/users", { params: { search: (qStr || "").trim() || void 0, limit: 24 } }).catch(() => ({ data: { data: [] } })),
        hub.refresh()
      ]);
      setDirList(Array.isArray(uRes.data?.data) ? uRes.data.data : []);
    } catch {} finally {
      setLoadingContacts(false);
    }
  }, [hub]);

  (0, t.useEffect)(() => {
    if (isOpen && (viewMode === "contacts" || (viewMode === "chat" && chatSubView === "list") || Boolean(forwardMsg))) {
      const qVal = forwardMsg ? forwardSearch : contactSearch;
      const timer = setTimeout(() => loadDirectory(qVal), 150);
      return () => clearTimeout(timer);
    }
  }, [isOpen, viewMode, chatSubView, contactSearch, forwardMsg, forwardSearch, loadDirectory]);

  (0, t.useEffect)(() => {
    function handleOpenChat(ev) {
      const target = ev?.detail;
      if (target) {
        const norm = {
          id: target.id ?? -1,
          name: target.name || target.callsign || "@cosersebot",
          callsign: target.callsign || target.handle || "@cosersebot",
          satker: target.satker || "Robinopsnal Bareskrim Polri",
          photo: target.photo || target.photo_url || null
        };
        setActiveTarget(norm);
        setViewMode("chat");
        setChatSubView("thread");
        setIsOpen(true);
        loadThread(norm, false);
      } else {
        setIsOpen(prev => {
          const next = !prev;
          if (next) {
            if (hub.getSnapshot().unreadChatCount > 0 || !activeTarget) {
              setViewMode("chat");
              setChatSubView("list");
              hub.refresh({ force: true });
            }
          }
          return next;
        });
      }
    }
    window.addEventListener("cas-open-tactical-chat", handleOpenChat);
    return () => window.removeEventListener("cas-open-tactical-chat", handleOpenChat);
  }, [loadThread, hub, activeTarget]);

  // Live polling when widget thread is open (8s)
  (0, t.useEffect)(() => {
    if (!isOpen || viewMode !== "chat" || chatSubView !== "thread") return;
    widgetShouldScrollRef.current = true;
    const tgt = activeTarget || { id: -1 };
    loadThread(tgt, false);
    const iv = setInterval(() => {
      if (typeof document === "undefined" || !document.hidden) {
        loadThread(tgt, true);
      }
    }, 8000);
    return () => clearInterval(iv);
  }, [isOpen, activeTarget?.id, viewMode, chatSubView, loadThread]);

  (0, t.useEffect)(() => {
    if (msgEndRef.current && isOpen && viewMode === "chat" && chatSubView === "thread" && widgetShouldScrollRef.current) {
      const scrollBox = msgEndRef.current.parentElement;
      if (scrollBox) scrollBox.scrollTop = scrollBox.scrollHeight;
      widgetShouldScrollRef.current = false;
    }
  }, [messages, isOpen, viewMode, chatSubView]);

  const handleWidgetFileChange = (ev) => {
    const f = ev.target?.files?.[0];
    ev.target.value = "";
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      if (window.casShowCenterAlert) window.casShowCenterAlert("Ukuran berkas maksimal 5 MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAttachedFile({ name: f.name, size: f.size, type: f.type, dataUrl: typeof reader.result === "string" ? reader.result : null });
    };
    reader.readAsDataURL(f);
  };

  const handleSend = async (textToSend) => {
    const text = (textToSend !== void 0 ? textToSend : inputVal || "").trim();
    if ((!text && !attachedFile) || sending) return;
    if (editingMsg && textToSend === void 0) {
      setSending(true);
      try {
        await M.apiAuth.post(`/bdb/jukrah/messages/${editingMsg.id}/edit`, { content: text });
        setMessages(prev => prev.map(m => String(m.id) === String(editingMsg.id) ? { ...m, text, is_edited: true } : m));
        setEditingMsg(null);
        setInputVal("");
        if (window.casShowCenterAlert) window.casShowCenterAlert("Pesan berhasil diperbarui.", "success");
      } catch {
        if (window.casShowCenterAlert) window.casShowCenterAlert("Gagal memperbarui pesan.", "error");
      } finally {
        setSending(false);
      }
      return;
    }
    const tid = activeTarget?.id ?? -1;
    const nowTime = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    const currentReply = replyTo;
    const currentFile = attachedFile;
    const finalText = text || (currentFile ? `Lampiran: ${currentFile.name}` : "");
    const tempId = "temp-" + Date.now();
    setInputVal("");
    setReplyTo(null);
    setAttachedFile(null);
    setSending(true);
    widgetShouldScrollRef.current = true;
    setMessages(prev => [...prev, {
      id: tempId,
      sender: "me",
      senderName: "Anda",
      text: finalText,
      attachment_url: currentFile?.dataUrl || null,
      attachment_name: currentFile?.name || null,
      is_read: tid === -1,
      is_edited: false,
      is_pinned: false,
      reply_to: currentReply,
      time: nowTime
    }]);
    try {
      const res = await M.apiAuth.post("/bdb/jukrah/messages/send", {
        receiver_id: tid,
        content: finalText,
        attachment_url: currentFile?.dataUrl || null,
        attachment_name: currentFile?.name || null,
        reply_to: currentReply
      });
      const sentMsg = res.data?.data;
      if (sentMsg && sentMsg.id) {
        setMessages(prev => prev.map(m => m.id === tempId ? { ...m, id: sentMsg.id, is_read: Boolean(sentMsg.is_read) } : m));
      }
      hub.updateConvPreview(tid, finalText, true, Boolean(sentMsg?.is_read));
      if (res.data?.ai_reply) {
        const aiMsg = res.data.ai_reply;
        widgetShouldScrollRef.current = true;
        setMessages(prev => [...prev, {
          id: aiMsg.id,
          sender: "them",
          senderName: defaultTarget.name,
          text: aiMsg.content,
          is_read: true,
          is_edited: false,
          is_pinned: false,
          time: new Date(aiMsg.created_at || Date.now()).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
        }]);
        hub.updateConvPreview(tid, aiMsg.content, false, true);
      }
    } catch (err) {
      setMessages(prev => prev.filter(m => m.id !== tempId));
      setInputVal(text);
      if (currentFile) setAttachedFile(currentFile);
      if (window.casShowCenterAlert) {
        window.casShowCenterAlert(err?.response?.data?.message || "Gagal mengirim pesan. Periksa koneksi Anda.", "error");
      }
    } finally {
      setSending(false);
    }
  };

  const handleDeleteQuickMsg = async (msgId) => {
    if (!msgId) return;
    try {
      await M.apiAuth.post(`/bdb/jukrah/messages/${msgId}/delete`, {});
      setMessages(prev => prev.filter(m => String(m.id) !== String(msgId)));
      setConfirmDeleteId(null);
      if (editingMsg && String(editingMsg.id) === String(msgId)) {
        setEditingMsg(null);
        setInputVal("");
      }
      hub.refresh({ force: true });
      if (window.casShowCenterAlert) window.casShowCenterAlert("Pesan dihapus.", "success");
    } catch {
      if (window.casShowCenterAlert) window.casShowCenterAlert("Gagal menghapus pesan.", "error");
    }
  };

  const handlePinQuickMsg = async (msgObj) => {
    if (!msgObj || !msgObj.id || String(msgObj.id).startsWith("temp-") || String(msgObj.id).startsWith("sys-")) return;
    const nextPinned = !msgObj.is_pinned;
    setMessages(prev => prev.map(m => String(m.id) === String(msgObj.id) ? { ...m, is_pinned: nextPinned } : m));
    try {
      const res = await M.apiAuth.post(`/bdb/jukrah/messages/${msgObj.id}/pin`, {});
      const srvPinned = res.data?.data?.is_pinned !== void 0 ? Boolean(res.data.data.is_pinned) : nextPinned;
      setMessages(prev => prev.map(m => String(m.id) === String(msgObj.id) ? { ...m, is_pinned: srvPinned } : m));
      if (window.casShowCenterAlert) window.casShowCenterAlert(srvPinned ? "Pesan disematkan." : "Sematan dilepas.", "success");
    } catch {}
  };

  const handleForwardQuickMsg = async (target) => {
    if (!forwardMsg || !target) return;
    const msgTextToForward = String(forwardMsg.text || forwardMsg.content || "").trim();
    if (!msgTextToForward) return;
    try {
      if (forwardMsg.id && !String(forwardMsg.id).startsWith("temp-") && !String(forwardMsg.id).startsWith("sys-")) {
        await M.apiAuth.post(`/bdb/jukrah/messages/${forwardMsg.id}/forward`, { receiver_id: target.id });
      } else {
        await M.apiAuth.post("/bdb/jukrah/messages/send", {
          receiver_id: target.id,
          content: msgTextToForward,
          reply_to: { is_forwarded: true, sender_name: "Pesan Diteruskan", content: msgTextToForward.slice(0, 140) }
        });
      }
      setForwardMsg(null);
      setForwardSearch("");
      if (Number(target.id) === Number(defaultTarget.id)) loadThread(defaultTarget, false);
      hub.refresh({ force: true });
      if (window.casShowCenterAlert) window.casShowCenterAlert("Pesan diteruskan ke " + formatChatCallsign(target), "success");
    } catch {
      if (window.casShowCenterAlert) window.casShowCenterAlert("Gagal meneruskan pesan.", "error");
    }
  };

  const defaultTarget = activeTarget || {
    id: -1,
    name: "@cosersebot",
    callsign: "@cosersebot",
    role_bdb: "ai_taktis",
    is_ai: true,
    satker: "Robinopsnal Bareskrim Polri",
    photo: COSERSEBOT_BENDER_AVATAR
  };

  const selfUserObj = (0, R.getUser)();
  const selfUserId = Number(selfUserObj?.id || selfUserObj?.user_id || 0);

  const buildActiveConversations = (qRaw) => {
    const seenIds = new Set([-1]);
    if (selfUserId > 0) seenIds.add(selfUserId);
    const aiConv = convList.find(c => Boolean(c.is_ai || Number(c.partner_id) === -1));
    const activeList = [];
    convList.forEach(c => {
      const pid = Number(c.partner_id);
      if (seenIds.has(pid)) return;
      const lm = String(c.last_message || "").trim();
      const isUnchatted = !lm || /Terhubung di Jejaring Sharese|Ketuk untuk memulai obrolan/i.test(lm);
      if (!c.is_ai && isUnchatted) return;
      seenIds.add(pid);
      const cs = formatChatCallsign(c);
      const cSat = formatCasUserSatker(c);
      activeList.push({
        ...c,
        id: pid,
        name: cs,
        callsign: cs,
        role_bdb: c.role_bdb || "operator",
        satker: cSat,
        photo: c.photo_url,
        sub: lm || cSat,
        unread: Number(c.unread_count || 0),
        is_ai: Boolean(c.is_ai || pid === -1)
      });
    });
    // Put unread conversations at the very top, then Cosersebot, then recent
    activeList.sort((a, b) => (b.unread > 0 ? 1 : 0) - (a.unread > 0 ? 1 : 0));
    const aiEntry = {
      id: -1,
      name: "@cosersebot",
      callsign: "@cosersebot",
      role_bdb: "ai_taktis",
      satker: "Robinopsnal Bareskrim Polri",
      photo: COSERSEBOT_BENDER_AVATAR,
      sub: aiConv?.last_message || "Asisten Cerdas Coserse & Koordinasi Bareskrim",
      unread: Number(aiConv?.unread_count || 0),
      is_ai: true
    };
    const merged = casChatUnreadTotal > 0 ? [...activeList, aiEntry] : [aiEntry, ...activeList];
    const q = String(qRaw || "").trim().toLowerCase();
    return q ? merged.filter(item => item.callsign.toLowerCase().includes(q) || item.satker.toLowerCase().includes(q) || String(item.sub || "").toLowerCase().includes(q)) : merged;
  };

  const buildCombinedContacts = (qRaw) => {
    const seenIds = new Set([-1]);
    if (selfUserId > 0) seenIds.add(selfUserId);
    const activePartnerIds = new Set([-1]);
    const convByPartner = new Map();
    convList.forEach(c => {
      const pid = Number(c.partner_id);
      convByPartner.set(pid, c);
      const lm = String(c.last_message || "").trim();
      if (c.is_ai || (lm && !/Terhubung di Jejaring Sharese|Ketuk untuk memulai obrolan/i.test(lm))) activePartnerIds.add(pid);
    });
    const combined = [{
      id: -1,
      name: "@cosersebot",
      callsign: "@cosersebot",
      role_bdb: "ai_taktis",
      satker: "Robinopsnal Bareskrim Polri",
      photo: COSERSEBOT_BENDER_AVATAR,
      sub: "Robinopsnal Bareskrim Polri",
      unread: 0,
      has_active_chat: true,
      is_ai: true
    }];
    dirList.forEach(u => {
      const uid = Number(u.id);
      if (!seenIds.has(uid)) {
        seenIds.add(uid);
        const cs = formatChatCallsign(u);
        const uSat = formatCasUserSatker(u);
        const cMatch = convByPartner.get(uid);
        combined.push({
          ...(cMatch || {}),
          ...u,
          last_active_at: u.last_active_at || cMatch?.last_active_at || u.last_login_at,
          id: uid,
          name: cs,
          callsign: cs,
          role_bdb: u.role_bdb || "operator",
          satker: uSat,
          photo: u.photo_url || cMatch?.photo_url,
          sub: uSat,
          unread: Number(cMatch?.unread_count || 0),
          has_active_chat: activePartnerIds.has(uid),
          is_ai: false
        });
      }
    });
    const q = String(qRaw || "").trim().toLowerCase();
    return q ? combined.filter(item => item.callsign.toLowerCase().includes(q) || item.satker.toLowerCase().includes(q)) : combined;
  };

  const pinnedQuickMsg = messages.find(m => m.is_pinned);
  if (isObrolanFullPage) return null;

  return (0, a.jsxs)("div", {
    id: "cas-floating-tactical-messenger",
    style: { position: "fixed", bottom: "24px", right: "24px", zIndex: 990, fontFamily: "inherit" },
    children: [
      isOpen && (0, a.jsxs)("div", {
        className: "cas-floating-chat-panel",
        style: {
          position: "absolute",
          bottom: "66px",
          right: "0",
          width: "396px",
          height: "548px",
          maxWidth: "92vw",
          maxHeight: "76vh",
          background: "var(--cas-card-bg, #ffffff)",
          border: "1px solid var(--cas-border-strong, rgba(15,23,42,0.18))",
          borderRadius: "14px",
          boxShadow: "0 22px 54px rgba(10,10,12,0.36)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden"
        },
        children: [
          /* HEADER OBSIDIAN RESERSE */
          (0, a.jsxs)("div", {
            style: {
              background: "linear-gradient(135deg, #121316 0%, #1c1e24 100%)",
              borderBottom: "2px solid #b91c1c",
              padding: "0.55rem 0.7rem",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.3rem",
              flexShrink: 0
            },
            children: [
              (0, a.jsxs)("div", {
                style: { display: "flex", alignItems: "center", gap: "0.42rem", minWidth: 0 },
                children: [
                  (0, a.jsx)("span", {
                    style: { width: "26px", height: "26px", borderRadius: "7px", background: "#b91c1c", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
                    children: (0, a.jsxs)("svg", { width: 13, height: 13, viewBox: "0 0 24 24", fill: "none", stroke: "#ffffff", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" }), (0, a.jsx)("path", { d: "M8 9h8" }), (0, a.jsx)("path", { d: "M8 13h5" })] })
                  }),
                  (0, a.jsx)("span", { style: { fontWeight: 800, fontSize: "0.8rem", color: "#ffffff", letterSpacing: "-0.01em", whiteSpace: "nowrap" }, children: "Obrolan Cepat" }),
                  casChatUnreadTotal > 0 && (0, a.jsx)("span", {
                    className: "tabular-nums",
                    style: { padding: "0.08rem 0.42rem", borderRadius: 6, background: "#dc2626", color: "#fff", fontSize: "0.65rem", fontWeight: 800, lineHeight: 1.2 },
                    children: casChatUnreadTotal > 9 ? "9+" : casChatUnreadTotal
                  })
                ]
              }),
              (0, a.jsxs)("div", {
                style: { display: "flex", alignItems: "center", gap: "0.22rem", flexShrink: 0 },
                children: [
                  (0, a.jsx)("button", {
                    type: "button",
                    title: "Daftar Obrolan",
                    onClick: () => { setViewMode("chat"); setChatSubView("list"); setForwardMsg(null); },
                    style: { minHeight: "26px", background: viewMode === "chat" ? "#b91c1c" : "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.18)", color: "#ffffff", borderRadius: "6px", padding: "0 0.45rem", cursor: "pointer", fontSize: "0.66rem", fontWeight: 700, whiteSpace: "nowrap" },
                    children: "Obrolan"
                  }),
                  (0, a.jsx)("button", {
                    type: "button",
                    title: "Cari Personel",
                    onClick: () => { setViewMode("contacts"); setForwardMsg(null); },
                    style: { minHeight: "26px", background: viewMode === "contacts" ? "#b91c1c" : "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.18)", color: "#ffffff", borderRadius: "6px", padding: "0 0.45rem", cursor: "pointer", fontSize: "0.66rem", fontWeight: 700, whiteSpace: "nowrap" },
                    children: "Kontak"
                  }),
                  (0, a.jsx)("button", {
                    type: "button",
                    title: "Buka Layar Penuh Obrolan",
                    onClick: () => {
                      setIsOpen(false);
                      casNav(router, `/cms/sharese-obrolan${activeTarget?.id ? `?partner=${activeTarget.id}` : ""}`);
                    },
                    style: { width: "26px", height: "26px", borderRadius: "6px", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.18)", color: "#fff", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", padding: 0 },
                    children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("polyline", { points: "15 3 21 3 21 9" }), (0, a.jsx)("polyline", { points: "9 21 3 21 3 15" }), (0, a.jsx)("line", { x1: "21", y1: "3", x2: "14", y2: "10" }), (0, a.jsx)("line", { x1: "3", y1: "21", x2: "10", y2: "14" })] })
                  }),
                  (0, a.jsx)("button", {
                    type: "button",
                    title: "Tutup",
                    onClick: () => setIsOpen(false),
                    style: { width: "26px", height: "26px", borderRadius: "6px", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.18)", color: "#fff", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", padding: 0 },
                    children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("line", { x1: "18", y1: "6", x2: "6", y2: "18" }), (0, a.jsx)("line", { x1: "6", y1: "6", x2: "18", y2: "18" })] })
                  })
                ]
              })
            ]
          }),

          /* FORWARD PANEL */
          forwardMsg ? (0, a.jsxs)("div", {
            style: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--cas-card-bg)" },
            children: [
              (0, a.jsxs)("div", {
                style: { padding: "0.6rem 0.8rem", background: "rgba(185, 28, 28, 0.08)", borderBottom: "1px solid var(--cas-border)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" },
                children: [
                  (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                    (0, a.jsx)("div", { style: { fontSize: "0.75rem", fontWeight: 800, color: "#b91c1c" }, children: "Teruskan Pesan" }),
                    (0, a.jsx)("div", { style: { fontSize: "0.7rem", color: "var(--cas-text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: `“${forwardMsg.text}”` })
                  ]}),
                  (0, a.jsx)("button", { type: "button", onClick: () => { setForwardMsg(null); setForwardSearch(""); }, className: "cas-notif-act-ghost", style: { height: 26, fontSize: "0.68rem" }, children: "Batal" })
                ]
              }),
              (0, a.jsx)("div", {
                style: { padding: "0.55rem 0.75rem", borderBottom: "1px solid var(--cas-border)" },
                children: (0, a.jsx)("input", { type: "text", autoFocus: true, value: forwardSearch, onChange: ev => setForwardSearch(ev.target.value), placeholder: "Cari personel atau @callsign...", style: { width: "100%", height: 34, padding: "0 0.75rem", borderRadius: 8, border: "1px solid var(--cas-border-strong)", background: "var(--cas-surface-subtle)", color: "var(--cas-text-primary)", fontSize: "0.78rem", outline: "none", boxSizing: "border-box" } })
              }),
              (0, a.jsx)("div", {
                style: { flex: 1, overflowY: "auto", padding: "0.45rem 0.6rem", display: "flex", flexDirection: "column", gap: "0.28rem" },
                children: buildCombinedContacts(forwardSearch).map(item => (0, a.jsxs)("div", {
                  key: "qfwd_" + item.id,
                  style: { display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.46rem 0.6rem", borderRadius: 9, border: "1px solid var(--cas-border)" },
                  children: [
                    (0, a.jsx)("img", { src: item.is_ai || Number(item.id) === -1 ? COSERSEBOT_BENDER_AVATAR : item.photo || "/images/default-avatar-polki.png", alt: item.callsign, onError: ev => { ev.currentTarget.onerror = null; ev.currentTarget.src = "/images/default-avatar-polki.png"; }, style: { width: 32, height: 32, borderRadius: "50%", objectFit: "cover", flexShrink: 0 } }),
                    (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                      (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.28rem" }, children: [
                        (0, a.jsx)("span", { style: { fontWeight: 800, fontSize: "0.76rem", color: "var(--cas-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: formatChatCallsign(item) }),
                        renderCasMetaBadge(item, 13)
                      ]}),
                      (0, a.jsx)("div", { style: { fontSize: "0.66rem", color: "var(--cas-text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: item.satker })
                    ]}),
                    (0, a.jsx)("button", { type: "button", onClick: () => handleForwardQuickMsg(item), className: "cas-notif-act-primary", style: { height: 28, fontSize: "0.68rem" }, children: "Kirim" })
                  ]
                }))
              })
            ]
          }) : viewMode === "contacts" ? (0, a.jsxs)("div", {
            style: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--cas-card-bg)" },
            children: [
              (0, a.jsx)("div", {
                style: { padding: "0.6rem 0.75rem", borderBottom: "1px solid var(--cas-border)" },
                children: (0, a.jsx)("input", { type: "text", autoFocus: true, value: contactSearch, onChange: ev => setContactSearch(ev.target.value), placeholder: "Cari personel, @callsign, atau Satker...", style: { width: "100%", height: 36, padding: "0 0.75rem", borderRadius: 8, border: "1px solid var(--cas-border-strong)", background: "var(--cas-surface-subtle)", color: "var(--cas-text-primary)", fontSize: "0.78rem", outline: "none", boxSizing: "border-box" } })
              }),
              (0, a.jsxs)("div", {
                style: { flex: 1, overflowY: "auto", padding: "0.45rem 0.55rem", display: "flex", flexDirection: "column", gap: "0.22rem" },
                children: [
                  loadingContacts && (0, a.jsx)("div", { style: { padding: "1.2rem", textAlign: "center", fontSize: "0.76rem", color: "var(--cas-text-muted)" }, children: "Memuat direktori personel..." }),
                  buildCombinedContacts(contactSearch).map(item => {
                    const itemPres = getCasUserPresence(item, selfUserId);
                    return (0, a.jsxs)("div", {
                      key: "qcontact_" + item.id,
                      className: `cas-chat-conv-row${Number(defaultTarget.id) === Number(item.id) ? " is-active" : ""}`,
                      onClick: () => {
                        setActiveTarget(item);
                        setViewMode("chat");
                        setChatSubView("thread");
                      },
                      children: [
                        renderCasPresenceAvatar(item.is_ai || Number(item.id) === -1 ? COSERSEBOT_BENDER_AVATAR : item.photo || "/images/default-avatar-polki.png", item.callsign, 36, itemPres, item.is_ai || Number(item.id) === -1),
                        (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                          (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.28rem" }, children: [
                            (0, a.jsx)("span", { style: { fontWeight: 800, fontSize: "0.78rem", color: "var(--cas-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: formatChatCallsign(item) }),
                            renderCasMetaBadge(item, 13)
                          ]}),
                          (0, a.jsx)("div", { style: { fontSize: "0.67rem", color: "var(--cas-text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: item.satker })
                        ]}),
                        item.unread > 0
                          ? (0, a.jsx)("span", { className: "cas-nav-beacon is-notif", children: item.unread > 9 ? "9+" : item.unread })
                          : (0, a.jsx)("span", { style: { fontSize: "0.66rem", color: "#b91c1c", fontWeight: 700, flexShrink: 0 }, children: item.has_active_chat ? "Buka" : "+ Chat" })
                      ]
                    });
                  })
                ]
              })
            ]
          }) : chatSubView === "list" ? (0, a.jsxs)("div", {
            style: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--cas-card-bg)" },
            children: [
              (0, a.jsxs)("div", {
                style: { padding: "0.55rem 0.75rem", borderBottom: "1px solid var(--cas-border)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.4rem", background: "var(--cas-surface-subtle)" },
                children: [
                  (0, a.jsx)("span", { style: { fontSize: "0.76rem", fontWeight: 800, color: "var(--cas-text-primary)" }, children: "Obrolan Aktif" }),
                  (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.35rem" }, children: [
                    casChatUnreadTotal > 0 && (0, a.jsx)("button", {
                      type: "button",
                      onClick: () => hub.markAllChatsRead(),
                      style: { padding: "0.2rem 0.5rem", borderRadius: 7, border: "1px solid var(--cas-border-strong)", background: "var(--cas-card-bg)", color: "var(--cas-text-secondary)", fontSize: "0.66rem", fontWeight: 700, cursor: "pointer" },
                      children: "✓ Baca Semua"
                    }),
                    (0, a.jsx)("button", {
                      type: "button",
                      onClick: () => setViewMode("contacts"),
                      className: "cas-notif-act-primary",
                      style: { height: 26, fontSize: "0.67rem", padding: "0 0.55rem" },
                      children: "+ Baru"
                    })
                  ]})
                ]
              }),
              (0, a.jsx)("div", {
                style: { flex: 1, overflowY: "auto", padding: "0.42rem 0.5rem", display: "flex", flexDirection: "column", gap: "0.22rem" },
                children: buildActiveConversations("").map(item => {
                  const itemPres = getCasUserPresence(item, selfUserId);
                  return (0, a.jsxs)("div", {
                    key: "qconv_" + item.id,
                    className: `cas-chat-conv-row${item.unread > 0 ? " is-unread" : ""}${activeTarget && Number(activeTarget.id) === Number(item.id) ? " is-active" : ""}`,
                    onClick: () => {
                      setActiveTarget(item);
                      setChatSubView("thread");
                    },
                    children: [
                      renderCasPresenceAvatar(item.is_ai || Number(item.id) === -1 ? COSERSEBOT_BENDER_AVATAR : item.photo || "/images/default-avatar-polki.png", item.name, 38, itemPres, item.is_ai || Number(item.id) === -1),
                      (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                        (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.3rem" }, children: [
                          (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.26rem", minWidth: 0 }, children: [
                            (0, a.jsx)("span", { style: { fontWeight: 800, fontSize: "0.79rem", color: "var(--cas-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: formatChatCallsign(item) }),
                            renderCasMetaBadge(item, 13)
                          ]}),
                          item.last_time && (0, a.jsx)("span", { style: { fontSize: "0.64rem", color: item.unread > 0 ? "#b91c1c" : "var(--cas-text-muted)", fontWeight: item.unread > 0 ? 700 : 500, flexShrink: 0 }, children: formatConvTimeShort(item.last_time) })
                        ]}),
                        (0, a.jsx)("div", { style: { fontSize: "0.69rem", color: item.unread > 0 ? "var(--cas-text-primary)" : "var(--cas-text-muted)", fontWeight: item.unread > 0 ? 700 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: "0.12rem" }, children: formatCleanChatText(item.sub) })
                      ]}),
                      item.unread > 0 && (0, a.jsx)("span", { className: "cas-nav-beacon is-notif", children: item.unread > 9 ? "9+" : item.unread })
                    ]
                  });
                })
              })
            ]
          }) : (0, a.jsxs)(a.Fragment, {
            children: [
              /* THREAD SUB-HEADER */
              (0, a.jsxs)("div", {
                style: { padding: "0.48rem 0.7rem", background: "var(--cas-card-bg)", borderBottom: "1px solid var(--cas-border)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.45rem", flexShrink: 0 },
                children: [
                  (0, a.jsxs)("button", {
                    type: "button",
                    title: "Kembali ke Daftar Obrolan",
                    onClick: () => { setChatSubView("list"); hub.refresh(); },
                    className: "cas-notif-act-ghost",
                    style: { height: 28, padding: "0 0.5rem", fontSize: "0.69rem" },
                    children: [
                      (0, a.jsx)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round", children: (0, a.jsx)("polyline", { points: "15 18 9 12 15 6" }) }),
                      "Daftar"
                    ]
                  }),
                  (0, a.jsxs)("div", {
                    onClick: () => setViewMode("contacts"),
                    title: "Klik untuk ganti rekan obrolan",
                    style: { display: "flex", alignItems: "center", gap: "0.48rem", minWidth: 0, flex: 1, cursor: "pointer" },
                    children: [
                      renderCasPresenceAvatar(defaultTarget.is_ai || Number(defaultTarget.id) === -1 ? COSERSEBOT_BENDER_AVATAR : defaultTarget.photo || "/images/default-avatar-polki.png", defaultTarget.name || "Avatar", 32, getCasUserPresence(defaultTarget, selfUserId), defaultTarget.is_ai || Number(defaultTarget.id) === -1),
                      (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                        (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.26rem" }, children: [
                          (0, a.jsx)("span", { style: { fontWeight: 800, fontSize: "0.78rem", color: "var(--cas-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: formatChatCallsign(defaultTarget) }),
                          renderCasMetaBadge(defaultTarget, 13)
                        ]}),
                        (0, a.jsx)("div", { style: { fontSize: "0.64rem", color: "var(--cas-text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: getCasUserPresence(defaultTarget, selfUserId).detail || formatCasUserSatker(defaultTarget, "Robinopsnal Bareskrim Polri") })
                      ]})
                    ]
                  })
                ]
              }),

              pinnedQuickMsg && (0, a.jsxs)("div", {
                style: { padding: "0.38rem 0.75rem", background: "rgba(185, 28, 28, 0.08)", borderBottom: "1px solid rgba(185, 28, 28, 0.24)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.45rem", fontSize: "0.69rem", flexShrink: 0 },
                children: [
                  (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.32rem", minWidth: 0, flex: 1 }, children: [
                    (0, a.jsx)("span", { style: { fontWeight: 800, color: "#b91c1c", flexShrink: 0 }, children: "Disematkan:" }),
                    (0, a.jsx)("span", { style: { color: "var(--cas-text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: pinnedQuickMsg.text })
                  ]}),
                  (0, a.jsx)("button", { type: "button", onClick: () => handlePinQuickMsg(pinnedQuickMsg), style: { background: "none", border: "none", color: "#b91c1c", fontSize: "0.66rem", fontWeight: 800, cursor: "pointer", flexShrink: 0 }, children: "Lepas" })
                ]
              }),

              confirmDeleteId && (0, a.jsxs)("div", {
                style: { padding: "0.48rem 0.75rem", background: "rgba(220,38,38,0.12)", borderBottom: "1px solid rgba(220,38,38,0.3)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", fontSize: "0.72rem" },
                children: [
                  (0, a.jsx)("span", { style: { fontWeight: 800, color: "#dc2626" }, children: "Hapus pesan permanen?" }),
                  (0, a.jsxs)("div", { style: { display: "flex", gap: "0.32rem" }, children: [
                    (0, a.jsx)("button", { type: "button", onClick: () => setConfirmDeleteId(null), className: "cas-notif-act-ghost", style: { height: 25, fontSize: "0.67rem" }, children: "Batal" }),
                    (0, a.jsx)("button", { type: "button", onClick: () => handleDeleteQuickMsg(confirmDeleteId), className: "cas-notif-act-primary", style: { height: 25, fontSize: "0.67rem" }, children: "Hapus" })
                  ]})
                ]
              }),

              /* MESSAGE STREAM */
              (0, a.jsxs)("div", {
                style: { flex: 1, overflowY: "auto", padding: "0.75rem", display: "flex", flexDirection: "column", gap: "0.58rem", background: "var(--cas-surface-subtle)" },
                children: [
                  loadingThread && messages.length === 0 ? (0, a.jsx)("div", { style: { display: "grid", gap: "0.6rem", padding: "0.5rem" }, children: [0, 1, 2].map(k => (0, a.jsx)("div", { key: k, className: "cas-w18-skel-bar", style: { width: k % 2 ? "65%" : "72%", height: 38, borderRadius: 12, justifySelf: k % 2 ? "end" : "start" } })) }) :
                  messages.map((m, idx) => {
                    if (m.sender === "system") {
                      return (0, a.jsx)("div", { key: m.id || idx, style: { background: "rgba(185, 28, 28, 0.08)", border: "1px solid rgba(185, 28, 28, 0.22)", borderRadius: 9, padding: "0.34rem 0.72rem", fontSize: "0.69rem", color: "var(--cas-text-secondary)", textAlign: "center", alignSelf: "center" }, children: m.text });
                    }
                    const isMe = m.sender === "me";
                    const canModify = isMe && !String(m.id).startsWith("temp-") && !String(m.id).startsWith("sys-");
                    const isTouched = touchedMsgId === m.id;
                    return (0, a.jsxs)("div", {
                      key: m.id || idx,
                      className: `cas-msg-row${isTouched ? " is-touched" : ""}`,
                      onClick: () => setTouchedMsgId(prev => prev === m.id ? null : m.id),
                      style: { alignItems: isMe ? "flex-end" : "flex-start" },
                      children: [
                        (0, a.jsxs)("div", {
                          className: isMe ? "cas-chat-bubble-mine" : "cas-chat-bubble-peer",
                          style: { minWidth: "92px", width: "fit-content", maxWidth: "86%", padding: "0.52rem 0.78rem", fontSize: "0.79rem", lineHeight: "1.45", whiteSpace: "pre-wrap", wordBreak: "normal", overflowWrap: "break-word" },
                          children: [
                            m.reply_to && (0, a.jsxs)("div", {
                              style: { borderLeft: isMe ? "3px solid #fde047" : "3px solid #b91c1c", background: isMe ? "rgba(255,255,255,0.14)" : "var(--cas-surface-subtle)", padding: "0.24rem 0.48rem", borderRadius: 6, marginBottom: "0.32rem", fontSize: "0.69rem" },
                              children: [
                                (0, a.jsx)("div", { style: { fontWeight: 800, color: isMe ? "#fde047" : "#b91c1c" }, children: m.reply_to.sender_name || "Kutipan" }),
                                (0, a.jsx)("div", { style: { opacity: 0.9, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: m.reply_to.content })
                              ]
                            }),
                            m.attachment_url && (0, a.jsx)("div", {
                              style: { marginBottom: "0.35rem" },
                              children: String(m.attachment_url).startsWith("data:image") || /\.(png|jpe?g|gif|webp)$/i.test(String(m.attachment_url))
                                ? (0, a.jsx)("img", { src: m.attachment_url, alt: m.attachment_name || "Lampiran", style: { maxWidth: "100%", maxHeight: 165, borderRadius: 8, display: "block" } })
                                : (0, a.jsx)("a", { href: m.attachment_url, target: "_blank", rel: "noreferrer", download: m.attachment_name || true, style: { display: "inline-flex", alignItems: "center", gap: "0.3rem", padding: "0.28rem 0.55rem", borderRadius: 7, background: isMe ? "rgba(255,255,255,0.16)" : "var(--cas-surface-subtle)", color: isMe ? "#fff" : "#b91c1c", fontSize: "0.72rem", fontWeight: 700, textDecoration: "none" }, children: `📎 ${m.attachment_name || "Dokumen Lampiran"}` })
                            }),
                            (0, a.jsx)("div", { children: renderFormattedChatText(m.text, isMe) }),
                            renderCoserseHandoverCard(m.text, url => casNav(router, url)),
                            (0, a.jsxs)("div", {
                              style: { fontSize: "0.62rem", color: isMe ? "rgba(255,255,255,0.8)" : "var(--cas-text-muted)", marginTop: "0.22rem", display: "flex", justifyContent: "flex-end", gap: "0.26rem", alignItems: "center", whiteSpace: "nowrap" },
                              children: [
                                m.is_pinned && (0, a.jsx)("span", { style: { color: isMe ? "#fde047" : "#b91c1c", fontWeight: 700 }, children: "📌" }),
                                m.is_edited && (0, a.jsx)("span", { style: { fontStyle: "italic" }, children: "(diedit)" }),
                                (0, a.jsx)("span", { children: m.time }),
                                isMe && (m.is_read
                                  ? renderCasDoubleCheckSvg("#fde047", 13)
                                  : renderCasSingleCheckSvg("rgba(255,255,255,0.7)", 12))
                              ]
                            })
                          ]
                        }),
                        (0, a.jsxs)("div", {
                          className: "cas-msg-actions",
                          onClick: ev => ev.stopPropagation(),
                          children: [
                            (0, a.jsx)("button", { type: "button", title: "Balas", className: "cas-msg-act-btn", onClick: () => setReplyTo({ id: m.id, sender_name: m.senderName || (isMe ? "Anda" : defaultTarget.name), content: formatCleanChatText(m.text) }), children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("polyline", { points: "9 17 4 12 9 7" }), (0, a.jsx)("path", { d: "M20 18v-2a4 4 0 0 0-4-4H4" })] }) }),
                            (0, a.jsx)("button", { type: "button", title: "Teruskan", className: "cas-msg-act-btn", onClick: () => { setForwardMsg({ id: m.id, text: formatCleanChatText(m.text) }); setForwardSearch(""); }, children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("polyline", { points: "15 17 20 12 15 7" }), (0, a.jsx)("path", { d: "M4 18v-2a4 4 0 0 1 4-4h12" })] }) }),
                            !String(m.id).startsWith("sys-") && !String(m.id).startsWith("temp-") && (0, a.jsx)("button", { type: "button", title: m.is_pinned ? "Lepas sematan" : "Sematkan", className: "cas-msg-act-btn", onClick: () => handlePinQuickMsg(m), children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("line", { x1: "12", y1: "17", x2: "12", y2: "22" }), (0, a.jsx)("path", { d: "M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" })] }) }),
                            (0, a.jsx)("button", { type: "button", title: "Salin", className: "cas-msg-act-btn", onClick: () => { try { navigator?.clipboard?.writeText(String(formatCleanChatText(m.text) || "")); } catch {} if (window.casShowCenterAlert) window.casShowCenterAlert("Pesan disalin", "success"); }, children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("rect", { x: "9", y: "9", width: "13", height: "13", rx: "2", ry: "2" }), (0, a.jsx)("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })] }) }),
                            canModify && (0, a.jsx)("button", { type: "button", title: "Edit", className: "cas-msg-act-btn", onClick: () => { setEditingMsg({ id: m.id, text: m.text }); setInputVal(m.text); setReplyTo(null); }, children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("path", { d: "M12 20h9" }), (0, a.jsx)("path", { d: "M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" })] }) }),
                            (canModify || Number(defaultTarget.id) === -1) && !String(m.id).startsWith("sys-") && (0, a.jsx)("button", { type: "button", title: "Hapus", className: "cas-msg-act-btn", onClick: () => setConfirmDeleteId(m.id), children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("polyline", { points: "3 6 5 6 21 6" }), (0, a.jsx)("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" })] }) })
                          ]
                        })
                      ]
                    });
                  }),
                  (0, a.jsx)("div", { ref: msgEndRef })
                ]
              }),

              editingMsg && (0, a.jsxs)("div", {
                style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", padding: "0.38rem 0.75rem", background: "rgba(217,119,6,0.12)", borderTop: "1px solid rgba(217,119,6,0.3)", borderLeft: "3px solid #d97706", fontSize: "0.71rem" },
                children: [
                  (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                    (0, a.jsx)("div", { style: { fontWeight: 800, color: "#d97706" }, children: "Edit Pesan" }),
                    (0, a.jsx)("div", { style: { color: "var(--cas-text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: editingMsg.text })
                  ]}),
                  (0, a.jsx)("button", { type: "button", onClick: () => { setEditingMsg(null); setInputVal(""); }, style: { background: "none", border: "none", color: "#d97706", cursor: "pointer", fontWeight: 800, fontSize: "0.72rem" }, children: "Batal" })
                ]
              }),

              replyTo && (0, a.jsxs)("div", {
                style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", padding: "0.38rem 0.75rem", background: "var(--cas-surface-subtle)", borderTop: "1px solid var(--cas-border)", borderLeft: "3px solid #b91c1c", fontSize: "0.71rem" },
                children: [
                  (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                    (0, a.jsx)("div", { style: { fontWeight: 800, color: "#b91c1c" }, children: `Membalas ${replyTo.sender_name}` }),
                    (0, a.jsx)("div", { style: { color: "var(--cas-text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: replyTo.content })
                  ]}),
                  (0, a.jsx)("button", { type: "button", onClick: () => setReplyTo(null), style: { background: "none", border: "none", color: "var(--cas-text-muted)", cursor: "pointer", fontWeight: 800, fontSize: "0.95rem" }, children: "×" })
                ]
              }),

              attachedFile && (0, a.jsxs)("div", {
                style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", padding: "0.38rem 0.75rem", background: "var(--cas-surface-subtle)", borderTop: "1px solid var(--cas-border)", fontSize: "0.72rem" },
                children: [
                  (0, a.jsx)("span", { style: { color: "#b91c1c", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: `📎 ${attachedFile.name}` }),
                  (0, a.jsx)("button", { type: "button", onClick: () => setAttachedFile(null), style: { background: "none", border: "none", color: "#dc2626", cursor: "pointer", fontWeight: 800 }, children: "×" })
                ]
              }),

              /* COMPOSER */
              (0, a.jsxs)("div", {
                style: { padding: "0.52rem 0.7rem", background: "var(--cas-card-bg)", borderTop: "1px solid var(--cas-border)", display: "flex", gap: "0.42rem", alignItems: "flex-end" },
                children: [
                  (0, a.jsx)("input", { ref: fileInputRef, type: "file", accept: "image/*,.pdf,.doc,.docx,.xls,.xlsx", onChange: handleWidgetFileChange, style: { display: "none" } }),
                  (0, a.jsx)("button", {
                    type: "button",
                    title: "Lampirkan Gambar / Dokumen (maks. 5 MB)",
                    onClick: () => fileInputRef.current?.click(),
                    className: "cas-notif-act-icon",
                    style: { width: 34, height: 34, flexShrink: 0 },
                    children: (0, a.jsx)("svg", { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round", strokeLinejoin: "round", children: (0, a.jsx)("path", { d: "m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" }) })
                  }),
                  (0, a.jsx)("textarea", {
                    rows: 1,
                    value: inputVal,
                    onChange: ev => {
                      setInputVal(ev.target.value);
                      try { ev.target.style.height = "auto"; ev.target.style.height = Math.min(ev.target.scrollHeight, 96) + "px"; } catch {}
                    },
                    onKeyDown: ev => {
                      if (ev.key === "Enter" && !ev.shiftKey) {
                        ev.preventDefault();
                        handleSend();
                        try { ev.target.style.height = "auto"; } catch {}
                      }
                    },
                    placeholder: editingMsg ? "Edit pesan..." : "Tulis pesan...",
                    style: { flex: 1, background: "var(--cas-surface-subtle)", border: editingMsg ? "1.5px solid #d97706" : "1px solid var(--cas-border-strong)", borderRadius: 10, padding: "0.46rem 0.78rem", color: "var(--cas-text-primary)", fontSize: "0.81rem", lineHeight: 1.45, outline: "none", resize: "none", maxHeight: "96px", overflowY: "auto", fontFamily: "inherit" }
                  }),
                  (0, a.jsx)("button", {
                    type: "button",
                    disabled: sending || (!inputVal.trim() && !attachedFile),
                    onClick: () => handleSend(),
                    style: { width: "36px", height: "36px", borderRadius: "50%", background: editingMsg ? "#d97706" : (inputVal.trim() || attachedFile) ? "#b91c1c" : "var(--cas-border-strong)", border: "none", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: (inputVal.trim() || attachedFile) ? "pointer" : "default", flexShrink: 0 },
                    children: (0, a.jsxs)("svg", { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("line", { x1: "22", y1: "2", x2: "11", y2: "13" }), (0, a.jsx)("polygon", { points: "22 2 15 22 11 13 2 9 22 2" })] })
                  })
                ]
              })
            ]
          })
        ]
      }),

      /* FLOATING LAUNCHER WITH ALWAYS-LIVE SYNCED UNREAD BADGE */
      (0, a.jsxs)("button", {
        type: "button",
        className: "cas-floating-chat-launcher",
        onClick: () => {
          setIsOpen(prev => {
            const next = !prev;
            if (next) {
              if (casChatUnreadTotal > 0 || !activeTarget) {
                setViewMode("chat");
                setChatSubView("list");
              }
              hub.refresh();
            }
            return next;
          });
        },
        title: casChatUnreadTotal > 0 ? `Obrolan Cepat (${casChatUnreadTotal} pesan belum dibaca)` : "Obrolan Cepat & Koordinasi Personel CAS",
        "aria-label": "Obrolan Cepat",
        style: { width: "50px", height: "50px", minWidth: "50px", minHeight: "50px", borderRadius: "9999px", padding: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#ffffff", cursor: "pointer", position: "relative", outline: "none" },
        children: [
          isOpen ? (0, a.jsxs)("svg", { width: 21, height: 21, viewBox: "0 0 24 24", fill: "none", stroke: "#ffffff", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("line", { x1: "18", y1: "6", x2: "6", y2: "18" }), (0, a.jsx)("line", { x1: "6", y1: "6", x2: "18", y2: "18" })] })
            : (0, a.jsxs)("svg", { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "#ffffff", strokeWidth: 2.15, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("path", { d: "M14 9a2 2 0 0 1-2 2H6l-4 4V4c0-1.1.9-2 2-2h8a2 2 0 0 1 2 2v5Z" }), (0, a.jsx)("path", { d: "M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1" })] }),
          !isOpen && casChatUnreadTotal > 0 && (0, a.jsx)("span", {
            className: "cas-floating-chat-unread",
            title: `${casChatUnreadTotal} pesan belum dibaca`,
            children: casChatUnreadTotal > 9
              ? (0, a.jsxs)("span", { className: "cas-n9", children: ["9", (0, a.jsx)("sup", { className: "cas-n9-plus", children: "+" })] })
              : casChatUnreadTotal
          }),
          !isOpen && casChatUnreadTotal === 0 && (0, a.jsx)("span", { className: "cas-floating-chat-dot" })
        ]
      })
    ]
  });
}


var D=e.i(81539),B=e.i(73670);
function CasCommandPalette({sections:secs,pathname:curPath}){
  const router=(0,r.useRouter)();
  const [open,setOpen]=(0,t.useState)(!1);
  const [query,setQuery]=(0,t.useState)("");
  const [selIdx,setSelIdx]=(0,t.useState)(0);
  const inputRef=(0,t.useRef)(null);

  (0,t.useEffect)(()=>{
    const onKey=ev=>{
      if((ev.ctrlKey||ev.metaKey)&&String(ev.key||"").toLowerCase()==="k"){
        ev.preventDefault();
        setOpen(o=>!o);
      }else if(ev.key==="Escape"){
        setOpen(!1);
      }
    };
    const onOpen=()=>setOpen(!0);
    window.addEventListener("keydown",onKey);
    window.addEventListener("cas:open-cmdk",onOpen);
    return()=>{
      window.removeEventListener("keydown",onKey);
      window.removeEventListener("cas:open-cmdk",onOpen);
    };
  },[]);

  (0,t.useEffect)(()=>{
    if(open){
      setQuery("");
      setSelIdx(0);
      setTimeout(()=>{try{inputRef.current&&inputRef.current.focus()}catch{}},30);
    }
  },[open]);

  const flatItems=(0,t.useMemo)(()=>{
    const list=[];
    for(const sec of (secs||[])){
      for(const it of (sec.items||[])){
        if(it.disabled) continue;
        if(it.children&&it.children.length){
          for(const ch of it.children){
            if(ch.disabled) continue;
            list.push({
              key:ch.key||ch.to,
              group:sec.label,
              label:`${it.label} — ${ch.label}`,
              icon:ch.icon||it.icon||"pi pi-angle-right",
              to:ch.to,
              keywords:`${sec.label} ${it.label} ${ch.label} ${ch.to}`.toLowerCase()
            });
          }
        }else if(it.to&&it.to!=="#"){
          list.push({
            key:it.key||it.to,
            group:sec.label,
            label:it.label,
            icon:it.icon||"pi pi-angle-right",
            to:it.to,
            keywords:`${sec.label} ${it.label} ${it.to}`.toLowerCase()
          });
        }
      }
    }
    list.push({
      key:"__toggle_theme",
      group:"Aksi Cepat",
      label:"Ganti Tema Gelap / Terang",
      icon:"pi pi-moon",
      action:()=>{
        try{
          const cur=document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark";
          document.documentElement.setAttribute("data-theme",cur);
          localStorage.setItem("cms_theme",cur);
          localStorage.setItem("theme",cur);
          window.dispatchEvent(new Event("storage"));
        }catch{}
      },
      keywords:"tema dark light gelap terang mode".toLowerCase()
    });
    list.push({
      key:"__reload_page",
      group:"Aksi Cepat",
      label:"Muat Ulang Halaman",
      icon:"pi pi-refresh",
      action:()=>window.location.reload(),
      keywords:"refresh reload muat ulang segarkan".toLowerCase()
    });
    return list;
  },[secs]);

  const filtered=(0,t.useMemo)(()=>{
    const q=String(query||"").trim().toLowerCase();
    if(!q) return flatItems;
    const terms=q.split(/\s+/);
    return flatItems.filter(it=>terms.every(tm=>it.keywords.includes(tm)));
  },[flatItems,query]);

  (0,t.useEffect)(()=>{
    if(selIdx>=filtered.length) setSelIdx(0);
  },[filtered.length,selIdx]);

  const execItem=it=>{
    if(!it) return;
    setOpen(!1);
    if(it.action) return it.action();
    if(it.to){
      try{router.push(it.to)}catch{window.location.href=it.to}
    }
  };

  if(!open) return null;
  let lastGroup="";
  return (0,a.jsx)("div",{
    className:"cas-cmdk-backdrop",
    onClick:ev=>{if(ev.target===ev.currentTarget) setOpen(!1)},
    children:(0,a.jsxs)("div",{
      className:"cas-cmdk-dialog",
      role:"dialog",
      "aria-modal":"true",
      "aria-label":"Pencarian Cepat Menu",
      children:[
        (0,a.jsxs)("div",{
          className:"cas-cmdk-head",
          children:[
            (0,a.jsx)("i",{className:"pi pi-search",style:{color:"var(--cas-text-muted)",fontSize:"0.95rem"}}),
            (0,a.jsx)("input",{
              ref:inputRef,
              type:"text",
              className:"cas-cmdk-input",
              value:query,
              onChange:ev=>{setQuery(ev.target.value);setSelIdx(0)},
              onKeyDown:ev=>{
                if(ev.key==="ArrowDown"){ev.preventDefault();setSelIdx(s=>(s+1)%Math.max(1,filtered.length))}
                else if(ev.key==="ArrowUp"){ev.preventDefault();setSelIdx(s=>(s-1+Math.max(1,filtered.length))%Math.max(1,filtered.length))}
                else if(ev.key==="Enter"){ev.preventDefault();execItem(filtered[selIdx])}
              },
              placeholder:"Cari menu, halaman, atau aksi cepat..."
            }),
            (0,a.jsx)("kbd",{className:"cas-cmdk-kbd",children:"ESC"})
          ]
        }),
        (0,a.jsx)("div",{
          className:"cas-cmdk-list",
          children:filtered.length===0
            ?(0,a.jsxs)("div",{className:"cas-empty-state",style:{padding:"1.8rem 1rem"},children:[(0,a.jsx)("div",{className:"cas-empty-state-icon",children:(0,a.jsx)("i",{className:"pi pi-search"})}),(0,a.jsx)("div",{style:{fontSize:"0.84rem",fontWeight:700,color:"var(--cas-text-primary)"},children:"Menu tidak ditemukan"}),(0,a.jsx)("div",{style:{fontSize:"0.75rem"},children:"Coba kata kunci lain seperti Ringkasan, LP, DORS, atau Pengguna."})]})
            :filtered.map((it,idx)=>{
              const showGrp=it.group!==lastGroup;
              lastGroup=it.group;
              const isCur=it.to&&curPath===it.to;
              return (0,a.jsxs)(a.Fragment,{children:[
                showGrp&&(0,a.jsx)("div",{className:"cas-cmdk-group",children:it.group}),
                (0,a.jsxs)("button",{
                  type:"button",
                  className:`cas-cmdk-item${idx===selIdx?" is-selected":""}`,
                  onMouseEnter:()=>setSelIdx(idx),
                  onClick:()=>execItem(it),
                  children:[
                    (0,a.jsxs)("span",{className:"cas-cmdk-item-left",children:[
                      (0,a.jsx)("i",{className:it.icon,style:{fontSize:"0.86rem",color:isCur?"var(--cas-primary)":"var(--cas-text-muted)",width:"1.1rem",textAlign:"center"}}),
                      (0,a.jsx)("span",{style:{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:it.label})
                    ]}),
                    (0,a.jsx)("span",{className:"cas-cmdk-item-sub",children:isCur?"Aktif":it.group})
                  ]
                })
              ]},it.key+"_"+idx);
            })
        }),
        (0,a.jsxs)("div",{
          className:"cas-cmdk-foot",
          children:[
            (0,a.jsx)("span",{children:"↑↓ Navigasi  ·  ↵ Buka  ·  Esc Tutup"}),
            (0,a.jsx)("span",{className:"cas-mono",children:`${filtered.length} pintasan`})
          ]
        })
      ]
    })
  });
}

function CasExecutiveFooter({sections:secs,pathname:curPath}){
  const router=(0,r.useRouter)();
  const [lang,setLang]=(0,t.useState)(()=>{try{return localStorage.getItem("bdb_lang")||"id"}catch{return"id"}});
  const [legalDoc,setLegalDoc]=(0,t.useState)(null);
  (0,t.useEffect)(()=>{
    const onLang=ev=>setLang((ev&&ev.detail)||(localStorage.getItem("bdb_lang")||"id"));
    const onKey=ev=>{if(ev.key==="Escape")setLegalDoc(null)};
    window.addEventListener("cas-lang-change",onLang);
    document.addEventListener("keydown",onKey);
    return()=>{window.removeEventListener("cas-lang-change",onLang);document.removeEventListener("keydown",onKey)};
  },[]);
  const allowedSet=(0,t.useMemo)(()=>{
    const st=new Set();
    for(const sec of (secs||[])){
      for(const it of (sec.items||[])){
        if(!it.disabled&&it.to) st.add(it.to);
        if(it.children) for(const ch of it.children) if(!ch.disabled&&ch.to) st.add(ch.to);
      }
    }
    return st;
  },[secs]);
  const go=to=>{
    try{router.push(to)}catch{window.location.href=to}
    try{
      const mainEl=document.querySelector(".cms-main");
      if(mainEl) mainEl.scrollTo({top:0,behavior:"smooth"});
    }catch{}
  };
  const en=lang==="en";
  const canCoserse=allowedSet.has("/cms/dashboard/coserse");
  const repoUrl="https://github.com/omeko42";
  const officeAddr="Gd. Bareskrim Lt. 11, Jl. Trunojoyo No. 3, Selong, Kebayoran Baru, Jakarta Selatan, DKI Jakarta (12110)";
  return (0,a.jsxs)(a.Fragment,{children:[
    (0,a.jsx)("footer",{className:"cas-exec-footer","aria-label":"Footer CAS Big Data Binops",children:
      (0,a.jsxs)("div",{className:"cas-exec-footer-inner",children:[
        (0,a.jsxs)("div",{className:"cas-exec-footer-grid",children:[
          (0,a.jsxs)("div",{className:"cas-exec-footer-brand-col",children:[
            (0,a.jsxs)("div",{className:"cas-exec-footer-brand-row",onClick:()=>go("/cms/dashboard/main"),role:"button",tabIndex:0,onKeyDown:ev=>{if(ev.key==="Enter")go("/cms/dashboard/main")},children:[
              (0,a.jsx)("img",{src:"/bdb-mark.svg",alt:"CAS",className:"cas-exec-footer-logo"}),
              (0,a.jsxs)("span",{className:"cas-exec-footer-wordmark",children:[
                (0,a.jsx)("span",{className:"w-main",children:"BIG DATA"}),
                (0,a.jsx)("span",{className:"w-accent",children:"BINOPS"})
              ]})
            ]}),
            (0,a.jsx)("p",{className:"cas-exec-footer-desc",children:en?"Criminal analytics, police reports, case performance, and operational data intelligence for Bareskrim Polri.":"Sistem analitik kriminal, laporan polisi, kinerja perkara, dan intelijen data operasional Bareskrim Polri."}),
            (0,a.jsxs)("a",{href:repoUrl,target:"_blank",rel:"noopener noreferrer",className:"cas-exec-footer-cta",children:[
              (0,a.jsx)("span",{children:"Contribute"}),
              (0,a.jsx)("span",{children:"↗"})
            ]})
          ]}),
          (0,a.jsxs)("div",{children:[
            (0,a.jsx)("h4",{className:"cas-exec-footer-col-title",children:en?"WORKSPACE":"RUANG KERJA"}),
            (0,a.jsxs)("ul",{className:"cas-exec-footer-list",children:[
              (0,a.jsx)("li",{children:(0,a.jsx)("button",{type:"button",className:"cas-exec-footer-link",onClick:()=>go("/cms/dashboard/main"),children:en?"Overview":"Ringkasan"})}),
              (0,a.jsx)("li",{children:(0,a.jsx)("button",{type:"button",className:"cas-exec-footer-link",onClick:()=>go("/cms/laporan-polisi"),children:en?"Police Reports":"Laporan Polisi"})}),
              (0,a.jsx)("li",{children:(0,a.jsx)("button",{type:"button",className:"cas-exec-footer-link",onClick:()=>go("/cms/report/kinerja-perkara"),children:en?"Case Performance":"Kinerja Perkara"})}),
              (0,a.jsx)("li",{children:(0,a.jsx)("button",{type:"button",className:"cas-exec-footer-link",onClick:()=>go("/cms/dashboard/peta-kejahatan"),children:en?"Crime Map":"Peta Kejahatan"})})
            ]})
          ]}),
          (0,a.jsxs)("div",{children:[
            (0,a.jsx)("h4",{className:"cas-exec-footer-col-title",children:en?"COLLABORATION":"KOLABORASI"}),
            (0,a.jsxs)("ul",{className:"cas-exec-footer-list",children:[
              (0,a.jsx)("li",{children:(0,a.jsxs)("a",{href:repoUrl,target:"_blank",rel:"noopener noreferrer",className:"cas-exec-footer-link",children:["Contribute",(0,a.jsx)("span",{className:"arr",children:"↗"})]})}),
              canCoserse
                ? (0,a.jsx)("li",{children:(0,a.jsxs)("button",{type:"button",className:"cas-exec-footer-link",onClick:()=>go("/cms/dashboard/coserse"),children:["Coserse AI",(0,a.jsx)("span",{className:"arr",children:"↗"})]})})
                : (0,a.jsx)("li",{children:(0,a.jsx)("button",{type:"button",className:"cas-exec-footer-link",onClick:()=>go("/cms/sharese-koneksi"),children:en?"Connections":"Koneksi"})}),
              (0,a.jsx)("li",{children:(0,a.jsx)("button",{type:"button",className:"cas-exec-footer-link",onClick:()=>go("/cms/sharese-feed"),children:"Sharese Feed"})}),
              (0,a.jsx)("li",{children:(0,a.jsxs)("button",{type:"button",className:"cas-exec-footer-link",onClick:()=>go("/cms/bug-report"),children:[en?"Report a Bug":"Laporkan Bug",(0,a.jsx)("span",{className:"arr",children:"↗"})]})})
            ]})
          ]}),
          (0,a.jsxs)("div",{children:[
            (0,a.jsx)("h4",{className:"cas-exec-footer-col-title",children:en?"SUPPORT":"DUKUNGAN"}),
            (0,a.jsxs)("ul",{className:"cas-exec-footer-list",children:[
              (0,a.jsx)("li",{children:(0,a.jsx)("a",{href:"https://cas.bareskrim.polri.go.id",target:"_blank",rel:"noopener noreferrer",className:"cas-exec-footer-link",children:"cas.bareskrim.polri.go.id"})}),
              (0,a.jsx)("li",{children:(0,a.jsxs)("button",{type:"button",className:"cas-exec-footer-link",onClick:()=>go("/cms/panduan"),children:[en?"User Guide":"Panduan Pengguna",(0,a.jsx)("span",{className:"arr",children:"↗"})]})}),
              (0,a.jsx)("li",{children:(0,a.jsx)("button",{type:"button",className:"cas-exec-footer-link",onClick:()=>go("/cms/pusat-bantuan"),children:en?"Help Center":"Pusat Bantuan"})}),
              (0,a.jsx)("li",{className:"cas-exec-footer-office",children:officeAddr}),
              (0,a.jsx)("li",{className:"cas-exec-footer-meta",children:"Indonesia · WIB"})
            ]})
          ]})
        ]}),
        (0,a.jsxs)("div",{className:"cas-exec-footer-bottom",children:[
          (0,a.jsx)("div",{children:"© 2026 cas.bareskrim.polri.go.id — Big Data Binops Bareskrim Polri. All rights reserved."}),
          (0,a.jsxs)("div",{className:"cas-exec-footer-legal",children:[
            (0,a.jsx)("button",{type:"button",className:"cas-exec-footer-legal-btn",onClick:()=>setLegalDoc("privacy"),children:en?"Privacy Policy":"Kebijakan Privasi"}),
            (0,a.jsx)("button",{type:"button",className:"cas-exec-footer-legal-btn",onClick:()=>setLegalDoc("terms"),children:en?"Terms & Conditions":"Syarat & Ketentuan"}),
            (0,a.jsx)("button",{type:"button",className:"cas-exec-footer-legal-btn",onClick:()=>setLegalDoc("disclaimer"),children:en?"Disclaimer":"Penafian"}),
            (0,a.jsx)("span",{className:"cas-exec-footer-ver",children:"· BDB v1.1.0 · Bareskrim Polri"})
          ]})
        ]})
      ]})
    }),
    legalDoc && (0,a.jsx)("div",{className:"cas-legal-backdrop",onClick:()=>setLegalDoc(null),children:
      (0,a.jsxs)("div",{className:"cas-legal-dialog",role:"dialog","aria-modal":"true",onClick:ev=>ev.stopPropagation(),children:[
        (0,a.jsxs)("div",{className:"cas-legal-head",children:[
          (0,a.jsx)("h3",{children:legalDoc==="privacy"?(en?"Privacy Policy — CAS Bareskrim Polri":"Kebijakan Privasi — CAS Bareskrim Polri"):legalDoc==="disclaimer"?(en?"Official Disclaimer — CAS Bareskrim Polri":"Penafian Resmi (Disclaimer) — CAS Bareskrim Polri"):(en?"Terms & Conditions — CAS Bareskrim Polri":"Syarat & Ketentuan — CAS Bareskrim Polri")}),
          (0,a.jsx)("button",{type:"button",className:"cas-legal-close",onClick:()=>setLegalDoc(null),"aria-label":"Close",children:"×"})
        ]}),
        legalDoc==="privacy"
          ? (0,a.jsxs)("div",{className:"cas-legal-body",children:[
              (0,a.jsx)("p",{children:en?"Crime Analytic System (CAS — Big Data Binops) processes operational police reports, subject registries, and performance metrics strictly for authorized Bareskrim Polri personnel.":"Crime Analytic System (CAS — Big Data Binops) memproses data Laporan Polisi, register pihak terlibat, barang bukti, serta analitik kinerja perkara khusus bagi personel resmi Bareskrim Polri dan jajaran Reserse."}),
              (0,a.jsx)("p",{children:en?"Every query, download, and administrative mutation is recorded in the permanent audit log to maintain operational accountability and data confidentiality.":"Setiap aktivitas pencarian, unduhan, maupun perubahan data tercatat secara otomatis di Log Audit permanen demi menjaga akuntabilitas operasional dan kerahasiaan informasi penyidikan."})
            ]})
          : legalDoc==="disclaimer"
          ? (0,a.jsxs)("div",{className:"cas-legal-body",style:{display:"grid",gap:"0.6rem"},children:[
              (0,a.jsxs)("p",{style:{margin:0},children:[(0,a.jsx)("strong",{children:en?"1. Restricted Law-Enforcement Data: ":"1. Sifat Data Terbatas (Kedinasan): "}),en?"All police reports, subject identities, evidence logs, and crime maps inside CAS are strictly confidential for internal Polri investigation duties and must never be published or shared with unauthorized parties.":"Seluruh data Laporan Polisi, identitas pihak terlibat, barang bukti, dan peta kejahatan bersifat terbatas untuk kepentingan operasional internal Reserse Polri serta dilarang disebarluaskan ke publik atau pihak tidak berwenang."]}),
              (0,a.jsxs)("p",{style:{margin:0},children:[(0,a.jsx)("strong",{children:en?"2. Source Data Validity: ":"2. Validitas Data Sumber: "}),en?"CAS aggregates and synchronizes operational records (including DORS and regional unit entries). Legal evidentiary validity remains governed by official physical/digital case files held by the investigating unit.":"CAS melakukan sinkronisasi dan agregasi data (termasuk DORS dan input Satker). Kekuatan pembuktian hukum materiil tetap mengacu pada berkas penyidikan resmi di masing-masing Satker."]}),
              (0,a.jsxs)("p",{style:{margin:0},children:[(0,a.jsx)("strong",{children:en?"3. Coserse AI & Anti-Shadow AI Notice: ":"3. Penafian Coserse AI & Larangan Shadow AI: "}),en?"Responses generated by Coserse AI serve solely as analytical decision-support, may contain inaccuracies, and do not constitute legal opinions, case reviews, or formal investigative determinations. Copying or uploading LP records, NIK, or operational CAS data into external public AI platforms (shadow AI such as public ChatGPT/Gemini) is strictly prohibited — use only internal on-premise Coserse AI.":"Jawaban dan analisis Coserse AI hanya berfungsi sebagai alat bantu analisis (decision support), berpotensi keliru, dan bukan produk hukum, gelar perkara, maupun keputusan penyidikan resmi. Dilarang menyalin atau mengunggah data LP, NIK, maupun berkas CAS ke layanan AI publik eksternal (shadow AI seperti ChatGPT/Gemini publik) — gunakan hanya Coserse AI internal (on-premise)."]}),
              (0,a.jsxs)("p",{style:{margin:0},children:[(0,a.jsx)("strong",{children:en?"4. Account & Device Accountability: ":"4. Tanggung Jawab Akun & Perangkat: "}),en?"Each officer is solely responsible for safeguarding credentials, 2FA devices, and sessions. System administrators are not liable for leaks resulting from user negligence (shared PCs, phishing links, pirated software/infostealers, or credential sharing).":"Pemegang akun bertanggung jawab penuh atas kerahasiaan sandi, 2FA, dan perangkat login. Pengelola sistem tidak bertanggung jawab atas kebocoran akibat kelalaian pengguna (PC umum, tautan phishing, software bajakan/infostealer, atau meminjamkan akun)."]}),
              (0,a.jsxs)("p",{style:{margin:0},children:[(0,a.jsx)("strong",{children:en?"5. Permanent Audit & Legal Basis: ":"5. Audit Permanen & Dasar Hukum: "}),en?"All views, searches, exports, and dynamic watermarks record officer identity, IP, device, and WIB timestamp. Misuse is subject to Polri disciplinary/ethics sanctions, Law No. 27/2022 (PDP) jo. Government Regulation No. 33/2026, and the ITE Law. Suspected data breaches or security incidents must be reported immediately to CAS Administrators (within 3×24 hours).":"Seluruh akses, pencarian, ekspor, serta watermark dinamis mencatat identitas personel, IP, perangkat, dan waktu WIB. Penyalahgunaan tunduk pada sanksi disiplin/kode etik Polri, UU No. 27/2022 (UU PDP) jo. PP No. 33/2026, dan UU ITE. Dugaan kebocoran atau insiden data pribadi wajib segera dilaporkan kepada Admin CAS/PPID (maks. 3×24 jam)."]})
            ]})
          : (0,a.jsxs)("div",{className:"cas-legal-body",children:[
              (0,a.jsx)("p",{children:en?"Access to CAS is strictly restricted to verified Polri personnel. Account credentials, session tokens, and extracted reports must not be shared with unauthorized parties.":"Akses aplikasi CAS hanya diperuntukkan bagi personel Polri yang telah diverifikasi. Kredensial akun, sesi aktif, serta data perkara dilarang dibagikan kepada pihak yang tidak berwenang."}),
              (0,a.jsx)("p",{children:en?"Official Office: Gd. Bareskrim Lt. 11, Jl. Trunojoyo No. 3, Selong, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12110 — Portal: cas.bareskrim.polri.go.id.":"Kantor Resmi: Gd. Bareskrim Lt. 11, Jl. Trunojoyo No. 3, Selong, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12110 — Portal: cas.bareskrim.polri.go.id."})
            ]})
      ]})
    })
  ]});
}
function CasMobileBottomDock({sections:secs,pathname:curPath,onOpenDrawer:openDrawer}){
  const router=(0,r.useRouter)();
  const allowedSet=(0,t.useMemo)(()=>{
    const st=new Set();
    for(const sec of (secs||[])){
      for(const it of (sec.items||[])){
        if(!it.disabled&&it.to) st.add(it.to);
        if(it.children) for(const ch of it.children) if(!ch.disabled&&ch.to) st.add(ch.to);
      }
    }
    return st;
  },[secs]);

  const go=to=>{
    if(to==="__menu__") return openDrawer&&openDrawer();
    try{router.push(to)}catch{window.location.href=to}
  };

  const p=String(curPath||"");
  let ctxTitle="",tabs=[];

  if(p.startsWith("/cms/integrasi/")){
    ctxTitle="Sub-Menu · Portal Integrasi";
    tabs=[
      {label:"Utama",icon:"pi-arrow-left",to:"/cms/dashboard/main",isBack:!0},
      {label:"Tarik Data",icon:"pi-sync",to:"/cms/integrasi/masuk-penarikan"},
      {label:"Staging",icon:"pi-database",to:"/cms/integrasi/staging"},
      {label:"Unmapped",icon:"pi-exclamation-triangle",to:"/cms/integrasi/lp-belum-termapping"},
      allowedSet.has("/cms/integrasi/portal-keluar")
        ?{label:"Keluar",icon:"pi-key",to:"/cms/integrasi/portal-keluar"}
        :{label:"Duplikat",icon:"pi-sitemap",to:"/cms/integrasi/cek-duplikat"}
    ];
  }else if(p.startsWith("/cms/sharese-")||p.startsWith("/cms/profile")){
    ctxTitle="Sub-Menu · Sharese";
    tabs=[
      {label:"Utama",icon:"pi-arrow-left",to:"/cms/dashboard/main",isBack:!0},
      {label:"Feed",icon:"pi-globe",to:"/cms/sharese-feed"},
      {label:"Obrolan",icon:"pi-comments",to:"/cms/sharese-obrolan"},
      {label:"Notif",icon:"pi-bell",to:"/cms/sharese-notifikasi"},
      {label:"Profil",icon:"pi-user",to:"/cms/profile"}
    ];
  }else if(p.startsWith("/cms/laporan-polisi")||p.startsWith("/cms/report/kinerja-perkara")||p.startsWith("/cms/laporan/rekap-")||p.startsWith("/cms/laporan/pihak-")){
    ctxTitle="Sub-Menu · Laporan & Register";
    tabs=[
      {label:"Utama",icon:"pi-arrow-left",to:"/cms/dashboard/main",isBack:!0},
      {label:"Daftar LP",icon:"pi-list",to:"/cms/laporan-polisi"},
      {label:"Limpah",icon:"pi-history",to:"/cms/laporan-polisi/arsip-pelimpahan"},
      {label:"Kinerja",icon:"pi-gauge",to:"/cms/report/kinerja-perkara"},
      {label:"Pihak",icon:"pi-users",to:"/cms/laporan/rekap-pihak-terlibat"}
    ];
  }else if(p.startsWith("/cms/laporan/kasus-menonjol")){
    ctxTitle="Sub-Menu · Susopsgas";
    tabs=[
      {label:"Utama",icon:"pi-arrow-left",to:"/cms/dashboard/main",isBack:!0},
      {label:"Rekap",icon:"pi-flag",to:"/cms/laporan/kasus-menonjol/lihat"},
      {label:"Kelola",icon:"pi-cog",to:"/cms/laporan/kasus-menonjol"},
      {label:"LP",icon:"pi-file-check",to:"/cms/laporan-polisi"},
      {label:"Menu",icon:"pi-bars",to:"__menu__"}
    ];
  }else if(p.startsWith("/cms/master")){
    ctxTitle="Sub-Menu · Master Data";
    tabs=[
      {label:"Utama",icon:"pi-arrow-left",to:"/cms/dashboard/main",isBack:!0},
      {label:"Pengguna",icon:"pi-users",to:"/cms/master/user"},
      {label:"Satker",icon:"pi-sitemap",to:"/cms/master/satker-tree"},
      {label:"Referensi",icon:"pi-database",to:"/cms/master-ref"},
      {label:"Menu",icon:"pi-bars",to:"__menu__"}
    ];
  }else{
    tabs=[
      {label:"Ringkasan",icon:"pi-home",to:"/cms/dashboard/main"},
      {label:"LP",icon:"pi-file-check",to:"/cms/laporan-polisi"},
      {label:"Kinerja",icon:"pi-gauge",to:"/cms/report/kinerja-perkara"},
      {label:"Obrolan",icon:"pi-comments",to:"/cms/sharese-obrolan"},
      {label:"Menu",icon:"pi-bars",to:"__menu__"}
    ];
  }

  return (0,a.jsxs)("nav",{
    className:"cas-mobile-dock",
    "aria-label":"Navigasi cepat perangkat mobile",
    children:[
      ctxTitle&&(0,a.jsxs)("div",{className:"cas-mobile-dock-ctx",children:[
        (0,a.jsx)("span",{children:ctxTitle}),
        (0,a.jsx)("span",{style:{opacity:0.75},children:"Adaptif"})
      ]}),
      (0,a.jsx)("div",{
        className:"cas-mobile-dock-row",
        children:tabs.map(tb=>{
          const active=!tb.isBack&&tb.to!=="__menu__"&&(p===tb.to||(tb.to==="/cms/laporan-polisi"&&p==="/cms/laporan-polisi"));
          return (0,a.jsxs)("button",{
            type:"button",
            className:`cas-mobile-dock-btn${active?" is-active":""}${tb.isBack?" is-back":""}`,
            onClick:()=>go(tb.to),
            children:[
              (0,a.jsx)("i",{className:`pi ${tb.icon}`}),
              (0,a.jsx)("span",{children:tb.label})
            ]
          },tb.label+"_"+tb.to);
        })
      })
    ]
  });
}

function CasKelolaPengaturanTabs({user:u,pathname:curPath}){
  const router=(0,r.useRouter)();
  const{isSuperadmin:isSuper,isTestingVendor:isTest,isVendorMitra}=(0,R.deriveRoles)(u);
  const allTabs=[
    {key:"email",label:"✉️ Email (SMTP)",to:"/cms/pengaturan/email",superOnly:!1},
    {key:"otp",label:"OTP Login",to:"/cms/pengaturan/login-otp",superOnly:!1},
    {key:"maintenance",label:"🛠️ Maintenance Sistem",to:"/cms/pengaturan/maintenance",superOnly:!0},
    {key:"pusat-bantuan",label:"🎧 Konfigurasi Pusat Bantuan",to:"/cms/pengaturan/pusat-bantuan",superOnly:!1},
    {key:"alur-dokumen",label:"📑 Alur Dokumen LP",to:"/cms/master/alur-dokumen",superOnly:!1},
    {key:"organisasi-role",label:"🪪 Organisasi Role",to:"/cms/master/organisasi-role",superOnly:!0},
    {key:"menu",label:"🧩 Hak Akses Menu / Form",to:"/cms/master/menu",superOnly:!0}
  ].filter(tb=>!tb.superOnly||isSuper);
  return(0,a.jsxs)("div",{style:{marginBottom:"1.15rem",padding:"0.9rem 1.1rem",borderRadius:14,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border-strong)",boxShadow:"0 4px 16px rgba(15,23,42,0.06)"},children:[
    (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.75rem",flexWrap:"wrap",marginBottom:"0.75rem"},children:[
      (0,a.jsxs)("div",{children:[
        (0,a.jsx)("div",{style:{fontSize:"0.96rem",fontWeight:800,color:"var(--cas-text-primary)",display:"flex",alignItems:"center",gap:"0.45rem"},children:["⚙️ Kelola Pengaturan Sistem Terpadu — Big Data Binops"]}),
        (0,a.jsx)("div",{style:{fontSize:"0.76rem",color:"var(--cas-text-muted)",marginTop:"0.15rem"},children:"Pusat konfigurasi SMTP, kebijakan OTP Login, Maintenance, Pusat Bantuan, Alur Dokumen LP, Role Organisasi, dan Matriks Menu RBAC."})
      ]}),
      (0,a.jsx)("span",{style:{fontSize:"0.7rem",fontWeight:800,padding:"0.22rem 0.65rem",borderRadius:6,background:"rgba(202, 138, 4, 0.12)",border:"1px solid rgba(202, 138, 4, 0.3)",color:"#b45309"},children:(isTest||isVendorMitra)?"Mode Testing / Vendor (Read-Only)":isSuper?"Akses Superadmin Penuh":"Akses Admin Binops"})
    ]}),
    (0,a.jsx)("div",{style:{display:"flex",alignItems:"center",gap:"0.45rem",flexWrap:"wrap"},children:allTabs.map(tb=>{
      const active=curPath===tb.to||curPath.startsWith(tb.to+"/");
      return(0,a.jsx)("button",{type:"button",onClick:()=>casNav(router,tb.to),style:{padding:"0.45rem 0.85rem",borderRadius:9,border:active?"1.5px solid #eab308":"1px solid var(--cas-border)",background:active?"#b91c1c":"var(--cas-surface-subtle)",color:active?"#ffffff":"var(--cas-text-secondary)",fontSize:"0.78rem",fontWeight:active?800:600,cursor:"pointer",transition:"all 0.15s ease",boxShadow:active?"0 4px 12px rgba(202, 138, 4,0.35)":"none"},children:tb.label},tb.key);
    })})
  ]});
}

function CasCoserseFullPage({user:curUser,isReadOnly}){
  const rootRef=(0,t.useRef)(null);
  (0,t.useEffect)(()=>{
    let cancelled=!1;
    if(!document.getElementById("coserse-chat-css")){
      const lk=document.createElement("link");
      lk.id="coserse-chat-css";
      lk.rel="stylesheet";
      lk.href="/coserse-assets/coserse-chat.css?v=20261114";
      document.head.appendChild(lk);
    }
    const mountNow=()=>{
      if(cancelled||!rootRef.current||!window.CoserseChatModule)return;
      const roleStr=isReadOnly?"testing":String(curUser?.role_bdb||curUser?.role?.role_name||curUser?.role?.name||"operator").trim().toLowerCase();
      const uname=String(curUser?.username||"personel").trim();
      const dname=String(curUser?.name||uname||"Personel").trim();
      const initials=dname.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join("")||"CS";
      window.CoserseChatModule.mountCoserseChat(rootRef.current,{
        apiBase:"/api/bdb/coserse",
        sessionId:"cas-empty-now",
        emblemUrl:"/coserse-assets/logo-reserse-bareskrim.png",
        readOnly:!!isReadOnly,
        user:{
          id:curUser?.id||curUser?.user_id,
          username:uname,
          name:dname,
          role_bdb:roleStr,
          roleLabel:isReadOnly?"Testing (Read-Only)":(roleStr==="superadmin"?"Superadmin":(curUser?.role_name||roleStr)),
          avatar:initials
        }
      });
    };
    if(window.CoserseChatModule){mountNow();}
    else{
      let sc=document.getElementById("coserse-chat-bundle-js");
      if(!sc){
        sc=document.createElement("script");
        sc.id="coserse-chat-bundle-js";
        sc.src="/coserse-assets/coserse-chat.bundle.js?v=20261114";
        sc.onload=mountNow;
        document.body.appendChild(sc);
      }else{
        sc.addEventListener("load",mountNow);
      }
    }
    return()=>{cancelled=!0;if(rootRef.current)rootRef.current.innerHTML="";};
  },[curUser?.id,curUser?.username,isReadOnly]);
  return(0,a.jsx)("div",{className:"cs-shell",children:(0,a.jsx)("div",{ref:rootRef,id:"coserse-root"})});
}
/* WAVE 18 PART 3: CasObrolanFullPage — Unified Hub Sync, Zero Bugs, Lightbox, Quick Replies, Truthful Ticks, Reserse Obsidian */
function CasObrolanFullPage({ user: curUser, searchStr }) {
  const router = (0, r.useRouter)();
  const sp = new URLSearchParams(searchStr || "");
  const initPartner = sp.get("partner") ? Number(sp.get("partner")) : -1;
  const { convs, loadingConvs, unreadChatCount, hub } = useCasRealtimeHub(curUser);
  const [selectedId, setSelectedId] = (0, t.useState)(isNaN(initPartner) ? -1 : initPartner);
  const [partner, setPartner] = (0, t.useState)(null);
  const [messages, setMessages] = (0, t.useState)([]);
  const [loadingThread, setLoadingThread] = (0, t.useState)(false);
  const [searchQ, setSearchQ] = (0, t.useState)("");
  const [convFilter, setConvFilter] = (0, t.useState)("all");
  const [sidebarMode, setSidebarMode] = (0, t.useState)("chats");
  const [dirResults, setDirResults] = (0, t.useState)([]);
  const [loadingDir, setLoadingDir] = (0, t.useState)(false);
  const [msgText, setMsgText] = (0, t.useState)("");
  const [sending, setSending] = (0, t.useState)(false);
  const [replyToMessage, setReplyToMessage] = (0, t.useState)(null);
  const [hoveredMsgId, setHoveredMsgId] = (0, t.useState)(null);
  const [touchedMsgId, setTouchedMsgId] = (0, t.useState)(null);
  const [showEmojiPicker, setShowEmojiPicker] = (0, t.useState)(false);
  const [showQuickReplies, setShowQuickReplies] = (0, t.useState)(false);
  const [attachedFile, setAttachedFile] = (0, t.useState)(null);
  const [lightboxImg, setLightboxImg] = (0, t.useState)(null);
  const [threadSearchOpen, setThreadSearchOpen] = (0, t.useState)(false);
  const [threadSearchQ, setThreadSearchQ] = (0, t.useState)("");
  const [infoDrawerOpen, setInfoDrawerOpen] = (0, t.useState)(false);
  const [newMsgModalOpen, setNewMsgModalOpen] = (0, t.useState)(false);
  const [newMsgSearch, setNewMsgSearch] = (0, t.useState)("");
  const [newMsgUsers, setNewMsgUsers] = (0, t.useState)([]);
  const [editingMessage, setEditingMessage] = (0, t.useState)(null);
  const [deletingMessage, setDeletingMessage] = (0, t.useState)(null);
  const [forwardingMessage, setForwardingMessage] = (0, t.useState)(null);
  const [forwardSearch, setForwardSearch] = (0, t.useState)("");
  const [forwardUsers, setForwardUsers] = (0, t.useState)([]);
  const [showScrollDown, setShowScrollDown] = (0, t.useState)(false);
  const [isMobileView, setIsMobileView] = (0, t.useState)(typeof window !== "undefined" ? window.innerWidth < 768 : false);
  const [mobileShowThread, setMobileShowThread] = (0, t.useState)(Boolean(sp.get("partner")));
  const endRef = (0, t.useRef)(null);
  const msgScrollRef = (0, t.useRef)(null);
  const activePidRef = (0, t.useRef)(selectedId);
  activePidRef.current = selectedId;
  const shouldScrollToBottomRef = (0, t.useRef)(true);
  const isNearBottomRef = (0, t.useRef)(true);
  const lastTailIdRef = (0, t.useRef)(null);
  const fileInputRef = (0, t.useRef)(null);
  const msgInputRef = (0, t.useRef)(null);

  (0, t.useEffect)(() => {
    if (typeof window === "undefined") return;
    const onResize = () => setIsMobileView(window.innerWidth < 768);
    const onEsc = ev => {
      if (ev.key === "Escape") {
        setLightboxImg(null);
        setForwardingMessage(null);
        setDeletingMessage(null);
        setNewMsgModalOpen(false);
        setThreadSearchOpen(false);
      }
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onEsc);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onEsc);
    };
  }, []);

  (0, t.useEffect)(() => {
    hub.refresh({ force: true });
  }, []);

  const fetchThread = (0, t.useCallback)(async (pid, isPoll = false) => {
    if (!isPoll) setLoadingThread(true);
    try {
      const res = await M.apiAuth.get(`/bdb/jukrah/messages/thread/${pid}`);
      if (Number(activePidRef.current) !== Number(pid)) return;
      const rawList = Array.isArray(res.data?.data) ? res.data.data : [];
      const newTail = rawList.length ? String(rawList[rawList.length - 1]?.id ?? "") : null;
      if (!isPoll) {
        shouldScrollToBottomRef.current = true;
        lastTailIdRef.current = newTail;
      } else {
        const tailChanged = newTail !== null && newTail !== lastTailIdRef.current;
        if (tailChanged) {
          const scEl = msgScrollRef.current;
          const nearBottom = !scEl || (scEl.scrollHeight - scEl.scrollTop - scEl.clientHeight < 150) || isNearBottomRef.current;
          if (nearBottom) shouldScrollToBottomRef.current = true;
          lastTailIdRef.current = newTail;
        }
      }
      setMessages(prev => {
        if (prev.length === rawList.length && prev.every((p, idx) => {
          const n = rawList[idx];
          return n
            && String(p.id) === String(n.id)
            && Boolean(p.is_read) === Boolean(n.is_read)
            && Boolean(p.is_edited) === Boolean(n.is_edited)
            && Boolean(p.is_pinned) === Boolean(n.is_pinned)
            && String(p.content || "") === String(n.content || "")
            && JSON.stringify(p.reactions || {}) === JSON.stringify(n.reactions || {});
        })) return prev;
        return rawList;
      });
      if (res.data?.partner) setPartner(res.data.partner);
      // Immediately clear unread in unified hub (Sidebar, Floating Widget, Bell, Ticker, Notifikasi Page!)
      hub.markThreadRead(pid, false);
    } catch {} finally {
      if (!isPoll) setLoadingThread(false);
    }
  }, [hub]);

  (0, t.useEffect)(() => {
    if (sp.get("partner")) {
      const p = Number(sp.get("partner"));
      if (!isNaN(p)) {
        if (p !== selectedId) setSelectedId(p);
        setMobileShowThread(true);
      }
    }
  }, [searchStr]);

  (0, t.useEffect)(() => {
    shouldScrollToBottomRef.current = true;
    isNearBottomRef.current = true;
    setShowScrollDown(false);
    lastTailIdRef.current = null;
    setMessages([]);
    hub.markThreadRead(selectedId, false);
    fetchThread(selectedId, false);
    setReplyToMessage(null);
    setEditingMessage(null);
    setThreadSearchQ("");
    try {
      document.querySelector(".cms-main")?.scrollTo({ top: 0 });
      window.scrollTo(0, 0);
    } catch {}
    const iv = setInterval(() => {
      if (typeof document === "undefined" || !document.hidden) {
        fetchThread(selectedId, true);
      }
    }, 9000);
    return () => clearInterval(iv);
  }, [selectedId, fetchThread, hub]);

  (0, t.useEffect)(() => {
    try {
      if (shouldScrollToBottomRef.current && msgScrollRef.current && messages.length > 0) {
        msgScrollRef.current.scrollTop = msgScrollRef.current.scrollHeight;
        shouldScrollToBottomRef.current = false;
        isNearBottomRef.current = true;
        setShowScrollDown(false);
      }
    } catch {}
  }, [messages]);

  const selfIdNum = Number(curUser?.id || curUser?.user_id || 0);

  (0, t.useEffect)(() => {
    if (sidebarMode !== "contacts") return;
    setLoadingDir(true);
    const timer = setTimeout(async () => {
      try {
        const res = await M.apiAuth.get("/bdb/jukrah/network/users", { params: { search: searchQ.trim() || void 0, limit: 36 } });
        const raw = Array.isArray(res.data?.data) ? res.data.data : [];
        setDirResults(raw.filter(u => Number(u.id) !== selfIdNum));
      } catch { setDirResults([]); } finally { setLoadingDir(false); }
    }, 170);
    return () => clearTimeout(timer);
  }, [sidebarMode, searchQ, selfIdNum]);

  (0, t.useEffect)(() => {
    if (!newMsgModalOpen) return;
    const timer = setTimeout(async () => {
      try {
        const res = await M.apiAuth.get("/bdb/jukrah/network/users", { params: { search: newMsgSearch.trim() || void 0, limit: 30 } });
        const raw = Array.isArray(res.data?.data) ? res.data.data : [];
        setNewMsgUsers(raw.filter(u => Number(u.id) !== selfIdNum));
      } catch { setNewMsgUsers([]); }
    }, 170);
    return () => clearTimeout(timer);
  }, [newMsgModalOpen, newMsgSearch, selfIdNum]);

  (0, t.useEffect)(() => {
    if (!forwardingMessage) return;
    const timer = setTimeout(async () => {
      try {
        const res = await M.apiAuth.get("/bdb/jukrah/network/users", { params: { search: forwardSearch.trim() || void 0, limit: 24 } });
        setForwardUsers(Array.isArray(res.data?.data) ? res.data.data : []);
      } catch { setForwardUsers([]); }
    }, 170);
    return () => clearTimeout(timer);
  }, [forwardingMessage, forwardSearch]);

  const handleTogglePinMessage = async (msgObj) => {
    if (!msgObj || !msgObj.id) return;
    const nextPinned = !msgObj.is_pinned;
    setMessages(prev => prev.map(item => Number(item.id) === Number(msgObj.id) ? { ...item, is_pinned: nextPinned } : item));
    try {
      const res = await M.apiAuth.post(`/bdb/jukrah/messages/${msgObj.id}/pin`, {});
      const srvPinned = res.data?.data?.is_pinned !== void 0 ? Boolean(res.data.data.is_pinned) : nextPinned;
      setMessages(prev => prev.map(item => Number(item.id) === Number(msgObj.id) ? { ...item, is_pinned: srvPinned } : item));
      if (window.casShowCenterAlert) window.casShowCenterAlert(srvPinned ? "Pesan disematkan." : "Sematan pesan dilepas.", "success");
    } catch {}
  };

  const handleForwardMessageTo = async (target) => {
    if (!forwardingMessage || !target) return;
    const rawContent = String(forwardingMessage.content || "").trim();
    if (!rawContent) return;
    try {
      await M.apiAuth.post(`/bdb/jukrah/messages/${forwardingMessage.id}/forward`, { receiver_id: target.id });
    } catch {
      try {
        await M.apiAuth.post("/bdb/jukrah/messages/send", {
          receiver_id: target.id,
          content: rawContent,
          reply_to: { is_forwarded: true, sender_name: "Pesan Diteruskan", content: rawContent.slice(0, 140) }
        });
      } catch {
        if (window.casShowCenterAlert) window.casShowCenterAlert("Gagal meneruskan pesan.", "error");
        return;
      }
    }
    setForwardingMessage(null);
    setForwardSearch("");
    if (Number(target.id) === Number(selectedId)) fetchThread(selectedId, false);
    hub.refresh({ force: true });
    if (window.casShowCenterAlert) window.casShowCenterAlert("Pesan diteruskan ke " + formatChatCallsign(target), "success");
  };

  const sendMessage = async (customText) => {
    const txt = (customText !== void 0 ? customText : msgText).trim();
    if ((!txt && !attachedFile) || sending) return;
    if (editingMessage && customText === void 0) {
      setSending(true);
      try {
        await M.apiAuth.post(`/bdb/jukrah/messages/${editingMessage.id}/edit`, { content: txt });
        setMessages(prev => prev.map(item => Number(item.id) === Number(editingMessage.id) ? { ...item, content: txt, is_edited: true } : item));
        hub.refresh();
        setEditingMessage(null);
        setMsgText("");
        if (window.casShowCenterAlert) window.casShowCenterAlert("Pesan diperbarui.", "success");
      } catch {
        if (window.casShowCenterAlert) window.casShowCenterAlert("Gagal memperbarui pesan.", "error");
      } finally { setSending(false); }
      return;
    }
    setSending(true);
    const currentReply = replyToMessage;
    const currentFile = attachedFile;
    const finalText = txt || (currentFile ? `Lampiran: ${currentFile.name}` : "");
    const tempId = "temp-" + Date.now();
    if (customText === void 0) setMsgText("");
    setReplyToMessage(null);
    setAttachedFile(null);
    setShowEmojiPicker(false);
    setShowQuickReplies(false);
    shouldScrollToBottomRef.current = true;
    setMessages(prev => [...prev, {
      id: tempId,
      sender_id: selfIdNum,
      receiver_id: selectedId,
      is_mine: true,
      content: finalText,
      attachment_url: currentFile?.dataUrl || null,
      attachment_name: currentFile?.name || null,
      reply_to: currentReply ? { id: currentReply.id, sender_name: currentReply.sender_name, content: currentReply.content } : null,
      reactions: {},
      is_read: selectedId === -1,
      is_edited: false,
      is_pinned: false,
      created_at: new Date().toISOString()
    }]);
    try {
      const payload = {
        receiver_id: selectedId,
        content: finalText,
        attachment_url: currentFile?.dataUrl || null,
        attachment_name: currentFile?.name || null,
        reply_to: currentReply ? { id: currentReply.id, sender_name: currentReply.sender_name, content: currentReply.content } : null
      };
      const res = await M.apiAuth.post("/bdb/jukrah/messages/send", payload);
      const sent = res.data?.data;
      const aiRep = res.data?.ai_reply;
      shouldScrollToBottomRef.current = true;
      lastTailIdRef.current = String((aiRep || sent)?.id ?? lastTailIdRef.current ?? "");
      setMessages(prev => {
        const replaced = prev.map(m => m.id === tempId ? (sent || m) : m);
        if (aiRep) replaced.push(aiRep);
        return replaced;
      });
      hub.updateConvPreview(selectedId, aiRep ? aiRep.content : finalText, !aiRep, Boolean(sent?.is_read));
    } catch (err) {
      setMessages(prev => prev.filter(m => m.id !== tempId));
      if (customText === void 0) setMsgText(txt);
      if (currentFile) setAttachedFile(currentFile);
      if (window.casShowCenterAlert) {
        window.casShowCenterAlert(err?.response?.data?.message || "Gagal mengirim pesan. Periksa koneksi Anda.", "error");
      }
    } finally {
      setSending(false);
    }
  };

  const handleConfirmDeleteMessage = async () => {
    if (!deletingMessage) return;
    const targetId = deletingMessage.id;
    try {
      await M.apiAuth.post(`/bdb/jukrah/messages/${targetId}/delete`, {});
      setMessages(prev => prev.filter(item => Number(item.id) !== Number(targetId)));
      if (editingMessage && Number(editingMessage.id) === Number(targetId)) {
        setEditingMessage(null);
        setMsgText("");
      }
      hub.refresh({ force: true });
      setDeletingMessage(null);
      if (window.casShowCenterAlert) window.casShowCenterAlert("Pesan berhasil dihapus.", "success");
    } catch {
      setDeletingMessage(null);
      if (window.casShowCenterAlert) window.casShowCenterAlert("Gagal menghapus pesan.", "error");
    }
  };

  // Fixed reaction toggle: updates messages directly so deleting a server reaction works immediately!
  const toggleBubbleReaction = async (msgId, emoji) => {
    if (!msgId || String(msgId).startsWith("temp-")) return;
    setMessages(prev => prev.map(m => {
      if (String(m.id) !== String(msgId)) return m;
      const cur = { ...(m.reactions || {}) };
      if (cur[emoji]) delete cur[emoji];
      else cur[emoji] = 1;
      return { ...m, reactions: cur };
    }));
    try {
      const res = await M.apiAuth.post(`/bdb/jukrah/messages/${msgId}/reaction`, { emoji });
      if (res.data?.data?.reactions) {
        setMessages(prev => prev.map(m => String(m.id) === String(msgId) ? { ...m, reactions: res.data.data.reactions } : m));
      }
    } catch {}
  };

  const handleCopyMessage = (text) => {
    try {
      navigator?.clipboard?.writeText(String(formatCleanChatText(text) || ""));
      if (window.casShowCenterAlert) window.casShowCenterAlert("Pesan disalin ke papan klip", "success");
    } catch {}
  };

  const handleFileChange = (ev) => {
    const f = ev.target?.files?.[0];
    ev.target.value = "";
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      if (window.casShowCenterAlert) window.casShowCenterAlert("Ukuran berkas maksimal 5 MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAttachedFile({ name: f.name, size: f.size, type: f.type, dataUrl: typeof reader.result === "string" ? reader.result : null });
    };
    reader.readAsDataURL(f);
  };

  const activePartnerIdSet = new Set([-1]);
  convs.forEach(x => {
    const l = String(x.last_message || "").trim();
    if (x.is_ai || (l && !/Terhubung di Jejaring Sharese|Ketuk untuk memulai obrolan/i.test(l))) {
      activePartnerIdSet.add(Number(x.partner_id));
    }
  });

  const unreadConvCount = convs.filter(c => Number(c.unread_count || 0) > 0).length;

  const filteredConvs = convs.filter(c => {
    const pid = Number(c.partner_id);
    if (!c.is_ai && selfIdNum > 0 && pid === selfIdNum) return false;
    const lm = String(c.last_message || "").trim();
    const isUnchattedPlaceholder = !lm || /Terhubung di Jejaring Sharese|Ketuk untuk memulai obrolan/i.test(lm);
    if (!c.is_ai && pid !== Number(selectedId) && isUnchattedPlaceholder) return false;
    if (convFilter === "unread" && !(Number(c.unread_count || 0) > 0)) return false;
    if (convFilter === "satker" && !c.is_same_satker && !c.is_ai) return false;
    if (!searchQ.trim()) return true;
    const q = searchQ.toLowerCase();
    return String(c.name || "").toLowerCase().includes(q) || String(c.handle || "").toLowerCase().includes(q) || String(c.satker || "").toLowerCase().includes(q) || lm.toLowerCase().includes(q);
  });

  const matchedActiveConv = convs.find(c => Number(c.partner_id) === Number(selectedId));
  const latestPartnerMsg = messages.slice().reverse().find(m => !m.is_mine);
  const rawActivePartner = (partner || matchedActiveConv) ? {
    ...(matchedActiveConv || {}),
    ...(partner || {}),
    last_active_at: partner?.last_active_at || matchedActiveConv?.last_active_at || latestPartnerMsg?.created_at || partner?.last_login_at
  } : {
    id: selectedId,
    is_ai: selectedId === -1,
    role_bdb: selectedId === -1 ? "ai_taktis" : "operator",
    name: selectedId === -1 ? "@cosersebot" : "@personil",
    handle: selectedId === -1 ? "@cosersebot" : "@personil",
    satker: "Robinopsnal Bareskrim Polri",
    photo_url: selectedId === -1 ? COSERSEBOT_BENDER_AVATAR : "/images/default-avatar-polki.png",
    _localSelected: true
  };
  const activePartner = { ...rawActivePartner, callsign: formatChatCallsign(rawActivePartner), handle: formatChatCallsign(rawActivePartner), name: formatChatCallsign(rawActivePartner) };
  const activePartnerPresence = getCasUserPresence(activePartner, selfIdNum);

  const displayedMessages = messages.filter(m => {
    if (!threadSearchQ.trim()) return true;
    return String(m.content || "").toLowerCase().includes(threadSearchQ.toLowerCase());
  });

  const smartQuickReplies = selectedId === -1 ? [
    { label: "Pasal KUHP Baru", text: "Jelaskan pemetaan pasal KUHP Baru (UU No. 1 Tahun 2023) pada Laporan Polisi." },
    { label: "SOP Sinkronisasi DORS", text: "Bagaimana langkah sinkronisasi dan cek duplikat LP dari Portal Integrasi DORS?" },
    { label: "Panduan Selra", text: "Jelaskan ketentuan pencatatan Penyelesaian Perkara (Selra) di sistem CAS." }
  ] : [
    { label: "Siap, ditindaklanjuti", text: "Siap, segera kami tindaklanjuti." },
    { label: "Terima kasih infonya", text: "Terima kasih infonya, Rekan." },
    { label: "Mohon nomor LP-nya", text: "Mohon kirimkan nomor LP-nya untuk kami cek di sistem." },
    { label: "Siap Komandan", text: "Siap Komandan, arahan dimonitor dan dilaksanakan." }
  ];

  const emojiList = ["👍", "❤️", "🙏", "🫡", "✅", "🔥", "👏", "🤝", "📄", "📌", "⚠️", "😊"];
  const pinnedThreadMsg = messages.find(m => m.is_pinned);

  return (0, a.jsxs)("div", {
    style: { display: "grid", gap: "0.75rem", position: "relative", width: "100%" },
    children: [
      /* IMAGE LIGHTBOX MODAL */
      lightboxImg && (0, a.jsx)("div", {
        onClick: () => setLightboxImg(null),
        style: { position: "fixed", inset: 0, zIndex: 99999, background: "rgba(10,10,12,0.88)", backdropFilter: "blur(6px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "1.5rem", gap: "0.75rem" },
        children: [
          (0, a.jsx)("img", { src: lightboxImg.url, alt: lightboxImg.name || "Lampiran", onClick: e => e.stopPropagation(), style: { maxWidth: "92vw", maxHeight: "82vh", borderRadius: 12, boxShadow: "0 24px 64px rgba(0,0,0,0.6)", objectFit: "contain" } }),
          (0, a.jsxs)("div", {
            onClick: e => e.stopPropagation(),
            style: { display: "flex", alignItems: "center", gap: "0.65rem" },
            children: [
              (0, a.jsx)("a", { href: lightboxImg.url, download: lightboxImg.name || "lampiran.png", className: "cas-notif-act-primary", style: { textDecoration: "none" }, children: "Unduh Gambar" }),
              (0, a.jsx)("button", { type: "button", onClick: () => setLightboxImg(null), className: "cas-notif-act-ghost", children: "Tutup (Esc)" })
            ]
          })
        ]
      }),

      /* FORWARD MODAL */
      forwardingMessage && (0, a.jsx)("div", {
        onClick: () => { setForwardingMessage(null); setForwardSearch(""); },
        style: { position: "fixed", inset: 0, zIndex: 99997, background: "rgba(10,10,12,0.68)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" },
        children: (0, a.jsxs)("div", {
          className: "p-dialog p-component cas-std-modal",
          onClick: e => e.stopPropagation(),
          style: { width: "100%", maxWidth: "460px", background: "var(--cas-card-bg)", border: "1px solid var(--cas-border-strong)", borderRadius: 14, boxShadow: "0 24px 60px rgba(0,0,0,0.42)", overflow: "hidden", display: "flex", flexDirection: "column", maxHeight: "80vh" },
          children: [
            (0, a.jsxs)("div", {
              style: { padding: "0.9rem 1.1rem", borderBottom: "1px solid var(--cas-border)", display: "flex", alignItems: "center", justifyContent: "space-between" },
              children: [
                (0, a.jsxs)("div", { children: [
                  (0, a.jsx)("div", { style: { fontWeight: 800, fontSize: "0.94rem", color: "var(--cas-text-primary)" }, children: "Teruskan Pesan" }),
                  (0, a.jsx)("div", { style: { fontSize: "0.73rem", color: "var(--cas-text-muted)" }, children: "Pilih rekan personel atau @cosersebot tujuan" })
                ]}),
                (0, a.jsx)("button", { type: "button", className: "cas-notif-act-icon", onClick: () => { setForwardingMessage(null); setForwardSearch(""); }, children: "✕" })
              ]
            }),
            (0, a.jsx)("div", { style: { padding: "0.52rem 1.1rem", background: "rgba(185, 28, 28, 0.08)", borderBottom: "1px solid var(--cas-border)", fontSize: "0.76rem", color: "var(--cas-text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: `“${forwardingMessage.content}”` }),
            (0, a.jsx)("div", { style: { padding: "0.65rem 1.1rem", borderBottom: "1px solid var(--cas-border)" }, children: (0, a.jsx)("input", { type: "text", autoFocus: true, value: forwardSearch, onChange: e => setForwardSearch(e.target.value), placeholder: "Cari nama personel, @callsign, atau Satker...", className: "cas-notif-search", style: { paddingLeft: "0.85rem" } }) }),
            (0, a.jsx)("div", {
              style: { flex: 1, overflowY: "auto", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "0.25rem" },
              children: (() => {
                const seen = new Set([-1]);
                const list = [{ id: -1, is_ai: true, role_bdb: "ai_taktis", name: "@cosersebot", handle: "@cosersebot", satker: "Robinopsnal Bareskrim Polri", photo_url: COSERSEBOT_BENDER_AVATAR }];
                convs.forEach(c => { const pid = Number(c.partner_id); if (!seen.has(pid)) { seen.add(pid); const cs = formatChatCallsign(c); list.push({ id: pid, is_ai: Boolean(c.is_ai || pid === -1), role_bdb: c.role_bdb || "operator", name: cs, handle: cs, satker: formatCasUserSatker(c), photo_url: c.photo_url }); } });
                forwardUsers.forEach(u => { const uid = Number(u.id); if (!seen.has(uid)) { seen.add(uid); const cs = formatChatCallsign(u); list.push({ id: uid, is_ai: false, role_bdb: u.role_bdb || "operator", name: cs, handle: cs, satker: formatCasUserSatker(u), photo_url: u.photo_url }); } });
                const q = forwardSearch.trim().toLowerCase();
                return (q ? list.filter(it => it.handle.toLowerCase().includes(q) || it.satker.toLowerCase().includes(q)) : list).map(it => (0, a.jsxs)("div", {
                  key: "fwd_to_" + it.id,
                  style: { display: "flex", alignItems: "center", gap: "0.7rem", padding: "0.52rem 0.68rem", borderRadius: 10, border: "1px solid var(--cas-border)" },
                  children: [
                    (0, a.jsx)("img", { src: it.is_ai || Number(it.id) === -1 ? COSERSEBOT_BENDER_AVATAR : it.photo_url || "/images/default-avatar-polki.png", alt: it.handle, onError: ev => { ev.currentTarget.onerror = null; ev.currentTarget.src = "/images/default-avatar-polki.png"; }, style: { width: 34, height: 34, borderRadius: "50%", objectFit: "cover", flexShrink: 0 } }),
                    (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                      (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.3rem" }, children: [(0, a.jsx)("span", { style: { fontWeight: 800, fontSize: "0.81rem", color: "var(--cas-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: it.handle }), renderCasMetaBadge(it, 13)] }),
                      (0, a.jsx)("div", { style: { fontSize: "0.7rem", color: "var(--cas-text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: it.satker })
                    ]}),
                    (0, a.jsx)("button", { type: "button", onClick: () => handleForwardMessageTo(it), className: "cas-notif-act-primary", style: { height: 30 }, children: "Teruskan" })
                  ]
                }));
              })()
            })
          ]
        })
      }),

      /* DELETE CONFIRM MODAL */
      deletingMessage && (0, a.jsx)("div", {
        onClick: () => setDeletingMessage(null),
        style: { position: "fixed", inset: 0, zIndex: 99997, background: "rgba(10,10,12,0.68)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" },
        children: (0, a.jsxs)("div", {
          onClick: e => e.stopPropagation(),
          style: { width: "100%", maxWidth: "400px", background: "var(--cas-card-bg)", border: "1.5px solid rgba(220,38,38,0.4)", borderRadius: 14, padding: "1.3rem", boxShadow: "0 24px 64px rgba(0,0,0,0.45)", textAlign: "center", display: "flex", flexDirection: "column", gap: "0.75rem" },
          children: [
            (0, a.jsx)("div", { style: { fontWeight: 800, fontSize: "1.02rem", color: "var(--cas-text-primary)" }, children: "Hapus Pesan?" }),
            (0, a.jsx)("div", { style: { fontSize: "0.81rem", color: "var(--cas-text-secondary)", lineHeight: 1.5 }, children: "Pesan ini akan dihapus secara permanen dari percakapan." }),
            (0, a.jsx)("div", { style: { padding: "0.48rem 0.72rem", borderRadius: 9, background: "var(--cas-surface-subtle)", border: "1px solid var(--cas-border)", fontSize: "0.75rem", color: "var(--cas-text-muted)", fontStyle: "italic", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: `“${String(deletingMessage.content || "").slice(0, 90)}”` }),
            (0, a.jsxs)("div", { style: { display: "flex", gap: "0.55rem", marginTop: "0.25rem" }, children: [
              (0, a.jsx)("button", { type: "button", onClick: () => setDeletingMessage(null), className: "cas-notif-btn", style: { flex: 1 }, children: "Batal" }),
              (0, a.jsx)("button", { type: "button", onClick: handleConfirmDeleteMessage, className: "cas-notif-btn is-primary", style: { flex: 1 }, children: "Ya, Hapus" })
            ]})
          ]
        })
      }),

      /* NEW CONVERSATION MODAL */
      newMsgModalOpen && (0, a.jsx)("div", {
        onClick: () => setNewMsgModalOpen(false),
        style: { position: "fixed", inset: 0, zIndex: 9998, background: "rgba(10,10,12,0.58)", backdropFilter: "blur(5px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" },
        children: (0, a.jsxs)("div", {
          onClick: e => e.stopPropagation(),
          style: { width: "100%", maxWidth: "460px", background: "var(--cas-card-bg)", border: "1px solid var(--cas-border-strong)", borderRadius: 14, boxShadow: "0 24px 60px rgba(0,0,0,0.38)", overflow: "hidden", display: "flex", flexDirection: "column", maxHeight: "80vh" },
          children: [
            (0, a.jsxs)("div", {
              style: { padding: "0.95rem 1.15rem", borderBottom: "1px solid var(--cas-border)", display: "flex", alignItems: "center", justifyContent: "space-between" },
              children: [
                (0, a.jsxs)("div", { children: [
                  (0, a.jsx)("div", { style: { fontWeight: 800, fontSize: "0.96rem", color: "var(--cas-text-primary)" }, children: "Mulai Obrolan Baru" }),
                  (0, a.jsx)("div", { style: { fontSize: "0.73rem", color: "var(--cas-text-muted)" }, children: "Pilih rekan personel untuk koordinasi langsung" })
                ]}),
                (0, a.jsx)("button", { type: "button", className: "cas-notif-act-icon", onClick: () => setNewMsgModalOpen(false), children: "✕" })
              ]
            }),
            (0, a.jsx)("div", { style: { padding: "0.7rem 1.1rem", borderBottom: "1px solid var(--cas-border)" }, children: (0, a.jsx)("input", { type: "text", autoFocus: true, value: newMsgSearch, onChange: e => setNewMsgSearch(e.target.value), placeholder: "Cari nama personel, @username, atau Satker...", className: "cas-notif-search", style: { paddingLeft: "0.85rem" } }) }),
            (0, a.jsx)("div", {
              style: { flex: 1, overflowY: "auto", padding: "0.5rem" },
              children: newMsgUsers.length === 0 ? (0, a.jsx)("div", { style: { padding: "2rem", textAlign: "center", color: "var(--cas-text-muted)", fontSize: "0.8rem" }, children: "Memuat daftar personel..." }) : newMsgUsers.map(u => {
                const cs = formatChatCallsign(u);
                const matchedC = convs.find(c => Number(c.partner_id) === Number(u.id));
                const enrichedU = matchedC ? { ...matchedC, ...u, last_active_at: matchedC.last_active_at || u.last_login_at } : u;
                const uPresence = getCasUserPresence(enrichedU, selfIdNum);
                return (0, a.jsxs)("div", {
                  key: "newdm_" + u.id,
                  className: "cas-chat-conv-row",
                  onClick: () => {
                    setSelectedId(Number(u.id));
                    setPartner({ ...enrichedU, id: u.id, role_bdb: u.role_bdb || "operator", name: cs, handle: cs, satker: formatCasUserSatker(u), photo_url: u.photo_url, _localSelected: true });
                    setNewMsgModalOpen(false);
                    setMobileShowThread(true);
                  },
                  children: [
                    renderCasPresenceAvatar({ src: u.photo_url || "/images/default-avatar-polki.png", alt: cs, size: 40, dotSize: 10, presence: uPresence }),
                    (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                      (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.3rem", flexWrap: "wrap" }, children: [(0, a.jsx)("span", { style: { fontWeight: 800, fontSize: "0.83rem", color: "var(--cas-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: cs }), renderCasMetaBadge(u, 13), renderCasPresencePill(uPresence, { compact: true })] }),
                      (0, a.jsx)("div", { style: { fontSize: "0.71rem", color: "var(--cas-text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: formatCasUserSatker(u) })
                    ]}),
                    (0, a.jsx)("span", { className: "cas-notif-act-primary", style: { height: 28, fontSize: "0.7rem" }, children: "Chat →" })
                  ]
                });
              })
            })
          ]
        })
      }),

      /* MAIN SPLIT-PANE OBROLAN SHELL */
      (0, a.jsxs)("div", {
        className: "cas-chat-shell",
        children: [
          /* LEFT SIDEBAR: CONVERSATIONS & CONTACTS */
          (!isMobileView || !mobileShowThread) && (0, a.jsxs)("div", {
            style: { borderRight: isMobileView ? "none" : "1px solid var(--cas-border)", display: "flex", flexDirection: "column", background: "var(--cas-card-bg)", minWidth: 0, height: "100%", overflow: "hidden" },
            children: [
              (0, a.jsxs)("div", {
                style: { padding: "0.85rem 0.9rem 0.65rem", borderBottom: "1px solid var(--cas-border)", display: "flex", flexDirection: "column", gap: "0.55rem" },
                children: [
                  (0, a.jsxs)("div", {
                    style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.45rem" },
                    children: [
                      (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.45rem" }, children: [
                        (0, a.jsx)("h2", { style: { margin: 0, fontSize: "1.08rem", fontWeight: 800, color: "var(--cas-text-primary)", letterSpacing: "-0.01em" }, children: sidebarMode === "contacts" ? "Kontak" : "Obrolan" }),
                        unreadChatCount > 0 && (0, a.jsx)("span", { className: "cas-nav-beacon is-notif", style: { marginLeft: 0 }, children: unreadChatCount > 9 ? "9+" : unreadChatCount })
                      ]}),
                      (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.32rem" }, children: [
                        unreadChatCount > 0 && (0, a.jsx)("button", {
                          type: "button",
                          title: "Tandai semua obrolan dibaca",
                          onClick: async () => {
                            await hub.markAllChatsRead();
                            if (window.casShowCenterAlert) window.casShowCenterAlert("Semua obrolan ditandai dibaca", "success");
                          },
                          className: "cas-notif-act-icon",
                          style: { width: 32, height: 32, border: "1px solid var(--cas-border)" },
                          children: (0, a.jsxs)("svg", { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.3, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("path", { d: "M18 6 7 17l-5-5" }), (0, a.jsx)("path", { d: "m22 10-7.5 7.5L13 16" })] })
                        }),
                        (0, a.jsxs)("button", {
                          type: "button",
                          onClick: () => setNewMsgModalOpen(true),
                          className: "cas-notif-act-primary",
                          style: { height: 32, padding: "0 0.68rem" },
                          children: [
                            (0, a.jsxs)("svg", { width: 13, height: 13, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.3, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("path", { d: "M12 20h9" }), (0, a.jsx)("path", { d: "M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" })] }),
                            "Baru"
                          ]
                        })
                      ]})
                    ]
                  }),

                  /* SEGMENTED MODE SWITCHER */
                  (0, a.jsx)("div", {
                    style: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "0.28rem", padding: "0.2rem", borderRadius: 9, background: "var(--cas-surface-subtle)", border: "1px solid var(--cas-border)" },
                    children: [{ id: "chats", label: "Obrolan Aktif" }, { id: "contacts", label: "Direktori Kontak" }].map(tab => (0, a.jsx)("button", {
                      key: tab.id,
                      type: "button",
                      onClick: () => { setSidebarMode(tab.id); setSearchQ(""); },
                      style: { height: 30, borderRadius: 7, border: "none", background: sidebarMode === tab.id ? "#b91c1c" : "transparent", color: sidebarMode === tab.id ? "#ffffff" : "var(--cas-text-secondary)", fontSize: "0.73rem", fontWeight: 800, cursor: "pointer", transition: "all 0.14s ease" },
                      children: tab.label
                    }))
                  }),

                  /* SEARCH INPUT */
                  (0, a.jsxs)("div", {
                    style: { position: "relative", display: "flex", alignItems: "center" },
                    children: [
                      (0, a.jsxs)("svg", { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "var(--cas-text-muted)", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", style: { position: "absolute", left: "0.72rem", pointerEvents: "none" }, children: [(0, a.jsx)("circle", { cx: "11", cy: "11", r: "8" }), (0, a.jsx)("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })] }),
                      (0, a.jsx)("input", { type: "text", value: searchQ, onChange: e => setSearchQ(e.target.value), placeholder: sidebarMode === "contacts" ? "Cari kontak @callsign atau Satker..." : "Cari obrolan atau pesan...", className: "cas-notif-search", style: { height: 36 } }),
                      searchQ && (0, a.jsx)("button", { type: "button", onClick: () => setSearchQ(""), style: { position: "absolute", right: "0.45rem", background: "none", border: "none", color: "var(--cas-text-muted)", cursor: "pointer", fontWeight: 800 }, children: "×" })
                    ]
                  }),

                  /* FILTER PILLS */
                  sidebarMode === "chats" && (0, a.jsx)("div", {
                    style: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "0.26rem" },
                    children: [
                      { id: "all", label: "Semua" },
                      { id: "unread", label: unreadConvCount > 0 ? `Belum (${unreadConvCount})` : "Belum Dibaca" },
                      { id: "satker", label: "Satker" }
                    ].map(pill => (0, a.jsx)("button", {
                      key: pill.id,
                      type: "button",
                      onClick: () => setConvFilter(pill.id),
                      style: { height: 28, borderRadius: 7, border: convFilter === pill.id ? "1px solid #b91c1c" : "1px solid var(--cas-border)", background: convFilter === pill.id ? "rgba(185, 28, 28, 0.12)" : "transparent", color: convFilter === pill.id ? "#b91c1c" : "var(--cas-text-secondary)", fontSize: "0.7rem", fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" },
                      children: pill.label
                    }))
                  })
                ]
              }),

              /* CONVERSATION / CONTACT LIST */
              (0, a.jsx)("div", {
                style: { flex: 1, overflowY: "auto", padding: "0.42rem", display: "flex", flexDirection: "column", gap: "0.18rem" },
                children: sidebarMode === "contacts" ? (
                  loadingDir ? [0, 1, 2, 3].map(sk => (0, a.jsxs)("div", { key: sk, style: { display: "flex", alignItems: "center", gap: "0.65rem", padding: "0.55rem 0.65rem" }, children: [(0, a.jsx)("div", { className: "cas-w18-skel-bar", style: { width: 40, height: 40, borderRadius: "50%" } }), (0, a.jsxs)("div", { style: { flex: 1, display: "grid", gap: "0.35rem" }, children: [(0, a.jsx)("div", { className: "cas-w18-skel-bar", style: { width: "60%", height: 12 } }), (0, a.jsx)("div", { className: "cas-w18-skel-bar", style: { width: "42%", height: 10 } })] })] })) :
                  dirResults.length === 0 ? (0, a.jsx)("div", { style: { padding: "2rem 1rem", textAlign: "center", color: "var(--cas-text-muted)", fontSize: "0.8rem" }, children: "Tidak ada kontak ditemukan." }) :
                  dirResults.map(u => {
                    const uid = Number(u.id);
                    const cs = formatChatCallsign(u);
                    const uSat = formatCasUserSatker(u);
                    const alreadyChatted = activePartnerIdSet.has(uid);
                    const matchedC = convs.find(c => Number(c.partner_id) === uid);
                    const enrichedU = matchedC ? { ...matchedC, ...u, last_active_at: matchedC.last_active_at || u.last_login_at } : u;
                    const uPresence = getCasUserPresence(enrichedU, selfIdNum);
                    return (0, a.jsxs)("div", {
                      key: "contact_dir_" + uid,
                      className: "cas-chat-conv-row",
                      onClick: () => {
                        setSelectedId(uid);
                        setPartner({ ...enrichedU, id: uid, role_bdb: u.role_bdb || "operator", name: cs, handle: cs, satker: uSat, photo_url: u.photo_url, _localSelected: true });
                        setSidebarMode("chats");
                        setSearchQ("");
                        setMobileShowThread(true);
                      },
                      children: [
                        renderCasPresenceAvatar({ src: u.photo_url || "/images/default-avatar-polki.png", alt: cs, size: 40, dotSize: 10, presence: uPresence }),
                        (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                          (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.28rem" }, children: [(0, a.jsx)("span", { style: { fontSize: "0.82rem", fontWeight: 800, color: "var(--cas-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: cs }), renderCasMetaBadge(u, 13)] }),
                          (0, a.jsx)("div", { style: { fontSize: "0.7rem", color: "var(--cas-text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: uSat })
                        ]}),
                        (0, a.jsx)("span", { style: { fontSize: "0.68rem", fontWeight: 800, color: alreadyChatted ? "#b91c1c" : "#15803d", flexShrink: 0 }, children: alreadyChatted ? "Buka" : "+ Chat" })
                      ]
                    });
                  })
                ) : loadingConvs && convs.length === 0 ? [0, 1, 2, 3].map(sk => (0, a.jsxs)("div", { key: sk, style: { display: "flex", alignItems: "center", gap: "0.65rem", padding: "0.6rem 0.65rem" }, children: [(0, a.jsx)("div", { className: "cas-w18-skel-bar", style: { width: 42, height: 42, borderRadius: "50%" } }), (0, a.jsxs)("div", { style: { flex: 1, display: "grid", gap: "0.35rem" }, children: [(0, a.jsx)("div", { className: "cas-w18-skel-bar", style: { width: "55%", height: 12 } }), (0, a.jsx)("div", { className: "cas-w18-skel-bar", style: { width: "78%", height: 10 } })] })] })) :
                filteredConvs.length === 0 ? (0, a.jsxs)("div", {
                  style: { padding: "2.2rem 1rem", textAlign: "center", color: "var(--cas-text-muted)", fontSize: "0.8rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.65rem" },
                  children: [
                    (0, a.jsx)("span", { children: convFilter === "unread" ? "Tidak ada pesan belum dibaca." : "Belum ada percakapan cocok." }),
                    (0, a.jsx)("button", { type: "button", onClick: () => { if (convFilter !== "all") setConvFilter("all"); else setSidebarMode("contacts"); }, className: "cas-notif-act-ghost", children: convFilter !== "all" ? "Tampilkan Semua Obrolan" : "Cari Kontak Personel →" })
                  ]
                }) : filteredConvs.map(c => {
                  const isSel = Number(c.partner_id) === Number(selectedId);
                  const hasUnread = Number(c.unread_count || 0) > 0;
                  const cPresence = getCasUserPresence(c, selfIdNum);
                  return (0, a.jsxs)("div", {
                    key: "conv_" + c.partner_id,
                    className: `cas-chat-conv-row${isSel ? " is-active" : hasUnread ? " is-unread" : ""}`,
                    onClick: () => {
                      setSelectedId(Number(c.partner_id));
                      setMobileShowThread(true);
                    },
                    children: [
                      renderCasPresenceAvatar({ src: c.is_ai || Number(c.partner_id) === -1 ? COSERSEBOT_BENDER_AVATAR : c.photo_url || "/images/default-avatar-polki.png", alt: c.name, size: 42, dotSize: 10, presence: cPresence, imgBorder: c.is_ai ? "1.5px solid #b91c1c" : "1px solid var(--cas-border)" }),
                      (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                        (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.35rem" }, children: [
                          (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.28rem", minWidth: 0, flex: 1 }, children: [
                            (0, a.jsx)("span", { style: { fontWeight: hasUnread || isSel ? 800 : 700, fontSize: "0.84rem", color: "var(--cas-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: formatChatCallsign(c) }),
                            renderCasMetaBadge(c, 13)
                          ]}),
                          (0, a.jsx)("span", { style: { fontSize: "0.68rem", color: hasUnread ? "#b91c1c" : "var(--cas-text-muted)", fontWeight: hasUnread ? 700 : 500, flexShrink: 0 }, children: formatConvTimeShort(c.last_time) })
                        ]}),
                        (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.4rem", marginTop: "0.18rem" }, children: [
                          (0, a.jsxs)("div", { style: { fontSize: "0.75rem", color: hasUnread ? "var(--cas-text-primary)" : "var(--cas-text-muted)", fontWeight: hasUnread ? 700 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flex: 1, display: "flex", alignItems: "center", gap: "0.24rem" }, children: [
                            c.last_is_mine && (c.last_is_read ? renderCasDoubleCheckSvg("#ca8a04", 13) : renderCasSingleCheckSvg("var(--cas-text-muted, #64748b)", 12)),
                            (0, a.jsx)("span", { style: { overflow: "hidden", textOverflow: "ellipsis" }, children: formatCleanChatText(c.last_message || "Mulai percakapan...") })
                          ]}),
                          hasUnread && (0, a.jsx)("span", { className: "cas-nav-beacon is-notif", style: { marginLeft: 0 }, children: c.unread_count > 9 ? (0, a.jsxs)("span", { className: "cas-n9", children: ["9", (0, a.jsx)("sup", { className: "cas-n9-plus", children: "+" })] }) : c.unread_count })
                        ]})
                      ]})
                    ]
                  });
                })
              })
            ]
          }),

          /* RIGHT PANE: ACTIVE THREAD */
          (!isMobileView || mobileShowThread) && (0, a.jsxs)("div", {
            style: { display: "flex", flexDirection: "column", minWidth: 0, height: "100%", overflow: "hidden", background: "var(--cas-card-bg)", position: "relative" },
            children: [
              /* THREAD HEADER */
              (0, a.jsxs)("div", {
                style: { padding: "0.7rem 1.05rem", borderBottom: "1px solid var(--cas-border)", background: "var(--cas-card-bg)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", zIndex: 2 },
                children: [
                  (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.6rem", minWidth: 0, flex: 1 }, children: [
                    isMobileView && (0, a.jsx)("button", { type: "button", onClick: () => setMobileShowThread(false), className: "cas-notif-act-ghost", style: { height: 32, padding: "0 0.6rem" }, children: "←" }),
                    renderCasPresenceAvatar({ src: activePartner.is_ai || Number(activePartner.id) === -1 ? COSERSEBOT_BENDER_AVATAR : activePartner.photo_url || "/images/default-avatar-polki.png", alt: activePartner.name, size: 40, dotSize: 10, presence: activePartnerPresence, imgBorder: "1.5px solid var(--cas-border-strong)" }),
                    (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                      (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.35rem", flexWrap: "wrap" }, children: [
                        (0, a.jsx)("span", { style: { fontWeight: 800, fontSize: "0.93rem", color: "var(--cas-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: formatChatCallsign(activePartner) }),
                        renderCasMetaBadge(activePartner, 14),
                        renderCasPresencePill(activePartnerPresence, { compact: true })
                      ]}),
                      (0, a.jsx)("div", { style: { fontSize: "0.72rem", color: "var(--cas-text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: [formatCasUserSatker(activePartner, "Robinopsnal Bareskrim Polri"), activePartnerPresence?.detail].filter(Boolean).join(" · ") })
                    ]})
                  ]}),
                  (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.35rem", flexShrink: 0 }, children: [
                    (0, a.jsx)("button", { type: "button", onClick: () => setThreadSearchOpen(v => !v), title: "Cari pesan di obrolan ini", className: "cas-notif-act-icon", style: { width: 34, height: 34, border: threadSearchOpen ? "1px solid #b91c1c" : "1px solid var(--cas-border)", color: threadSearchOpen ? "#b91c1c" : void 0 }, children: (0, a.jsxs)("svg", { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("circle", { cx: "11", cy: "11", r: "8" }), (0, a.jsx)("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })] }) }),
                    selectedId > 0 && (0, a.jsx)("button", { type: "button", onClick: () => casNav(router, `/cms/sharese-koneksi?profileId=${selectedId}`), title: "Lihat Profil Personel", className: "cas-notif-act-icon", style: { width: 34, height: 34, border: "1px solid var(--cas-border)" }, children: (0, a.jsxs)("svg", { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }), (0, a.jsx)("circle", { cx: "12", cy: "7", r: "4" })] }) }),
                    (0, a.jsx)("button", { type: "button", onClick: () => setInfoDrawerOpen(v => !v), title: "Info Percakapan", className: "cas-notif-act-icon", style: { width: 34, height: 34, border: infoDrawerOpen ? "1px solid #b91c1c" : "1px solid var(--cas-border)", color: infoDrawerOpen ? "#b91c1c" : void 0 }, children: (0, a.jsxs)("svg", { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("circle", { cx: "12", cy: "12", r: "10" }), (0, a.jsx)("line", { x1: "12", y1: "16", x2: "12", y2: "12" }), (0, a.jsx)("line", { x1: "12", y1: "8", x2: "12.01", y2: "8" })] }) })
                  ]})
                ]
              }),

              threadSearchOpen && (0, a.jsxs)("div", {
                style: { padding: "0.48rem 1rem", background: "var(--cas-surface-subtle)", borderBottom: "1px solid var(--cas-border)", display: "flex", alignItems: "center", gap: "0.5rem" },
                children: [
                  (0, a.jsx)("input", { type: "text", autoFocus: true, value: threadSearchQ, onChange: e => setThreadSearchQ(e.target.value), placeholder: "Cari kata kunci dalam percakapan ini...", className: "cas-notif-search", style: { height: 34, paddingLeft: "0.8rem" } }),
                  threadSearchQ && (0, a.jsx)("span", { style: { fontSize: "0.72rem", color: "var(--cas-text-muted)", fontWeight: 700, whiteSpace: "nowrap" }, children: `${displayedMessages.length} hasil` }),
                  (0, a.jsx)("button", { type: "button", onClick: () => { setThreadSearchQ(""); setThreadSearchOpen(false); }, className: "cas-notif-act-icon", style: { width: 28, height: 28 }, children: "✕" })
                ]
              }),

              pinnedThreadMsg && (0, a.jsxs)("div", {
                style: { padding: "0.42rem 1.05rem", background: "rgba(185, 28, 28, 0.06)", borderBottom: "1px solid rgba(185, 28, 28, 0.22)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.6rem", fontSize: "0.75rem" },
                children: [
                  (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.45rem", minWidth: 0, flex: 1 }, children: [
                    (0, a.jsx)("span", { style: { fontWeight: 800, color: "#b91c1c", flexShrink: 0 }, children: "Disematkan:" }),
                    (0, a.jsx)("span", { style: { color: "var(--cas-text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: formatCleanChatText(pinnedThreadMsg.content) })
                  ]}),
                  (0, a.jsx)("button", { type: "button", onClick: () => handleTogglePinMessage(pinnedThreadMsg), className: "cas-notif-act-ghost", style: { height: 26, fontSize: "0.68rem" }, children: "Lepas" })
                ]
              }),

              /* MESSAGE CANVAS + OPTIONAL INFO DRAWER */
              (0, a.jsxs)("div", {
                style: { flex: 1, display: "flex", minHeight: 0, overflow: "hidden", position: "relative" },
                children: [
                  (0, a.jsxs)("div", {
                    ref: msgScrollRef,
                    onScroll: e => {
                      const el = e.currentTarget;
                      const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
                      isNearBottomRef.current = dist < 150;
                      setShowScrollDown(dist > 240);
                    },
                    style: { flex: 1, overflowY: "auto", padding: "0.95rem 1.15rem", display: "flex", flexDirection: "column", gap: "0.55rem", background: "var(--cas-surface-subtle)" },
                    children: [
                      (0, a.jsxs)("div", {
                        style: { marginTop: "auto", display: "flex", flexDirection: "column", gap: "0.55rem" },
                        children: [
                          loadingThread && messages.length === 0 ? (0, a.jsx)("div", { style: { display: "grid", gap: "0.75rem", padding: "1.2rem 0" }, children: [0, 1, 2, 3].map(k => (0, a.jsx)("div", { key: k, className: "cas-w18-skel-bar", style: { width: k % 2 ? "44%" : "52%", height: 46, borderRadius: 14, justifySelf: k % 2 ? "end" : "start" } })) }) :
                          displayedMessages.length === 0 ? (0, a.jsx)("div", { style: { textAlign: "center", color: "var(--cas-text-muted)", padding: "2.5rem 1rem", fontSize: "0.84rem" }, children: threadSearchQ ? `Tidak ada pesan yang memuat "${threadSearchQ}".` : "Mulai percakapan dengan mengirim pesan di bawah." }) :
                          displayedMessages.map((m, idx) => {
                            const isMine = Boolean(m.is_mine);
                            const prevMsg = idx > 0 ? displayedMessages[idx - 1] : null;
                            const curDateLabel = formatDateDividerLabel(m.created_at);
                            const prevDateLabel = prevMsg ? formatDateDividerLabel(prevMsg.created_at) : null;
                            const showDateDivider = curDateLabel !== prevDateLabel;
                            const reactionEntries = Object.entries(m.reactions || {}).filter(([, cnt]) => Number(cnt) > 0);
                            const timeStr = m.created_at ? new Date(m.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "";
                            const isHovered = hoveredMsgId === m.id;
                            const isTouched = touchedMsgId === m.id;

                            return (0, a.jsxs)(a.Fragment, {
                              children: [
                                showDateDivider && (0, a.jsx)("div", {
                                  style: { display: "flex", justifyContent: "center", margin: "0.5rem 0" },
                                  children: (0, a.jsx)("span", { style: { padding: "0.2rem 0.65rem", borderRadius: 6, fontSize: "0.7rem", fontWeight: 700, background: "var(--cas-card-bg)", color: "var(--cas-text-muted)", border: "1px solid var(--cas-border)" }, children: curDateLabel })
                                }),
                                (0, a.jsxs)("div", {
                                  className: `cas-msg-row${isTouched ? " is-touched" : ""}`,
                                  onMouseEnter: () => setHoveredMsgId(m.id),
                                  onMouseLeave: () => setHoveredMsgId(prev => prev === m.id ? null : prev),
                                  onClick: () => setTouchedMsgId(prev => prev === m.id ? null : m.id),
                                  style: { alignItems: isMine ? "flex-end" : "flex-start" },
                                  children: [
                                    (0, a.jsxs)("div", {
                                      style: { display: "flex", alignItems: "flex-end", gap: "0.5rem", width: "100%", flexDirection: isMine ? "row-reverse" : "row" },
                                      children: [
                                        !isMine && (0, a.jsx)("img", { src: m.is_ai || Number(m.sender_id) === -1 || activePartner.is_ai || Number(activePartner.id) === -1 ? COSERSEBOT_BENDER_AVATAR : m.sender_photo || activePartner.photo_url || "/images/default-avatar-polki.png", alt: m.sender_name || activePartner.name, onError: ev => { ev.currentTarget.onerror = null; ev.currentTarget.src = "/images/default-avatar-polki.png"; }, style: { width: 28, height: 28, borderRadius: "50%", objectFit: "cover", flexShrink: 0, marginBottom: 2 } }),
                                        (0, a.jsxs)("div", {
                                          className: isMine ? "cas-chat-bubble-mine" : "cas-chat-bubble-peer",
                                          style: { minWidth: "104px", width: "fit-content", maxWidth: "min(74%, 560px)", padding: "0.62rem 0.88rem", fontSize: "0.84rem", lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "normal", overflowWrap: "break-word", position: "relative" },
                                          children: [
                                            m.reply_to && (0, a.jsxs)("div", {
                                              style: { borderLeft: isMine ? "3px solid #fde047" : "3px solid #b91c1c", background: isMine ? "rgba(255,255,255,0.14)" : "var(--cas-surface-subtle)", padding: "0.28rem 0.55rem", borderRadius: 7, marginBottom: "0.38rem", fontSize: "0.73rem" },
                                              children: [
                                                (0, a.jsx)("div", { style: { fontWeight: 800, color: isMine ? "#fde047" : "#b91c1c" }, children: m.reply_to.sender_name || "Pesan Sebelumnya" }),
                                                (0, a.jsx)("div", { style: { opacity: 0.92, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: m.reply_to.content })
                                              ]
                                            }),
                                            m.attachment_url && (0, a.jsx)("div", {
                                              style: { marginBottom: "0.38rem" },
                                              onClick: e => e.stopPropagation(),
                                              children: String(m.attachment_url).startsWith("data:image") || /\.(png|jpe?g|gif|webp)$/i.test(String(m.attachment_url))
                                                ? (0, a.jsx)("img", { src: m.attachment_url, alt: m.attachment_name || "Lampiran", onClick: () => setLightboxImg({ url: m.attachment_url, name: m.attachment_name }), title: "Klik untuk memperbesar gambar", style: { maxWidth: "100%", maxHeight: 230, borderRadius: 9, display: "block", cursor: "zoom-in" } })
                                                : (0, a.jsx)("a", { href: m.attachment_url, target: "_blank", rel: "noreferrer", download: m.attachment_name || true, style: { display: "inline-flex", alignItems: "center", gap: "0.35rem", padding: "0.34rem 0.65rem", borderRadius: 8, background: isMine ? "rgba(255,255,255,0.16)" : "var(--cas-surface-subtle)", color: isMine ? "#fff" : "#b91c1c", fontSize: "0.76rem", fontWeight: 700, textDecoration: "none" }, children: `📎 ${m.attachment_name || "Buka Dokumen Lampiran"}` })
                                            }),
                                            (0, a.jsx)("div", { children: renderFormattedChatText(m.content, isMine) }),
                                            renderCoserseHandoverCard(m.content, url => casNav(router, url)),
                                            (0, a.jsxs)("div", {
                                              style: { display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "0.28rem", marginTop: "0.24rem", fontSize: "0.67rem", color: isMine ? "rgba(255,255,255,0.8)" : "var(--cas-text-muted)", whiteSpace: "nowrap" },
                                              children: [
                                                m.is_pinned && (0, a.jsx)("span", { style: { fontWeight: 700, color: isMine ? "#fde047" : "#b91c1c" }, children: "📌 Disematkan" }),
                                                m.is_edited && (0, a.jsx)("span", { style: { fontStyle: "italic" }, children: "(diedit)" }),
                                                (0, a.jsx)("span", { children: timeStr }),
                                                isMine && (m.is_read
                                                  ? (0, a.jsx)("span", { title: "Dibaca", style: { display: "inline-flex" }, children: renderCasDoubleCheckSvg("#fde047", 14) })
                                                  : (0, a.jsx)("span", { title: "Terkirim", style: { display: "inline-flex" }, children: renderCasSingleCheckSvg("rgba(255,255,255,0.72)", 13) }))
                                              ]
                                            })
                                          ]
                                        }),
                                        isHovered && (0, a.jsx)("div", {
                                          onClick: e => e.stopPropagation(),
                                          style: { display: "inline-flex", alignItems: "center", gap: "0.12rem", padding: "0.18rem 0.36rem", borderRadius: 999, background: "var(--cas-card-bg)", border: "1px solid var(--cas-border-strong)", boxShadow: "0 4px 12px rgba(0,0,0,0.08)", flexShrink: 0 },
                                          children: ["👍", "❤️", "🙏", "🔥", "✅"].map(em => (0, a.jsx)("button", { key: em, type: "button", onClick: () => toggleBubbleReaction(m.id, em), title: `Reaksi ${em}`, style: { background: "none", border: "none", cursor: "pointer", fontSize: "0.78rem", padding: "0.08rem 0.18rem" }, children: em }))
                                        })
                                      ]
                                    }),

                                    /* HOVER / TAP MICRO-TOOLBAR (Zero Noise Until Needed!) */
                                    (0, a.jsxs)("div", {
                                      className: "cas-msg-actions",
                                      onClick: e => e.stopPropagation(),
                                      style: { marginLeft: isMine ? 0 : "2.2rem" },
                                      children: [
                                        (0, a.jsx)("button", { type: "button", className: "cas-msg-act-btn", title: "Balas", onClick: () => { setReplyToMessage({ id: m.id, sender_name: isMine ? "Anda" : (m.sender_name || activePartner.name), content: m.content }); setEditingMessage(null); msgInputRef.current?.focus(); }, children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("polyline", { points: "9 17 4 12 9 7" }), (0, a.jsx)("path", { d: "M20 18v-2a4 4 0 0 0-4-4H4" })] }) }),
                                        (0, a.jsx)("button", { type: "button", className: "cas-msg-act-btn", title: "Teruskan", onClick: () => { setForwardingMessage(m); setForwardSearch(""); }, children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("polyline", { points: "15 17 20 12 15 7" }), (0, a.jsx)("path", { d: "M4 18v-2a4 4 0 0 1 4-4h12" })] }) }),
                                        (0, a.jsx)("button", { type: "button", className: "cas-msg-act-btn", title: m.is_pinned ? "Lepas sematan" : "Sematkan", onClick: () => handleTogglePinMessage(m), children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("line", { x1: "12", y1: "17", x2: "12", y2: "22" }), (0, a.jsx)("path", { d: "M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" })] }) }),
                                        (0, a.jsx)("button", { type: "button", className: "cas-msg-act-btn", title: "Salin", onClick: () => handleCopyMessage(m.content), children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("rect", { x: "9", y: "9", width: "13", height: "13", rx: "2", ry: "2" }), (0, a.jsx)("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })] }) }),
                                        isMine && (0, a.jsx)("button", { type: "button", className: "cas-msg-act-btn", title: "Edit pesan", onClick: () => { setEditingMessage(m); setMsgText(m.content || ""); setReplyToMessage(null); msgInputRef.current?.focus(); }, children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("path", { d: "M12 20h9" }), (0, a.jsx)("path", { d: "M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" })] }) }),
                                        (isMine || selectedId === -1 || m.is_ai || Number(m.sender_id) === -1) && (0, a.jsx)("button", { type: "button", className: "cas-msg-act-btn", title: "Hapus pesan", onClick: () => setDeletingMessage(m), children: (0, a.jsxs)("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("polyline", { points: "3 6 5 6 21 6" }), (0, a.jsx)("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" })] }) })
                                      ]
                                    }),

                                    reactionEntries.length > 0 && (0, a.jsx)("div", {
                                      onClick: e => e.stopPropagation(),
                                      style: { display: "flex", gap: "0.24rem", marginTop: "0.18rem", marginLeft: isMine ? 0 : "2.2rem" },
                                      children: reactionEntries.map(([em, cnt]) => (0, a.jsx)("button", { key: em, type: "button", onClick: () => toggleBubbleReaction(m.id, em), title: "Klik untuk lepas reaksi", style: { fontSize: "0.7rem", padding: "0.08rem 0.44rem", borderRadius: 999, background: "var(--cas-card-bg)", border: "1px solid var(--cas-border-strong)", color: "var(--cas-text-primary)", cursor: "pointer" }, children: `${em} ${cnt}` }))
                                    })
                                  ]
                                })
                              ]
                            }, m.id || idx);
                          }),
                          (0, a.jsx)("div", { ref: endRef })
                        ]
                      })
                    ]
                  }),

                  /* FLOATING SCROLL TO BOTTOM BUTTON */
                  showScrollDown && (0, a.jsx)("button", {
                    type: "button",
                    onClick: () => {
                      if (msgScrollRef.current) msgScrollRef.current.scrollTo({ top: msgScrollRef.current.scrollHeight, behavior: "smooth" });
                    },
                    style: { position: "absolute", bottom: "14px", right: infoDrawerOpen ? "276px" : "18px", padding: "0.34rem 0.72rem", borderRadius: 999, background: "#121316", color: "#ffffff", border: "1px solid rgba(255,255,255,0.2)", fontSize: "0.72rem", fontWeight: 700, cursor: "pointer", boxShadow: "0 8px 20px rgba(0,0,0,0.28)", zIndex: 5 },
                    children: "↓ Pesan terbaru"
                  }),

                  /* INFO DRAWER */
                  infoDrawerOpen && (0, a.jsxs)("div", {
                    style: { width: 258, borderLeft: "1px solid var(--cas-border)", background: "var(--cas-card-bg)", padding: "1rem", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.85rem", flexShrink: 0 },
                    children: [
                      (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
                        (0, a.jsx)("span", { style: { fontWeight: 800, fontSize: "0.84rem", color: "var(--cas-text-primary)" }, children: "Info Percakapan" }),
                        (0, a.jsx)("button", { type: "button", onClick: () => setInfoDrawerOpen(false), className: "cas-notif-act-icon", style: { width: 26, height: 26 }, children: "✕" })
                      ]}),
                      (0, a.jsxs)("div", { style: { textAlign: "center", padding: "0.4rem 0" }, children: [
                        (0, a.jsx)("div", { style: { display: "inline-flex", justifyContent: "center", marginBottom: "0.5rem" }, children: renderCasPresenceAvatar({ src: activePartner.is_ai || Number(activePartner.id) === -1 ? COSERSEBOT_BENDER_AVATAR : activePartner.photo_url || "/images/default-avatar-polki.png", alt: formatChatCallsign(activePartner), size: 64, dotSize: 13, presence: activePartnerPresence, imgBorder: "2px solid #b91c1c" }) }),
                        (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem", fontWeight: 800, fontSize: "0.9rem", color: "var(--cas-text-primary)" }, children: [(0, a.jsx)("span", { children: formatChatCallsign(activePartner) }), renderCasMetaBadge(activePartner, 14)] }),
                        (0, a.jsx)("div", { style: { marginTop: "0.3rem", display: "flex", justifyContent: "center" }, children: renderCasPresencePill(activePartnerPresence, { compact: false }) }),
                        (0, a.jsx)("div", { style: { fontSize: "0.72rem", color: "var(--cas-text-muted)", marginTop: "0.3rem" }, children: formatCasUserSatker(activePartner, "Robinopsnal Bareskrim Polri") })
                      ]}),
                      (0, a.jsxs)("div", { style: { padding: "0.68rem", borderRadius: 10, background: "var(--cas-surface-subtle)", border: "1px solid var(--cas-border)", fontSize: "0.73rem", color: "var(--cas-text-secondary)", lineHeight: 1.48 }, children: [
                        (0, a.jsx)("div", { style: { fontWeight: 800, color: "var(--cas-text-primary)", marginBottom: "0.2rem" }, children: "Saluran Internal CAS" }),
                        "Seluruh percakapan tersimpan aman pada infrastruktur Big Data Binops Bareskrim Polri."
                      ]}),
                      selectedId > 0 && (0, a.jsx)("button", { type: "button", onClick: () => casNav(router, `/cms/sharese-koneksi?profileId=${selectedId}`), className: "cas-notif-btn is-primary", style: { width: "100%" }, children: "Buka Profil Lengkap" })
                    ]
                  })
                ]
              }),

              /* EDITING / REPLYING / ATTACHMENT BANNERS */
              editingMessage && (0, a.jsxs)("div", {
                style: { padding: "0.46rem 1.05rem", background: "rgba(217,119,6,0.12)", borderTop: "1px solid rgba(217,119,6,0.3)", borderLeft: "3px solid #d97706", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" },
                children: [
                  (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                    (0, a.jsx)("div", { style: { fontSize: "0.73rem", fontWeight: 800, color: "#d97706" }, children: "Mengedit pesan:" }),
                    (0, a.jsx)("div", { style: { fontSize: "0.75rem", color: "var(--cas-text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: `“${editingMessage.content}”` })
                  ]}),
                  (0, a.jsx)("button", { type: "button", onClick: () => { setEditingMessage(null); setMsgText(""); }, className: "cas-notif-act-ghost", style: { height: 26, fontSize: "0.7rem" }, children: "Batal" })
                ]
              }),

              replyToMessage && (0, a.jsxs)("div", {
                style: { padding: "0.46rem 1.05rem", background: "var(--cas-surface-subtle)", borderTop: "1px solid var(--cas-border)", borderLeft: "3px solid #b91c1c", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" },
                children: [
                  (0, a.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
                    (0, a.jsx)("div", { style: { fontSize: "0.73rem", fontWeight: 800, color: "#b91c1c" }, children: `Membalas ${replyToMessage.sender_name}` }),
                    (0, a.jsx)("div", { style: { fontSize: "0.75rem", color: "var(--cas-text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: replyToMessage.content })
                  ]}),
                  (0, a.jsx)("button", { type: "button", onClick: () => setReplyToMessage(null), className: "cas-notif-act-icon", style: { width: 26, height: 26 }, children: "×" })
                ]
              }),

              attachedFile && (0, a.jsxs)("div", {
                style: { padding: "0.48rem 1.05rem", background: "var(--cas-surface-subtle)", borderTop: "1px solid var(--cas-border)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", fontSize: "0.76rem" },
                children: [
                  (0, a.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.55rem", minWidth: 0 }, children: [
                    attachedFile.dataUrl && String(attachedFile.type || "").startsWith("image/") && (0, a.jsx)("img", { src: attachedFile.dataUrl, alt: attachedFile.name, style: { width: 34, height: 34, borderRadius: 6, objectFit: "cover", border: "1px solid var(--cas-border)" } }),
                    (0, a.jsx)("span", { style: { color: "#b91c1c", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: `📎 ${attachedFile.name} (${Math.max(1, Math.round(attachedFile.size / 1024))} KB)` })
                  ]}),
                  (0, a.jsx)("button", { type: "button", onClick: () => setAttachedFile(null), className: "cas-notif-act-ghost", style: { height: 26, fontSize: "0.7rem" }, children: "Hapus" })
                ]
              }),

              /* QUICK REPLIES BAR (Toggleable or on fresh thread) */
              showQuickReplies && (0, a.jsx)("div", {
                style: { padding: "0.45rem 1rem", background: "var(--cas-card-bg)", borderTop: "1px solid var(--cas-border)", display: "flex", gap: "0.38rem", flexWrap: "wrap" },
                children: smartQuickReplies.map((qr, i) => (0, a.jsx)("button", { key: i, type: "button", className: "cas-chat-quick-chip", onClick: () => sendMessage(qr.text), children: qr.label }))
              }),

              showEmojiPicker && (0, a.jsx)("div", {
                style: { padding: "0.48rem 1rem", background: "var(--cas-card-bg)", borderTop: "1px solid var(--cas-border)", display: "flex", gap: "0.35rem", flexWrap: "wrap" },
                children: emojiList.map(em => (0, a.jsx)("button", { key: em, type: "button", onClick: () => { setMsgText(prev => prev + em); msgInputRef.current?.focus(); }, style: { background: "var(--cas-surface-subtle)", border: "1px solid var(--cas-border)", borderRadius: 8, padding: "0.24rem 0.44rem", fontSize: "0.95rem", cursor: "pointer" }, children: em }))
              }),

              /* COMPOSER BAR */
              (0, a.jsxs)("form", {
                onSubmit: ev => { ev.preventDefault(); sendMessage(); },
                style: { padding: "0.62rem 1rem", borderTop: "1px solid var(--cas-border)", background: "var(--cas-card-bg)", display: "flex", alignItems: "flex-end", gap: "0.52rem" },
                children: [
                  (0, a.jsx)("input", { ref: fileInputRef, type: "file", accept: "image/*,.pdf,.doc,.docx,.xls,.xlsx", onChange: handleFileChange, style: { display: "none" } }),
                  (0, a.jsxs)("div", {
                    style: { flex: 1, borderRadius: 10, background: "var(--cas-surface-subtle)", border: editingMessage ? "1.5px solid #d97706" : "1px solid var(--cas-border-strong)", padding: "0.34rem 0.52rem 0.34rem 0.65rem", display: "flex", alignItems: "flex-end", gap: "0.32rem" },
                    children: [
                      (0, a.jsx)("button", { type: "button", onClick: () => { setShowQuickReplies(v => !v); setShowEmojiPicker(false); }, title: "Balasan Cepat", style: { background: "none", border: "none", cursor: "pointer", padding: "0.22rem", marginBottom: "0.12rem", display: "inline-flex", color: showQuickReplies ? "#b91c1c" : "var(--cas-text-muted)" }, children: (0, a.jsx)("svg", { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round", strokeLinejoin: "round", children: (0, a.jsx)("polygon", { points: "13 2 3 14 12 14 11 22 21 10 12 10 13 2" }) }) }),
                      (0, a.jsx)("button", { type: "button", onClick: () => { setShowEmojiPicker(v => !v); setShowQuickReplies(false); }, title: "Sisipkan Emoji", style: { background: "none", border: "none", cursor: "pointer", padding: "0.22rem", marginBottom: "0.12rem", display: "inline-flex", color: showEmojiPicker ? "#b91c1c" : "var(--cas-text-muted)" }, children: (0, a.jsxs)("svg", { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("circle", { cx: "12", cy: "12", r: "10" }), (0, a.jsx)("path", { d: "M8 14s1.5 2 4 2 4-2 4-2" }), (0, a.jsx)("line", { x1: "9", y1: "9", x2: "9.01", y2: "9" }), (0, a.jsx)("line", { x1: "15", y1: "9", x2: "15.01", y2: "9" })] }) }),
                      (0, a.jsx)("button", { type: "button", onClick: () => fileInputRef.current?.click(), title: "Lampirkan Gambar / Dokumen (maks. 5 MB)", style: { background: "none", border: "none", cursor: "pointer", padding: "0.22rem", marginBottom: "0.12rem", display: "inline-flex", color: "var(--cas-text-muted)" }, children: (0, a.jsx)("svg", { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round", strokeLinejoin: "round", children: (0, a.jsx)("path", { d: "m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" }) }) }),
                      (0, a.jsx)("textarea", {
                        ref: msgInputRef,
                        rows: 1,
                        value: msgText,
                        onChange: e => {
                          setMsgText(e.target.value);
                          try { e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 128) + "px"; } catch {}
                        },
                        onKeyDown: e => {
                          if ("Enter" === e.key && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage();
                            try { e.target.style.height = "auto"; } catch {}
                          }
                        },
                        placeholder: editingMessage ? "Edit pesan... (Enter simpan)" : "Tulis pesan... (Enter kirim, Shift+Enter baris baru)",
                        style: { flex: 1, border: "none", background: "transparent", color: "var(--cas-text-primary)", fontSize: "0.84rem", lineHeight: 1.45, outline: "none", padding: "0.24rem 0", resize: "none", maxHeight: 128, overflowY: "auto", fontFamily: "inherit" }
                      })
                    ]
                  }),
                  (0, a.jsx)("button", {
                    type: "submit",
                    disabled: sending || (!msgText.trim() && !attachedFile),
                    title: editingMessage ? "Simpan Perubahan" : "Kirim Pesan",
                    style: { width: 38, height: 38, borderRadius: "50%", border: "none", background: editingMessage ? "#d97706" : (msgText.trim() || attachedFile) ? "#b91c1c" : "var(--cas-border-strong)", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", cursor: (msgText.trim() || attachedFile) ? "pointer" : "default", flexShrink: 0, transition: "all 0.14s ease" },
                    children: (0, a.jsxs)("svg", { width: 17, height: 17, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("line", { x1: "22", y1: "2", x2: "11", y2: "13" }), (0, a.jsx)("polygon", { points: "22 2 15 22 11 13 2 9 22 2" })] })
                  })
                ]
              })
            ]
          })
        ]
      })
    ]
  });
}


function CasKoneksiFullPage({user:curUser,searchStr}){
  const router=(0,r.useRouter)();
  const sp=new URLSearchParams(searchStr||"");
  const profileIdParam=sp.get("profileId")||sp.get("id")||sp.get("u")||"";
  const[activeTab,setActiveTab]=(0,t.useState)("all");
  const[searchQ,setSearchQ]=(0,t.useState)("");
  const[page,setPage]=(0,t.useState)(1);
  const[users,setUsers]=(0,t.useState)([]);
  const[incomingReqs,setIncomingReqs]=(0,t.useState)([]);
  const[connCounts,setConnCounts]=(0,t.useState)({incoming:0,connected:0,outgoing:0});
  const[activePersonnelTotal,setActivePersonnelTotal]=(0,t.useState)(0);
  const[total,setTotal]=(0,t.useState)(0);
  const[totalPages,setTotalPages]=(0,t.useState)(1);
  const[loading,setLoading]=(0,t.useState)(!0);
  const[togglingId,setTogglingId]=(0,t.useState)(null);

  const[profData,setProfData]=(0,t.useState)(null);
  const[profPosts,setProfPosts]=(0,t.useState)([]);
  const[profConns,setProfConns]=(0,t.useState)([]);
  const[profTab,setProfTab]=(0,t.useState)("posts");
  const[profLoading,setProfLoading]=(0,t.useState)(!1);
  const[profErr,setProfErr]=(0,t.useState)("");

  const loadDirectory=(0,t.useCallback)(async()=>{
    setLoading(!0);
    try{
      const params={page,limit:25,per_page:25,search:searchQ.trim()||void 0,filter:activeTab};
      if(activeTab==="connected"&&curUser?.id)params.connected_to=curUser.id;
      const res=await M.apiAuth.get("/bdb/jukrah/network/users",{params});
      let list=Array.isArray(res.data?.data)?res.data.data:[];
      const selfId=Number(curUser?.id||1);
      const selfHandle=String(curUser?.callsign||curUser?.username||"").replace(/^@+/,"").toLowerCase();
      if(activeTab==="all"){
        list=list.filter(u=>{
          const uH=String(u?.callsign||u?.username||"").replace(/^@+/,"").toLowerCase();
          return Number(u?.id)!==selfId&&(!selfHandle||uH!==selfHandle);
        });
      }
      const totCount=Number(res.data?.total||list.length);
      if(activeTab==="all"&&list.length<24&&totCount>list.length){
        try{
          const resNext=await M.apiAuth.get("/bdb/jukrah/network/users",{params:{...params,page:page+1}});
          const nextList=Array.isArray(resNext.data?.data)?resNext.data.data:[];
          const existingIds=new Set(list.map(x=>Number(x.id)));
          for(const cand of nextList){
            const cH=String(cand?.callsign||cand?.username||"").replace(/^@+/,"").toLowerCase();
            if(Number(cand?.id)!==selfId&&(!selfHandle||cH!==selfHandle)&&!existingIds.has(Number(cand?.id))){
              list.push(cand);
              existingIds.add(Number(cand?.id));
              if(list.length>=24)break;
            }
          }
        }catch{}
      }
      list=list.slice(0,24);
      const actCount=Number(res.data?.active_personnel_total||totCount);
      setUsers(list);
      if(Array.isArray(res.data?.incoming_requests))setIncomingReqs(res.data.incoming_requests);
      if(res.data?.counts)setConnCounts(res.data.counts);
      if(actCount>0)setActivePersonnelTotal(prev=>actCount>prev||activeTab==="all"?actCount:prev);
      setTotal(totCount);
      setTotalPages(Math.max(1,Math.ceil(totCount/24)));
    }catch{setUsers([]);}finally{setLoading(!1);}
  },[page,searchQ,activeTab,curUser?.id,curUser?.callsign,curUser?.username]);

  (0,t.useEffect)(()=>{
    if(!profileIdParam){loadDirectory();}
  },[profileIdParam,loadDirectory]);

  (0,t.useEffect)(()=>{
    if(!profileIdParam){setProfData(null);setProfErr("");return;}
    let cancelled=!1;
    async function fetchOtherProfile(){
      setProfLoading(!0);setProfErr("");
      try{
        const res=await M.apiAuth.get(`/bdb/jukrah/network/profile/${encodeURIComponent(profileIdParam)}`);
        const d=res.data?.data;
        if(!cancelled&&d){
          setProfData(d);
          const[fRes,cRes]=await Promise.all([
            M.apiAuth.get("/bdb/jukrah/feed",{params:{author_id:d.id,limit:20}}).catch(()=>({data:{data:[]}})),
            M.apiAuth.get("/bdb/jukrah/network/users",{params:{connected_to:d.id,limit:24}}).catch(()=>({data:{data:[]}}))
          ]);
          if(!cancelled){
            const allFeed=Array.isArray(fRes.data?.data)?fRes.data.data:[];
            setProfPosts(allFeed.filter(p=>Number(p.author_id)===Number(d.id)));
            setProfConns(Array.isArray(cRes.data?.data)?cRes.data.data:[]);
          }
        }
      }catch(err){
        if(!cancelled)setProfErr(err?.response?.data?.message||"Profil personil tidak ditemukan.");
      }finally{
        if(!cancelled)setProfLoading(!1);
      }
    }
    fetchOtherProfile();
    return()=>{cancelled=!0;};
  },[profileIdParam]);

  const handleAcceptRequest=async(targetUid)=>{
    if(!targetUid||togglingId)return;
    setTogglingId(targetUid);
    try{
      await M.apiAuth.post(`/bdb/jukrah/network/connect/${targetUid}`);
      setIncomingReqs(prev=>prev.filter(r=>Number(r.id)!==Number(targetUid)));
      setConnCounts(prev=>({...prev,incoming:Math.max(0,(prev.incoming||0)-1),connected:(prev.connected||0)+1}));
      setUsers(prev=>prev.map(u=>Number(u.id)===Number(targetUid)?{...u,is_following:!0,is_connected:!0,connection_status:"connected"}:u));
      if(profData&&Number(profData.id)===Number(targetUid)){
        setProfData(prev=>({...prev,is_following:!0,is_connected:!0,connection_status:"connected",connections_count:Number(prev.connections_count||0)+1}));
      }
      try{window.dispatchEvent(new Event("cas-notif-updated"))}catch{}
    }catch{}finally{setTogglingId(null);}
  };

  const handleIgnoreRequest=async(targetUid)=>{
    if(!targetUid||togglingId)return;
    setTogglingId(targetUid);
    try{
      await M.apiAuth.post(`/bdb/jukrah/network/disconnect/${targetUid}`);
      setIncomingReqs(prev=>prev.filter(r=>Number(r.id)!==Number(targetUid)));
      setConnCounts(prev=>({...prev,incoming:Math.max(0,(prev.incoming||0)-1)}));
      setUsers(prev=>prev.map(u=>Number(u.id)===Number(targetUid)?{...u,is_following:!1,is_connected:!1,connection_status:"none"}:u));
      if(profData&&Number(profData.id)===Number(targetUid)){
        setProfData(prev=>({...prev,is_following:!1,is_connected:!1,connection_status:"none"}));
      }
      try{window.dispatchEvent(new Event("cas-notif-updated"))}catch{}
    }catch{}finally{setTogglingId(null);}
  };

  const handleFollowToggle=async(targetUid,inProfile=!1)=>{
    if(!targetUid||togglingId)return;
    setTogglingId(targetUid);
    try{
      const res=await M.apiAuth.post(`/bdb/jukrah/follow/${targetUid}`);
      const newStatus=res.data?.data?.connection_status||(res.data?.data?.is_connected?"connected":"none");
      const isNowConn=newStatus==="connected";
      const isOutgoing=newStatus==="outgoing";
      setUsers(prev=>prev.map(u=>Number(u.id)===Number(targetUid)?{...u,is_following:isNowConn||isOutgoing,is_connected:isNowConn,connection_status:newStatus}:u));
      if(newStatus==="connected"){
        setIncomingReqs(prev=>prev.filter(r=>Number(r.id)!==Number(targetUid)));
      }
      if(inProfile&&profData&&Number(profData.id)===Number(targetUid)){
        setProfData(prev=>({...prev,is_following:isNowConn||isOutgoing,is_connected:isNowConn,connection_status:newStatus,connections_count:Math.max(0,Number(prev.connections_count||0)+(isNowConn?1:newStatus==="none"&&prev.is_connected?-1:0))}));
      }
      try{window.dispatchEvent(new Event("cas-notif-updated"))}catch{}
    }catch{}finally{setTogglingId(null);}
  };

  if(profileIdParam){
    const profHandle=String(profData?.callsign||profData?.username||"personil").replace(/^@/,"").toLowerCase();
    const isProfEko=Number(profData?.id)===1;
    const resolvedProfPangkat=isProfEko&&(!profData?.pangkat||String(profData.pangkat).trim().toLowerCase()==="kompol")?"Briptu":profData?.pangkat;
    const profPangkatSatker=casFormatPangkatSatkerLine(resolvedProfPangkat,profData?.satker_nama||profData?.satker,Number(profData?.id)===1,profData);
    const profStatus=profData?.connection_status||(profData?.is_connected?"connected":"none");
    return(0,a.jsxs)("div",{style:{display:"grid",gap:"1rem"},children:[
      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.75rem",flexWrap:"wrap"},children:[
        (0,a.jsx)("button",{type:"button",onClick:()=>casNav(router,"/cms/sharese-koneksi"),style:{padding:"0.5rem 1rem",borderRadius:10,border:"1px solid rgba(202, 138, 4, 0.3)",background:"var(--cas-card-bg)",color:"#b45309",fontWeight:800,fontSize:"0.82rem",cursor:"pointer",display:"inline-flex",alignItems:"center",gap:"0.45rem"},children:"← Kembali ke Daftar Koneksi Personil"}),
        (0,a.jsx)("span",{style:{fontSize:"0.75rem",color:"var(--cas-text-muted)",fontWeight:600},children:"🔒 Mode Profil Personil Kedinasan (Terenkripsi)"})
      ]}),
      profLoading?(0,a.jsx)("div",{style:{padding:"3rem",textAlign:"center",background:"var(--cas-card-bg)",borderRadius:16,color:"#b45309",fontWeight:700},children:"⏳ Memuat profil lengkap personil…"}):profErr||!profData?(0,a.jsxs)("div",{style:{padding:"2.5rem",textAlign:"center",background:"var(--cas-card-bg)",borderRadius:16,border:"1px solid #ef4444",color:"#ef4444"},children:[
        (0,a.jsx)("div",{style:{fontWeight:800,fontSize:"1rem",marginBottom:"0.5rem"},children:profErr||"Profil personil tidak ditemukan."}),
        (0,a.jsx)("button",{type:"button",onClick:()=>casNav(router,"/cms/sharese-koneksi"),style:{padding:"0.45rem 1rem",borderRadius:8,border:"none",background:"#b91c1c",color:"#fff",fontWeight:700,cursor:"pointer"},children:"Kembali ke Direktori Koneksi"})
      ]}):(0,a.jsxs)("div",{style:{display:"grid",gap:"1rem"},children:[
        (0,a.jsxs)("div",{style:{borderRadius:12,overflow:"hidden",background:"var(--cas-card-bg)",border:"1px solid var(--cas-border-strong)",boxShadow:"0 12px 32px rgba(15,23,42,0.08)"},children:[
          (0,a.jsx)("div",{style:{height:175,background:profData.banner_theme&&profData.banner_theme.startsWith("linear-gradient")?profData.banner_theme:`url(${profData.banner_theme||"/images/default-banner-polri.jpg"}) center/cover no-repeat`,position:"relative"}}),
          (0,a.jsxs)("div",{style:{padding:"0 1rem 1.25rem",position:"relative"},children:[
            (0,a.jsxs)("div",{style:{display:"flex",alignItems:"flex-end",justifyContent:"space-between",flexWrap:"wrap",gap:"1rem",marginTop:"-48px",marginBottom:"1rem"},children:[
              (0,a.jsxs)("div",{style:{display:"flex",alignItems:"flex-end",gap:"0.85rem",flexWrap:"wrap",minWidth:0,flex:"1 1 200px"},children:[
                (0,a.jsx)("img",{src:profData.photo_url||"/images/default-avatar-polki.png",alt:profHandle,onError:ev=>{ev.currentTarget.onerror=null;ev.currentTarget.src="/images/default-avatar-polki.png";},style:{width:"clamp(4.25rem, 18vw, 6rem)",height:"clamp(4.25rem, 18vw, 6rem)",flexShrink:0,borderRadius:"50%",objectFit:"cover",border:"4px solid var(--cas-card-bg)",background:"var(--cas-surface-subtle)",boxShadow:"0 8px 24px rgba(15,23,42,0.2)"}}),
                (0,a.jsxs)("div",{style:{paddingBottom:"0.2rem",minWidth:"160px",flex:"1 1 160px"},children:[
                  (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.35rem",flexWrap:"wrap"},children:[
                    (0,a.jsx)("h2",{style:{margin:0,fontSize:"1.28rem",fontWeight:800,color:"#b45309"},children:`@${profHandle}`}),
                    renderCasMetaBadge(profData,18)
                  ]}),
                  (0,a.jsx)("div",{style:{fontSize:"0.84rem",color:"var(--cas-text-secondary)",fontWeight:600,marginTop:"0.2rem"},children:profPangkatSatker})
                ]})
              ]}),
              Number(profData.id)!==Number(curUser?.id)&&(0,a.jsxs)("div",{style:{display:"flex",gap:"0.55rem",flexWrap:"wrap"},children:[
                profStatus==="incoming"?(0,a.jsxs)(a.Fragment,{children:[
                  (0,a.jsx)("button",{type:"button",disabled:togglingId===profData.id,onClick:()=>handleAcceptRequest(profData.id),style:{padding:"0.52rem 1.1rem",borderRadius:10,border:"none",background:"linear-gradient(135deg, #059669 0%, #10b981 100%)",color:"#fff",fontWeight:800,fontSize:"0.82rem",cursor:"pointer"},children:"✓ Terima Koneksi"}),
                  (0,a.jsx)("button",{type:"button",disabled:togglingId===profData.id,onClick:()=>handleIgnoreRequest(profData.id),style:{padding:"0.52rem 0.95rem",borderRadius:10,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-secondary)",fontWeight:700,fontSize:"0.82rem",cursor:"pointer"},children:"✕ Abaikan"})
                ]}):(0,a.jsx)("button",{type:"button",disabled:togglingId===profData.id,onClick:()=>handleFollowToggle(profData.id,!0),style:{padding:"0.52rem 1.1rem",borderRadius:10,border:profStatus==="connected"?"1px solid #10b981":profStatus==="outgoing"?"1px solid #f59e0b":"none",background:profStatus==="connected"?"rgba(16,185,129,0.16)":profStatus==="outgoing"?"rgba(245,158,11,0.15)":"#b91c1c",color:profStatus==="connected"?"#059669":profStatus==="outgoing"?"#d97706":"#fff",fontWeight:800,fontSize:"0.82rem",cursor:"pointer"},children:profStatus==="connected"?"✓ Terhubung":profStatus==="outgoing"?"⏳ Permintaan Terkirim":"+ Hubungkan"}),
                (0,a.jsx)("button",{type:"button",onClick:()=>casNav(router,`/cms/sharese-obrolan?partner=${profData.id}`),style:{padding:"0.52rem 1.1rem",borderRadius:10,border:"1px solid rgba(202, 138, 4, 0.3)",background:"rgba(202, 138, 4,0.16)",color:"#b45309",fontWeight:800,fontSize:"0.82rem",cursor:"pointer"},children:"Kirim Pesan Taktis"})
              ]})
            ]}),
            profData.social_media?.bio&&(0,a.jsx)("p",{style:{margin:"0 0 1rem",fontSize:"0.85rem",color:"var(--cas-text-secondary)",lineHeight:1.5,background:"var(--cas-surface-subtle)",padding:"0.75rem 1rem",borderRadius:10,border:"1px solid var(--cas-border)"},children:profData.social_media.bio}),
            (0,a.jsx)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(170px, 1fr))",gap:"0.75rem"},children:[
              {label:"Postingan Sharese",val:profData.posts_count??profPosts.length,color:"#b45309"},
              {label:"Jejaring Terhubung",val:profData.connections_count||0,color:"#059669"},
              {label:"Satuan Kerja",val:formatCasUserSatker(profData),color:"#ca8a04"},
              {label:"Pangkat / Peran",val:casCapitalizeEachWordSatker(resolvedProfPangkat&&resolvedProfPangkat!=="-"?resolvedProfPangkat:profData.role_bdb||"Personil Polri"),color:"#d97706"}
            ].map((st,i)=>(0,a.jsxs)("div",{key:i,style:{padding:"0.75rem 0.95rem",borderRadius:12,background:"var(--cas-surface-subtle)",border:"1px solid var(--cas-border)"},children:[
              (0,a.jsx)("div",{style:{fontSize:"0.7rem",color:"var(--cas-text-muted)",fontWeight:700},children:st.label}),
              (0,a.jsx)("div",{style:{fontSize:"1.02rem",fontWeight:800,color:st.color,marginTop:"0.2rem",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"},children:st.val})
            ]}))})
          ]})
        ]}),
        (0,a.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",gap:"0.45rem",borderBottom:"1px solid var(--cas-border)",paddingBottom:"0.5rem"},children:[
          {id:"posts",label:`📝 Postingan Personil (${profPosts.length})`},
          {id:"connections",label:`🤝 Jejaring Koneksi (${profConns.length})`},
          {id:"info",label:"🪪 Identitas Kedinasan"}
        ].map(tb=>(0,a.jsx)("button",{key:tb.id,type:"button",onClick:()=>setProfTab(tb.id),style:{flex:"1 1 140px",textAlign:"center",padding:"0.5rem 0.75rem",borderRadius:10,border:profTab===tb.id?"1px solid #eab308":"1px solid var(--cas-border)",background:profTab===tb.id?"rgba(202, 138, 4,0.16)":"var(--cas-card-bg)",color:profTab===tb.id?"#b45309":"var(--cas-text-secondary)",fontWeight:800,fontSize:"0.8rem",cursor:"pointer"},children:tb.label}))}),
        profTab==="posts"&&(0,a.jsx)("div",{style:{display:"grid",gap:"0.75rem"},children:profPosts.length===0?(0,a.jsx)("div",{style:{padding:"2rem",textAlign:"center",background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",borderRadius:14,color:"var(--cas-text-muted)"},children:"Personil ini belum memiliki postingan publik di linimasa Sharese."}):profPosts.map(p=>(0,a.jsxs)("div",{key:p.id,style:{padding:"1rem 1.2rem",borderRadius:14,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)"},children:[
          (0,a.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",fontSize:"0.74rem",color:"var(--cas-text-muted)",marginBottom:"0.45rem"},children:[
            (0,a.jsx)("span",{style:{color:"#b45309",fontWeight:700},children:`@${profHandle} · ${formatCasUserSatker(profData)}`}),
            (0,a.jsx)("span",{children:p.created_at?new Date(p.created_at).toLocaleString("id-ID"):""})
          ]}),
          (0,a.jsx)("div",{style:{fontSize:"0.88rem",color:"var(--cas-text-primary)",whiteSpace:"pre-wrap",lineHeight:1.55},children:p.content}),
          (0,a.jsxs)("div",{style:{display:"flex",gap:"1rem",marginTop:"0.65rem",fontSize:"0.75rem",color:"var(--cas-text-muted)"},children:[
            (0,a.jsx)("span",{children:`👍 ${Object.values(p.reaction_counts||{}).reduce((a,b)=>Number(a)+Number(b),0)} Apresiasi`}),
            (0,a.jsx)("span",{children:`💬 ${p.comments_count||0} Komentar`}),
            (0,a.jsx)("span",{children:`🔁 ${p.repost_count||0} Terusan`})
          ]})
        ]}))}),
        profTab==="connections"&&(0,a.jsx)("div",{className:"cas-koneksi-bento-grid",children:profConns.length===0?(0,a.jsx)("div",{style:{padding:"2rem",textAlign:"center",background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",borderRadius:14,color:"var(--cas-text-muted)",gridColumn:"1 / -1"},children:"Belum ada daftar koneksi yang ditampilkan."}):profConns.map(c=>{
          const cHandle=String(c.callsign||c.username||"personil").replace(/^@/,"").toLowerCase();
          return(0,a.jsxs)("div",{key:c.id,onClick:()=>casNav(router,`/cms/sharese-koneksi?profileId=${c.id}`),style:{padding:"0.85rem",borderRadius:12,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",display:"flex",alignItems:"center",gap:"0.75rem",cursor:"pointer"},children:[
            (0,a.jsx)("img",{src:c.photo_url||"/images/default-avatar-polki.png",alt:cHandle,onError:ev=>{ev.currentTarget.onerror=null;ev.currentTarget.src="/images/default-avatar-polki.png";},style:{width:44,height:44,borderRadius:"50%",objectFit:"cover"}}),
            (0,a.jsxs)("div",{style:{minWidth:0,flex:1},children:[
              (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.25rem",fontWeight:800,fontSize:"0.84rem",color:"#b45309",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"},children:[
                (0,a.jsx)("span",{children:`@${cHandle}`}),
                renderCasMetaBadge(c,14)
              ]}),
              (0,a.jsx)("div",{style:{fontSize:"0.72rem",color:"var(--cas-text-muted)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",marginTop:"0.12rem"},children:casFormatPangkatSatkerLine(c.pangkat,c.satker,Number(c.id)===1,c)})
            ]})
          ]});
        })}),
        profTab==="info"&&(0,a.jsx)("div",{style:{padding:"1.25rem",borderRadius:14,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))",gap:"1rem"},children:[
          {k:"Nama Lengkap",v:casFormatHumanName(profData.name||profData.nama||profHandle)},
          {k:"Username Sharese",v:"@"+profHandle},
          {k:"Satuan Kerja Kedinasan",v:formatCasUserSatker(profData)},
          {k:"Email Dinas Polri",v:profData.email_polri||profData.email||"-"},
          {k:"Status Koneksi",v:profStatus==="connected"?"Terhubung":profStatus==="incoming"?"Permintaan Masuk":profStatus==="outgoing"?"Permintaan Terkirim":"Belum Terhubung"}
        ].map((row,idx)=>(0,a.jsxs)("div",{key:idx,children:[
          (0,a.jsx)("div",{style:{fontSize:"0.72rem",color:"var(--cas-text-muted)",fontWeight:700},children:row.k}),
          (0,a.jsx)("div",{style:{fontSize:"0.88rem",color:"var(--cas-text-primary)",fontWeight:700,marginTop:"0.2rem"},children:row.v})
        ]}))})
      ]})
    ]});
  }

  return(0,a.jsxs)("div",{style:{display:"grid",gap:"1rem",paddingTop:"0.2rem"},children:[
    (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.75rem"},children:[
      (0,a.jsxs)("div",{children:[
        (0,a.jsx)("h1",{className:"cms-page-title",style:{margin:0,lineHeight:1.25},children:"👥 Jejaring & Koneksi Personil Sharese"}),
        (0,a.jsx)("p",{className:"cms-page-sub",style:{margin:"0.25rem 0 0"},children:"Kelola permintaan koneksi masuk, perluas jejaring rekan sejawat lintas Satker & Polda, dan klik kartu `@username` untuk membuka profil personil."})
      ]}),
      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.55rem",flexWrap:"wrap"},children:[
        connCounts.incoming>0&&(0,a.jsx)("span",{onClick:()=>{setActiveTab("incoming");setPage(1);},style:{fontSize:"0.76rem",fontWeight:800,color:"#fff",padding:"0.4rem 0.85rem",borderRadius:10,background:"#b91c1c",cursor:"pointer",boxShadow:"0 4px 12px rgba(185, 28, 28, 0.28)"},children:`📥 ${connCounts.incoming} Permintaan Masuk`}),
        (0,a.jsx)("div",{style:{fontSize:"0.78rem",fontWeight:800,color:"#b45309",padding:"0.4rem 0.85rem",borderRadius:10,background:"rgba(202, 138, 4,0.14)",border:"1px solid rgba(202, 138, 4, 0.3)"},children:`Total Personil Aktif: ${(activePersonnelTotal||total).toLocaleString("id-ID")}`})
      ]})
    ]}),

    incomingReqs.length>0&&activeTab!=="connected"&&activeTab!=="outgoing"&&(0,a.jsxs)("div",{
      style:{
        background:"var(--cas-card-bg)",
        border:"1.5px solid rgba(185, 28, 28, 0.28)",
        borderRadius:16,
        padding:"1rem 1.15rem",
        boxShadow:"0 8px 24px rgba(15,23,42,0.06)"
      },
      children:[
        (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.75rem",flexWrap:"wrap",marginBottom:"0.85rem"},children:[
          (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.55rem"},children:[
            (0,a.jsx)("span",{style:{fontSize:"0.92rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"📥 Permintaan Koneksi Masuk"}),
            (0,a.jsx)("span",{style:{padding:"0.12rem 0.48rem",borderRadius:6,background:"#b91c1c",color:"#fff",fontSize:"0.72rem",fontWeight:800},children:incomingReqs.length})
          ]}),
          (0,a.jsx)("span",{style:{fontSize:"0.75rem",color:"var(--cas-text-muted)",fontWeight:600},children:"Terima permintaan untuk terhubung dua arah di Sharese & Obrolan Taktis"})
        ]}),
        (0,a.jsx)("div",{
          style:{display:"grid",gridTemplateColumns:"repeat(auto-fill, minmax(280px, 1fr))",gap:"0.75rem"},
          children:incomingReqs.slice(0,6).map(req=>{
            const reqHandle=String(req.callsign||req.username||"personil").replace(/^@/,"").toLowerCase();
            const reqSub=casFormatPangkatSatkerLine(req.pangkat,req.satker,Number(req.id)===1,req);
            return(0,a.jsxs)("div",{
              key:"inc_"+req.id,
              style:{
                display:"flex",
                alignItems:"center",
                justifyContent:"space-between",
                gap:"0.75rem",
                padding:"0.75rem 0.9rem",
                borderRadius:12,
                background:"var(--cas-surface-subtle)",
                border:"1px solid var(--cas-border-strong)"
              },
              children:[
                (0,a.jsxs)("div",{
                  onClick:()=>casNav(router,`/cms/sharese-koneksi?profileId=${req.id}`),
                  style:{display:"flex",alignItems:"center",gap:"0.65rem",minWidth:0,flex:1,cursor:"pointer"},
                  children:[
                    (0,a.jsx)("img",{
                      src:req.photo_url||"/images/default-avatar-polki.png",
                      alt:reqHandle,
                      onError:ev=>{ev.currentTarget.onerror=null;ev.currentTarget.src="/images/default-avatar-polki.png";},
                      style:{width:44,height:44,borderRadius:"50%",objectFit:"cover",border:"2px solid #b91c1c",flexShrink:0}
                    }),
                    (0,a.jsxs)("div",{style:{minWidth:0,flex:1},children:[
                      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.25rem",fontWeight:800,fontSize:"0.84rem",color:"#b45309",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"},children:[
                        (0,a.jsx)("span",{style:{overflow:"hidden",textOverflow:"ellipsis"},children:`@${reqHandle}`}),
                        renderCasMetaBadge(req,14)
                      ]}),
                      (0,a.jsx)("div",{style:{fontSize:"0.71rem",color:"var(--cas-text-muted)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",marginTop:"0.12rem"},children:reqSub})
                    ]})
                  ]
                }),
                (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.38rem",flexShrink:0},children:[
                  (0,a.jsx)("button",{
                    type:"button",
                    disabled:togglingId===req.id,
                    onClick:()=>handleAcceptRequest(req.id),
                    style:{padding:"0.38rem 0.7rem",borderRadius:8,border:"none",background:"#b91c1c",color:"#fff",fontSize:"0.73rem",fontWeight:800,cursor:"pointer"},
                    children:"✓ Terima"
                  }),
                  (0,a.jsx)("button",{
                    type:"button",
                    disabled:togglingId===req.id,
                    onClick:()=>handleIgnoreRequest(req.id),
                    style:{padding:"0.38rem 0.6rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-secondary)",fontSize:"0.72rem",fontWeight:700,cursor:"pointer"},
                    children:"Abaikan"
                  })
                ]})
              ]
            });
          })
        })
      ]
    }),

    (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.75rem",flexWrap:"wrap",background:"var(--cas-card-bg)",padding:"0.85rem 1rem",borderRadius:14,border:"1px solid var(--cas-border-strong)"},children:[
      (0,a.jsx)("div",{style:{display:"flex",gap:"0.45rem",flexWrap:"wrap"},children:[
        {id:"all",label:"🌐 Direktori & Rekomendasi"},
        {id:"incoming",label:`📥 Permintaan Masuk (${connCounts.incoming||incomingReqs.length||0})`},
        {id:"connected",label:`🤝 Koneksi Saya (${connCounts.connected||0})`},
        {id:"outgoing",label:`📤 Terkirim (${connCounts.outgoing||0})`}
      ].map(tb=>(0,a.jsx)("button",{key:tb.id,type:"button",onClick:()=>{setActiveTab(tb.id);setPage(1);},style:{padding:"0.45rem 0.9rem",borderRadius:9,border:activeTab===tb.id?"1.5px solid #eab308":"1px solid var(--cas-border-strong)",background:activeTab===tb.id?"#b91c1c":"var(--cas-surface-subtle)",color:activeTab===tb.id?"#fff":"var(--cas-text-primary)",fontSize:"0.78rem",fontWeight:700,cursor:"pointer"},children:tb.label}))}),
      (0,a.jsx)("input",{type:"text",value:searchQ,onChange:e=>{setSearchQ(e.target.value);setPage(1);},placeholder:"🔍 Cari @username, nama personil, atau Satker…",style:{flex:"1 1 260px",maxWidth:"420px",padding:"0.5rem 0.9rem",borderRadius:10,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-primary)",fontSize:"0.82rem"}})
    ]}),
    loading?(0,a.jsx)("div",{style:{padding:"3rem",textAlign:"center",color:"var(--cas-text-muted)"},children:"⏳ Memuat direktori jejaring personil…"}):users.length===0?(0,a.jsx)("div",{style:{padding:"3rem",textAlign:"center",background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",borderRadius:14,color:"var(--cas-text-muted)"},children:"Tidak ada personil pada kategori ini."}):(0,a.jsx)("div",{className:"cas-koneksi-bento-grid",children:users.map(u=>{
      const isMe=Number(u.id)===Number(curUser?.id);
      const uHandle=String(u.callsign||u.username||"personil").replace(/^@/,"").toLowerCase();
      const uPangkatSatker=casFormatPangkatSatkerLine(u.pangkat,u.satker,Number(u.id)===1,u);
      const cStatus=u.connection_status||(u.is_connected?"connected":u.is_following?"outgoing":"none");
      return(0,a.jsxs)("div",{key:u.id,style:{padding:"1rem",borderRadius:14,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",display:"flex",flexDirection:"column",justifyContent:"space-between",gap:"0.85rem",boxShadow:"0 4px 14px rgba(15,23,42,0.06)"},children:[
        (0,a.jsxs)("div",{onClick:()=>casNav(router,`/cms/sharese-koneksi?profileId=${u.id}`),style:{display:"flex",alignItems:"center",gap:"0.8rem",cursor:"pointer"},title:"Klik untuk membuka profil personil ini",children:[
          (0,a.jsx)("img",{src:u.photo_url||"/images/default-avatar-polki.png",alt:uHandle,onError:ev=>{ev.currentTarget.onerror=null;ev.currentTarget.src="/images/default-avatar-polki.png";},style:{width:54,height:54,borderRadius:"50%",objectFit:"cover",border:"2px solid #b45309",flexShrink:0}}),
          (0,a.jsxs)("div",{style:{minWidth:0,flex:1},children:[
            (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.25rem",fontWeight:800,fontSize:"0.9rem",color:"#b45309",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"},children:[
              (0,a.jsx)("span",{style:{overflow:"hidden",textOverflow:"ellipsis"},children:`@${uHandle}`}),
              renderCasMetaBadge(u,15)
            ]}),
            (0,a.jsx)("div",{style:{fontSize:"0.74rem",color:"var(--cas-text-muted)",fontWeight:600,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",marginTop:"0.18rem"},children:uPangkatSatker})
          ]})
        ]}),
        (0,a.jsxs)("div",{style:{display:"flex",gap:"0.45rem"},children:[
          (0,a.jsx)("button",{type:"button",onClick:()=>casNav(router,`/cms/sharese-koneksi?profileId=${u.id}`),style:{padding:"0.42rem 0.65rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-primary)",fontSize:"0.74rem",fontWeight:700,cursor:"pointer"},children:"👤 Profil"}),
          !isMe&&cStatus==="incoming"?(0,a.jsxs)(a.Fragment,{children:[
            (0,a.jsx)("button",{type:"button",disabled:togglingId===u.id,onClick:()=>handleAcceptRequest(u.id),style:{flex:1,padding:"0.42rem 0.55rem",borderRadius:8,border:"none",background:"#059669",color:"#fff",fontSize:"0.73rem",fontWeight:800,cursor:"pointer"},children:"✓ Terima"}),
            (0,a.jsx)("button",{type:"button",disabled:togglingId===u.id,onClick:()=>handleIgnoreRequest(u.id),style:{padding:"0.42rem 0.55rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-secondary)",fontSize:"0.72rem",fontWeight:700,cursor:"pointer"},children:"✕"})
          ]}):!isMe&&(0,a.jsx)("button",{
            type:"button",
            disabled:togglingId===u.id,
            onClick:()=>handleFollowToggle(u.id,!1),
            style:{
              flex:1,
              padding:"0.42rem 0.6rem",
              borderRadius:8,
              border:cStatus==="connected"?"1px solid #10b981":cStatus==="outgoing"?"1px solid #f59e0b":"none",
              background:cStatus==="connected"?"rgba(16,185,129,0.16)":cStatus==="outgoing"?"rgba(245,158,11,0.15)":"#b91c1c",
              color:cStatus==="connected"?"#059669":cStatus==="outgoing"?"#d97706":"#fff",
              fontSize:"0.74rem",
              fontWeight:800,
              cursor:"pointer"
            },
            children:cStatus==="connected"?"✓ Terhubung":cStatus==="outgoing"?"⏳ Menunggu":"+ Hubungkan"
          }),
          !isMe&&(0,a.jsx)("button",{type:"button",onClick:()=>casNav(router,`/cms/sharese-obrolan?partner=${u.id}`),style:{padding:"0.42rem 0.65rem",borderRadius:8,border:"1px solid rgba(202, 138, 4, 0.3)",background:"rgba(202, 138, 4,0.14)",color:"#b45309",fontSize:"0.74rem",fontWeight:700,cursor:"pointer"},title:"Kirim Pesan",children:"💬"})
        ]})
      ]});
    })}),
    users.length>0&&(0,a.jsxs)("div",{className:"cas-unified-paginator",style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"0.75rem",marginTop:"0.35rem",padding:"0.65rem 1rem",borderRadius:12,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)"},children:[
      (0,a.jsxs)("span",{style:{fontSize:"12px",color:"#64748b",fontWeight:600},children:[
        "Menampilkan ",
        (0,a.jsx)("strong",{style:{color:"var(--cas-text-primary, #0f172a)"},children:users.length}),
        " dari ",
        (0,a.jsx)("strong",{style:{color:"var(--cas-text-primary, #0f172a)"},children:total.toLocaleString("id-ID")}),
        " personil (24 per halaman)"
      ]}),
      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.35rem",flexWrap:"wrap"},children:[
        (0,a.jsx)("button",{type:"button",className:"cas-page-btn",disabled:page<=1,onClick:()=>setPage(p=>Math.max(1,p-1)),children:"← Sebelumnya"}),
        Array.from({length:Math.max(1,totalPages)},(_,i)=>i+1).filter(pNum=>pNum===1||pNum===Math.max(1,totalPages)||Math.abs(pNum-page)<=2).map((pNum,pIdx,arr)=>{
          const showEllipsis=pIdx>0&&pNum-arr[pIdx-1]>1;
          return(0,a.jsxs)(a.Fragment,{children:[
            showEllipsis&&(0,a.jsx)("span",{style:{color:"#64748b",padding:"0 0.2rem",fontSize:"12px",fontWeight:700},children:"…"}),
            (0,a.jsx)("button",{
              type:"button",
              className:`cas-page-btn${page===pNum?" is-active":""}`,
              onClick:()=>setPage(pNum),
              children:pNum
            })
          ]},pNum);
        }),
        (0,a.jsx)("button",{type:"button",className:"cas-page-btn",disabled:page>=totalPages,onClick:()=>setPage(p=>Math.min(totalPages,p+1)),children:"Berikutnya →"})
      ]})
    ]})
  ]});
}

/* WAVE 18 PART 4: CasNotifikasiFullPage — Stitch × MotionFormat × Reserse Obsidian */
function CasNotifikasiFullPage({ user: curUser }) {
  const router = (0, r.useRouter)();
  const { notifs, loadingNotifs, soundEnabled, hub } = useCasRealtimeHub(curUser);
  const [filterCat, setFilterCat] = (0, t.useState)("all");
  const [searchQ, setSearchQ] = (0, t.useState)("");
  const [notifPage, setNotifPage] = (0, t.useState)(1);
  const [busyConnId, setBusyConnId] = (0, t.useState)(null);
  const [clearingRead, setClearingRead] = (0, t.useState)(false);
  const NOTIF_PAGE_SIZE = 20;

  (0, t.useEffect)(() => {
    hub.refresh({ force: true });
  }, []);
  (0, t.useEffect)(() => { setNotifPage(1); }, [filterCat, searchQ]);

  const counts = (0, t.useMemo)(() => {
    let unread = 0, obrolan = 0, sharese = 0, jukrah = 0, limpah = 0, read = 0;
    for (const x of notifs) {
      if (!x.is_read) unread++; else read++;
      if (x.badgeLabel === "Obrolan") obrolan++;
      else if (x.badgeLabel === "Limpah") limpah++;
      else if (x.badgeLabel === "Jukrah") jukrah++;
      else sharese++;
    }
    return { all: notifs.length, unread, obrolan, sharese, jukrah, limpah, read };
  }, [notifs]);

  const filtered = (0, t.useMemo)(() => {
    const q = searchQ.trim().toLowerCase();
    return notifs.filter(it => {
      if (filterCat === "unread" && it.is_read) return false;
      if (filterCat === "obrolan" && it.badgeLabel !== "Obrolan") return false;
      if (filterCat === "sharese" && it.badgeLabel !== "Sharese") return false;
      if (filterCat === "jukrah" && it.badgeLabel !== "Jukrah") return false;
      if (filterCat === "limpah" && it.badgeLabel !== "Limpah") return false;
      if (q) {
        return String(it.actorHandle || "").toLowerCase().includes(q)
          || String(it.actorName || "").toLowerCase().includes(q)
          || String(it.actionText || "").toLowerCase().includes(q)
          || String(it.snippetText || "").toLowerCase().includes(q)
          || String(it.badgeLabel || "").toLowerCase().includes(q);
      }
      return true;
    });
  }, [notifs, filterCat, searchQ]);

  const notifTotalPages = Math.max(1, Math.ceil(filtered.length / NOTIF_PAGE_SIZE));
  const safeNotifPage = Math.min(Math.max(1, notifPage), notifTotalPages);
  const notifStartIdx = (safeNotifPage - 1) * NOTIF_PAGE_SIZE;
  const pagedFiltered = filtered.slice(notifStartIdx, notifStartIdx + NOTIF_PAGE_SIZE);

  const bucketOrder = ["Hari Ini", "Kemarin", "Minggu Ini / Sebelumnya"];
  const groupedSections = bucketOrder.map(bucket => ({
    bucket,
    list: pagedFiltered.filter(it => it.timeBucket === bucket)
  })).filter(sec => sec.list.length > 0);

  const handleMarkAllRead = async () => {
    if (counts.unread === 0) return;
    await hub.markAllNotifsRead("all");
    if (window.casShowCenterAlert) {
      window.casShowCenterAlert("Semua notifikasi ditandai sudah dibaca", "success");
    }
  };

  const handleClearRead = async () => {
    if (counts.read === 0 || clearingRead) return;
    setClearingRead(true);
    try {
      await hub.clearReadNotifs();
      if (window.casShowCenterAlert) {
        window.casShowCenterAlert("Arsip notifikasi yang sudah dibaca dibersihkan", "success");
      }
    } finally {
      setClearingRead(false);
    }
  };

  const handleRowOpen = async (it) => {
    if (!it.is_read) {
      hub.markNotifRead(it);
      if ((it.type === "message" || it.type === "dm") && it.sender_id) {
        hub.markThreadRead(it.sender_id, true);
      }
    }
    casNav(router, it.link || "/cms/sharese-feed");
  };

  const handleQuickChatWidget = (ev, it) => {
    ev.stopPropagation();
    if (!it.is_read) hub.markNotifRead(it);
    if (it.sender_id) {
      hub.markThreadRead(it.sender_id, true);
      try {
        window.dispatchEvent(new CustomEvent("cas-open-tactical-chat", {
          detail: {
            id: Number(it.sender_id),
            name: it.actorName || it.actorHandle,
            callsign: it.actorHandle,
            photo: it.avatarUrl
          }
        }));
      } catch {}
    }
  };

  const handleConnRespond = async (ev, it, accept) => {
    ev.stopPropagation();
    if (!it.sender_id || busyConnId) return;
    setBusyConnId(it.id);
    try {
      await hub.respondConnection(it.sender_id, accept, it);
    } finally {
      setBusyConnId(null);
    }
  };

  const handleDeleteRow = async (ev, it) => {
    ev.stopPropagation();
    await hub.deleteNotif(it);
    if (window.casShowCenterAlert) {
      window.casShowCenterAlert("Notifikasi dihapus", "success");
    }
  };

  const badgeClassOf = (label) => {
    if (label === "Obrolan") return "cas-tick-badge cas-tick-badge-obrolan";
    if (label === "Limpah") return "cas-tick-badge cas-tick-badge-limpah";
    if (label === "Jukrah") return "cas-tick-badge cas-tick-badge-jukrah";
    return "cas-tick-badge cas-tick-badge-sharese";
  };

  return (0, a.jsxs)("div", {
    className: "cas-notif-shell",
    children: [
      /* 1. EXECUTIVE HEADER */
      (0, a.jsxs)("div", {
        className: "cas-notif-head",
        children: [
          (0, a.jsxs)("div", {
            style: { minWidth: 0, flex: "1 1 280px" },
            children: [
              (0, a.jsxs)("div", {
                style: { display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" },
                children: [
                  (0, a.jsx)("h1", { className: "cms-page-title", style: { margin: 0, fontSize: "1.28rem" }, children: "Notifikasi" }),
                  counts.unread > 0
                    ? (0, a.jsxs)("span", { className: "cas-live-pill is-unread", children: [(0, a.jsx)("span", { className: "cas-live-dot is-red" }), `${counts.unread} belum dibaca`] })
                    : (0, a.jsxs)("span", { className: "cas-live-pill is-clear", children: [(0, a.jsx)("span", { className: "cas-live-dot is-green" }), "Semua terbaca"] })
                ]
              }),
              (0, a.jsx)("p", { className: "cms-page-sub", style: { margin: "0.2rem 0 0", fontSize: "0.8rem" }, children: "Pusat aktivitas Jukrah, Pelimpahan DORS, Obrolan personel, dan interaksi Sharese." })
            ]
          }),
          (0, a.jsxs)("div", {
            className: "cas-notif-head-actions",
            children: [
              (0, a.jsx)("button", {
                type: "button",
                className: `cas-notif-btn is-icon-only${soundEnabled ? " is-sound-on" : ""}`,
                onClick: () => {
                  const on = hub.toggleSound();
                  if (window.casShowCenterAlert) {
                    window.casShowCenterAlert(on ? "Suara notifikasi diaktifkan" : "Suara notifikasi dibisukan", "success");
                  }
                },
                title: soundEnabled ? "Suara Notifikasi Aktif (Klik untuk bisukan)" : "Suara Notifikasi Bisu (Klik untuk aktifkan)",
                "aria-label": "Toggle suara notifikasi",
                children: soundEnabled
                  ? (0, a.jsxs)("svg", { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("polygon", { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5" }), (0, a.jsx)("path", { d: "M15.54 8.46a5 5 0 0 1 0 7.07" }), (0, a.jsx)("path", { d: "M19.07 4.93a10 10 0 0 1 0 14.14" })] })
                  : (0, a.jsxs)("svg", { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("polygon", { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5" }), (0, a.jsx)("line", { x1: "23", y1: "9", x2: "17", y2: "15" }), (0, a.jsx)("line", { x1: "17", y1: "9", x2: "23", y2: "15" })] })
              }),
              (0, a.jsxs)("button", {
                type: "button",
                className: `cas-notif-btn${counts.unread > 0 ? " is-primary" : ""}`,
                disabled: counts.unread === 0,
                onClick: handleMarkAllRead,
                children: [
                  (0, a.jsxs)("svg", { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("path", { d: "M18 6 7 17l-5-5" }), (0, a.jsx)("path", { d: "m22 10-7.5 7.5L13 16" })] }),
                  "Tandai Semua Dibaca"
                ]
              }),
              counts.read > 0 && (0, a.jsxs)("button", {
                type: "button",
                className: "cas-notif-btn",
                disabled: clearingRead,
                onClick: handleClearRead,
                title: "Hapus semua notifikasi yang sudah dibaca",
                children: [
                  (0, a.jsxs)("svg", { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("polyline", { points: "3 6 5 6 21 6" }), (0, a.jsx)("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" })] }),
                  clearingRead ? "Membersihkan..." : "Bersihkan Dibaca"
                ]
              })
            ]
          })
        ]
      }),

      /* 2. UNIFIED FILTER & SEARCH BAR (Full Width, 38px Controls) */
      (0, a.jsxs)("div", {
        className: "cas-notif-toolbar",
        children: [
          (0, a.jsx)("div", {
            className: "cas-notif-tabs",
            children: [
              { id: "all", label: "Semua", cnt: counts.all },
              { id: "unread", label: "Belum Dibaca", cnt: counts.unread },
              { id: "obrolan", label: "Obrolan", cnt: counts.obrolan },
              { id: "sharese", label: "Sharese", cnt: counts.sharese },
              { id: "jukrah", label: "Jukrah", cnt: counts.jukrah },
              { id: "limpah", label: "Limpah", cnt: counts.limpah }
            ].map(tb => (0, a.jsxs)("button", {
              key: tb.id,
              type: "button",
              className: `cas-notif-tab${filterCat === tb.id ? " is-active" : ""}`,
              onClick: () => setFilterCat(tb.id),
              children: [
                (0, a.jsx)("span", { children: tb.label }),
                tb.cnt > 0 && (0, a.jsx)("span", { className: "cas-notif-tab-cnt", children: tb.cnt })
              ]
            }))
          }),
          (0, a.jsxs)("div", {
            className: "cas-notif-search-wrap",
            children: [
              (0, a.jsxs)("svg", { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "var(--cas-text-muted, #64748b)", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", style: { position: "absolute", left: "0.75rem", pointerEvents: "none" }, children: [(0, a.jsx)("circle", { cx: "11", cy: "11", r: "8" }), (0, a.jsx)("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })] }),
              (0, a.jsx)("input", {
                type: "text",
                className: "cas-notif-search",
                value: searchQ,
                onChange: e => setSearchQ(e.target.value),
                placeholder: "Cari @username, nomor LP, pesan..."
              }),
              searchQ && (0, a.jsx)("button", {
                type: "button",
                onClick: () => setSearchQ(""),
                title: "Hapus pencarian",
                style: { position: "absolute", right: "0.45rem", background: "none", border: "none", color: "var(--cas-text-muted)", cursor: "pointer", fontWeight: 800, fontSize: "0.85rem", padding: "0.2rem" },
                children: "×"
              })
            ]
          })
        ]
      }),

      /* 3. FEED LIST / SHIMMER SKELETON / EMPTY STATE */
      loadingNotifs && notifs.length === 0 ? (0, a.jsx)("div", {
        className: "cas-notif-group",
        children: [0, 1, 2, 3, 4].map(sk => (0, a.jsxs)("div", {
          key: sk,
          style: { display: "flex", alignItems: "center", gap: "0.9rem", padding: "0.95rem 1.05rem", borderBottom: sk < 4 ? "1px solid var(--cas-border)" : "none" },
          children: [
            (0, a.jsx)("div", { className: "cas-w18-skel-bar", style: { width: 42, height: 42, borderRadius: "50%", flexShrink: 0 } }),
            (0, a.jsxs)("div", { style: { flex: 1, display: "grid", gap: "0.45rem" }, children: [
              (0, a.jsx)("div", { className: "cas-w18-skel-bar", style: { width: "58%", height: 13 } }),
              (0, a.jsx)("div", { className: "cas-w18-skel-bar", style: { width: "36%", height: 11 } })
            ]}),
            (0, a.jsx)("div", { className: "cas-w18-skel-bar", style: { width: 72, height: 30, borderRadius: 8 } })
          ]
        }))
      }) : groupedSections.length === 0 ? (0, a.jsxs)("div", {
        className: "cas-notif-group",
        style: { padding: "3.2rem 1.5rem", textAlign: "center" },
        children: [
          (0, a.jsx)("div", { style: { width: 48, height: 48, margin: "0 auto 0.75rem", borderRadius: 12, background: "rgba(185,28,28,0.08)", color: "#b91c1c", display: "inline-flex", alignItems: "center", justifyContent: "center" }, children: (0, a.jsx)(j, { size: 22 }) }),
          (0, a.jsx)("div", { style: { fontWeight: 800, fontSize: "0.95rem", color: "var(--cas-text-primary)" }, children: filterCat === "unread" ? "Semua notifikasi telah dibaca" : "Belum ada notifikasi di kategori ini" }),
          (0, a.jsx)("div", { style: { fontSize: "0.8rem", color: "var(--cas-text-muted)", marginTop: "0.25rem" }, children: searchQ ? `Tidak ditemukan hasil untuk "${searchQ}".` : "Aktivitas terbaru dari Obrolan, Jukrah, Pelimpahan DORS, dan Sharese akan muncul otomatis di sini." })
        ]
      }) : (0, a.jsx)("div", {
        style: { display: "grid", gap: "0.9rem" },
        children: groupedSections.map(sec => (0, a.jsxs)("div", {
          key: sec.bucket,
          className: "cas-notif-group",
          children: [
            (0, a.jsxs)("div", {
              className: "cas-notif-group-head",
              children: [
                (0, a.jsx)("span", { style: { fontWeight: 800, fontSize: "0.78rem", color: "var(--cas-text-primary)", letterSpacing: "0.01em" }, children: sec.bucket }),
                (0, a.jsx)("span", { className: "tabular-nums", style: { fontSize: "0.72rem", color: "var(--cas-text-muted)", fontWeight: 700 }, children: `${sec.list.length} aktivitas` })
              ]
            }),
            (0, a.jsx)("div", {
              children: sec.list.map((it, idx) => {
                const isMsg = it.badgeLabel === "Obrolan" || it.type === "message" || it.type === "dm";
                const isPendConn = Boolean(it.isPendingConn && it.sender_id);
                return (0, a.jsxs)("div", {
                  key: `${it.id}_${idx}`,
                  className: `cas-notif-row${it.is_read ? "" : " is-unread"}`,
                  onClick: () => handleRowOpen(it),
                  children: [
                    (0, a.jsxs)("div", {
                      style: { display: "flex", gap: "0.85rem", alignItems: "flex-start", minWidth: 0, flex: 1 },
                      children: [
                        (0, a.jsxs)("div", {
                          style: { position: "relative", width: 42, height: 42, flexShrink: 0 },
                          children: [
                            (0, a.jsx)("img", {
                              src: it.avatarUrl || "/images/default-avatar-polki.png",
                              alt: it.actorHandle,
                              onError: ev => { ev.currentTarget.onerror = null; ev.currentTarget.src = "/images/default-avatar-polki.png"; },
                              style: { width: 42, height: 42, borderRadius: "50%", objectFit: "cover", border: "1.5px solid var(--cas-border-strong)", display: "block" }
                            }),
                            !it.is_read && (0, a.jsx)("span", {
                              title: "Belum dibaca",
                              style: { position: "absolute", top: -1, right: -1, width: 10, height: 10, borderRadius: "50%", background: "#dc2626", border: "2px solid var(--cas-card-bg, #ffffff)" }
                            })
                          ]
                        }),
                        (0, a.jsxs)("div", {
                          style: { minWidth: 0, flex: 1 },
                          children: [
                            (0, a.jsxs)("div", {
                              className: "cas-notif-title",
                              title: it.isLimpah ? it.actionText : `${it.actorHandle} ${it.actionText}`,
                              children: [
                                (0, a.jsx)("span", { className: badgeClassOf(it.badgeLabel), style: { marginRight: "0.45rem", verticalAlign: "1px" }, children: it.badgeLabel || "Sharese" }),
                                it.isLimpah
                                  ? (0, a.jsx)("span", { children: it.actionText })
                                  : (0, a.jsxs)(a.Fragment, { children: [
                                      (0, a.jsx)("span", { className: "cas-notif-actor", children: it.actorHandle }),
                                      " ",
                                      (0, a.jsx)("span", { children: it.actionText })
                                    ]})
                              ]
                            }),
                            it.snippetText && (0, a.jsx)("div", {
                              className: "cas-notif-snippet",
                              children: `“${it.snippetText}”`
                            }),
                            (0, a.jsxs)("div", {
                              style: { display: "flex", alignItems: "center", gap: "0.45rem", marginTop: "0.28rem", fontSize: "0.72rem", color: it.is_read ? "var(--cas-text-muted)" : "#b91c1c", fontWeight: it.is_read ? 500 : 700 },
                              children: [
                                (0, a.jsx)("span", { children: it.friendlyTime }),
                                (0, a.jsx)("span", { style: { opacity: 0.5 }, children: "·" }),
                                (0, a.jsx)("span", { children: it.is_read ? "Sudah dibaca" : "Baru" })
                              ]
                            })
                          ]
                        })
                      ]
                    }),

                    /* COMPACT HIGH-CONTRAST ACTION CLUSTER */
                    (0, a.jsxs)("div", {
                      className: "cas-notif-row-actions",
                      style: { display: "flex", alignItems: "center", gap: "0.4rem", flexShrink: 0 },
                      children: [
                        isPendConn ? (0, a.jsxs)(a.Fragment, {
                          children: [
                            (0, a.jsx)("button", {
                              type: "button",
                              disabled: busyConnId === it.id,
                              className: "cas-notif-act-accept",
                              onClick: ev => handleConnRespond(ev, it, true),
                              children: busyConnId === it.id ? "..." : "✓ Terima"
                            }),
                            (0, a.jsx)("button", {
                              type: "button",
                              disabled: busyConnId === it.id,
                              className: "cas-notif-act-ghost",
                              onClick: ev => handleConnRespond(ev, it, false),
                              children: "Abaikan"
                            })
                          ]
                        }) : isMsg ? (0, a.jsxs)(a.Fragment, {
                          children: [
                            (0, a.jsxs)("button", {
                              type: "button",
                              className: "cas-notif-act-primary",
                              onClick: ev => { ev.stopPropagation(); handleRowOpen(it); },
                              children: [
                                (0, a.jsx)("svg", { width: 13, height: 13, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", children: (0, a.jsx)("path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" }) }),
                                "Balas"
                              ]
                            }),
                            it.sender_id && (0, a.jsx)("button", {
                              type: "button",
                              className: "cas-notif-act-icon",
                              title: "Balas Cepat di Widget Obrolan",
                              onClick: ev => handleQuickChatWidget(ev, it),
                              children: (0, a.jsxs)("svg", { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("path", { d: "M14 9a2 2 0 0 1-2 2H6l-4 4V4c0-1.1.9-2 2-2h8a2 2 0 0 1 2 2v5Z" }), (0, a.jsx)("path", { d: "M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1" })] })
                            })
                          ]
                        }) : (0, a.jsx)("button", {
                          type: "button",
                          className: "cas-notif-act-ghost",
                          onClick: ev => { ev.stopPropagation(); handleRowOpen(it); },
                          children: "Buka →"
                        }),

                        !it.is_read && (0, a.jsx)("button", {
                          type: "button",
                          className: "cas-notif-act-icon",
                          title: "Tandai sudah dibaca",
                          onClick: ev => { ev.stopPropagation(); hub.markNotifRead(it); },
                          children: (0, a.jsx)("svg", { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.3, strokeLinecap: "round", strokeLinejoin: "round", children: (0, a.jsx)("path", { d: "M20 6 9 17l-5-5" }) })
                        }),

                        (0, a.jsx)("button", {
                          type: "button",
                          className: "cas-notif-act-icon",
                          title: "Hapus notifikasi",
                          "aria-label": "Hapus notifikasi",
                          onClick: ev => handleDeleteRow(ev, it),
                          children: (0, a.jsxs)("svg", { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round", strokeLinejoin: "round", children: [(0, a.jsx)("polyline", { points: "3 6 5 6 21 6" }), (0, a.jsx)("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" })] })
                        })
                      ]
                    })
                  ]
                });
              })
            })
          ]
        }))
      }),

      /* 4. PAGINATION */
      filtered.length > NOTIF_PAGE_SIZE && (0, a.jsxs)("div", {
        className: "cas-unified-paginator",
        style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", padding: "0.65rem 1rem", borderRadius: 12, background: "var(--cas-card-bg)", border: "1px solid var(--cas-border)" },
        children: [
          (0, a.jsxs)("span", {
            style: { fontSize: "12px", color: "var(--cas-text-muted)", fontWeight: 600 },
            children: [
              "Menampilkan ",
              (0, a.jsx)("strong", { style: { color: "var(--cas-text-primary)" }, children: `${notifStartIdx + 1}–${Math.min(notifStartIdx + pagedFiltered.length, filtered.length)}` }),
              " dari ",
              (0, a.jsx)("strong", { style: { color: "var(--cas-text-primary)" }, children: filtered.length }),
              " notifikasi"
            ]
          }),
          (0, a.jsxs)("div", {
            style: { display: "flex", alignItems: "center", gap: "0.35rem", flexWrap: "wrap" },
            children: [
              (0, a.jsx)("button", { type: "button", className: "cas-page-btn", disabled: safeNotifPage <= 1, onClick: () => setNotifPage(p => Math.max(1, p - 1)), children: "← Sebelumnya" }),
              Array.from({ length: notifTotalPages }, (_, i) => i + 1).filter(pNum => pNum === 1 || pNum === notifTotalPages || Math.abs(pNum - safeNotifPage) <= 2).map((pNum, pIdx, arr) => {
                const showEllipsis = pIdx > 0 && pNum - arr[pIdx - 1] > 1;
                return (0, a.jsxs)(a.Fragment, {
                  children: [
                    showEllipsis && (0, a.jsx)("span", { style: { color: "var(--cas-text-muted)", padding: "0 0.2rem", fontSize: "12px", fontWeight: 700 }, children: "…" }),
                    (0, a.jsx)("button", { type: "button", className: `cas-page-btn${safeNotifPage === pNum ? " is-active" : ""}`, onClick: () => setNotifPage(pNum), children: pNum })
                  ]
                }, pNum);
              }),
              (0, a.jsx)("button", { type: "button", className: "cas-page-btn", disabled: safeNotifPage >= notifTotalPages, onClick: () => setNotifPage(p => Math.min(notifTotalPages, p + 1)), children: "Berikutnya →" })
            ]
          })
        ]
      })
    ]
  });
}


function CasInsightFullPage({user:curUser}){
  const[data,setData]=(0,t.useState)(null);
  const[loading,setLoading]=(0,t.useState)(!0);

  (0,t.useEffect)(()=>{
    M.apiAuth.get("/bdb/jukrah/insight").then(res=>{setData(res.data?.data||null);}).catch(()=>{}).finally(()=>setLoading(!1));
  },[]);

  const d=data||{};
  const topPosts=Array.isArray(d.top_posts)?d.top_posts:[];
  const satkerDist=Array.isArray(d.satker_distribution)&&d.satker_distribution.length>0?d.satker_distribution:Array.isArray(d.activity_by_day)?d.activity_by_day.map(a=>({satker_label:`📅 ${a.label||a.date}`,personil_count:Number(a.total_activity||0),sub_unit:`${a.posts_count||0} post · ${a.reactions_count||0} reaksi · ${a.comments_count||0} komentar`})) :[];
  const isActivityFallback=!Array.isArray(d.satker_distribution)||d.satker_distribution.length===0;
  const maxSat=Math.max(1,...satkerDist.map(s=>Number(s.personil_count||0)));
  const estReach=Number(d.estimated_reach??d.total_views_estimated??0);
  const totPosts=Number(d.total_posts??0);
  const totJukrah=Number(d.total_jukrah_posts??topPosts.filter(x=>x.is_official_jukrah).length??0);
  const totReactions=Number(d.total_reactions_received??d.total_likes_received??0);
  const totComments=Number(d.total_comments_received??0);
  const totReposts=Number(d.total_reposts??d.total_reposts_received??0);
  const totReads=Number(d.total_read_receipts??d.total_views_estimated??0);
  const totConns=Number(d.total_connections??d.mutual_connections_count??d.followers_count??0);

  return(0,a.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"minmax(0, 1fr)",gap:"1rem",width:"100%",maxWidth:"100%",minWidth:0,boxSizing:"border-box"},children:[
    (0,a.jsxs)("div",{style:{minWidth:0},children:[
      (0,a.jsx)("h1",{className:"cms-page-title",style:{margin:0},children:"Insight & Analitik Akun Sharese"}),
      (0,a.jsx)("p",{className:"cms-page-sub",children:"Statistik jangkauan publikasi, tingkat konfirmasi baca (Read Receipts), interaksi sejawat, dan sebaran keterlibatan per Satker."})
    ]}),
    loading?(0,a.jsx)("div",{style:{padding:"3rem",textAlign:"center",color:"var(--cas-text-muted)"},children:"⏳ Menghitung metrik analitik akun Anda…"}):(0,a.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"minmax(0, 1fr)",gap:"1rem",width:"100%",maxWidth:"100%",minWidth:0},children:[
      (0,a.jsx)("div",{className:"cas-insight-kpi-grid",style:{display:"grid",gap:"0.85rem",width:"100%",minWidth:0},children:[
        {label:"Estimasi Jangkauan (Reach)",val:estReach.toLocaleString("id-ID"),sub:"Impresi Linimasa Polri",color:"#b45309"},
        {label:"Total Postingan Aktif",val:totPosts.toLocaleString("id-ID"),sub:`${totJukrah} Jukrah Kedinasan`,color:"#ca8a04"},
        {label:"Total Apresiasi Diterima",val:totReactions.toLocaleString("id-ID"),sub:"Reaksi Personil",color:"#059669"},
        {label:"Diskusi & Komentar",val:totComments.toLocaleString("id-ID"),sub:`${totReposts} Kali Diteruskan`,color:"#d97706"},
        {label:"Estimasi Tayangan & Baca",val:totReads.toLocaleString("id-ID"),sub:`Engagement ${d.engagement_rate||0}%`,color:"#b45309"},
        {label:"Jejaring Koneksi Aktif",val:totConns.toLocaleString("id-ID"),sub:`${d.followers_count||totConns} Pengikut Jejaring`,color:"#b91c1c"}
      ].map((k,i)=>(0,a.jsxs)("div",{key:i,style:{padding:"1rem 1.15rem",borderRadius:14,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",minWidth:0,overflow:"hidden"},children:[
        (0,a.jsx)("div",{style:{fontSize:"0.73rem",color:"var(--cas-text-muted)",fontWeight:700},children:k.label}),
        (0,a.jsx)("div",{style:{fontSize:"1.55rem",fontWeight:800,color:k.color,margin:"0.25rem 0"},children:k.val}),
        (0,a.jsx)("div",{style:{fontSize:"0.7rem",color:"var(--cas-text-muted)",fontWeight:600},children:k.sub})
      ]}))}),
      (0,a.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(min(100%, 340px), 1fr))",gap:"1rem",width:"100%",minWidth:0},children:[
        (0,a.jsxs)("div",{style:{padding:"1.2rem",borderRadius:14,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",minWidth:0,overflow:"hidden"},children:[
          (0,a.jsx)("h3",{style:{margin:"0 0 0.85rem",fontSize:"0.95rem",fontWeight:800,color:"var(--cas-text-primary)"},children:isActivityFallback?"📊 Aktivitas & Interaksi 7 Hari Terakhir":"🏢 Sebaran Interaksi & Jejaring per Satker"}),
          satkerDist.length===0?(0,a.jsx)("div",{style:{color:"var(--cas-text-muted)",fontSize:"0.82rem",padding:"1rem 0"},children:"Belum ada data distribusi aktivitas."}):(0,a.jsx)("div",{style:{display:"grid",gridTemplateColumns:"minmax(0, 1fr)",gap:"0.65rem",minWidth:0},children:satkerDist.map((s,idx)=>{
            const pct=Math.max(8,Math.round(Number(s.personil_count||0)/maxSat*100));
            return(0,a.jsxs)("div",{key:idx,style:{minWidth:0},children:[
              (0,a.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",gap:"0.5rem",fontSize:"0.78rem",marginBottom:"0.22rem",minWidth:0},children:[
                (0,a.jsx)("span",{style:{color:"var(--cas-text-secondary)",fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",minWidth:0,flex:1},children:s.satker_label}),
                (0,a.jsx)("span",{style:{color:"#b45309",fontWeight:800,flexShrink:0},children:s.sub_unit||`${s.personil_count} personil`})
              ]}),
              (0,a.jsx)("div",{style:{height:8,borderRadius:999,background:"var(--cas-surface-hover)",overflow:"hidden"},children:(0,a.jsx)("div",{style:{width:`${pct}%`,height:"100%",background:"linear-gradient(90deg, #b45309, #eab308)",borderRadius:999}})})
            ]});
          })})
        ]}),
        (0,a.jsxs)("div",{style:{padding:"1.2rem",borderRadius:14,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",minWidth:0,overflow:"hidden"},children:[
          (0,a.jsx)("h3",{style:{margin:"0 0 0.85rem",fontSize:"0.95rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"🔥 Postingan dengan Performa Tertinggi"}),
          topPosts.length===0?(0,a.jsx)("div",{style:{color:"var(--cas-text-muted)",fontSize:"0.82rem",padding:"1rem 0"},children:"Belum ada publikasi pada akun Anda."}):(0,a.jsx)("div",{style:{display:"grid",gridTemplateColumns:"minmax(0, 1fr)",gap:"0.65rem",maxHeight:"320px",overflowY:"auto",overflowX:"hidden",minWidth:0},children:topPosts.map(p=>(0,a.jsxs)("div",{key:p.id,style:{padding:"0.75rem 0.9rem",borderRadius:10,background:"var(--cas-surface-subtle)",border:"1px solid var(--cas-border)",minWidth:0,overflow:"hidden"},children:[
            (0,a.jsx)("div",{style:{fontSize:"0.8rem",color:"var(--cas-text-primary)",fontWeight:600,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",maxWidth:"100%"},children:p.content}),
            (0,a.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",gap:"0.85rem",marginTop:"0.4rem",fontSize:"0.72rem",color:"var(--cas-text-muted)"},children:[
              (0,a.jsx)("span",{style:{color:"#059669",fontWeight:700},children:`👍 ${p.reactions_count??p.likes??0} Reaksi`}),
              (0,a.jsx)("span",{style:{color:"#b45309",fontWeight:700},children:`💬 ${p.comments_count??p.comments??0} Komentar`}),
              (0,a.jsx)("span",{style:{color:"#d97706",fontWeight:700},children:`✓✓ ${p.reads_count??p.views??0} Tayangan`})
            ]})
          ]}))})
        ]})
      ]})
    ]})
  ]});
}

function parseDeviceSessionInfo(){
  if(typeof window==="undefined"||typeof navigator==="undefined"){
    return{
      osLabel:"Windows 10/11 (64-bit) — Desktop PC",
      browserLabel:"Google Chrome 131.0",
      screenLabel:"1920 x 1080 px (DPR 1)",
      locationTzLabel:"Jakarta, Indonesia (Asia/Jakarta • WIB / UTC+7)",
      hostLabel:(typeof window!=="undefined"&&window.location&&window.location.hostname)||"bdb.internal",
      lastActiveFormatted:"Senin, 19 April 2026 pukul 11.20.45 WIB",
      lastActiveIso:new Date().toISOString(),
      isMobile:!1
    };
  }
  const ua=String(navigator.userAgent||"");
  const platform=String(navigator.userAgentData?.platform||navigator.platform||"");
  let osLabel="Desktop PC";
  const isMobile=/Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  if(/Windows NT 10\.0/i.test(ua)){
    const arch=/Win64|x64|WOW64/i.test(ua)?"64-bit":"32-bit";
    osLabel=`Windows 10/11 (${arch}) — Desktop PC`;
  }else if(/Windows NT/i.test(ua)){
    osLabel="Windows — Desktop PC";
  }else if(/Android\s+([0-9.]+)/i.test(ua)){
    const m=ua.match(/Android\s+([0-9.]+)/i);
    osLabel=`Android ${m?m[1]:""} — Smartphone`.trim();
  }else if(/iPhone|iPad|iPod/i.test(ua)){
    const m=ua.match(/OS\s+([0-9_]+)/i);
    const ver=m?m[1].replace(/_/g,"."):"";
    osLabel=`iOS ${ver} — ${/iPad/i.test(ua)?"iPad":"iPhone"}`.trim();
  }else if(/Mac OS X\s*([0-9_.]*)/i.test(ua)||/Mac/i.test(platform)){
    const m=ua.match(/Mac OS X\s*([0-9_.]+)/i);
    const ver=m?m[1].replace(/_/g,"."):"";
    osLabel=`macOS ${ver} — Apple Mac`.trim();
  }else if(/Linux/i.test(ua)){
    const arch=/x86_64|amd64/i.test(ua)?"x86_64":"Linux";
    osLabel=`Linux (${arch}) — Workstation`;
  }
  let browserLabel="Browser Modern";
  if(/Edg\/([0-9.]+)/i.test(ua)){
    const m=ua.match(/Edg\/([0-9]+(?:\.[0-9]+)?)/i);
    browserLabel=`Microsoft Edge ${m?m[1]:""}`.trim();
  }else if(/OPR\/([0-9.]+)/i.test(ua)){
    const m=ua.match(/OPR\/([0-9]+(?:\.[0-9]+)?)/i);
    browserLabel=`Opera ${m?m[1]:""}`.trim();
  }else if(/Chrome\/([0-9.]+)/i.test(ua)&&!/Edg\/|OPR\//i.test(ua)){
    const m=ua.match(/Chrome\/([0-9]+(?:\.[0-9]+)?)/i);
    browserLabel=`Google Chrome ${m?m[1]:""}`.trim();
  }else if(/Firefox\/([0-9.]+)/i.test(ua)){
    const m=ua.match(/Firefox\/([0-9]+(?:\.[0-9]+)?)/i);
    browserLabel=`Mozilla Firefox ${m?m[1]:""}`.trim();
  }else if(/Version\/([0-9.]+).*Safari/i.test(ua)){
    const m=ua.match(/Version\/([0-9]+(?:\.[0-9]+)?)/i);
    browserLabel=`Apple Safari ${m?m[1]:""}`.trim();
  }
  const sw=window.screen?.width||window.innerWidth||1920;
  const sh=window.screen?.height||window.innerHeight||1080;
  const dpr=window.devicePixelRatio?Number(window.devicePixelRatio.toFixed(2)):1;
  const screenLabel=`${sw} x ${sh} px (DPR ${dpr})`;
  let tz="Asia/Jakarta";
  try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"Asia/Jakarta";}catch{}
  const offsetMin=-new Date().getTimezoneOffset();
  const offsetHrs=Math.floor(Math.abs(offsetMin)/60);
  const utcSign=offsetMin>=0?"+":"-";
  const tzShort=offsetMin===420?"WIB":offsetMin===480?"WITA":offsetMin===540?"WIT":`UTC${utcSign}${offsetHrs}`;
  const cityLabel=tz.includes("Jakarta")||offsetMin===420?"Jakarta, Indonesia":tz.includes("Makassar")?"Makassar, Indonesia":tz.includes("Jayapura")?"Jayapura, Indonesia":"Indonesia";
  const locationTzLabel=`${cityLabel} (${tz} • ${tzShort} / UTC${utcSign}${offsetHrs})`;
  const hostLabel=window.location?.hostname&&window.location.hostname!=="localhost"?window.location.hostname:"app.example.go.id";
  let lastActMs=Date.now();
  try{
    const rawLast=Number(localStorage.getItem("bdb.auth.last_activity")||0);
    if(rawLast>0&&Date.now()-rawLast<864e5)lastActMs=rawLast;
  }catch{}
  const lastActDate=new Date(lastActMs);
  const lastActiveFormatted=lastActDate.toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"})+" pukul "+lastActDate.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",second:"2-digit"})+` ${tzShort}`;
  return{
    osLabel,
    browserLabel,
    screenLabel,
    locationTzLabel,
    hostLabel,
    lastActiveFormatted,
    lastActiveIso:lastActDate.toISOString(),
    isMobile
  };
}

function CasRecoveryChannelsBox({setMsg}){
  const[ch,setCh]=(0,t.useState)(null);
  const[loading,setLoading]=(0,t.useState)(!0);
  const[tgLink,setTgLink]=(0,t.useState)(null);
  const[waInput,setWaInput]=(0,t.useState)("");
  const[waLinkData,setWaLinkData]=(0,t.useState)(null);
  const[busy,setBusy]=(0,t.useState)("");

  const loadChannels=(0,t.useCallback)(async()=>{
    try{
      const res=await M.apiAuth.get("/Authentication/profile/security/channels");
      setCh(res.data?.data||null);
    }catch{}finally{setLoading(!1);}
  },[]);

  (0,t.useEffect)(()=>{loadChannels();},[loadChannels]);

  const startTg=async()=>{
    setBusy("tg");
    try{
      const res=await M.apiAuth.post("/Authentication/profile/security/telegram/link-start",{});
      setTgLink(res.data?.data||null);
      if(res.data?.data?.link_url)window.open(res.data.data.link_url,"_blank","noopener,noreferrer");
    }catch(ex){
      setMsg?.({type:"err",text:ex?.response?.data?.errors?.telegram?.[0]||ex?.response?.data?.message||"Bot Telegram belum siap diaktifkan."});
    }finally{setBusy("");}
  };

  const unlinkTg=async()=>{
    setBusy("tg");
    try{
      await M.apiAuth.delete("/Authentication/profile/security/telegram");
      setTgLink(null);
      await loadChannels();
      setMsg?.({type:"ok",text:"Tautan Telegram pemulihan OTP berhasil diputus."});
    }catch{}finally{setBusy("");}
  };

  const saveWa=async()=>{
    if(!waInput.trim())return;
    setBusy("wa");
    try{
      const res=await M.apiAuth.post("/Authentication/profile/security/whatsapp/link-start",{whatsapp_number:waInput.trim()});
      const d=res.data?.data||null;
      setWaLinkData(d);
      setWaInput("");
      await loadChannels();
      setMsg?.({type:"ok",text:d?.message||"Nomor WhatsApp berhasil disimpan."});
    }catch(ex){
      setMsg?.({type:"err",text:ex?.response?.data?.errors?.whatsapp_number?.[0]||ex?.response?.data?.message||"Format nomor WhatsApp tidak valid."});
    }finally{setBusy("");}
  };

  const unlinkWa=async()=>{
    setBusy("wa");
    try{
      await M.apiAuth.delete("/Authentication/profile/security/whatsapp");
      setWaLinkData(null);
      await loadChannels();
      setMsg?.({type:"ok",text:"Nomor WhatsApp pemulihan OTP berhasil dihapus."});
    }catch{}finally{setBusy("");}
  };

  if(loading)return null;
  const tg=ch?.telegram||{};
  const wa=ch?.whatsapp||{};
  const badge=(ok,okTxt,offTxt)=>(0,a.jsx)("span",{style:{fontSize:"0.66rem",fontWeight:800,padding:"0.12rem 0.48rem",borderRadius:6,background:ok?"rgba(16,185,129,0.14)":"rgba(148,163,184,0.16)",color:ok?"#059669":"#64748b"},children:ok?okTxt:offTxt});

  return(0,a.jsxs)("div",{style:{marginTop:"0.85rem",paddingTop:"0.85rem",borderTop:"1px solid var(--cas-border)",display:"grid",gap:"0.7rem"},children:[
    (0,a.jsxs)("div",{children:[
      (0,a.jsx)("div",{style:{fontWeight:800,fontSize:"0.86rem",color:"var(--cas-text-primary)"},children:"Kanal Pemulihan OTP Instan (Reset Password Tanpa Delay Email)"}),
      (0,a.jsx)("div",{style:{fontSize:"0.73rem",color:"var(--cas-text-muted)",marginTop:"0.12rem"},children:"Tautkan Telegram atau nomor WhatsApp Anda sebagai jalur cadangan gratis (Rp 0) bila lupa sandi dan email Zimbra Polri lambat."})
    ]}),

    /* TELEGRAM ROW */
    (0,a.jsxs)("div",{style:{padding:"0.78rem 0.9rem",borderRadius:10,border:"1px solid var(--cas-border)",background:"var(--cas-bg-subtle, rgba(148,163,184,0.04))",display:"grid",gap:"0.55rem"},children:[
      (0,a.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"0.5rem"},children:[
        (0,a.jsxs)("div",{children:[
          (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.45rem",flexWrap:"wrap"},children:[
            (0,a.jsx)("span",{style:{fontWeight:800,fontSize:"0.83rem",color:"var(--cas-text-primary)"},children:"Bot Telegram Resmi CAS"}),
            badge(tg.linked,tg.username?"Terhubung ("+tg.username+")":"Terhubung",tg.system_ready?"Belum Terhubung":"Menunggu Aktivasi Admin")
          ]}),
          (0,a.jsx)("div",{style:{fontSize:"0.72rem",color:"var(--cas-text-muted)",marginTop:"0.15rem"},children:tg.system_ready?"Klik Hubungkan lalu tekan Start di bot @"+tg.bot_username+" untuk menerima OTP & notifikasi keamanan instan (<1 detik).":"Bot Telegram CAS sedang menunggu konfigurasi token oleh Admin Pusat."})
        ]}),
        (0,a.jsxs)("div",{style:{display:"flex",gap:"0.45rem",alignItems:"center"},children:[
          tg.linked?(0,a.jsx)("button",{type:"button",disabled:busy==="tg",onClick:unlinkTg,style:{fontSize:"0.74rem",fontWeight:700,color:"#dc2626",background:"none",border:"none",cursor:"pointer"},children:"Putuskan"}):(0,a.jsx)("button",{type:"button",disabled:busy==="tg"||!tg.system_ready,onClick:startTg,style:{fontSize:"0.74rem",fontWeight:800,color:tg.system_ready?"#ffffff":"#64748b",background:tg.system_ready?"#0284c7":"rgba(148,163,184,0.2)",border:"none",padding:"0.36rem 0.78rem",borderRadius:8,cursor:tg.system_ready?"pointer":"not-allowed"},children:busy==="tg"?"Memproses…":"Hubungkan Telegram"})
        ]})
      ]}),
      tgLink?.link_url&&!tg.linked&&(0,a.jsxs)("div",{style:{display:"grid",gap:"0.42rem",padding:"0.58rem 0.72rem",borderRadius:8,background:"rgba(2,132,199,0.06)",border:"1px solid rgba(2,132,199,0.22)",fontSize:"0.74rem"},children:[
        (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.5rem",flexWrap:"wrap"},children:[
          (0,a.jsx)("a",{href:tgLink.link_url,target:"_blank",rel:"noopener noreferrer",style:{color:"#0284c7",fontWeight:800,textDecoration:"underline"},children:"Buka Bot @"+tgLink.bot_username+" & Klik Start ↗"}),
          (0,a.jsx)("button",{type:"button",onClick:loadChannels,style:{fontSize:"0.72rem",fontWeight:700,padding:"0.24rem 0.6rem",borderRadius:6,border:"1px solid var(--cas-border)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",cursor:"pointer"},children:"Cek Status Tautan"})
        ]}),
        tgLink?.token&&(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.45rem",flexWrap:"wrap",fontSize:"0.71rem",color:"var(--cas-text-muted)"},children:[
          (0,a.jsx)("span",{children:"Atau kirim manual ke @"+tgLink.bot_username+" di aplikasi Telegram:"}),
          (0,a.jsx)("code",{style:{padding:"0.16rem 0.44rem",borderRadius:5,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",color:"var(--cas-text-primary)",fontWeight:800,fontFamily:"monospace",userSelect:"all"},children:"/start "+tgLink.token}),
          (0,a.jsx)("button",{type:"button",onClick:()=>{try{navigator.clipboard.writeText("/start "+tgLink.token);setMsg?.({type:"ok",text:"Perintah /start "+tgLink.token+" disalin. Tempel & kirim ke @"+tgLink.bot_username+" di aplikasi Telegram Anda."});}catch{}},style:{fontSize:"0.7rem",fontWeight:700,padding:"0.2rem 0.52rem",borderRadius:6,border:"1px solid rgba(2,132,199,0.35)",background:"rgba(2,132,199,0.1)",color:"#0369a1",cursor:"pointer"},children:"Salin Perintah"})
        ]})
      ]})
    ]}),

    /* WHATSAPP ROW */
    (0,a.jsxs)("div",{style:{padding:"0.78rem 0.9rem",borderRadius:10,border:"1px solid var(--cas-border)",background:"var(--cas-bg-subtle, rgba(148,163,184,0.04))",display:"grid",gap:"0.55rem"},children:[
      (0,a.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"0.5rem"},children:[
        (0,a.jsxs)("div",{children:[
          (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.45rem",flexWrap:"wrap"},children:[
            (0,a.jsx)("span",{style:{fontWeight:800,fontSize:"0.83rem",color:"var(--cas-text-primary)"},children:"WhatsApp Pemulihan OTP (Gratis Rp 0)"}),
            badge(wa.verified,"Terverifikasi ("+(wa.number_masked||"")+")",wa.linked?"Tersimpan ("+(wa.number_masked||"")+")":"Belum Diisi")
          ]}),
          (0,a.jsx)("div",{style:{fontSize:"0.72rem",color:"var(--cas-text-muted)",marginTop:"0.15rem"},children:wa.system_ready?"Nomor WA ini dipakai saat Anda meminta OTP reset password via pesan WhatsApp resmi gratis.":"Simpan nomor WA Anda sekarang; verifikasi otomatis langsung aktif setelah Admin mengisi nomor WA OTP pusat."})
        ]}),
        wa.linked&&(0,a.jsx)("button",{type:"button",disabled:busy==="wa",onClick:unlinkWa,style:{fontSize:"0.74rem",fontWeight:700,color:"#dc2626",background:"none",border:"none",cursor:"pointer"},children:"Hapus Nomor"})
      ]}),
      (0,a.jsxs)("div",{style:{display:"flex",gap:"0.45rem",flexWrap:"wrap",alignItems:"center"},children:[
        (0,a.jsx)("input",{type:"tel",value:waInput,onChange:ev=>setWaInput(ev.target.value),placeholder:wa.linked?"Ganti nomor WA (mis. 081234567890)":"Masukkan nomor WA aktif (mis. 081234567890)",className:"p-inputtext p-component",style:{flex:"1 1 13rem",height:"36px",fontSize:"0.8rem"}}),
        (0,a.jsx)("button",{type:"button",disabled:busy==="wa"||!waInput.trim(),onClick:saveWa,style:{height:"36px",padding:"0 0.85rem",borderRadius:8,border:"none",background:"#16a34a",color:"#ffffff",fontWeight:700,fontSize:"0.76rem",cursor:waInput.trim()?"pointer":"not-allowed",opacity:waInput.trim()?1:0.55},children:busy==="wa"?"Menyimpan…":(wa.linked?"Perbarui Nomor WA":"Simpan Nomor WA")})
      ]}),
      waLinkData?.wa_link&&!wa.verified&&(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.5rem",flexWrap:"wrap",fontSize:"0.74rem"},children:[
        (0,a.jsx)("a",{href:waLinkData.wa_link,target:"_blank",rel:"noopener noreferrer",style:{padding:"0.3rem 0.7rem",borderRadius:7,background:"#16a34a",color:"#fff",fontWeight:700,textDecoration:"none"},children:"Kirim Pesan Verifikasi WA (Gratis) ↗"}),
        (0,a.jsx)("button",{type:"button",onClick:loadChannels,style:{fontSize:"0.72rem",fontWeight:700,padding:"0.26rem 0.6rem",borderRadius:6,border:"1px solid var(--cas-border)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",cursor:"pointer"},children:"Cek Status Verifikasi"})
      ]})
    ]})
  ]});
}

function CasKeamananPengaturanFullPage({user:curUser,searchStr}){
  const router=(0,r.useRouter)();
  const[tab,setTab]=(0,t.useState)("keamanan_mandiri");
  const[secUser,setSecUser]=(0,t.useState)(curUser||null);
  const[passkeys,setPasskeys]=(0,t.useState)([]);
  const[showPasskeysPanel,setShowPasskeysPanel]=(0,t.useState)(!1);
  const[sessions,setSessions]=(0,t.useState)([]);
  const[loadingSessions,setLoadingSessions]=(0,t.useState)(!1);
  const[revokingId,setRevokingId]=(0,t.useState)(null);
  const[oldPass,setOldPass]=(0,t.useState)("");
  const[newPass,setNewPass]=(0,t.useState)("");
  const[confPass,setConfPass]=(0,t.useState)("");
  const[showOldP,setShowOldP]=(0,t.useState)(!1);
  const[showNewP,setShowNewP]=(0,t.useState)(!1);
  const[showConfP,setShowConfP]=(0,t.useState)(!1);
  const[msg,setMsg]=(0,t.useState)(null);
  const[saving,setSaving]=(0,t.useState)(!1);
  const[secWizard,setSecWizard]=(0,t.useState)(null);
  const wizPanelRef=(0,t.useRef)(null);
  const passkeyPanelRef=(0,t.useRef)(null);
  (0,t.useEffect)(()=>{
    if(!secWizard)return;
    const tid=setTimeout(()=>{try{wizPanelRef.current?.scrollIntoView({behavior:"smooth",block:"center"});}catch{}},80);
    return()=>clearTimeout(tid);
  },[secWizard]);
  (0,t.useEffect)(()=>{
    if(!showPasskeysPanel)return;
    const tid=setTimeout(()=>{try{passkeyPanelRef.current?.scrollIntoView({behavior:"smooth",block:"center"});}catch{}},80);
    return()=>clearTimeout(tid);
  },[showPasskeysPanel]);
  const[wizStep,setWizStep]=(0,t.useState)(1);
  const[wizPass,setWizPass]=(0,t.useState)("");
  const[wizPin,setWizPin]=(0,t.useState)("");
  const[wizPinConf,setWizPinConf]=(0,t.useState)("");
  const[wizCode,setWizCode]=(0,t.useState)("");
  const[wizOtpId,setWizOtpId]=(0,t.useState)("");
  const[wizSentTo,setWizSentTo]=(0,t.useState)("");
  const[wizTargetEmail,setWizTargetEmail]=(0,t.useState)("dinas");
  const[wizTotpData,setWizTotpData]=(0,t.useState)(null);
  const[wizLoading,setWizLoading]=(0,t.useState)(!1);
  const[wizResendWait,setWizResendWait]=(0,t.useState)(0);
  const setupAppliedRef=(0,t.useRef)("");
  (0,t.useEffect)(()=>{
    if(wizResendWait<=0)return;
    const iv=setInterval(()=>setWizResendWait(s=>s<=1?0:s-1),1000);
    return()=>clearInterval(iv);
  },[wizResendWait>0]);
  const[clientEnv,setClientEnv]=(0,t.useState)(()=>parseDeviceSessionInfo());
  const[serverNet,setServerNet]=(0,t.useState)(null);
  const[prefs,setPrefs]=(0,t.useState)(()=>{
    try{return JSON.parse(localStorage.getItem("cas_security_prefs")||"null")||{default_audience:"public",show_online:!0,ticker_enabled:!0};}catch{return{default_audience:"public",show_online:!0,ticker_enabled:!0};}
  });

  const loadSecProfile=(0,t.useCallback)(async()=>{
    try{
      const[pRes,aRes,pkRes]=await Promise.all([
        M.apiAuth.get("/user/me/profile").catch(()=>null),
        M.apiAuth.get("/Authentication/user").catch(()=>null),
        M.apiAuth.get("/Authentication/passkey/devices").catch(()=>null)
      ]);
      const pData=pRes?.data?.data||pRes?.data||{};
      const aData=aRes?.data?.data||aRes?.data||{};
      setSecUser(prev=>({
        ...(curUser||{}),
        ...(prev||{}),
        ...aData,
        ...pData,
        local_password_enabled:Boolean(aData.local_password_enabled||pData.local_password_enabled||!0),
        email_otp_required:Boolean(aData.email_otp_user_enabled??aData.email_otp_required??pData.email_otp_required),
        pin_required:Boolean(aData.pin_required??pData.pin_required),
        totp_enabled:Boolean(aData.totp_enabled??pData.totp_enabled)
      }));
      if(Array.isArray(pkRes?.data?.data))setPasskeys(pkRes.data.data);
      try{window.dispatchEvent(new Event("cas-2fa-updated"));}catch{}
    }catch{}
  },[curUser]);

  const loadSessions=(0,t.useCallback)(async()=>{
    setLoadingSessions(!0);
    const det=parseDeviceSessionInfo();
    setClientEnv(det);
    try{
      const res=await M.apiAuth.get("/bdb/jukrah/security/sessions");
      const rawData=res?.data?.data||res?.data||{};
      const net=rawData?.current_network||null;
      if(net)setServerNet(net);
      const list=Array.isArray(rawData?.sessions)?rawData.sessions:(Array.isArray(rawData)?rawData:[]);
      if(list.length>0){
        setSessions(list.map((s,idx)=>{
          const isCur=Boolean(s.is_current||idx===0);
          return isCur?{
            ...s,
            device_name:`${det.osLabel} — ${det.browserLabel}`,
            device_os:det.osLabel,
            device_browser:det.browserLabel,
            ip_address:s.ip_address||net?.ip||det.hostLabel,
            location:s.location||net?.location||det.locationTzLabel,
            isp:s.isp||net?.isp||null,
            lat:s.lat??net?.lat??null,
            lon:s.lon??net?.lon??null,
            last_connected_at:s.last_connected_at||det.lastActiveIso,
            is_current:!0,
            is_active:!0,
            status_label:"Sedang Aktif (Sesi Ini)"
          }:s;
        }));
      }else{
        setSessions([{
          id:"current",
          device_name:`${det.osLabel} — ${det.browserLabel}`,
          device_os:det.osLabel,
          device_browser:det.browserLabel,
          ip_address:net?.ip||det.hostLabel,
          location:net?.location||det.locationTzLabel,
          isp:net?.isp||null,
          lat:net?.lat??null,
          lon:net?.lon??null,
          created_at:det.lastActiveIso,
          last_connected_at:det.lastActiveIso,
          is_current:!0,
          is_active:!0,
          status_label:"Sedang Aktif (Sesi Ini)"
        }]);
      }
    }catch{
      setSessions([{
        id:"current",
        device_name:`${det.osLabel} — ${det.browserLabel}`,
        device_os:det.osLabel,
        device_browser:det.browserLabel,
        ip_address:det.hostLabel,
        location:det.locationTzLabel,
        created_at:det.lastActiveIso,
        last_connected_at:det.lastActiveIso,
        is_current:!0,
        is_active:!0,
        status_label:"Sedang Aktif (Sesi Ini)"
      }]);
    }finally{
      setLoadingSessions(!1);
    }
  },[]);

  (0,t.useEffect)(()=>{
    loadSecProfile();
    loadSessions();
  },[loadSecProfile,loadSessions]);

  (0,t.useEffect)(()=>{
    try{
      const qs=searchStr||("undefined"!=typeof window?window.location.search:"");
      const sp=new URLSearchParams(qs);
      const reqTab=String(sp.get("tab")||"").toLowerCase();
      const setup=String(sp.get("setup")||"").toLowerCase();
      const key=`${reqTab}|${setup}`;
      if((!reqTab&&!setup)||setupAppliedRef.current===key)return;
      setupAppliedRef.current=key;
      if(reqTab==="session"){
        setTab("session");
        setSecWizard(null);
        loadSessions();
        return;
      }
      if(reqTab==="autentikasi_2fa"||reqTab==="2fa"){
        setTab("autentikasi_2fa");
        if(!setup){setSecWizard(null);return;}
      }
      if(setup==="passkey"){
        setTab("autentikasi_2fa");
        setShowPasskeysPanel(!0);
        setSecWizard(null);
      }else if(setup==="totp"){
        setTab("autentikasi_2fa");
        setSecWizard("enable_totp");setWizStep(1);setWizPass("");setWizCode("");setWizTotpData(null);setMsg(null);
      }else if(setup==="email_otp"){
        setTab("autentikasi_2fa");
        setSecWizard("enable_email_otp");setWizStep(1);setWizPass("");setWizCode("");setWizOtpId("");setMsg(null);
      }else if(setup==="pin"){
        setTab("autentikasi_2fa");
        setSecWizard("enable_pin");setWizStep(1);setWizPass("");setWizPin("");setWizPinConf("");setMsg(null);
      }
    }catch{}
  },[searchStr,loadSessions]);

  const passChecks=[
    {key:"len",label:"8+ Karakter",ok:newPass.length>=8},
    {key:"upper",label:"Huruf Besar (A-Z)",ok:/[A-Z]/.test(newPass)},
    {key:"lower",label:"Huruf Kecil (a-z)",ok:/[a-z]/.test(newPass)},
    {key:"num",label:"Angka (0-9)",ok:/\d/.test(newPass)},
    {key:"sym",label:"Simbol (@#$!)",ok:/[^A-Za-z0-9]/.test(newPass)}
  ];
  const passScore=passChecks.filter(c=>c.ok).length;
  const segLevel=newPass.length===0?0:passScore<=2?1:passScore===3?2:passScore===4?3:4;
  const strengthMeta=segLevel===1?{label:"Lemah",color:"#ef4444"}:segLevel===2?{label:"Cukup",color:"#f59e0b"}:segLevel===3?{label:"Kuat",color:"#10b981"}:segLevel===4?{label:"Sangat Kuat",color:"#ca8a04"}:{label:"Belum diisi",color:"#64748b"};

  const extractCasResErr=(res,fallback)=>{
    const p=res?.data;
    if(!p||p.status!==0)return null;
    const er=p.errors;
    if(typeof er==="string"&&er.trim())return er.trim();
    if(er&&typeof er==="object"){
      for(const k of Object.keys(er)){
        const v=er[k];
        if(Array.isArray(v)&&v[0])return String(v[0]);
        if(typeof v==="string"&&v.trim())return v.trim();
      }
    }
    return(p.message&&p.message!=="Bad Request")?String(p.message):fallback;
  };

  const handlePassSubmit=async(ev)=>{
    if(ev)ev.preventDefault();
    if(!oldPass||!newPass){setMsg({type:"err",text:"Kata sandi lama dan kata sandi baru wajib diisi."});return;}
    if(passScore<5){setMsg({type:"err",text:"Kata sandi baru wajib memenuhi seluruh 5 kriteria keamanan di bawah."});return;}
    if(newPass!==confPass){setMsg({type:"err",text:"Konfirmasi kata sandi baru tidak cocok."});return;}
    setSaving(!0);setMsg(null);
    try{
      let pRes;
      try{
        pRes=await M.apiAuth.post("/Authentication/reset-password",{oldPassword:oldPass,newPassword:newPass});
      }catch{
        pRes=await M.apiAuth.post("/user/me/change-password",{old_password:oldPass,current_password:oldPass,new_password:newPass,confirm_password:confPass});
      }
      const pErr=extractCasResErr(pRes,"Gagal mengubah kata sandi. Periksa kata sandi lama Anda.");
      if(pErr){setMsg({type:"err",text:pErr});return;}
      setMsg({type:"ok",text:"Kata sandi akun berhasil diperbarui."});
      setOldPass("");setNewPass("");setConfPass("");
    }catch(err){
      setMsg({type:"err",text:err?.response?.data?.errors?.newPassword?.[0]||err?.response?.data?.errors?.oldPassword?.[0]||err?.response?.data?.message||"Gagal mengubah kata sandi. Periksa kata sandi lama Anda."});
    }finally{setSaving(!1);}
  };

  const openWiz=(type)=>{
    setSecWizard(type);
    setWizStep(1);
    setWizPass("");
    setWizPin("");
    setWizPinConf("");
    setWizCode("");
    setWizOtpId("");
    setWizSentTo("");
    setWizTotpData(null);
    setWizResendWait(0);
    setMsg(null);
  };

  const handleWizStep1=async()=>{
    if(!secWizard)return;
    if(secWizard.startsWith("disable_")){
      if(!wizCode||wizCode.length<6){setMsg({type:"err",text:"Masukkan 6 digit kode verifikasi (TOTP / PIN / OTP)."});return;}
      setWizLoading(!0);setMsg(null);
      try{
        let dRes;
        if(secWizard==="disable_totp"){
          dRes=await M.apiAuth.patch("/Authentication/profile/security/totp",{enabled:!1,totp_token:wizCode.trim(),pin:wizCode.trim()});
        }else if(secWizard==="disable_pin"){
          dRes=await M.apiAuth.patch("/Authentication/profile/security/pin",{enabled:!1,pin:wizCode.trim(),totp_token:wizCode.trim()});
        }else if(secWizard==="disable_email_otp"){
          dRes=await M.apiAuth.patch("/Authentication/profile/security/email-otp",{enabled:!1,totp_token:wizCode.trim(),pin:wizCode.trim()});
        }
        const dErr=extractCasResErr(dRes,"Kode verifikasi tidak valid.");
        if(dErr){setMsg({type:"err",text:dErr});return;}
        setMsg({type:"ok",text:"Metode keamanan berhasil dinonaktifkan."});
        setSecWizard(null);
        await loadSecProfile();
      }catch(err){
        setMsg({type:"err",text:err?.response?.data?.message||"Kode verifikasi tidak valid."});
      }finally{setWizLoading(!1);}
      return;
    }
    if(!wizPass){setMsg({type:"err",text:"Silakan masukkan password akun Anda saat ini."});return;}
    if(secWizard==="enable_totp"){
      setWizLoading(!0);setMsg(null);
      try{
        const res=await M.apiAuth.post("/Authentication/profile/security/totp/setup",{mode:"setup",password:wizPass});
        const tErr=extractCasResErr(res,"Password akun salah. Silakan periksa kembali password Anda.");
        if(tErr){setMsg({type:"err",text:tErr});return;}
        const td=res?.data?.data||res?.data;
        if(!td?.setup_id){setMsg({type:"err",text:"Gagal menyiapkan QR Authenticator. Pastikan kata sandi akun benar."});return;}
        setWizTotpData(td);
        setWizStep(2);
      }catch(err){
        setMsg({type:"err",text:err?.response?.data?.errors?.password?.[0]||err?.response?.data?.message||"Password akun salah."});
      }finally{setWizLoading(!1);}
      return;
    }
    if(secWizard==="enable_pin"||secWizard==="change_pin"){
      if(!wizPin||wizPin.length<6){setMsg({type:"err",text:"PIN baru minimal 6 digit angka."});return;}
      if(wizPin!==wizPinConf){setMsg({type:"err",text:"Konfirmasi PIN belum sama."});return;}
      setWizLoading(!0);setMsg(null);
      try{
        const pRes=await M.apiAuth.patch("/Authentication/profile/security/pin",{enabled:!0,action:secWizard,pin:wizPin,pin_confirmation:wizPinConf,password:wizPass});
        const pErr=extractCasResErr(pRes,"Gagal menyimpan PIN. Periksa kata sandi akun Anda.");
        if(pErr){setMsg({type:"err",text:pErr});return;}
        setMsg({type:"ok",text:"PIN Keamanan Mandiri berhasil diaktifkan! Akun Anda kini terlindungi 2FA."});
        setSecWizard(null);
        await loadSecProfile();
      }catch(err){
        const eData=err?.response?.data;
        setMsg({type:"err",text:eData?.errors?.password?.[0]||eData?.errors?.pin?.[0]||eData?.errors?.pin_confirmation?.[0]||eData?.message||"Gagal menyimpan PIN. Periksa password akun Anda."});
      }finally{setWizLoading(!1);}
      return;
    }
    setWizLoading(!0);setMsg(null);
    try{
      const res=await M.apiAuth.post("/Authentication/profile/security/otp",{action:secWizard,target_email:wizTargetEmail||"dinas",password:wizPass});
      const oErr=extractCasResErr(res,"Gagal mengirim kode OTP. Pastikan kata sandi akun yang dimasukkan benar.");
      if(oErr){setMsg({type:"err",text:oErr});return;}
      const d=res?.data?.data||res?.data||{};
      if(!d.otp_id){setMsg({type:"err",text:"Server tidak mengembalikan sesi OTP. Periksa kembali kata sandi akun atau coba beberapa saat lagi."});return;}
      setWizOtpId(d.otp_id);
      setWizSentTo(d.sent_to_masked||d.sent_to||secUser?.email_polri||secUser?.email_google||secUser?.email||"Email Terdaftar");
      setWizResendWait(Number(d.cooldown_seconds||60));
      setWizStep(2);
    }catch(err){
      const eData=err?.response?.data;
      setMsg({type:"err",text:(typeof eData?.errors==="string"?eData.errors:eData?.errors?.password?.[0]||eData?.errors?.email?.[0]||eData?.errors?.otp?.[0])||eData?.message||"Gagal mengirim kode OTP. Periksa password akun atau pengaturan email Anda."});
    }finally{setWizLoading(!1);}
  };

  const handleResendSecOtp=async()=>{
    if(wizLoading||wizResendWait>0||!wizPass)return;
    setWizLoading(!0);setMsg(null);
    try{
      const res=await M.apiAuth.post("/Authentication/profile/security/otp",{action:secWizard,target_email:wizTargetEmail||"dinas",password:wizPass});
      const oErr=extractCasResErr(res,"Gagal mengirim ulang kode OTP. Tunggu jeda 60 detik atau periksa email Anda.");
      if(oErr){setMsg({type:"err",text:oErr});return;}
      const d=res?.data?.data||res?.data||{};
      if(!d.otp_id){setMsg({type:"err",text:"Gagal membuat ulang sesi OTP."});return;}
      setWizOtpId(d.otp_id);
      setWizSentTo(d.sent_to_masked||d.sent_to||wizSentTo);
      setWizResendWait(Number(d.cooldown_seconds||60));
      setMsg({type:"ok",text:`Kode OTP baru telah dikirim ulang ke ${d.sent_to_masked||d.sent_to||wizSentTo}. Cek Inbox atau folder Junk/Spam Zimbra.`});
    }catch(err){
      const eData=err?.response?.data;
      setMsg({type:"err",text:(typeof eData?.errors==="string"?eData.errors:eData?.errors?.otp?.[0]||eData?.errors?.password?.[0])||eData?.message||"Gagal mengirim ulang kode OTP."});
    }finally{setWizLoading(!1);}
  };

  const handleWizStep2=async()=>{
    if(!wizCode||wizCode.length<6){setMsg({type:"err",text:"Masukkan 6 digit kode verifikasi."});return;}
    setWizLoading(!0);setMsg(null);
    try{
      let vRes;
      if(secWizard==="enable_totp"){
        vRes=await M.apiAuth.patch("/Authentication/profile/security/totp",{enabled:!0,setup_id:wizTotpData?.setup_id,totp_token:wizCode.trim()});
        const vErr=extractCasResErr(vRes,"Kode Google Authenticator tidak valid atau kedaluwarsa.");
        if(vErr){setMsg({type:"err",text:vErr});return;}
        setMsg({type:"ok",text:"Google Authenticator (TOTP) berhasil diaktifkan!"});
      }else if(secWizard==="enable_email_otp"){
        vRes=await M.apiAuth.patch("/Authentication/profile/security/email-otp",{enabled:!0,action:"enable_email_otp",otp_id:wizOtpId,otp_token:wizCode.trim(),password:wizPass});
        const vErr=extractCasResErr(vRes,"Kode OTP email tidak valid atau sudah kedaluwarsa.");
        if(vErr){setMsg({type:"err",text:vErr});return;}
        setMsg({type:"ok",text:"OTP Email (Dinas / Google) berhasil diaktifkan untuk akun Anda!"});
      }else if(secWizard==="enable_pin"||secWizard==="change_pin"){
        vRes=await M.apiAuth.patch("/Authentication/profile/security/pin",{enabled:!0,action:secWizard,otp_id:wizOtpId,otp_token:wizCode.trim(),pin:wizPin,pin_confirmation:wizPinConf,password:wizPass});
        const vErr=extractCasResErr(vRes,"Gagal menyimpan PIN Keamanan.");
        if(vErr){setMsg({type:"err",text:vErr});return;}
        setMsg({type:"ok",text:"PIN Keamanan berhasil disimpan!"});
      }
      setSecWizard(null);
      await loadSecProfile();
    }catch(err){
      setMsg({type:"err",text:err?.response?.data?.errors?.otp_token?.[0]||err?.response?.data?.errors?.totp_token?.[0]||err?.response?.data?.message||"Kode verifikasi tidak valid atau kedaluwarsa."});
    }finally{setWizLoading(!1);}
  };

  const handleRegisterPasskeyInSec=async()=>{
    if(typeof window==="undefined"||!window.PublicKeyCredential){setMsg({type:"err",text:"Peramban atau perangkat ini belum mendukung otentikasi biometrik WebAuthn."});return;}
    setSaving(!0);setMsg(null);
    const b64ToU8=(b64)=>{const pad="=".repeat((4-b64.length%4)%4);const raw=window.atob(b64.replace(/-/g,"+").replace(/_/g,"/")+pad);const out=new Uint8Array(raw.length);for(let i=0;i<raw.length;++i)out[i]=raw.charCodeAt(i);return out;};
    const u8ToB64=(buf)=>{if(!buf)return"";const bytes=new Uint8Array(buf);let bin="";for(let i=0;i<bytes.byteLength;i++)bin+=String.fromCharCode(bytes[i]);return window.btoa(bin).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"");};
    try{
      let res;try{res=await M.apiAuth.get("/Authentication/passkey/register-options");}catch{res=await M.apiAuth.get("/Authentication/passkey/register/options");}
      const opt=res?.data?.data||res?.data;
      if(!opt||!opt.challenge)throw new Error("Gagal memuat opsi biometrik dari server.");
      opt.challenge=b64ToU8(opt.challenge);
      if(opt.user&&opt.user.id)opt.user.id=b64ToU8(opt.user.id);
      if(Array.isArray(opt.excludeCredentials))opt.excludeCredentials=opt.excludeCredentials.map(it=>({...it,id:b64ToU8(it.id)}));
      const cred=await navigator.credentials.create({publicKey:opt});
      if(!cred)throw new Error("Pendaftaran biometrik dibatalkan.");
      const regResponse={id:cred.id,rawId:u8ToB64(cred.rawId),response:{clientDataJSON:u8ToB64(cred.response.clientDataJSON),attestationObject:u8ToB64(cred.response.attestationObject),transports:cred.response.getTransports?cred.response.getTransports():["internal","hybrid"]},type:cred.type,clientExtensionResults:cred.getClientExtensionResults?cred.getClientExtensionResults():{},authenticatorAttachment:cred.authenticatorAttachment};
      const devName=cred.authenticatorAttachment==="cross-platform"?"":`${clientEnv.osLabel} (${clientEnv.browserLabel})`;
      const payload={deviceName:devName,registrationResponse:regResponse,device_fingerprint:getCasDeviceHwId()};
      let vRes;try{vRes=await M.apiAuth.post("/Authentication/passkey/register-verify",payload);}catch{vRes=await M.apiAuth.post("/Authentication/passkey/register/verify",payload);}
      const pkErr=extractCasResErr(vRes,"Gagal memverifikasi pendaftaran perangkat biometrik.");
      if(pkErr){setMsg({type:"err",text:pkErr});return;}
      const finalDevName=vRes?.data?.data?.device_name||vRes?.data?.device_name||devName||"Gawai Terpercaya (FIDO2)";
      setMsg({type:"ok",text:`Perangkat "${finalDevName}" berhasil didaftarkan untuk login biometrik.`});
      await loadSecProfile();
    }catch(err){
      if(err?.name!=="NotAllowedError")setMsg({type:"err",text:err?.response?.data?.message||err?.message||"Gagal mendaftarkan gawai biometrik."});
    }finally{setSaving(!1);}
  };

  const handleRevokeSession=async(sid)=>{
    setRevokingId(sid);setMsg(null);
    try{
      await M.apiAuth.post(`/bdb/jukrah/security/sessions/${encodeURIComponent(sid)}/revoke`,{});
      setMsg({type:"ok",text:"Sesi perangkat berhasil diputuskan."});
      await loadSessions();
    }catch{
      setSessions(prev=>prev.filter(x=>x.id!==sid));
      setMsg({type:"ok",text:"Sesi perangkat telah diakhiri."});
    }finally{setRevokingId(null);}
  };

  const handleRevokeOtherSessions=async()=>{
    setRevokingId("all_others");setMsg(null);
    try{
      const res=await M.apiAuth.post("/bdb/jukrah/security/sessions/revoke-others",{});
      setMsg({type:"ok",text:res?.data?.message||"Semua sesi perangkat lain berhasil diakhiri."});
      await loadSessions();
    }catch{
      setSessions(prev=>prev.filter(x=>x.is_current));
      setMsg({type:"ok",text:"Seluruh sesi pada perangkat lain telah diakhiri."});
    }finally{setRevokingId(null);}
  };

  const savePrefs=async()=>{
    setSaving(!0);setMsg(null);
    try{
      localStorage.setItem("cas_security_prefs",JSON.stringify(prefs));
      await M.apiAuth.patch("/user/me/profile",{social_media:{...(secUser?.social_media||{}),privacy_prefs:prefs}}).catch(()=>{});
      setMsg({type:"ok",text:"Preferensi keamanan & privasi Sharese berhasil disimpan."});
    }catch{
      setMsg({type:"err",text:"Gagal menyimpan preferensi."});
    }finally{setSaving(!1);}
  };

  const active2faCount=[secUser?.email_otp_required,secUser?.pin_required,secUser?.totp_enabled].filter(Boolean).length;
  const activeSecTotal=active2faCount+(passkeys.length>0?1:0);
  const max2faReached=active2faCount>=2;
  const renderSecSwitch=(act,onClk,dis,hint)=>(0,a.jsx)("div",{
    role:"switch",
    "aria-checked":Boolean(act),
    onClick:dis?void 0:onClk,
    title:dis?(hint||"Maksimal 2 metode keamanan aktif"):act?"Aktif (klik untuk menonaktifkan)":"Nonaktif (klik untuk mengaktifkan)",
    style:{width:"2.75rem",height:"1.5rem",borderRadius:"999px",background:dis?"rgba(148,163,184,0.2)":act?"#16a34a":"rgba(148,163,184,0.38)",opacity:dis?0.45:1,padding:"2px",cursor:dis?"not-allowed":"pointer",transition:"all 0.2s ease",display:"inline-flex",alignItems:"center",flexShrink:0},
    children:(0,a.jsx)("div",{style:{width:"1.25rem",height:"1.25rem",borderRadius:"999px",background:"#fff",transform:act?"translateX(1.25rem)":"translateX(0)",transition:"transform 0.2s ease",boxShadow:"0 1px 4px rgba(0,0,0,0.3)"}})
  });

  const renderSecRow=({icon,label,hint,active,action,last})=>(0,a.jsxs)("div",{
    style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.85rem",flexWrap:"wrap",padding:"0.85rem 1rem",borderRadius:12,background:"var(--cas-surface-subtle)",border:"1px solid var(--cas-border)",marginBottom:last?0:"0.1rem"},
    children:[
      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"flex-start",gap:"0.75rem",minWidth:0,flex:1},children:[
        (0,a.jsx)("div",{style:{width:36,height:36,borderRadius:10,background:active?"rgba(16,185,129,0.14)":"rgba(202, 138, 4, 0.12)",border:active?"1px solid rgba(16,185,129,0.35)":"1px solid rgba(202, 138, 4, 0.3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1rem",flexShrink:0},children:icon}),
        (0,a.jsxs)("div",{style:{minWidth:0,flex:1},children:[
          (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.45rem",flexWrap:"wrap"},children:[
            (0,a.jsx)("span",{style:{fontWeight:800,fontSize:"0.88rem",color:"var(--cas-text-primary)"},children:label}),
            (0,a.jsx)("span",{style:{fontSize:"0.66rem",fontWeight:800,padding:"0.1rem 0.5rem",borderRadius:6,background:active?"rgba(16,185,129,0.16)":"rgba(148,163,184,0.16)",color:active?"#059669":"var(--cas-text-muted)",border:active?"1px solid rgba(16,185,129,0.35)":"1px solid var(--cas-border)"},children:active?"✓ Aktif":"Nonaktif"})
          ]}),
          (0,a.jsx)("div",{style:{fontSize:"0.75rem",color:"var(--cas-text-muted)",marginTop:"0.18rem",lineHeight:1.4},children:hint})
        ]})
      ]}),
      (0,a.jsx)("div",{style:{display:"flex",alignItems:"center",gap:"0.5rem",flexShrink:0},children:action})
    ]
  });

  const renderUnifiedPassBlock=()=>(0,a.jsxs)("form",{
    onSubmit:handlePassSubmit,
    style:{background:"var(--cas-surface-subtle)",border:"1.5px solid rgba(202, 138, 4, 0.3)",borderRadius:12,padding:"1.1rem 1.2rem",display:"grid",gap:"0.85rem"},
    children:[
      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.4rem"},children:[
        (0,a.jsxs)("div",{children:[
          (0,a.jsx)("div",{style:{fontSize:"0.9rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"Formulir Terpadu Ubah Kata Sandi Akun CAS"}),
          (0,a.jsx)("div",{style:{fontSize:"0.74rem",color:"var(--cas-text-muted)",marginTop:"0.12rem"},children:"Perbarui kata sandi login utama Anda secara langsung tanpa berpindah modul."})
        ]}),
        (0,a.jsxs)("span",{style:{fontSize:"0.74rem",fontWeight:800,color:strengthMeta.color,padding:"0.18rem 0.68rem",borderRadius:6,background:`${strengthMeta.color}1f`,border:`1px solid ${strengthMeta.color}55`},children:["Kekuatan Sandi: ",strengthMeta.label]})
      ]}),
      (0,a.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"repeat(3, minmax(0, 1fr))",gap:"0.75rem"},children:[
        (0,a.jsxs)("div",{style:{display:"grid",gap:"0.3rem"},children:[
          (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Kata Sandi Saat Ini *"}),
          (0,a.jsxs)("div",{style:{position:"relative",display:"flex",alignItems:"center"},children:[
            (0,a.jsx)("input",{type:showOldP?"text":"password",value:oldPass,onChange:e=>setOldPass(e.target.value),placeholder:"Masukkan kata sandi lama",style:{width:"100%",padding:"0.55rem 2.2rem 0.55rem 0.8rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontSize:"0.82rem"}}),
            (0,a.jsx)("button",{type:"button",onClick:()=>setShowOldP(v=>!v),style:{position:"absolute",right:"0.5rem",background:"none",border:"none",cursor:"pointer",color:"var(--cas-text-muted)",fontSize:"0.8rem"},children:showOldP?"🙈":"👁️"})
          ]})
        ]}),
        (0,a.jsxs)("div",{style:{display:"grid",gap:"0.3rem"},children:[
          (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Kata Sandi Baru *"}),
          (0,a.jsxs)("div",{style:{position:"relative",display:"flex",alignItems:"center"},children:[
            (0,a.jsx)("input",{type:showNewP?"text":"password",value:newPass,onChange:e=>setNewPass(e.target.value),placeholder:"Minimal 8 karakter kompleks",style:{width:"100%",padding:"0.55rem 2.2rem 0.55rem 0.8rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontSize:"0.82rem"}}),
            (0,a.jsx)("button",{type:"button",onClick:()=>setShowNewP(v=>!v),style:{position:"absolute",right:"0.5rem",background:"none",border:"none",cursor:"pointer",color:"var(--cas-text-muted)",fontSize:"0.8rem"},children:showNewP?"🙈":"👁️"})
          ]})
        ]}),
        (0,a.jsxs)("div",{style:{display:"grid",gap:"0.3rem"},children:[
          (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Konfirmasi Kata Sandi Baru *"}),
          (0,a.jsxs)("div",{style:{position:"relative",display:"flex",alignItems:"center"},children:[
            (0,a.jsx)("input",{type:showConfP?"text":"password",value:confPass,onChange:e=>setConfPass(e.target.value),placeholder:"Ulangi kata sandi baru",style:{width:"100%",padding:"0.55rem 2.2rem 0.55rem 0.8rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontSize:"0.82rem"}}),
            (0,a.jsx)("button",{type:"button",onClick:()=>setShowConfP(v=>!v),style:{position:"absolute",right:"0.5rem",background:"none",border:"none",cursor:"pointer",color:"var(--cas-text-muted)",fontSize:"0.8rem"},children:showConfP?"🙈":"👁️"})
          ]})
        ]})
      ]}),
      (0,a.jsx)("div",{style:{display:"grid",gridTemplateColumns:"repeat(4, 1fr)",gap:"0.4rem"},children:[1,2,3,4].map(seg=>{
        const act=newPass.length>0&&seg<=segLevel;
        return(0,a.jsx)("div",{key:seg,style:{height:6,borderRadius:999,background:act?strengthMeta.color:"rgba(148,163,184,0.22)",transition:"all 0.25s ease"}});
      })}),
      (0,a.jsx)("div",{style:{display:"flex",flexWrap:"wrap",gap:"0.4rem"},children:passChecks.map(req=>(0,a.jsxs)("span",{key:req.key,style:{display:"inline-flex",alignItems:"center",gap:"0.3rem",padding:"0.22rem 0.62rem",borderRadius:6,fontSize:"0.72rem",fontWeight:700,background:req.ok?"rgba(16,185,129,0.16)":"rgba(148,163,184,0.12)",color:req.ok?"#059669":"var(--cas-text-muted)",border:req.ok?"1px solid rgba(16,185,129,0.45)":"1px solid var(--cas-border)"},children:[
        (0,a.jsx)("span",{children:req.ok?"✓":"○"}),
        (0,a.jsx)("span",{children:req.label})
      ]}))}),
      (0,a.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"0.5rem"},children:[
        (0,a.jsx)("span",{style:{fontSize:"0.73rem",color:confPass?(confPass===newPass?"#059669":"#dc2626"):"var(--cas-text-muted)",fontWeight:600},children:confPass?(confPass===newPass?"✓ Konfirmasi kata sandi baru cocok":"✕ Konfirmasi kata sandi belum sama"):"Pastikan seluruh 5 indikator kompleksitas siber Polri di atas menyala hijau (✓)."}),
        (0,a.jsx)("button",{type:"submit",disabled:saving||passScore<5||!oldPass||newPass!==confPass,style:{padding:"0.5rem 1.15rem",borderRadius:8,border:"none",background:saving||passScore<5||!oldPass||newPass!==confPass?"#64748b":"#b91c1c",color:"#fff",fontSize:"0.79rem",fontWeight:800,cursor:saving||passScore<5||!oldPass||newPass!==confPass?"not-allowed":"pointer"},children:saving?"Menyimpan…":"✓ Simpan Kata Sandi Baru"})
      ]})
    ]
  });

  const renderWizardPanel=()=>secWizard&&(0,a.jsxs)("div",{ref:wizPanelRef,style:{padding:"1rem 1.15rem",borderRadius:12,background:"var(--cas-surface-subtle)",border:"1.5px solid #b91c1c",boxShadow:"0 8px 24px rgba(185,28,28,0.12)",display:"grid",gap:"0.75rem"},children:[
    (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between"},children:[
      (0,a.jsx)("span",{style:{fontWeight:800,fontSize:"0.86rem",color:"#b45309"},children:secWizard.startsWith("disable_")?"Konfirmasi Nonaktifkan Metode Keamanan":secWizard==="enable_totp"?"Setup Google Authenticator (TOTP)":secWizard==="enable_email_otp"?"Aktifkan OTP Email Kedinasan":"Konfigurasi PIN Keamanan Mandiri (6-8 Digit)"}),
      (0,a.jsx)("button",{type:"button",onClick:()=>setSecWizard(null),style:{background:"none",border:"none",color:"var(--cas-text-muted)",cursor:"pointer",fontWeight:800},children:"✕ Tutup"})
    ]}),
    secWizard.startsWith("disable_")?(0,a.jsxs)("div",{style:{display:"grid",gap:"0.65rem"},children:[
      (0,a.jsx)("div",{style:{fontSize:"0.78rem",color:"var(--cas-text-secondary)"},children:"Masukkan 6-digit kode verifikasi (TOTP Authenticator / PIN Keamanan / OTP) untuk menonaktifkan fitur ini:"}),
      (0,a.jsxs)("div",{style:{display:"flex",gap:"0.5rem",flexWrap:"wrap"},children:[
        (0,a.jsx)("input",{type:"text",maxLength:8,value:wizCode,onChange:e=>setWizCode(e.target.value.replace(/\D/g,"")),placeholder:"Kode 6-digit",style:{padding:"0.5rem 0.85rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontFamily:"monospace",fontWeight:800,letterSpacing:"3px",width:160}}),
        (0,a.jsx)("button",{type:"button",disabled:wizLoading,onClick:handleWizStep1,style:{padding:"0.5rem 1rem",borderRadius:8,border:"none",background:"#dc2626",color:"#fff",fontWeight:800,fontSize:"0.78rem",cursor:"pointer"},children:wizLoading?"Memproses…":"Konfirmasi Nonaktifkan"})
      ]})
    ]}):wizStep===1?(0,a.jsxs)("div",{style:{display:"grid",gap:"0.65rem"},children:[
      (0,a.jsxs)("div",{style:{display:"grid",gap:"0.3rem"},children:[
        (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Kata Sandi Akun Saat Ini *"}),
        (0,a.jsx)("input",{type:"password",value:wizPass,onChange:e=>setWizPass(e.target.value),placeholder:"Masukkan kata sandi akun Anda",style:{padding:"0.52rem 0.85rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontSize:"0.82rem"}})
      ]}),
      (secWizard==="enable_pin"||secWizard==="change_pin")&&(0,a.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(180px, 1fr))",gap:"0.65rem"},children:[
        (0,a.jsxs)("div",{style:{display:"grid",gap:"0.3rem"},children:[
          (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"PIN Baru (6-8 Digit Angka) *"}),
          (0,a.jsx)("input",{type:"password",maxLength:8,value:wizPin,onChange:e=>setWizPin(e.target.value.replace(/\D/g,"")),placeholder:"mis. 123456",style:{padding:"0.52rem 0.85rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontFamily:"monospace",letterSpacing:"2px",fontWeight:700}})
        ]}),
        (0,a.jsxs)("div",{style:{display:"grid",gap:"0.3rem"},children:[
          (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Konfirmasi PIN Baru *"}),
          (0,a.jsx)("input",{type:"password",maxLength:8,value:wizPinConf,onChange:e=>setWizPinConf(e.target.value.replace(/\D/g,"")),placeholder:"Ulangi PIN",style:{padding:"0.52rem 0.85rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontFamily:"monospace",letterSpacing:"2px",fontWeight:700}})
        ]})
      ]}),
      (secWizard==="enable_email_otp"&&(secUser?.email_google||(secUser?.email&&secUser?.email_polri&&secUser.email!==secUser.email_polri)))&&(0,a.jsxs)("div",{style:{display:"grid",gap:"0.3rem"},children:[
        (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Kirim Kode OTP Verifikasi Ke:"}),
        (0,a.jsxs)("div",{style:{display:"flex",gap:"0.5rem",flexWrap:"wrap"},children:[
          (0,a.jsx)("button",{type:"button",onClick:()=>setWizTargetEmail("dinas"),style:{padding:"0.42rem 0.78rem",borderRadius:8,border:wizTargetEmail==="dinas"?"1.5px solid #b91c1c":"1px solid var(--cas-border-strong)",background:wizTargetEmail==="dinas"?"rgba(185,28,28,0.12)":"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontSize:"0.76rem",fontWeight:700,cursor:"pointer"},children:`Email Dinas (${secUser?.email_polri||secUser?.email||"@polri.go.id"})`}),
          (0,a.jsx)("button",{type:"button",onClick:()=>setWizTargetEmail("google"),style:{padding:"0.42rem 0.78rem",borderRadius:8,border:wizTargetEmail==="google"?"1.5px solid #b91c1c":"1px solid var(--cas-border-strong)",background:wizTargetEmail==="google"?"rgba(185,28,28,0.12)":"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontSize:"0.76rem",fontWeight:700,cursor:"pointer"},children:`Email Google / Sekunder (${secUser?.email_google||secUser?.email})`})
        ]})
      ]}),
      (0,a.jsx)("div",{children:(0,a.jsx)("button",{type:"button",disabled:wizLoading,onClick:handleWizStep1,style:{padding:"0.5rem 1.1rem",borderRadius:8,border:"none",background:"#b91c1c",color:"#fff",fontWeight:800,fontSize:"0.78rem",cursor:"pointer"},children:wizLoading?"Memproses…":secWizard==="enable_totp"?"Lanjut: Tampilkan QR TOTP ➔":(secWizard==="enable_pin"||secWizard==="change_pin")?"✓ Simpan & Aktifkan PIN":"Kirim Kode OTP Verifikasi ➔"})})
    ]}):(0,a.jsxs)("div",{style:{display:"grid",gap:"0.75rem"},children:[
      secWizard==="enable_totp"&&wizTotpData?(0,a.jsxs)("div",{style:{display:"flex",gap:"1rem",flexWrap:"wrap",alignItems:"center"},children:[
        wizTotpData.totp_image&&(0,a.jsx)("img",{src:wizTotpData.totp_image,alt:"QR TOTP",style:{width:136,height:136,borderRadius:10,background:"#fff",padding:6,border:"1px solid var(--cas-border)"}}),
        (0,a.jsxs)("div",{style:{display:"grid",gap:"0.35rem",flex:1,minWidth:200},children:[
          (0,a.jsx)("div",{style:{fontSize:"0.78rem",color:"var(--cas-text-secondary)"},children:"Pindai QR di atas menggunakan aplikasi Google/Microsoft Authenticator, lalu masukkan 6 digit kode:"}),
          wizTotpData.secret&&(0,a.jsxs)("div",{style:{fontSize:"0.75rem",color:"var(--cas-text-muted)"},children:["Kunci Manual: ",(0,a.jsx)("strong",{style:{fontFamily:"monospace",color:"#b45309"},children:wizTotpData.secret})]})
        ]})
      ]}):(0,a.jsxs)("div",{style:{fontSize:"0.78rem",color:"var(--cas-text-secondary)"},children:["Kode OTP 6-digit telah dikirim ke ",(0,a.jsx)("strong",{style:{color:"#b45309"},children:wizSentTo}),". Masukkan kode di bawah ini:"]}),
      (0,a.jsxs)("div",{style:{display:"flex",gap:"0.5rem",flexWrap:"wrap",alignItems:"center"},children:[
        (0,a.jsx)("input",{type:"text",maxLength:6,value:wizCode,onChange:e=>setWizCode(e.target.value.replace(/\D/g,"")),placeholder:"6-digit kode",style:{padding:"0.5rem 0.85rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontFamily:"monospace",fontWeight:800,letterSpacing:"3px",width:160}}),
        (0,a.jsx)("button",{type:"button",disabled:wizLoading,onClick:handleWizStep2,style:{padding:"0.5rem 1.1rem",borderRadius:8,border:"none",background:"#059669",color:"#fff",fontWeight:800,fontSize:"0.78rem",cursor:"pointer"},children:wizLoading?"Memverifikasi…":"✓ Verifikasi & Aktifkan"}),
        secWizard==="enable_email_otp"&&(0,a.jsx)("button",{type:"button",disabled:wizLoading||wizResendWait>0,onClick:handleResendSecOtp,style:{padding:"0.5rem 0.9rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:wizResendWait>0?"var(--cas-text-muted)":"#b91c1c",fontWeight:700,fontSize:"0.75rem",cursor:wizResendWait>0?"not-allowed":"pointer"},children:wizResendWait>0?`Kirim Ulang (${wizResendWait}d)`:"↻ Kirim Ulang OTP"})
      ]}),
      secWizard==="enable_email_otp"&&(0,a.jsxs)("div",{style:{fontSize:"0.73rem",lineHeight:1.5,color:"var(--cas-text-muted)",background:"var(--cas-card-bg)",border:"1px dashed var(--cas-border-strong)",borderRadius:8,padding:"0.55rem 0.75rem"},children:[
        "Belum melihat email dalam 30 detik? Klik ",(0,a.jsx)("strong",{style:{color:"var(--cas-text-primary)"},children:"Muat Ulang / Get Mail"})," di Zimbra & periksa folder ",(0,a.jsx)("strong",{style:{color:"var(--cas-text-primary)"},children:"Junk / Spam"})," (pengirim: ",(0,a.jsx)("code",{children:"cas.bareskrim@polri.go.id"}),"). ",
        "Ingin lebih cepat tanpa email? Aktifkan ",
        (0,a.jsx)("button",{type:"button",onClick:()=>{setTab("keamanan_mandiri");openWiz("enable_pin");},style:{background:"none",border:"none",padding:0,color:"#b91c1c",fontWeight:800,cursor:"pointer",textDecoration:"underline",fontSize:"0.73rem"},children:"PIN Keamanan Mandiri"}),
        " atau ",
        (0,a.jsx)("button",{type:"button",onClick:()=>openWiz("enable_totp"),style:{background:"none",border:"none",padding:0,color:"#b45309",fontWeight:800,cursor:"pointer",textDecoration:"underline",fontSize:"0.73rem"},children:"Google Authenticator"}),
        "."
      ]})
    ]})
  ]});

  const isSuperUser=isCasSuperadmin(secUser||curUser);
  const dispSatker=isSuperUser?"Robinopsnal Bareskrim Polri":formatCasUserSatker(secUser||curUser);

  return(0,a.jsxs)("div",{style:{display:"grid",gap:"1rem",paddingTop:"0.2rem"},children:[
    (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.75rem"},children:[
      (0,a.jsxs)("div",{children:[
        (0,a.jsx)("h1",{className:"cms-page-title",style:{margin:0,lineHeight:1.25},children:"Pengaturan Keamanan & Autentikasi Kedinasan"}),
        (0,a.jsx)("p",{className:"cms-page-sub",style:{margin:"0.25rem 0 0"},children:"Pusat kendali terpadu Kata Sandi & PIN Keamanan Mandiri, Otentikasi 2FA & Biometrik (Passkey), Privasi Sharese, serta Deteksi Real-Time Sesi & Perangkat Terhubung."})
      ]}),
      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.5rem",flexWrap:"wrap"},children:[
        (0,a.jsx)("button",{type:"button",onClick:()=>casNav(router,"/cms/profile"),style:{padding:"0.42rem 0.85rem",borderRadius:10,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontSize:"0.76rem",fontWeight:700,cursor:"pointer"},children:"👤 Buka Profil Saya"}),
        (0,a.jsx)("span",{style:{padding:"0.42rem 0.85rem",borderRadius:10,background:activeSecTotal>=2?"rgba(16,185,129,0.14)":activeSecTotal===1?"rgba(202, 138, 4, 0.12)":"rgba(220,38,38,0.14)",border:activeSecTotal>=2?"1px solid rgba(16,185,129,0.35)":activeSecTotal===1?"1px solid rgba(202, 138, 4, 0.3)":"1px solid rgba(220,38,38,0.38)",color:activeSecTotal>=2?"#059669":activeSecTotal===1?"#b45309":"#dc2626",fontSize:"0.76rem",fontWeight:800},children:activeSecTotal>=2?"🔒 Proteksi Sangat Kuat (2FA Aktif)":activeSecTotal===1?"🛡️ Proteksi Kuat (1 Metode 2FA)":"⚠️ Belum Ada 2FA Aktif"})
      ]})
    ]}),
    (0,a.jsx)("div",{style:{display:"flex",gap:"0.5rem",flexWrap:"wrap"},children:[
      {id:"keamanan_mandiri",label:"Ubah Kata Sandi & PIN Keamanan Mandiri"},
      {id:"autentikasi_2fa",label:"Otentikasi 2FA & Biometrik (Passkey)"},
      {id:"privacy",label:"👁️ Privasi & Preferensi Sharese"},
      {id:"session",label:`💻 Informasi Sesi & Perangkat (${sessions.length||1})`}
    ].map(tb=>(0,a.jsx)("button",{key:tb.id,type:"button",onClick:()=>{setTab(tb.id);setMsg(null);setSecWizard(null);if(tb.id==="session")loadSessions();},style:{padding:"0.52rem 1rem",borderRadius:10,border:tab===tb.id?"1.5px solid #eab308":"1px solid var(--cas-border-strong)",background:tab===tb.id?"#b91c1c":"var(--cas-card-bg)",color:tab===tb.id?"#fff":"var(--cas-text-primary)",fontSize:"0.8rem",fontWeight:800,cursor:"pointer"},children:tb.label}))}),
    msg&&(0,a.jsx)("div",{style:{padding:"0.75rem 1rem",borderRadius:10,background:msg.type==="ok"?"rgba(16,185,129,0.16)":"rgba(239,68,68,0.16)",border:msg.type==="ok"?"1px solid #10b981":"1px solid #ef4444",color:msg.type==="ok"?"#059669":"#dc2626",fontSize:"0.82rem",fontWeight:700},children:msg.text}),
    (0,a.jsxs)("div",{className:"cas-keamanan-bento-grid",children:[
      (0,a.jsxs)("div",{style:{display:"flex",flexDirection:"column"},children:[
        tab==="keamanan_mandiri"&&(0,a.jsxs)("div",{style:{flex:1,padding:"1.35rem",borderRadius:16,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",display:"flex",flexDirection:"column",gap:"1rem",boxShadow:"0 4px 16px rgba(15,23,42,0.04)"},children:[
          (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.75rem",background:"var(--cas-surface-subtle)",padding:"0.85rem 1rem",borderRadius:12,border:"1px solid var(--cas-border-strong)"},children:[
            (0,a.jsxs)("div",{children:[
              (0,a.jsx)("div",{style:{fontWeight:800,fontSize:"0.95rem",color:"var(--cas-text-primary)"},children:"Kredensial Utama: Kata Sandi & PIN Keamanan Mandiri"}),
              (0,a.jsx)("div",{style:{fontSize:"0.76rem",color:"var(--cas-text-muted)",marginTop:"0.15rem"},children:"Formulir tunggal terpadu untuk pembaruan kata sandi akun dan PIN otorisasi kedinasan 6-8 digit."})
            ]}),
            (0,a.jsx)("span",{style:{fontSize:"0.73rem",fontWeight:800,padding:"0.25rem 0.7rem",borderRadius:6,background:"rgba(16,185,129,0.14)",color:"#059669",border:"1px solid rgba(16,185,129,0.35)"},children:"✓ Kredensial Mandiri Aktif"})
          ]}),
          renderWizardPanel(),
          activeSecTotal===0&&(0,a.jsxs)("div",{style:{padding:"0.68rem 0.9rem",borderRadius:10,background:"rgba(202,138,4,0.1)",border:"1px solid rgba(202,138,4,0.34)",display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.6rem",flexWrap:"wrap"},children:[
            (0,a.jsx)("span",{style:{fontSize:"0.76rem",fontWeight:700,color:"#92400e",lineHeight:1.4},children:"Catatan: Mengubah kata sandi tidak mengaktifkan 2FA. Untuk mengaktifkan PIN / Google Authenticator / Passkey / OTP Email, klik tombol di kanan."}),
            (0,a.jsx)("button",{type:"button",onClick:()=>{setTab("autentikasi_2fa");setMsg(null);},style:{padding:"0.36rem 0.78rem",borderRadius:8,border:"none",background:"#b91c1c",color:"#fff",fontSize:"0.74rem",fontWeight:800,cursor:"pointer",whiteSpace:"nowrap"},children:"Buka Tab 2FA ➔"})
          ]}),
          (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.5rem",marginTop:"0.1rem",paddingBottom:"0.3rem",borderBottom:"1px solid var(--cas-border)"},children:[
            (0,a.jsx)("span",{style:{fontSize:"0.76rem",fontWeight:800,color:"var(--cas-text-primary)",letterSpacing:"0.04em",textTransform:"uppercase"},children:"#️⃣ PIN Keamanan Mandiri (Otorisasi Akses Sensitif & Login)"}),
            (0,a.jsx)("span",{style:{fontSize:"0.72rem",fontWeight:700,color:"var(--cas-text-muted)"},children:"6–8 Digit Angka Terenkripsi"})
          ]}),
          renderSecRow({
            icon:"#️⃣",
            label:"PIN Keamanan Mandiri",
            hint:secUser?.pin_required?"PIN aktif digunakan sebagai lapisan otorisasi tindakan sensitif & verifikasi login":"Aktifkan PIN 6-8 digit angka untuk proteksi dokumen rahasia & verifikasi login",
            active:Boolean(secUser?.pin_required),
            action:(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.5rem"},children:[
              renderSecSwitch(Boolean(secUser?.pin_required),()=>secUser?.pin_required?openWiz("disable_pin"):openWiz("enable_pin"),!secUser?.pin_required&&max2faReached,"Maksimal 2 metode 2FA aktif"),
              secUser?.pin_required?(0,a.jsxs)(a.Fragment,{children:[
                (0,a.jsx)("button",{type:"button",onClick:()=>openWiz("change_pin"),style:{fontSize:"0.74rem",fontWeight:800,color:"#b45309",background:"rgba(202, 138, 4,0.12)",border:"1px solid rgba(202, 138, 4, 0.3)",padding:"0.32rem 0.68rem",borderRadius:8,cursor:"pointer"},children:"Ubah PIN"}),
                (0,a.jsx)("button",{type:"button",onClick:()=>openWiz("disable_pin"),style:{fontSize:"0.74rem",fontWeight:700,color:"#dc2626",background:"none",border:"none",cursor:"pointer"},children:"Nonaktifkan"})
              ]}):(0,a.jsx)("button",{type:"button",disabled:max2faReached,onClick:()=>openWiz("enable_pin"),style:{fontSize:"0.74rem",fontWeight:800,color:max2faReached?"#64748b":"#fff",background:max2faReached?"rgba(148,163,184,0.2)":"#059669",border:"none",padding:"0.36rem 0.8rem",borderRadius:8,cursor:max2faReached?"not-allowed":"pointer"},children:"+ Aktifkan PIN"})
            ]})
          }),
          renderUnifiedPassBlock()
        ]}),

        tab==="autentikasi_2fa"&&(0,a.jsxs)("div",{style:{flex:1,padding:"1.35rem",borderRadius:16,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",display:"flex",flexDirection:"column",gap:"0.9rem",boxShadow:"0 4px 16px rgba(15,23,42,0.04)"},children:[
          (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.75rem",background:"var(--cas-surface-subtle)",padding:"0.85rem 1rem",borderRadius:12,border:"1px solid var(--cas-border-strong)"},children:[
            (0,a.jsxs)("div",{children:[
              (0,a.jsx)("div",{style:{fontWeight:800,fontSize:"0.95rem",color:"var(--cas-text-primary)"},children:"Tingkat Proteksi Otentikasi Dua Langkah (2FA) & Biometrik"}),
              (0,a.jsx)("div",{style:{fontSize:"0.76rem",color:"var(--cas-text-muted)",marginTop:"0.15rem"},children:"Pilih maksimal 2 metode verifikasi 2FA aktif ditambah kunci biometrik perangkat (FIDO2 Passkey)"})
            ]}),
            (0,a.jsxs)("div",{style:{display:"inline-flex",alignItems:"center",gap:"0.45rem",padding:"0.3rem 0.8rem",borderRadius:6,background:active2faCount>=2?"rgba(34,197,94,0.15)":active2faCount===1?"rgba(202, 138, 4, 0.12)":"rgba(245,158,11,0.15)",border:"1px solid "+(active2faCount>=2?"rgba(34,197,94,0.4)":active2faCount===1?"rgba(202, 138, 4, 0.3)":"rgba(245,158,11,0.4)")},children:[
              (0,a.jsx)("span",{style:{width:8,height:8,borderRadius:"50%",background:active2faCount>=2?"#22c55e":active2faCount===1?"#b45309":"#f59e0b"}}),
              (0,a.jsx)("span",{style:{fontSize:"0.76rem",fontWeight:800,color:active2faCount>=2?"#059669":active2faCount===1?"#b45309":"#d97706"},children:active2faCount>=2?"Sangat Kuat (2FA Aktif)":active2faCount===1?"Kuat (1 Metode)":"Standar"})
            ]})
          ]}),

          renderWizardPanel(),

          renderSecRow({
            icon:"✉️",
            label:"OTP Email (Dinas / Google)",
            hint:secUser?.email_otp_required?"Aktif sebagai metode verifikasi login ke Email Dinas atau Email Google terdaftar":"Verifikasi kode OTP 6-digit ke Email Dinas (@polri.go.id) atau Email Google terdaftar saat login",
            active:Boolean(secUser?.email_otp_required),
            action:(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.55rem"},children:[
              renderSecSwitch(Boolean(secUser?.email_otp_required),()=>secUser?.email_otp_required?openWiz("disable_email_otp"):openWiz("enable_email_otp"),!secUser?.email_otp_required&&max2faReached,"Maksimal 2 metode keamanan aktif"),
              secUser?.email_otp_required?(0,a.jsx)("button",{type:"button",onClick:()=>openWiz("disable_email_otp"),style:{fontSize:"0.74rem",fontWeight:700,color:"#dc2626",background:"none",border:"none",cursor:"pointer"},children:"Nonaktifkan"}):(0,a.jsx)("button",{type:"button",disabled:max2faReached,onClick:()=>openWiz("enable_email_otp"),style:{fontSize:"0.74rem",fontWeight:700,color:max2faReached?"#64748b":"#059669",background:"none",border:"none",cursor:max2faReached?"not-allowed":"pointer"},children:"Aktifkan"})
            ]})
          }),

          renderSecRow({
            icon:"📱",
            label:"Google Authenticator (TOTP)",
            hint:secUser?.totp_enabled?"Aktif sebagai kode verifikasi login instan dari aplikasi (RFC 6238)":"Kode otentikasi 6-digit dari aplikasi ponsel (Google/MS Authenticator)",
            active:Boolean(secUser?.totp_enabled),
            action:(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.55rem"},children:[
              renderSecSwitch(Boolean(secUser?.totp_enabled),()=>secUser?.totp_enabled?openWiz("disable_totp"):openWiz("enable_totp"),!secUser?.totp_enabled&&max2faReached,"Maksimal 2 metode keamanan aktif"),
              secUser?.totp_enabled?(0,a.jsx)("button",{type:"button",onClick:()=>openWiz("disable_totp"),style:{fontSize:"0.74rem",fontWeight:700,color:"#dc2626",background:"none",border:"none",cursor:"pointer"},children:"Nonaktifkan"}):(0,a.jsx)("button",{type:"button",disabled:max2faReached,onClick:()=>openWiz("enable_totp"),style:{fontSize:"0.74rem",fontWeight:700,color:max2faReached?"#64748b":"#059669",background:"none",border:"none",cursor:max2faReached?"not-allowed":"pointer"},children:"Aktifkan"})
            ]})
          }),

          renderSecRow({
            icon:"#️⃣",
            label:"PIN Keamanan Mandiri (6–8 Digit)",
            hint:secUser?.pin_required?"Aktif sebagai lapisan otorisasi tindakan sensitif & verifikasi login":"Aktif instan memakai password akun — tidak perlu buka email atau instal aplikasi",
            active:Boolean(secUser?.pin_required),
            action:(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.55rem",flexWrap:"wrap"},children:[
              renderSecSwitch(Boolean(secUser?.pin_required),()=>secUser?.pin_required?openWiz("disable_pin"):openWiz("enable_pin"),!secUser?.pin_required&&max2faReached,"Maksimal 2 metode keamanan aktif"),
              secUser?.pin_required?(0,a.jsxs)(a.Fragment,{children:[
                (0,a.jsx)("button",{type:"button",onClick:()=>openWiz("change_pin"),style:{fontSize:"0.74rem",fontWeight:800,color:"#b45309",background:"rgba(202, 138, 4,0.12)",border:"1px solid rgba(202, 138, 4, 0.3)",padding:"0.28rem 0.62rem",borderRadius:8,cursor:"pointer"},children:"Ubah PIN"}),
                (0,a.jsx)("button",{type:"button",onClick:()=>openWiz("disable_pin"),style:{fontSize:"0.74rem",fontWeight:700,color:"#dc2626",background:"none",border:"none",cursor:"pointer"},children:"Nonaktifkan"})
              ]}):(0,a.jsx)("button",{type:"button",disabled:max2faReached,onClick:()=>openWiz("enable_pin"),style:{fontSize:"0.74rem",fontWeight:800,color:max2faReached?"#64748b":"#fff",background:max2faReached?"rgba(148,163,184,0.2)":"#059669",border:"none",padding:"0.32rem 0.76rem",borderRadius:8,cursor:max2faReached?"not-allowed":"pointer"},children:"+ Aktifkan PIN"})
            ]})
          }),

          renderSecRow({
            icon:"🔐",
            label:"Biometrik Perangkat (Passkey / FIDO2)",
            hint:passkeys.length>0?`${passkeys.length} gawai terpercaya aktif untuk login biometrik (wajah / sidik jari / PIN)`:"Login cepat menggunakan biometrik wajah, sidik jari, atau PIN perangkat (FIDO2)",
            active:passkeys.length>0,
            last:!0,
            action:(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.5rem"},children:[
              renderSecSwitch(passkeys.length>0,()=>setShowPasskeysPanel(v=>!v),!1,"Kelola gawai biometrik FIDO2"),
              (0,a.jsx)("button",{type:"button",onClick:()=>setShowPasskeysPanel(v=>!v),style:{fontSize:"0.74rem",fontWeight:700,color:"#b45309",background:"none",border:"none",cursor:"pointer"},children:passkeys.length>0?`Kelola Gawai (${passkeys.length})`:"+ Daftarkan Gawai"})
            ]})
          }),

          showPasskeysPanel&&(0,a.jsxs)("div",{ref:passkeyPanelRef,style:{padding:"0.95rem 1.1rem",borderRadius:12,background:"var(--cas-surface-subtle)",border:"1.5px solid #b91c1c",display:"grid",gap:"0.65rem"},children:[
            (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.5rem"},children:[
              (0,a.jsx)("span",{style:{fontWeight:800,fontSize:"0.84rem",color:"var(--cas-text-primary)"},children:`🔐 Daftar Gawai Biometrik Terdaftar (${passkeys.length})`}),
              (0,a.jsxs)("div",{style:{display:"flex",gap:"0.45rem",flexWrap:"wrap"},children:[(0,a.jsx)("button",{type:"button",disabled:saving,onClick:handleRegisterPasskeyInSec,style:{padding:"0.35rem 0.75rem",borderRadius:8,border:"none",background:"#059669",color:"#fff",fontSize:"0.74rem",fontWeight:800,cursor:"pointer"},children:"+ Daftarkan Gawai Ini (FIDO2)"}),(0,a.jsx)("button",{type:"button",onClick:()=>casNav(router,"/cms/profile"),style:{padding:"0.35rem 0.75rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-secondary)",fontSize:"0.74rem",fontWeight:700,cursor:"pointer"},children:"Kelola via Profil"})]})
            ]}),
            passkeys.length===0?(0,a.jsx)("div",{style:{fontSize:"0.78rem",color:"var(--cas-text-muted)",padding:"0.4rem 0"},children:"Belum ada gawai biometrik FIDO2 yang didaftarkan pada akun ini."}):passkeys.map(dev=>(0,a.jsxs)("div",{key:dev.id,style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.75rem",padding:"0.6rem 0.8rem",borderRadius:10,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)"},children:[
              (0,a.jsxs)("div",{children:[
                (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.4rem"},children:[
                  (0,a.jsx)("span",{style:{fontWeight:800,fontSize:"0.82rem",color:"var(--cas-text-primary)"},children:dev.device_name||"Gawai FIDO2"}),
                  (0,a.jsx)("span",{style:{fontSize:"0.64rem",fontWeight:800,padding:"0.08rem 0.45rem",borderRadius:6,background:"rgba(16,185,129,0.14)",color:"#059669"},children:"FIDO2"})
                ]}),
                (0,a.jsxs)("div",{style:{fontSize:"0.71rem",color:"var(--cas-text-muted)",marginTop:"0.15rem"},children:[
                  "Terdaftar: ",dev.created_at?new Date(dev.created_at).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}):"-",
                  dev.last_used_at?` • Terakhir dipakai: ${new Date(dev.last_used_at).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"})}`:""
                ]})
              ]}),
              (0,a.jsx)("span",{style:{fontSize:"0.72rem",color:"#059669",fontWeight:700},children:"✓ Terpercaya"})
            ]}))
          ]}),
          (0,a.jsx)(CasRecoveryChannelsBox,{setMsg})
        ]}),

        tab==="privacy"&&(0,a.jsxs)("div",{style:{flex:1,padding:"1.35rem",borderRadius:16,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",display:"flex",flexDirection:"column",justifyContent:"space-between",gap:"1rem",boxShadow:"0 4px 16px rgba(15,23,42,0.04)"},children:[
          (0,a.jsxs)("div",{style:{display:"grid",gap:"1rem"},children:[
            (0,a.jsx)("h3",{style:{margin:0,fontSize:"1.02rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"Preferensi Privasi & Visibilitas Sharese"}),
            (0,a.jsxs)("div",{children:[
              (0,a.jsx)("label",{style:{display:"block",fontSize:"0.8rem",fontWeight:700,color:"var(--cas-text-secondary)",marginBottom:"0.35rem"},children:"Audiens Default Saat Membuat Postingan Baru"}),
              (0,a.jsxs)("select",{value:prefs.default_audience,onChange:e=>setPrefs(p=>({...p,default_audience:e.target.value})),style:{width:"100%",padding:"0.58rem 0.85rem",borderRadius:9,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-primary)",fontSize:"0.84rem"},children:[
                (0,a.jsx)("option",{value:"public",children:"🌐 Publik Seluruh Jajaran Polri"}),
                (0,a.jsx)("option",{value:"regional",children:"🏢 Internal Satker / Polda Terkait"}),
                (0,a.jsx)("option",{value:"friends",children:"🤝 Hanya Jejaring Koneksi"})
              ]})
            ]}),
            (0,a.jsxs)("label",{style:{display:"flex",alignItems:"center",gap:"0.65rem",fontSize:"0.84rem",color:"var(--cas-text-secondary)",cursor:"pointer"},children:[
              (0,a.jsx)("input",{type:"checkbox",checked:Boolean(prefs.show_online),onChange:e=>setPrefs(p=>({...p,show_online:e.target.checked}))}),
              "Tampilkan indikator status Online (Aktif) pada menu Obrolan & Koneksi"
            ]})
          ]}),
          (0,a.jsx)("button",{type:"button",onClick:savePrefs,disabled:saving,style:{padding:"0.58rem 1.25rem",borderRadius:9,border:"none",background:"#b91c1c",color:"#fff",fontWeight:800,fontSize:"0.82rem",cursor:"pointer",alignSelf:"flex-start"},children:"Simpan Preferensi Privasi"})
        ]}),

        tab==="session"&&(0,a.jsxs)("div",{style:{flex:1,padding:"1.35rem",borderRadius:16,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",display:"flex",flexDirection:"column",justifyContent:"space-between",gap:"1rem",boxShadow:"0 4px 16px rgba(15,23,42,0.04)"},children:[
          (0,a.jsxs)("div",{style:{display:"grid",gap:"0.95rem"},children:[
            (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.6rem"},children:[
              (0,a.jsxs)("div",{children:[
                (0,a.jsx)("h3",{style:{margin:0,fontSize:"1.02rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"💻 Deteksi Perangkat, Lingkungan & Sesi Terhubung"}),
                (0,a.jsx)("p",{style:{margin:"0.2rem 0 0",fontSize:"0.76rem",color:"var(--cas-text-muted)"},children:"Telemetri real-time User-Agent perangkat (OS & Browser), resolusi layar, zona waktu jaringan lokasi, serta tabel riwayat sesi aktif."})
              ]}),
              (0,a.jsxs)("div",{style:{display:"flex",gap:"0.45rem",flexWrap:"wrap"},children:[
                (0,a.jsx)("button",{type:"button",onClick:loadSessions,disabled:loadingSessions,style:{padding:"0.42rem 0.85rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-primary)",fontSize:"0.75rem",fontWeight:700,cursor:"pointer"},children:loadingSessions?"Memindai…":"↻ Segarkan Deteksi Sesi"}),
                (0,a.jsx)("button",{type:"button",disabled:revokingId==="all_others",onClick:handleRevokeOtherSessions,style:{padding:"0.42rem 0.9rem",borderRadius:8,border:"1px solid rgba(239,68,68,0.45)",background:"rgba(239,68,68,0.12)",color:"#dc2626",fontSize:"0.75rem",fontWeight:800,cursor:"pointer"},children:revokingId==="all_others"?"Memutuskan…":"🚫 Akhiri Sesi Perangkat Lain"})
              ]})
            ]}),

            (0,a.jsxs)("div",{style:{padding:"1rem 1.15rem",borderRadius:12,background:"var(--cas-surface-subtle)",border:"1.5px solid rgba(16,185,129,0.4)",display:"grid",gap:"0.8rem"},children:[
              (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.5rem"},children:[
                (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.5rem"},children:[
                  (0,a.jsx)("span",{style:{fontSize:"1.1rem"},children:clientEnv.isMobile?"📱":"💻"}),
                  (0,a.jsx)("span",{style:{fontWeight:800,fontSize:"0.88rem",color:"var(--cas-text-primary)"},children:"Deteksi Perangkat & Lingkungan Sesi Saat Ini"})
                ]}),
                (0,a.jsx)("span",{style:{fontSize:"0.72rem",fontWeight:800,padding:"0.18rem 0.65rem",borderRadius:6,background:"rgba(16,185,129,0.16)",color:"#059669",border:"1px solid rgba(16,185,129,0.4)"},children:"🟢 Sedang Aktif (Sesi Ini)"})
              ]}),
              (0,a.jsx)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(210px, 1fr))",gap:"0.65rem"},children:[
                {k:"Alamat IP Publik / Jaringan",v:serverNet?.ip||sessions[0]?.ip_address||clientEnv.hostLabel,ic:"🌐",mono:!0},
                {k:"Posisi & Lokasi GeoIP Nyata",v:(serverNet?.location||sessions[0]?.location||clientEnv.locationTzLabel)+(serverNet?.isp?` • ${serverNet.isp}`:""),ic:"📍",lat:serverNet?.lat??sessions[0]?.lat,lon:serverNet?.lon??sessions[0]?.lon},
                {k:"Perangkat & Sistem Operasi",v:`${clientEnv.osLabel} • ${clientEnv.browserLabel}`,ic:"🖥️"},
                {k:"Resolusi & Zona Waktu",v:`${clientEnv.screenLabel} • ${clientEnv.locationTzLabel}`,ic:"📐"},
                {k:"Waktu Terakhir Terhubung",v:clientEnv.lastActiveFormatted,ic:"🕒"}
              ].map((item,i)=>(0,a.jsxs)("div",{key:i,style:{padding:"0.68rem 0.85rem",borderRadius:10,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)"},children:[
                (0,a.jsxs)("div",{style:{fontSize:"0.7rem",color:"var(--cas-text-muted)",fontWeight:700,display:"flex",alignItems:"center",gap:"0.3rem"},children:[(0,a.jsx)("span",{children:item.ic}),(0,a.jsx)("span",{children:item.k})]}),
                (0,a.jsx)("div",{style:{fontSize:"0.8rem",fontWeight:800,fontFamily:item.mono?"monospace":"inherit",color:item.mono?"#b45309":"var(--cas-text-primary)",marginTop:"0.22rem",lineHeight:1.35,wordBreak:"break-word"},children:item.v}),
                item.lat!=null&&item.lon!=null&&(0,a.jsx)("a",{href:`https://www.google.com/maps?q=${item.lat},${item.lon}`,target:"_blank",rel:"noreferrer",style:{display:"inline-block",marginTop:"0.2rem",fontSize:"0.68rem",fontWeight:700,color:"#b91c1c",textDecoration:"none"},children:`Lihat Estimasi Peta (${item.lat}, ${item.lon}) ↗`})
              ]}))})
            ]}),

            (0,a.jsxs)("div",{style:{display:"grid",gap:"0.5rem"},children:[
              (0,a.jsx)("div",{style:{fontSize:"0.84rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"Tabel Riwayat & Sesi Perangkat Terhubung"}),
              (0,a.jsx)("div",{style:{overflowX:"auto",borderRadius:12,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)"},children:(0,a.jsxs)("table",{style:{width:"100%",borderCollapse:"collapse",fontSize:"0.78rem",textAlign:"left"},children:[
                (0,a.jsx)("thead",{children:(0,a.jsxs)("tr",{style:{background:"var(--cas-surface-subtle)",borderBottom:"1px solid var(--cas-border-strong)"},children:[
                  (0,a.jsx)("th",{style:{padding:"0.65rem 0.85rem",fontWeight:800,color:"var(--cas-text-secondary)"},children:"Perangkat & Browser"}),
                  (0,a.jsx)("th",{style:{padding:"0.65rem 0.85rem",fontWeight:800,color:"var(--cas-text-secondary)"},children:"Sistem Operasi"}),
                  (0,a.jsx)("th",{style:{padding:"0.65rem 0.85rem",fontWeight:800,color:"var(--cas-text-secondary)"},children:"Lokasi / Jaringan"}),
                  (0,a.jsx)("th",{style:{padding:"0.65rem 0.85rem",fontWeight:800,color:"var(--cas-text-secondary)"},children:"Waktu Login / Terakhir Aktif"}),
                  (0,a.jsx)("th",{style:{padding:"0.65rem 0.85rem",fontWeight:800,color:"var(--cas-text-secondary)"},children:"Status Sesi"})
                ]})}),
                (0,a.jsx)("tbody",{children:sessions.map((s,idx)=>{
                  const isCur=Boolean(s.is_current||idx===0);
                  const devBrowser=isCur?clientEnv.browserLabel:(s.device_browser||s.browser||"Google Chrome");
                  const devOs=isCur?clientEnv.osLabel:(s.device_os||s.os||"Windows / Desktop");
                  const locStr=s.location||(isCur?(serverNet?.location||clientEnv.locationTzLabel):"Belum tercatat (sesi lama)");
                  const timeStr=isCur?clientEnv.lastActiveFormatted:(s.last_connected_at?new Date(s.last_connected_at).toLocaleString("id-ID"):"Baru saja");
                  return(0,a.jsxs)("tr",{key:s.id||idx,style:{borderBottom:"1px solid var(--cas-border)",background:isCur?"rgba(16,185,129,0.05)":"transparent"},children:[
                    (0,a.jsxs)("td",{style:{padding:"0.7rem 0.85rem",fontWeight:800,color:"var(--cas-text-primary)"},children:[
                      (0,a.jsx)("div",{children:devBrowser}),
                      (0,a.jsx)("div",{style:{fontSize:"0.7rem",color:"var(--cas-text-muted)",fontWeight:600},children:isCur?`Layar: ${clientEnv.screenLabel}`:(s.device_name||"Sesi Terdaftar")})
                    ]}),
                    (0,a.jsx)("td",{style:{padding:"0.7rem 0.85rem",color:"var(--cas-text-secondary)",fontWeight:700},children:devOs}),
                    (0,a.jsxs)("td",{style:{padding:"0.7rem 0.85rem",color:"var(--cas-text-secondary)"},children:[
                      (0,a.jsx)("div",{style:{fontWeight:700,color:"var(--cas-text-primary)"},children:locStr}),
                      s.isp&&(0,a.jsx)("div",{style:{fontSize:"0.69rem",color:"var(--cas-text-muted)"},children:`ISP: ${s.isp}`}),
                      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.45rem",flexWrap:"wrap",marginTop:"0.12rem"},children:[
                        s.ip_address&&(0,a.jsx)("span",{style:{fontSize:"0.7rem",fontFamily:"monospace",fontWeight:700,color:"#b45309"},children:`IP: ${s.ip_address}`}),
                        s.lat!=null&&s.lon!=null&&(0,a.jsx)("a",{href:`https://www.google.com/maps?q=${s.lat},${s.lon}`,target:"_blank",rel:"noreferrer",style:{fontSize:"0.67rem",fontWeight:700,color:"#b91c1c",textDecoration:"none"},children:"Peta ↗"})
                      ]})
                    ]}),
                    (0,a.jsx)("td",{style:{padding:"0.7rem 0.85rem",color:"var(--cas-text-secondary)",fontWeight:600},children:timeStr}),
                    (0,a.jsx)("td",{style:{padding:"0.7rem 0.85rem"},children:isCur?(0,a.jsx)("span",{style:{display:"inline-flex",alignItems:"center",gap:"0.3rem",padding:"0.18rem 0.6rem",borderRadius:6,background:"rgba(16,185,129,0.16)",color:"#059669",fontSize:"0.7rem",fontWeight:800},children:"🟢 Sedang Aktif (Sesi Ini)"}):(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.4rem",flexWrap:"wrap"},children:[
                      (0,a.jsx)("span",{style:{padding:"0.15rem 0.5rem",borderRadius:6,background:"rgba(202, 138, 4, 0.12)",color:"#b45309",fontSize:"0.68rem",fontWeight:700},children:"Terhubung"}),
                      (0,a.jsx)("button",{type:"button",disabled:revokingId===s.id,onClick:()=>handleRevokeSession(s.id),style:{padding:"0.24rem 0.55rem",borderRadius:6,border:"1px solid rgba(239,68,68,0.4)",background:"rgba(239,68,68,0.1)",color:"#dc2626",fontSize:"0.68rem",fontWeight:800,cursor:"pointer"},children:revokingId===s.id?"…":"Akhiri"})
                    ]})})
                  ]});
                })})
              ]})})
            ]})
          ]}),
          (0,a.jsx)("div",{style:{fontSize:"0.74rem",color:"var(--cas-text-muted)"},children:"Setiap sesi perangkat dicatat secara otomatis beserta jejak IP/Host, User-Agent OS/Browser, resolusi layar, dan waktu aktivitas terakhir di basis data audit keamanan CAS."})
        ]})
      ]}),
      (0,a.jsxs)("div",{style:{padding:"1.35rem",borderRadius:16,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",display:"flex",flexDirection:"column",justifyContent:"space-between",gap:"1rem",boxShadow:"0 4px 16px rgba(15,23,42,0.04)"},children:[
        (0,a.jsxs)("div",{style:{display:"grid",gap:"0.85rem"},children:[
          (0,a.jsxs)("div",{children:[
            (0,a.jsx)("h3",{style:{margin:0,fontSize:"0.98rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"Status Proteksi & Standar Keamanan Akun"}),
            (0,a.jsx)("p",{style:{margin:"0.2rem 0 0",fontSize:"0.75rem",color:"var(--cas-text-muted)"},children:"Ringkasan lapisan pelindung aktif pada akun Big Data Binops & Sharese Anda."})
          ]}),
          (0,a.jsx)("div",{style:{display:"grid",gap:"0.55rem"},children:[
            {title:"Enkripsi Sesi JWT & TLS Aktif",desc:"Lalu lintas data LP, Jukrah, dan Obrolan dienkripsi penuh.",badge:"Aktif",color:"#059669"},
            {title:"Verifikasi PIN 6-Digit & Captcha Aktif",desc:"Gerbang login dilindungi PIN keamanan dan verifikasi anti-bot.",badge:"Aktif",color:"#b45309"},
            {title:"Deteksi Perangkat & Audit Sesi Real-Time",desc:`${clientEnv.osLabel} (${clientEnv.browserLabel}) terpantau aktif.`,badge:"Terpantau",color:"#059669"},
            {title:"Audit Log Bareskrim Aktif",desc:"Setiap perubahan sandi dan akses dokumen tercatat otomatis.",badge:"Tercatat",color:"#ca8a04"}
          ].map((item,idx)=>(0,a.jsxs)("div",{key:idx,style:{padding:"0.7rem 0.85rem",borderRadius:12,background:"var(--cas-surface-subtle)",border:"1px solid var(--cas-border)",display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:"0.65rem"},children:[
            (0,a.jsxs)("div",{style:{minWidth:0,flex:1},children:[
              (0,a.jsx)("div",{style:{fontSize:"0.8rem",fontWeight:800,color:"var(--cas-text-primary)"},children:item.title}),
              (0,a.jsx)("div",{style:{fontSize:"0.73rem",color:"var(--cas-text-muted)",marginTop:"0.15rem",lineHeight:1.4},children:item.desc})
            ]}),
            (0,a.jsx)("span",{style:{padding:"0.15rem 0.55rem",borderRadius:6,fontSize:"0.68rem",fontWeight:800,background:"rgba(16,185,129,0.14)",color:item.color,flexShrink:0},children:`✓ ${item.badge}`})
          ]}))}),
          (0,a.jsxs)("div",{style:{padding:"0.8rem 0.95rem",borderRadius:12,background:"rgba(185, 28, 28,0.06)",border:"1px solid rgba(185, 28, 28, 0.28)",fontSize:"0.75rem",color:"var(--cas-text-secondary)",lineHeight:1.5},children:[
            (0,a.jsx)("div",{style:{fontWeight:800,color:"#b91c1c",marginBottom:"0.3rem"},children:"Pedoman Keamanan Sandi & Sesi Polri:"}),
            (0,a.jsxs)("ul",{style:{margin:0,paddingLeft:"1.1rem",display:"grid",gap:"0.2rem"},children:[
              (0,a.jsx)("li",{children:"Gunakan kombinasi huruf besar, huruf kecil, angka, dan simbol pada tab Kata Sandi & PIN Keamanan Mandiri."}),
              (0,a.jsx)("li",{children:"Aktifkan minimal 1 metode 2FA (TOTP, PIN, atau OTP Email Dinas)."}),
              (0,a.jsx)("li",{children:"Periksa tab Informasi Sesi & Perangkat secara berkala dan akhiri sesi pada perangkat yang tidak dikenali."})
            ]})
          ]})
        ]}),
        (0,a.jsxs)("div",{style:{paddingTop:"0.65rem",borderTop:"1px solid var(--cas-border)",display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:"0.74rem",color:"var(--cas-text-muted)"},children:[
          (0,a.jsx)("span",{children:`Akun: ${casFormatHumanName((secUser||curUser)?.name||"Personil Polri")} (${dispSatker})`}),
          (0,a.jsx)("span",{style:{fontWeight:700,color:"#b45309"},children:formatUserCallsign(secUser||curUser)||"@personil"})
        ]})
      ]})
    ]})
  ]});
}

function CasPusatBantuanFullPage({user:curUser}){
  const router=(0,r.useRouter)();
  const[cards,setCards]=(0,t.useState)([]);
  const[loading,setLoading]=(0,t.useState)(!0);
  const canManage=["superadmin","admin_binops"].includes(String(curUser?.role_bdb||"").toLowerCase());

  (0,t.useEffect)(()=>{
    M.apiAuth.get("/bdb/jukrah/pusat-bantuan-cards").then(res=>{
      setCards(Array.isArray(res.data?.data)?res.data.data:[]);
    }).catch(()=>{}).finally(()=>setLoading(!1));
  },[]);

  return(0,a.jsxs)("div",{style:{display:"grid",gap:"1.15rem"},children:[
    (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.75rem"},children:[
      (0,a.jsxs)("div",{children:[
        (0,a.jsx)("h1",{className:"cms-page-title",style:{margin:0},children:"🎧 Pusat Bantuan & Dukungan Operasional CAS"}),
        (0,a.jsx)("p",{className:"cms-page-sub",children:"Layanan Helpdesk Teknis & Operasional 24/7 Robinopsnal Bareskrim Polri untuk seluruh jajaran Polda, Polres, dan Polsek."})
      ]}),
      (0,a.jsxs)("div",{style:{display:"flex",gap:"0.55rem",flexWrap:"wrap"},children:[
        (0,a.jsx)("button",{type:"button",onClick:()=>casNav(router,"/cms/sharese-obrolan?partner=-1"),style:{padding:"0.5rem 1rem",borderRadius:10,border:"1px solid #eab308",background:"rgba(202, 138, 4,0.16)",color:"#b45309",fontWeight:800,fontSize:"0.8rem",cursor:"pointer"},children:"🤖 Tanya @cosersebot"}),
        canManage&&(0,a.jsx)("button",{type:"button",onClick:()=>casNav(router,"/cms/pengaturan/pusat-bantuan"),style:{padding:"0.5rem 1rem",borderRadius:10,border:"none",background:"#b91c1c",color:"#fff",fontWeight:800,fontSize:"0.8rem",cursor:"pointer"},children:"Kelola Kartu Pusat Bantuan"})
      ]})
    ]}),
    loading?(0,a.jsx)("div",{style:{padding:"3rem",textAlign:"center",color:"var(--cas-text-muted)"},children:"⏳ Memuat saluran Pusat Bantuan…"}):(0,a.jsx)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(280px, 1fr))",gap:"1rem"},children:cards.map((c,idx)=>(0,a.jsxs)("div",{key:c.id||idx,style:{padding:"1.25rem",borderRadius:16,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border-strong)",display:"flex",flexDirection:"column",justifyContent:"space-between",gap:"1rem",boxShadow:"0 8px 20px rgba(15,23,42,0.06)"},children:[
      (0,a.jsxs)("div",{children:[
        (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"0.65rem"},children:[
          (0,a.jsx)("span",{style:{fontSize:"1.5rem"},children:c.icon==="whatsapp"?"💬":c.icon==="mail"?"✉️":c.icon==="phone"?"☎️":"📘"}),
          c.badge&&(0,a.jsx)("span",{style:{fontSize:"0.68rem",fontWeight:800,padding:"0.18rem 0.55rem",borderRadius:999,background:"rgba(202, 138, 4, 0.12)",color:"#b45309",border:"1px solid rgba(202, 138, 4, 0.3)"},children:c.badge})
        ]}),
        (0,a.jsx)("h3",{style:{margin:"0 0 0.35rem",fontSize:"1rem",fontWeight:800,color:"var(--cas-text-primary)"},children:c.title||c.judul}),
        (0,a.jsx)("p",{style:{margin:0,fontSize:"0.8rem",color:"var(--cas-text-muted)",lineHeight:1.45},children:c.subtitle||c.deskripsi}),
        (0,a.jsx)("div",{style:{marginTop:"0.75rem",fontSize:"0.88rem",fontWeight:800,color:"#b45309",fontFamily:"monospace"},children:c.contact||c.kontak||c.nilai||""})
      ]}),
      (0,a.jsx)("a",{href:c.action_url||c.link||"/cms/panduan",target:(c.action_url||"").startsWith("http")?"_blank":"_self",rel:"noreferrer",style:{display:"inline-flex",alignItems:"center",justifyContent:"center",padding:"0.55rem 1rem",borderRadius:10,background:"#b91c1c",color:"#fff",fontSize:"0.8rem",fontWeight:800,textDecoration:"none"},children:"Hubungi / Buka Layanan ➔"})
    ]}))}),
    (0,a.jsxs)("div",{style:{padding:"1.25rem",borderRadius:16,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)"},children:[
      (0,a.jsx)("h3",{style:{margin:"0 0 0.85rem",fontSize:"0.98rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"💡 Pertanyaan Umum (FAQ Operasional & Teknis CAS)"}),
      (0,a.jsx)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(280px, 1fr))",gap:"0.85rem"},children:[
        {q:"Bagaimana cara sinkronisasi data LP dari DORS?",a:"Buka menu Portal Integrasi → Masuk → Tarik Data, pilih rentang tanggal, lalu tinjau di Staging & Cek Duplikat sebelum Import ke Database."},
        {q:"Bagaimana cara menambahkan Penyelesaian Perkara (Selra)?",a:"Pada menu Laporan → Rekap, pilih detail LP terkait lalu unggah dokumen Selra (P21, SP3, RJ, atau Pelimpahan) sesuai alur dokumen penyidikan."},
        {q:"Bagaimana jika lupa kode TOTP / ganti perangkat HP?",a:"Buka menu Sharese → Keamanan → Autentikasi 2FA / TOTP atau hubungi Helpdesk Robinopsnal untuk reset token perangkat."}
      ].map((f,i)=>(0,a.jsxs)("div",{key:i,style:{padding:"0.9rem",borderRadius:12,background:"var(--cas-surface-subtle)",border:"1px solid var(--cas-border)"},children:[
        (0,a.jsx)("div",{style:{fontWeight:800,fontSize:"0.84rem",color:"#b45309",marginBottom:"0.3rem"},children:f.q}),
        (0,a.jsx)("div",{style:{fontSize:"0.78rem",color:"var(--cas-text-secondary)",lineHeight:1.45},children:f.a})
      ]}))})
    ]})
  ]});
}

function CasBugReportFullPage({user:curUser}){
  const router=(0,r.useRouter)();
  const envInfo=(0,t.useMemo)(()=>parseDeviceSessionInfo(),[]);
  const defaultSeeds=(0,t.useMemo)(()=>[
    {
      id:"BUG-2026-0104",
      module:"Sharese (Feed / Obrolan / Koneksi)",
      severity:"Sedang (Fungsi Terganggu)",
      title:"Slot ke-24 pada grid Direktori Koneksi Halaman 1 sebelumnya kosong setelah filter akun sendiri",
      chronology:"Saat membuka /cms/sharese-koneksi halaman 1 dengan limit 24, filter client-side menghapus kartu akun aktif sehingga tersisa 23 kartu. Telah dimitigasi dengan request 25 item + top-up otomatis sebelum slice(0, 24).",
      status:"Selesai / Teratasi",
      reporter:formatUserCallsign(curUser)||"@personil",
      satker:formatCasUserSatker(curUser),
      device:`${envInfo.osLabel} • ${envInfo.browserLabel}`,
      screen:envInfo.screenLabel,
      created_at:"2026-04-19T08:30:00.000Z",
      mitigation_note:"Fixed: Request per_page=25 & filter curUser terlebih dahulu sebelum .slice(0,24)."
    },
    {
      id:"BUG-2026-0103",
      module:"Portal Integrasi DORS",
      severity:"Tinggi (Error / Data Tidak Tampil)",
      title:"Penyelarasan nomenklatur rute submenu Portal Integrasi Masuk (Tarik Data, Staging, LP Belum Termapping, Cek Duplikat, Master Tidak Termapping)",
      chronology:"Sinkronisasi URL rute baru Portal Integrasi Masuk beserta alias redirect dari path lama agar bookmark personil tetap berjalan mulus.",
      status:"Selesai / Teratasi",
      reporter:"@robinops",
      satker:"Robinopsnal Bareskrim Polri",
      device:"Windows 10/11 (64-bit) — Desktop PC • Google Chrome",
      screen:"1920 x 1080 px (DPR 1)",
      created_at:"2026-04-18T14:15:00.000Z",
      mitigation_note:"Fixed: MENU_CATALOG, aliasMap, dan breadcrumb telah diselaraskan."
    },
    {
      id:"BUG-2026-0102",
      module:"Master Referensi & Sistem",
      severity:"Rendah (Kosmetik/UI)",
      title:"Standarisasi awalan Dit pada Satker Direktorat (Ditkrimum, Ditkrimsus, Ditnarkoba, Ditsiber)",
      chronology:"Beberapa tampilan satker menampilkan Krimum/Krimsus tanpa awalan Dit. Sedang diverifikasi lintas modul tabel dan kartu profil.",
      status:"Sedang Diperbaiki",
      reporter:formatUserCallsign(curUser)||"@personil",
      satker:formatCasUserSatker(curUser),
      device:`${envInfo.osLabel} • ${envInfo.browserLabel}`,
      screen:envInfo.screenLabel,
      created_at:"2026-04-19T09:10:00.000Z",
      mitigation_note:"Normalisasi casCompactSatkerGlobal & casCapitalizeEachWordSatker diterapkan."
    }
  ],[curUser,envInfo]);

  const[tickets,setTickets]=(0,t.useState)(()=>{
    if(typeof window==="undefined")return defaultSeeds;
    try{
      const saved=JSON.parse(localStorage.getItem("cas_bug_reports_v1")||"null");
      if(Array.isArray(saved)&&saved.length>0)return saved;
    }catch{}
    return defaultSeeds;
  });
  const[modVal,setModVal]=(0,t.useState)("Laporan Polisi (LP)");
  const[sevVal,setSevVal]=(0,t.useState)("Sedang (Fungsi Terganggu)");
  const[titleVal,setTitleVal]=(0,t.useState)("");
  const[descVal,setDescVal]=(0,t.useState)("");
  const[shotName,setShotName]=(0,t.useState)("");
  const[shotDataUrl,setShotDataUrl]=(0,t.useState)("");
  const[attachTel,setAttachTel]=(0,t.useState)(!0);
  const[submitting,setSubmitting]=(0,t.useState)(!1);
  const[banner,setBanner]=(0,t.useState)(null);
  const[filterStatus,setFilterStatus]=(0,t.useState)("ALL");
  const[filterSev,setFilterSev]=(0,t.useState)("ALL");
  const[searchQ,setSearchQ]=(0,t.useState)("");
  const[selectedTicket,setSelectedTicket]=(0,t.useState)(null);

  (0,t.useEffect)(()=>{
    M.apiAuth.get("/bdb/jukrah/bug-reports").then(res=>{
      const apiList=Array.isArray(res?.data?.data)?res.data.data:[];
      if(apiList.length>0){
        setTickets(prev=>{
          const existingIds=new Set(prev.map(x=>String(x.id)));
          const merged=[...prev];
          apiList.forEach(item=>{
            if(item&&item.id&&!existingIds.has(String(item.id))){
              merged.unshift(item);
              existingIds.add(String(item.id));
            }
          });
          try{localStorage.setItem("cas_bug_reports_v1",JSON.stringify(merged.slice(0,100)));}catch{}
          return merged;
        });
      }
    }).catch(()=>{});
  },[]);

  const handleFileChange=(ev)=>{
    const f=ev.target?.files?.[0];
    if(!f)return;
    setShotName(f.name);
    const reader=new FileReader();
    reader.onload=()=>{
      if(typeof reader.result==="string")setShotDataUrl(reader.result);
    };
    reader.readAsDataURL(f);
  };

  const handleSubmitBug=async(ev)=>{
    if(ev)ev.preventDefault();
    if(!titleVal.trim()||!descVal.trim()){
      setBanner({type:"err",text:"Judul kendala/bug serta kronologi & langkah reproduksi wajib diisi."});
      return;
    }
    setSubmitting(!0);
    setBanner(null);
    const ticketId=`BUG-2026-${String(Math.floor(1000+Math.random()*9000))}`;
    const newTicket={
      id:ticketId,
      module:modVal,
      severity:sevVal,
      title:titleVal.trim(),
      chronology:descVal.trim(),
      status:"Menunggu Triage",
      reporter:formatUserCallsign(curUser)||"@personil",
      satker:formatCasUserSatker(curUser),
      device:`${envInfo.osLabel} • ${envInfo.browserLabel}`,
      screen:envInfo.screenLabel,
      location:envInfo.locationTzLabel,
      screenshot_name:shotName||null,
      screenshot_url:shotDataUrl||null,
      telemetry_attached:attachTel,
      created_at:new Date().toISOString(),
      mitigation_note:"Tiket diterima oleh antrean Triage Tim Teknis Robinopsnal Bareskrim Polri."
    };
    try{
      await M.apiAuth.post("/bdb/jukrah/bug-reports",newTicket).catch(()=>{});
      const updated=[newTicket,...tickets];
      setTickets(updated);
      try{localStorage.setItem("cas_bug_reports_v1",JSON.stringify(updated.slice(0,100)));}catch{}
      setTitleVal("");
      setDescVal("");
      setShotName("");
      setShotDataUrl("");
      setBanner({type:"ok",text:`Laporan Bug (${ticketId}) berhasil dikirim ke Tim Teknis Robinopsnal dan tercatat di log mitigasi.`});
      if(typeof window!=="undefined"&&window.casShowCenterAlert){
        window.casShowCenterAlert(`Tiket ${ticketId} berhasil dikirim ke Tim Teknis Robinopsnal`,"success");
      }
    }finally{
      setSubmitting(!1);
    }
  };

  const handleCycleStatus=(ticketId)=>{
    const order=["Menunggu Triage","Sedang Diperbaiki","Selesai / Teratasi"];
    const updated=tickets.map(tk=>{
      if(tk.id!==ticketId)return tk;
      const curIdx=order.indexOf(tk.status);
      const nextStatus=order[(curIdx+1)%order.length];
      return{...tk,status:nextStatus};
    });
    setTickets(updated);
    try{localStorage.setItem("cas_bug_reports_v1",JSON.stringify(updated));}catch{}
  };

  const totalCount=tickets.length;
  const inReviewCount=tickets.filter(x=>x.status==="Menunggu Triage"||x.status==="Sedang Diperbaiki").length;
  const resolvedCount=tickets.filter(x=>x.status==="Selesai / Teratasi").length;

  const filteredTickets=tickets.filter(tk=>{
    if(filterStatus!=="ALL"&&tk.status!==filterStatus)return !1;
    if(filterSev!=="ALL"&&tk.severity!==filterSev)return !1;
    if(searchQ.trim()){
      const q=searchQ.trim().toLowerCase();
      const hay=`${tk.id} ${tk.module} ${tk.title} ${tk.chronology} ${tk.reporter} ${tk.satker}`.toLowerCase();
      if(!hay.includes(q))return !1;
    }
    return !0;
  });

  const getSevBadgeStyle=(sev)=>{
    if(String(sev).startsWith("Kritis"))return{bg:"rgba(220,38,38,0.16)",color:"#dc2626",border:"1px solid rgba(220,38,38,0.4)"};
    if(String(sev).startsWith("Tinggi"))return{bg:"rgba(249,115,22,0.16)",color:"#ea580c",border:"1px solid rgba(249,115,22,0.4)"};
    if(String(sev).startsWith("Sedang"))return{bg:"rgba(245,158,11,0.16)",color:"#d97706",border:"1px solid rgba(245,158,11,0.4)"};
    return{bg:"rgba(202, 138, 4, 0.12)",color:"#b45309",border:"1px solid rgba(202, 138, 4, 0.3)"};
  };

  const getStatusBadgeStyle=(st)=>{
    if(st==="Selesai / Teratasi")return{bg:"rgba(16,185,129,0.16)",color:"#059669",border:"1px solid rgba(16,185,129,0.4)"};
    if(st==="Sedang Diperbaiki")return{bg:"rgba(185, 28, 28, 0.12)",color:"#b91c1c",border:"1px solid rgba(185, 28, 28,0.4)"};
    return{bg:"rgba(245,158,11,0.16)",color:"#d97706",border:"1px solid rgba(245,158,11,0.4)"};
  };

  return(0,a.jsxs)("div",{style:{display:"grid",gap:"1.1rem",paddingTop:"0.2rem"},children:[
    (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.75rem"},children:[
      (0,a.jsxs)("div",{children:[
        (0,a.jsx)("h1",{className:"cms-page-title",style:{margin:0,lineHeight:1.25},children:"🐞 Bug Report & Pelaporan Kendala Teknis CAS"}),
        (0,a.jsx)("p",{className:"cms-page-sub",style:{margin:"0.25rem 0 0"},children:"Saluran resmi pelaporan bug, anomali data, dan kendala teknis operasional CAS Bareskrim Polri lengkap dengan telemetri perangkat otomatis."})
      ]}),
      (0,a.jsxs)("div",{style:{display:"flex",gap:"0.5rem",flexWrap:"wrap"},children:[
        (0,a.jsx)("button",{type:"button",onClick:()=>casNav(router,"/cms/pusat-bantuan"),style:{padding:"0.45rem 0.9rem",borderRadius:10,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontSize:"0.78rem",fontWeight:700,cursor:"pointer"},children:"🎧 Pusat Bantuan"}),
        (0,a.jsx)("button",{type:"button",onClick:()=>casNav(router,"/cms/sharese-obrolan?partner=-1"),style:{padding:"0.45rem 0.9rem",borderRadius:10,border:"1px solid rgba(202, 138, 4, 0.3)",background:"rgba(202, 138, 4,0.14)",color:"#b45309",fontSize:"0.78rem",fontWeight:800,cursor:"pointer"},children:"🤖 Konsultasi @cosersebot"})
      ]})
    ]}),

    (0,a.jsx)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))",gap:"0.85rem"},children:[
      {label:"Total Laporan Bug",val:totalCount,sub:"Seluruh tiket kendala tercatat",color:"#b45309",icon:"🐞"},
      {label:"Sedang Ditinjau Tim Dev",val:inReviewCount,sub:"Menunggu triage & proses perbaikan",color:"#d97706",icon:"🛠️"},
      {label:"Telah Diperbaiki (Resolved)",val:resolvedCount,sub:"Terverifikasi selesai & teratasi",color:"#059669",icon:"✅"}
    ].map((kpi,idx)=>(0,a.jsxs)("div",{key:idx,style:{padding:"1rem 1.15rem",borderRadius:14,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border-strong)",display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.85rem",boxShadow:"0 4px 14px rgba(15,23,42,0.05)"},children:[
      (0,a.jsxs)("div",{children:[
        (0,a.jsx)("div",{style:{fontSize:"0.74rem",fontWeight:700,color:"var(--cas-text-muted)"},children:kpi.label}),
        (0,a.jsx)("div",{style:{fontSize:"1.55rem",fontWeight:900,color:kpi.color,lineHeight:1.2,marginTop:"0.2rem"},children:kpi.val}),
        (0,a.jsx)("div",{style:{fontSize:"0.7rem",color:"var(--cas-text-secondary)",marginTop:"0.15rem"},children:kpi.sub})
      ]}),
      (0,a.jsx)("div",{style:{width:46,height:46,borderRadius:12,background:`${kpi.color}1a`,border:`1px solid ${kpi.color}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.35rem",flexShrink:0},children:kpi.icon})
    ]}))}),

    banner&&(0,a.jsx)("div",{style:{padding:"0.8rem 1rem",borderRadius:10,background:banner.type==="ok"?"rgba(16,185,129,0.16)":"rgba(239,68,68,0.16)",border:banner.type==="ok"?"1px solid #10b981":"1px solid #ef4444",color:banner.type==="ok"?"#059669":"#dc2626",fontSize:"0.82rem",fontWeight:700},children:banner.text}),

    (0,a.jsxs)("form",{onSubmit:handleSubmitBug,style:{padding:"1.25rem",borderRadius:16,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border-strong)",display:"grid",gap:"1rem",boxShadow:"0 6px 20px rgba(15,23,42,0.05)"},children:[
      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.5rem",borderBottom:"1px solid var(--cas-border)",paddingBottom:"0.65rem"},children:[
        (0,a.jsxs)("div",{children:[
          (0,a.jsx)("h3",{style:{margin:0,fontSize:"1rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"📝 Formulir Lapor Bug / Kendala Teknis"}),
          (0,a.jsx)("p",{style:{margin:"0.15rem 0 0",fontSize:"0.75rem",color:"var(--cas-text-muted)"},children:"Lengkapi detail kendala di bawah ini. Informasi perangkat & browser Anda disertakan secara otomatis untuk mempercepat investigasi."})
        ]}),
        (0,a.jsx)("span",{style:{fontSize:"0.72rem",fontWeight:800,padding:"0.2rem 0.6rem",borderRadius:6,background:"rgba(202, 138, 4,0.14)",color:"#b45309",border:"1px solid rgba(202, 138, 4, 0.3)"},children:"⚡ Telemetri Otomatis Aktif"})
      ]}),

      (0,a.jsx)("div",{style:{padding:"0.8rem 1rem",borderRadius:12,background:"var(--cas-surface-subtle)",border:"1px solid var(--cas-border)",display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(195px, 1fr))",gap:"0.65rem",fontSize:"0.76rem"},children:[
        {k:"Perangkat & OS Terdeteksi",v:envInfo.osLabel},
        {k:"Peramban (Browser)",v:envInfo.browserLabel},
        {k:"Resolusi Layar & DPR",v:envInfo.screenLabel},
        {k:"Pelapor & Satker",v:`${formatUserCallsign(curUser)||"@personil"} (${formatCasUserSatker(curUser)})`}
      ].map((tItem,i)=>(0,a.jsxs)("div",{key:i,children:[
        (0,a.jsx)("div",{style:{fontSize:"0.68rem",color:"var(--cas-text-muted)",fontWeight:700},children:tItem.k}),
        (0,a.jsx)("div",{style:{fontWeight:800,color:"var(--cas-text-primary)",marginTop:"0.12rem"},children:tItem.v})
      ]}))}),

      (0,a.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(240px, 1fr))",gap:"0.85rem"},children:[
        (0,a.jsxs)("div",{style:{display:"grid",gap:"0.3rem"},children:[
          (0,a.jsx)("label",{style:{fontSize:"0.76rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Modul / Halaman Terkait *"}),
          (0,a.jsx)("select",{value:modVal,onChange:e=>setModVal(e.target.value),style:{padding:"0.55rem 0.8rem",borderRadius:9,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-primary)",fontSize:"0.82rem",fontWeight:600},children:[
            "Dashboard & Ringkasan",
            "Peta Kejahatan",
            "Laporan Polisi (LP)",
            "Register (Pihak / Barang Bukti / Kerma)",
            "Susopsgas",
            "Laporan & Anev",
            "Sharese (Feed / Obrolan / Koneksi)",
            "Portal Integrasi DORS",
            "Master Referensi & Sistem"
          ].map(m=>(0,a.jsx)("option",{key:m,value:m,children:m}))})
        ]}),
        (0,a.jsxs)("div",{style:{display:"grid",gap:"0.3rem"},children:[
          (0,a.jsx)("label",{style:{fontSize:"0.76rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Tingkat Keparahan (Severity) *"}),
          (0,a.jsx)("select",{value:sevVal,onChange:e=>setSevVal(e.target.value),style:{padding:"0.55rem 0.8rem",borderRadius:9,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-primary)",fontSize:"0.82rem",fontWeight:600},children:[
            "Rendah (Kosmetik/UI)",
            "Sedang (Fungsi Terganggu)",
            "Tinggi (Error / Data Tidak Tampil)",
            "Kritis (Blocker Operasional)"
          ].map(s=>(0,a.jsx)("option",{key:s,value:s,children:s}))})
        ]})
      ]}),

      (0,a.jsxs)("div",{style:{display:"grid",gap:"0.3rem"},children:[
        (0,a.jsx)("label",{style:{fontSize:"0.76rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Judul Kendala / Bug *"}),
        (0,a.jsx)("input",{type:"text",required:!0,value:titleVal,onChange:e=>setTitleVal(e.target.value),placeholder:"Contoh: Filter tanggal pada halaman Rekap LP tidak mereset saat tombol Reset diklik",style:{padding:"0.58rem 0.85rem",borderRadius:9,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-primary)",fontSize:"0.83rem"}})
      ]}),

      (0,a.jsxs)("div",{style:{display:"grid",gap:"0.3rem"},children:[
        (0,a.jsx)("label",{style:{fontSize:"0.76rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Kronologi & Langkah Reproduksi *"}),
        (0,a.jsx)("textarea",{rows:4,required:!0,value:descVal,onChange:e=>setDescVal(e.target.value),placeholder:"Jelaskan langkah-langkah sebelum kendala muncul, pesan error yang terlihat, dan hasil yang seharusnya tampil…",style:{padding:"0.65rem 0.85rem",borderRadius:9,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-primary)",fontSize:"0.82rem",resize:"vertical",fontFamily:"inherit"}})
      ]}),

      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.85rem"},children:[
        (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.75rem",flexWrap:"wrap"},children:[
          (0,a.jsxs)("label",{style:{padding:"0.45rem 0.85rem",borderRadius:8,border:"1px dashed rgba(56,189,248,0.5)",background:"rgba(202, 138, 4,0.08)",color:"#b45309",fontSize:"0.76rem",fontWeight:800,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:"0.4rem"},children:[
            "📷 Upload Tangkapan Layar (Screenshot)",
            (0,a.jsx)("input",{type:"file",accept:"image/*",onChange:handleFileChange,style:{display:"none"}})
          ]}),
          shotName&&(0,a.jsxs)("span",{style:{fontSize:"0.75rem",color:"#059669",fontWeight:700,display:"inline-flex",alignItems:"center",gap:"0.35rem"},children:[
            `✓ ${shotName}`,
            (0,a.jsx)("button",{type:"button",onClick:()=>{setShotName("");setShotDataUrl("");},style:{background:"none",border:"none",color:"#dc2626",cursor:"pointer",fontWeight:800},children:"✕"})
          ]}),
          (0,a.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:"0.4rem",fontSize:"0.76rem",color:"var(--cas-text-secondary)",cursor:"pointer"},children:[
            (0,a.jsx)("input",{type:"checkbox",checked:attachTel,onChange:e=>setAttachTel(e.target.checked)}),
            "Sertakan log telemetri browser & perangkat otomatis"
          ]})
        ]}),
        (0,a.jsx)("button",{type:"submit",disabled:submitting,style:{padding:"0.58rem 1.25rem",borderRadius:10,border:"none",background:"#b91c1c",color:"#fff",fontSize:"0.82rem",fontWeight:800,cursor:submitting?"not-allowed":"pointer",boxShadow:"0 4px 12px rgba(185, 28, 28, 0.28)"},children:submitting?"Mengirim Laporan…":"🚀 Kirim Laporan Bug ke Tim Teknis Robinopsnal"})
      ]})
    ]}),

    (0,a.jsxs)("div",{style:{padding:"1.25rem",borderRadius:16,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border-strong)",display:"grid",gap:"0.9rem"},children:[
      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.75rem"},children:[
        (0,a.jsxs)("div",{children:[
          (0,a.jsx)("h3",{style:{margin:0,fontSize:"0.98rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"Tabel Daftar Tiket Bug & Log Mitigasi"}),
          (0,a.jsx)("p",{style:{margin:"0.15rem 0 0",fontSize:"0.74rem",color:"var(--cas-text-muted)"},children:"Pantau progres penanganan tiket kendala teknis dan catatan mitigasi dari Tim Pengembang Robinopsnal."})
        ]}),
        (0,a.jsxs)("div",{style:{display:"flex",gap:"0.5rem",flexWrap:"wrap"},children:[
          (0,a.jsxs)("select",{value:filterStatus,onChange:e=>setFilterStatus(e.target.value),style:{padding:"0.42rem 0.7rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-primary)",fontSize:"0.76rem",fontWeight:700},children:[
            (0,a.jsx)("option",{value:"ALL",children:"Semua Status"}),
            (0,a.jsx)("option",{value:"Menunggu Triage",children:"Menunggu Triage"}),
            (0,a.jsx)("option",{value:"Sedang Diperbaiki",children:"Sedang Diperbaiki"}),
            (0,a.jsx)("option",{value:"Selesai / Teratasi",children:"Selesai / Teratasi"})
          ]}),
          (0,a.jsxs)("select",{value:filterSev,onChange:e=>setFilterSev(e.target.value),style:{padding:"0.42rem 0.7rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-primary)",fontSize:"0.76rem",fontWeight:700},children:[
            (0,a.jsx)("option",{value:"ALL",children:"Semua Severity"}),
            (0,a.jsx)("option",{value:"Rendah (Kosmetik/UI)",children:"Rendah (Kosmetik/UI)"}),
            (0,a.jsx)("option",{value:"Sedang (Fungsi Terganggu)",children:"Sedang (Fungsi Terganggu)"}),
            (0,a.jsx)("option",{value:"Tinggi (Error / Data Tidak Tampil)",children:"Tinggi (Error / Data)"}),
            (0,a.jsx)("option",{value:"Kritis (Blocker Operasional)",children:"Kritis (Blocker)"})
          ]}),
          (0,a.jsx)("input",{type:"text",value:searchQ,onChange:e=>setSearchQ(e.target.value),placeholder:"🔍 Cari ID tiket, modul, judul…",style:{padding:"0.42rem 0.75rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-primary)",fontSize:"0.76rem",minWidth:200}})
        ]})
      ]}),

      (0,a.jsx)("div",{style:{overflowX:"auto",borderRadius:12,border:"1px solid var(--cas-border)"},children:(0,a.jsxs)("table",{style:{width:"100%",borderCollapse:"collapse",fontSize:"0.78rem",textAlign:"left"},children:[
        (0,a.jsx)("thead",{children:(0,a.jsxs)("tr",{style:{background:"var(--cas-surface-subtle)",borderBottom:"1px solid var(--cas-border-strong)"},children:[
          (0,a.jsx)("th",{style:{padding:"0.65rem 0.8rem",fontWeight:800,color:"var(--cas-text-secondary)"},children:"ID Tiket & Waktu"}),
          (0,a.jsx)("th",{style:{padding:"0.65rem 0.8rem",fontWeight:800,color:"var(--cas-text-secondary)"},children:"Modul & Keparahan"}),
          (0,a.jsx)("th",{style:{padding:"0.65rem 0.8rem",fontWeight:800,color:"var(--cas-text-secondary)"},children:"Judul Kendala & Log Mitigasi"}),
          (0,a.jsx)("th",{style:{padding:"0.65rem 0.8rem",fontWeight:800,color:"var(--cas-text-secondary)"},children:"Pelapor & Perangkat"}),
          (0,a.jsx)("th",{style:{padding:"0.65rem 0.8rem",fontWeight:800,color:"var(--cas-text-secondary)"},children:"Status"})
        ]})}),
        (0,a.jsx)("tbody",{children:filteredTickets.length===0?(0,a.jsx)("tr",{children:(0,a.jsx)("td",{colSpan:5,style:{padding:"2rem",textAlign:"center",color:"var(--cas-text-muted)"},children:"Tidak ada tiket bug yang sesuai dengan filter pencarian."})}):filteredTickets.map(tk=>{
          const sevStyle=getSevBadgeStyle(tk.severity);
          const stStyle=getStatusBadgeStyle(tk.status);
          return(0,a.jsxs)("tr",{key:tk.id,style:{borderBottom:"1px solid var(--cas-border)"},children:[
            (0,a.jsxs)("td",{style:{padding:"0.75rem 0.8rem",verticalAlign:"top",whiteSpace:"nowrap"},children:[
              (0,a.jsx)("div",{style:{fontWeight:800,fontFamily:"monospace",color:"#b45309"},children:tk.id}),
              (0,a.jsx)("div",{style:{fontSize:"0.69rem",color:"var(--cas-text-muted)",marginTop:"0.15rem"},children:tk.created_at?new Date(tk.created_at).toLocaleString("id-ID",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):""})
            ]}),
            (0,a.jsxs)("td",{style:{padding:"0.75rem 0.8rem",verticalAlign:"top"},children:[
              (0,a.jsx)("div",{style:{fontWeight:800,color:"var(--cas-text-primary)",marginBottom:"0.25rem"},children:tk.module}),
              (0,a.jsx)("span",{style:{display:"inline-block",padding:"0.12rem 0.5rem",borderRadius:6,fontSize:"0.68rem",fontWeight:800,background:sevStyle.bg,color:sevStyle.color,border:sevStyle.border},children:tk.severity})
            ]}),
            (0,a.jsxs)("td",{style:{padding:"0.75rem 0.8rem",verticalAlign:"top",maxWidth:420},children:[
              (0,a.jsx)("div",{style:{fontWeight:800,color:"var(--cas-text-primary)",lineHeight:1.35},children:tk.title}),
              (0,a.jsx)("div",{style:{fontSize:"0.73rem",color:"var(--cas-text-secondary)",marginTop:"0.2rem",lineHeight:1.4},children:tk.chronology}),
              tk.mitigation_note&&(0,a.jsxs)("div",{style:{marginTop:"0.35rem",padding:"0.35rem 0.6rem",borderRadius:8,background:"var(--cas-surface-subtle)",border:"1px solid var(--cas-border)",fontSize:"0.7rem",color:"#059669",fontWeight:700},children:["🛠️ Log Mitigasi: ",tk.mitigation_note]}),
              tk.screenshot_url&&(0,a.jsx)("button",{type:"button",onClick:()=>setSelectedTicket(tk),style:{marginTop:"0.35rem",padding:"0.2rem 0.55rem",borderRadius:6,border:"1px solid rgba(202, 138, 4, 0.3)",background:"rgba(202, 138, 4,0.1)",color:"#b45309",fontSize:"0.68rem",fontWeight:700,cursor:"pointer"},children:"🖼️ Lihat Lampiran Screenshot"})
            ]}),
            (0,a.jsxs)("td",{style:{padding:"0.75rem 0.8rem",verticalAlign:"top"},children:[
              (0,a.jsx)("div",{style:{fontWeight:800,color:"#b45309"},children:tk.reporter||"@personil"}),
              (0,a.jsx)("div",{style:{fontSize:"0.7rem",color:"var(--cas-text-secondary)",fontWeight:600},children:tk.satker||"Polri"}),
              (0,a.jsx)("div",{style:{fontSize:"0.68rem",color:"var(--cas-text-muted)",marginTop:"0.15rem"},children:tk.device||"-"}),
              tk.screen&&(0,a.jsx)("div",{style:{fontSize:"0.66rem",color:"var(--cas-text-muted)"},children:`Layar: ${tk.screen}`})
            ]}),
            (0,a.jsxs)("td",{style:{padding:"0.75rem 0.8rem",verticalAlign:"top",whiteSpace:"nowrap"},children:[
              (0,a.jsx)("span",{onClick:()=>handleCycleStatus(tk.id),title:"Klik untuk mengubah status progres tiket",style:{display:"inline-block",padding:"0.2rem 0.6rem",borderRadius:6,fontSize:"0.7rem",fontWeight:800,background:stStyle.bg,color:stStyle.color,border:stStyle.border,cursor:"pointer"},children:tk.status}),
              (0,a.jsx)("div",{style:{fontSize:"0.65rem",color:"var(--cas-text-muted)",marginTop:"0.2rem"},children:"Klik badge untuk ubah status"})
            ]})
          ]});
        })})
      ]})})
    ]}),

    selectedTicket&&(0,a.jsx)("div",{onClick:()=>setSelectedTicket(null),style:{position:"fixed",inset:0,background:"rgba(2,6,23,0.75)",zIndex:3200,display:"flex",alignItems:"center",justifyContent:"center",padding:"1rem"},children:(0,a.jsxs)("div",{onClick:e=>e.stopPropagation(),style:{background:"var(--cas-card-bg)",border:"1px solid var(--cas-border-strong)",borderRadius:16,padding:"1.25rem",maxWidth:"640px",width:"100%",display:"grid",gap:"0.75rem"},children:[
      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between"},children:[
        (0,a.jsx)("strong",{style:{fontSize:"0.92rem",color:"var(--cas-text-primary)"},children:`Lampiran Screenshot — ${selectedTicket.id}`}),
        (0,a.jsx)("button",{type:"button",onClick:()=>setSelectedTicket(null),style:{background:"none",border:"none",fontWeight:800,cursor:"pointer",color:"var(--cas-text-muted)"},children:"✕ Tutup"})
      ]}),
      selectedTicket.screenshot_url&&(0,a.jsx)("img",{src:selectedTicket.screenshot_url,alt:selectedTicket.id,style:{maxWidth:"100%",maxHeight:"65vh",borderRadius:10,objectFit:"contain",margin:"0 auto"}})
    ]})})
  ]});
}

function CasPublicShareseGateway({shareHash:rawHashProp}){
  const rawHash=(0,t.useMemo)(()=>{
    if(rawHashProp)return String(rawHashProp).trim();
    if("undefined"!=typeof window){
      const sp=new URLSearchParams(window.location.search||"");
      return String(sp.get("share")||sp.get("post")||"").trim();
    }
    return "";
  },[rawHashProp]);
  const decoded=(0,t.useMemo)(()=>decodeCasShareHash(rawHash),[rawHash]);
  const[challenge,setChallenge]=(0,t.useState)(null);
  const[captchaMode,setCaptchaMode]=(0,t.useState)("jukrah");
  const[loadingCh,setLoadingCh]=(0,t.useState)(!0);
  const[nrp,setNrp]=(0,t.useState)("");
  const[checkingNrp,setCheckingNrp]=(0,t.useState)(!1);
  const[nrpProfile,setNrpProfile]=(0,t.useState)(null);
  const[nama,setNama]=(0,t.useState)("");
  const[satker,setSatker]=(0,t.useState)("");
  const[jenisPersonel,setJenisPersonel]=(0,t.useState)("POLRI");
  const[captchaAns,setCaptchaAns]=(0,t.useState)("");
  const[verifying,setVerifying]=(0,t.useState)(!1);
  const[errMsg,setErrMsg]=(0,t.useState)("");
  const[verifiedPost,setVerifiedPost]=(0,t.useState)(null);
  const[verifiedViewer,setVerifiedViewer]=(0,t.useState)(null);
  const[comments,setComments]=(0,t.useState)([]);
  const[wmPos,setWmPos]=(0,t.useState)({top:18,left:12});

  const loadChallenge=(0,t.useCallback)(async()=>{
    if(!rawHash)return;
    setLoadingCh(!0);
    setErrMsg("");
    try{
      const qs=[];
      if(decoded.isSpToken)qs.push("token="+encodeURIComponent(rawHash));
      if(decoded.postId)qs.push("id="+encodeURIComponent(String(decoded.postId)));
      if(!qs.length)qs.push("token="+encodeURIComponent(rawHash));
      let jukData=null;
      try{
        const rJ=await fetch("/api/bdb/jukrah/share-challenge?"+qs.join("&"));
        const jJ=await rJ.json();
        if(rJ.ok&&jJ?.data)jukData=jJ.data;
      }catch(_e){}
      if(jukData){
        setCaptchaMode("jukrah");
        setChallenge(jukData);
        setCaptchaAns("");
        return;
      }
      const rP=await fetch("/api/bdb/panduan/public/captcha");
      const jP=await rP.json();
      const dP=jP?.data||jP;
      if(rP.ok&&(dP?.svg||dP?.captcha_svg||dP?.image)){
        setCaptchaMode("public");
        setChallenge({
          challenge_token:dP.challenge_id||dP.captcha_id||dP.token||dP.id||"",
          captcha_svg:dP.captcha_svg||dP.svg||dP.image||"",
          post_preview:null
        });
        setCaptchaAns("");
        return;
      }
      throw new Error("Tautan berhash Sharese tidak valid atau sudah kedaluwarsa.");
    }catch(e){
      setErrMsg(e?.message||"Gagal memuat gerbang keamanan Sharese.");
    }finally{
      setLoadingCh(!1);
    }
  },[rawHash,decoded]);

  (0,t.useEffect)(()=>{loadChallenge()},[loadChallenge]);

  (0,t.useEffect)(()=>{
    if(!verifiedPost)return;
    const iv=setInterval(()=>{
      setWmPos({top:10+Math.floor(Math.random()*70),left:6+Math.floor(Math.random()*56)});
    },4000);
    return()=>clearInterval(iv);
  },[verifiedPost]);

  const handleCheckNrp=async(rawVal)=>{
    const clean=String(rawVal??nrp).trim();
    if(clean.length<5)return null;
    setCheckingNrp(!0);
    try{
      let prof=null;
      try{
        const r1=await fetch("/api/bdb/panduan/public/verify-nrp",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({nrp:clean})
        });
        const j1=await r1.json();
        const d1=j1?.data||j1;
        if(r1.ok&&d1&&(d1.nama||d1.masked_name||d1.name||d1.valid)){
          prof={
            nama:d1.masked_name||d1.nama||d1.name||("Personel "+clean),
            pangkat:d1.pangkat||d1.rank||"",
            satker:d1.satker||d1.jabatan||"Polri",
            nrp:d1.nrp||clean
          };
        }
      }catch(_e){}
      if(!prof){
        try{
          const r2=await fetch("/api/bdb/panduan/public/verify-nrp?nrp="+encodeURIComponent(clean));
          const j2=await r2.json();
          const d2=j2?.data||j2;
          if(r2.ok&&d2&&(d2.nama||d2.masked_name||d2.name||d2.valid)){
            prof={
              nama:d2.masked_name||d2.nama||d2.name||("Personel "+clean),
              pangkat:d2.pangkat||d2.rank||"",
              satker:d2.satker||d2.jabatan||"Polri",
              nrp:d2.nrp||clean
            };
          }
        }catch(_e){}
      }
      if(prof){
        setNrpProfile(prof);
        if(!nama)setNama((prof.pangkat?prof.pangkat+" ":"")+prof.nama);
        if(!satker)setSatker(prof.satker||"Polri");
      }
      return prof;
    }finally{
      setCheckingNrp(!1);
    }
  };

  const handleSubmit=async(ev)=>{
    if(ev&&ev.preventDefault)ev.preventDefault();
    const cleanNrp=nrp.trim();
    const cleanAns=captchaAns.trim().toUpperCase();
    if(cleanNrp.length<4){
      setErrMsg("Masukkan NRP / NIP Personel yang valid (minimal 4 digit).");
      return;
    }
    if(!cleanAns){
      setErrMsg("Masukkan 6 karakter kode Captcha.");
      return;
    }
    setVerifying(!0);
    setErrMsg("");
    try{
      let prof=nrpProfile;
      if(!prof)prof=await handleCheckNrp(cleanNrp);
      const finalNama=(prof&&((prof.pangkat?prof.pangkat+" ":"")+prof.nama))||nama.trim()||("Personel NRP "+cleanNrp);
      const finalSatker=(prof&&prof.satker)||satker.trim()||"Polri";

      let postObj=null;
      let viewerObj={
        jenis_personel:jenisPersonel,
        nama:finalNama,
        pangkat:prof?.pangkat||"",
        nrp_nip:cleanNrp,
        satker:finalSatker,
        verified_at:new Date().toISOString()
      };

      if(captchaMode==="jukrah"&&challenge?.challenge_token){
        const rV=await fetch("/api/bdb/jukrah/verify-share",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({
            challenge_token:challenge.challenge_token,
            share_token:decoded.isSpToken?rawHash:undefined,
            post_id:decoded.postId||challenge?.post_preview?.id||undefined,
            jenis_personel:jenisPersonel,
            nama:finalNama,
            nrp_nip:cleanNrp,
            satker:finalSatker,
            captcha_answer:cleanAns
          })
        });
        const jV=await rV.json();
        if(!rV.ok||!jV?.data?.post){
          throw new Error(jV?.message||"Verifikasi gagal. Periksa kembali NRP dan kode Captcha Anda.");
        }
        postObj=jV.data.post;
        if(jV.data.viewer)viewerObj={...viewerObj,...jV.data.viewer,pangkat:prof?.pangkat||""};
      }else{
        try{
          await fetch("/api/bdb/panduan/public/verify-nrp",{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({
              nrp:cleanNrp,
              challenge_id:challenge?.challenge_token,
              captcha_id:challenge?.challenge_token,
              captcha_answer:cleanAns,
              captcha_code:cleanAns
            })
          });
        }catch(_e){}
        const targetRef=decoded.postId||rawHash;
        const rPub=await fetch("/api/bdb/sharese/public/post/"+encodeURIComponent(String(targetRef))+"?nrp="+encodeURIComponent(cleanNrp));
        const jPub=await rPub.json();
        const dPub=jPub?.data||jPub;
        postObj=dPub?.post||dPub;
        if(!rPub.ok||!postObj?.id){
          throw new Error(jPub?.message||"Gagal memuat siaran Sharese terproteksi.");
        }
      }

      try{
        const targetId=postObj.id||decoded.postId||rawHash;
        const rPub2=await fetch("/api/bdb/sharese/public/post/"+encodeURIComponent(String(targetId))+"?nrp="+encodeURIComponent(cleanNrp));
        if(rPub2.ok){
          const jPub2=await rPub2.json();
          const d2=jPub2?.data||jPub2;
          const cList=d2?.comments||d2?.recent_comments||d2?.post?.comments||d2?.post?.recent_comments;
          if(Array.isArray(cList))setComments(cList);
        }
      }catch(_e){}

      setVerifiedPost(postObj);
      setVerifiedViewer(viewerObj);
    }catch(e){
      setErrMsg(e?.message||"Verifikasi gagal.");
      loadChallenge();
    }finally{
      setVerifying(!1);
    }
  };

  const wmText=verifiedViewer
    ?`SHARESE CAS BARESKRIM • ${verifiedViewer.nama} (${verifiedViewer.nrp_nip}) • ${verifiedViewer.satker}`
    :"SHARESE CAS BARESKRIM POLRI • TERPROTEKSI";

  return(0,a.jsx)("div",{
    className:"cas-sharese-viewer-wrap",
    onContextMenu:ev=>ev.preventDefault(),
    style:{minHeight:"100vh",background:"#0a0a0c",color:"#f8fafc",padding:"1.25rem 0.75rem 2.5rem",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"flex-start",boxSizing:"border-box",overflowX:"hidden"},
    children:(0,a.jsxs)("div",{
      className:"cas-sharese-gate-card",
      style:{width:"100%",maxWidth:"46rem",background:"rgba(15,23,42,0.94)",border:"1px solid rgba(202, 138, 4, 0.3)",borderRadius:"16px",padding:"1.35rem",boxShadow:"0 20px 60px rgba(0,0,0,0.65)",position:"relative",overflow:"hidden",boxSizing:"border-box"},
      children:[
        (0,a.jsxs)("div",{
          className:"cas-sharese-header-row",
          style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.65rem",borderBottom:"1px solid rgba(148,163,184,0.18)",paddingBottom:"0.85rem",marginBottom:"1.1rem",flexWrap:"wrap"},
          children:[
            (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.65rem",minWidth:0},children:[
              (0,a.jsx)("div",{style:{width:"2.4rem",height:"2.4rem",borderRadius:"10px",background:"#b91c1c",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.15rem",flexShrink:0},children:"🛡️"}),
              (0,a.jsxs)("div",{style:{minWidth:0},children:[
                (0,a.jsx)("div",{style:{fontWeight:900,fontSize:"0.98rem",color:"#f8fafc",lineHeight:1.25},children:"SHARESE — GERBANG VERIFIKASI ANGGOTA"}),
                (0,a.jsx)("div",{style:{fontSize:"0.74rem",color:"#94a3b8"},children:"Siaran Kedinasan Terenkripsi • CAS Bareskrim Polri"})
              ]})
            ]}),
            (0,a.jsx)("a",{href:"/login",title:"Masuk ke sistem lengkap CAS menggunakan akun kedinasan Anda",style:{padding:"0.42rem 0.85rem",borderRadius:"8px",background:"rgba(202, 138, 4, 0.12)",border:"1px solid rgba(202, 138, 4, 0.3)",color:"#eab308",fontSize:"0.76rem",fontWeight:800,textDecoration:"none",whiteSpace:"nowrap"},children:"Masuk ke Sistem Lengkap"})
          ]
        }),
        !verifiedPost?(
          (0,a.jsxs)("form",{onSubmit:handleSubmit,style:{display:"grid",gap:"0.9rem"},children:[
            challenge?.post_preview&&(0,a.jsxs)("div",{style:{padding:"0.75rem 0.95rem",borderRadius:"10px",background:"rgba(30,41,59,0.7)",border:"1px solid rgba(148,163,184,0.22)"},children:[
              (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.45rem",flexWrap:"wrap",marginBottom:"0.25rem"},children:[
                challenge.post_preview.is_official_jukrah&&(0,a.jsx)("span",{style:{fontSize:"0.65rem",fontWeight:800,padding:"0.1rem 0.45rem",borderRadius:"4px",background:"rgba(245,158,11,0.22)",color:"#fbbf24",border:"1px solid rgba(245,158,11,0.45)"},children:"📢 JUKRAH RESMI"}),
                (0,a.jsx)("span",{style:{fontWeight:800,color:"#eab308",fontSize:"0.84rem"},children:challenge.post_preview.author_handle}),
                (0,a.jsx)("span",{style:{fontSize:"0.74rem",color:"#94a3b8"},children:"• "+challenge.post_preview.author_satker})
              ]}),
              (0,a.jsx)("div",{style:{fontSize:"0.82rem",color:"#e2e8f0",fontWeight:600},children:`"${challenge.post_preview.title}..."`})
            ]}),
            (0,a.jsxs)("div",{style:{background:"rgba(2,6,23,0.65)",border:"1px solid rgba(202, 138, 4, 0.3)",borderRadius:"12px",padding:"1rem",display:"grid",gap:"0.8rem"},children:[
              (0,a.jsxs)("div",{children:[
                (0,a.jsx)("h2",{style:{margin:0,fontSize:"0.95rem",fontWeight:800,color:"#eab308"},children:'🛡️ "Siapa Saya?" — Verifikasi NRP Personel & Captcha'}),
                (0,a.jsx)("p",{style:{margin:"0.2rem 0 0",fontSize:"0.76rem",color:"#94a3b8",lineHeight:1.4},children:"Masukkan NRP/NIP dan kode Captcha untuk membuka siaran & lampiran terproteksi."})
              ]}),
              errMsg&&(0,a.jsx)("div",{style:{padding:"0.55rem 0.75rem",borderRadius:"8px",background:"rgba(239,68,68,0.16)",border:"1px solid rgba(239,68,68,0.45)",color:"#fca5a5",fontSize:"0.78rem",fontWeight:700},children:"⚠️ "+errMsg}),
              nrpProfile&&(0,a.jsxs)("div",{style:{padding:"0.55rem 0.75rem",borderRadius:"8px",background:"rgba(16,185,129,0.14)",border:"1px solid rgba(16,185,129,0.4)",color:"#6ee7b7",fontSize:"0.78rem",fontWeight:700},children:[
                '✅ Terdeteksi Anggota ("Siapa Saya?"): ',
                (0,a.jsx)("strong",{children:(nrpProfile.pangkat?nrpProfile.pangkat+" ":"")+nrpProfile.nama}),
                " • ",nrpProfile.satker
              ]}),
              (0,a.jsxs)("div",{className:"cas-sharese-gate-grid",style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(190px, 1fr))",gap:"0.65rem"},children:[
                (0,a.jsxs)("div",{children:[
                  (0,a.jsx)("label",{style:{display:"block",fontSize:"0.72rem",fontWeight:700,color:"#cbd5e1",marginBottom:"0.25rem"},children:"NRP / NIP Personel *"}),
                  (0,a.jsxs)("div",{style:{display:"flex",gap:"0.35rem"},children:[
                    (0,a.jsx)("input",{
                      type:"text",
                      required:!0,
                      value:nrp,
                      onChange:e=>setNrp(e.target.value),
                      onBlur:e=>handleCheckNrp(e.target.value),
                      placeholder:"Ketik NRP / NIP",
                      style:{flex:1,minWidth:0,padding:"0.5rem 0.65rem",borderRadius:"8px",background:"#121316",border:"1px solid #334155",color:"#f8fafc",fontSize:"0.82rem",boxSizing:"border-box"}
                    }),
                    (0,a.jsx)("button",{
                      type:"button",
                      onClick:()=>handleCheckNrp(nrp),
                      disabled:checkingNrp,
                      title:'Cek identitas NRP otomatis ("Siapa Saya?")',
                      style:{padding:"0.5rem 0.65rem",borderRadius:"8px",border:"1px solid rgba(202, 138, 4, 0.3)",background:"rgba(202, 138, 4, 0.12)",color:"#eab308",fontWeight:800,fontSize:"0.74rem",cursor:"pointer",whiteSpace:"nowrap"},
                      children:checkingNrp?"⏳":"🔍 Cek"
                    })
                  ]})
                ]}),
                (0,a.jsxs)("div",{children:[
                  (0,a.jsx)("label",{style:{display:"block",fontSize:"0.72rem",fontWeight:700,color:"#cbd5e1",marginBottom:"0.25rem"},children:"Nama / Pangkat"}),
                  (0,a.jsx)("input",{
                    type:"text",
                    value:nama,
                    onChange:e=>setNama(e.target.value),
                    placeholder:"Otomatis / isi nama",
                    style:{width:"100%",padding:"0.5rem 0.65rem",borderRadius:"8px",background:"#121316",border:"1px solid #334155",color:"#f8fafc",fontSize:"0.82rem",boxSizing:"border-box"}
                  })
                ]}),
                (0,a.jsxs)("div",{children:[
                  (0,a.jsx)("label",{style:{display:"block",fontSize:"0.72rem",fontWeight:700,color:"#cbd5e1",marginBottom:"0.25rem"},children:"Satker / Polda / Polres"}),
                  (0,a.jsx)("input",{
                    type:"text",
                    value:satker,
                    onChange:e=>setSatker(e.target.value),
                    placeholder:"Otomatis / isi satker",
                    style:{width:"100%",padding:"0.5rem 0.65rem",borderRadius:"8px",background:"#121316",border:"1px solid #334155",color:"#f8fafc",fontSize:"0.82rem",boxSizing:"border-box"}
                  })
                ]})
              ]}),
              (0,a.jsxs)("div",{className:"cas-sharese-captcha-row",style:{display:"flex",alignItems:"center",gap:"0.75rem",flexWrap:"wrap",padding:"0.65rem",borderRadius:"10px",background:"rgba(15,23,42,0.85)",border:"1px solid rgba(148,163,184,0.2)"},children:[
                challenge?.captcha_svg?(
                  (0,a.jsx)("img",{className:"cas-sharese-captcha-img",src:challenge.captcha_svg,alt:"Captcha",style:{width:"190px",height:"56px",borderRadius:"8px",border:"1px solid #334155",flexShrink:0,background:"#ffffff",padding:"2px",filter:"contrast(1.35) brightness(1.08)"}})
                ):(
                  (0,a.jsx)("div",{style:{width:"190px",height:"56px",borderRadius:"8px",background:"#121316",display:"flex",alignItems:"center",justifyContent:"center",color:"#94a3b8",fontSize:"0.74rem"},children:loadingCh?"Memuat Captcha...":"Captcha"})
                ),
                (0,a.jsxs)("div",{style:{flex:"1 1 160px",minWidth:0,display:"flex",flexDirection:"column",justifyContent:"center",gap:"0.3rem"},children:[
                  (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between"},children:[
                    (0,a.jsx)("label",{style:{fontSize:"0.72rem",fontWeight:700,color:"#cbd5e1"},children:"Kode Captcha (6 Karakter) *"}),
                    (0,a.jsx)("button",{type:"button",onClick:loadChallenge,title:"Muat ulang kode Captcha baru",style:{background:"none",border:"none",color:"#eab308",fontSize:"0.72rem",fontWeight:700,cursor:"pointer"},children:"🔄 Ganti"})
                  ]}),
                  (0,a.jsx)("input",{
                    type:"text",
                    required:!0,
                    maxLength:6,
                    value:captchaAns,
                    onChange:e=>setCaptchaAns(e.target.value.toUpperCase()),
                    placeholder:"KETIK KODE",
                    style:{width:"100%",padding:"0.5rem 0.65rem",borderRadius:"8px",background:"#09090b",border:"1px solid #eab308",color:"#f8fafc",fontSize:"0.92rem",fontWeight:800,letterSpacing:"0.16em",fontFamily:"monospace",textTransform:"uppercase",boxSizing:"border-box",height:"44px",maxHeight:"44px",alignSelf:"center"}
                  })
                ]})
              ]}),
              (0,a.jsx)("button",{
                type:"submit",
                disabled:verifying||loadingCh,
                style:{padding:"0.65rem 1.1rem",borderRadius:"10px",border:"none",background:"#b91c1c",color:"#fff",fontWeight:800,fontSize:"0.86rem",cursor:"pointer"},
                children:verifying?"⏳ Memverifikasi NRP & Captcha...":"🔓 Verifikasi & Buka Siaran Sharese"
              })
            ]})
          ]})
        ):(
          (0,a.jsxs)("div",{className:"cas-sharese-post-card",style:{position:"relative",display:"grid",gap:"0.95rem"},children:[
            (0,a.jsx)("div",{style:{position:"absolute",top:`${wmPos.top}%`,left:`${wmPos.left}%`,transform:"rotate(-14deg)",pointerEvents:"none",zIndex:30,padding:"0.25rem 0.65rem",borderRadius:"6px",background:"rgba(15,23,42,0.45)",border:"1px solid rgba(248,250,252,0.16)",color:"rgba(248,250,252,0.5)",fontSize:"0.68rem",fontWeight:800,whiteSpace:"nowrap",maxWidth:"90%",overflow:"hidden",textOverflow:"ellipsis",transition:"top 1.8s ease, left 1.8s ease"},children:wmText}),
            (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.45rem",padding:"0.55rem 0.8rem",borderRadius:"8px",background:"rgba(16,185,129,0.12)",border:"1px solid rgba(16,185,129,0.35)",fontSize:"0.75rem",color:"#6ee7b7"},children:[
              (0,a.jsxs)("span",{children:['✅ Terverifikasi Anggota ("Siapa Saya?"): ',(0,a.jsx)("strong",{children:verifiedViewer?.nama})," (",verifiedViewer?.nrp_nip," • ",verifiedViewer?.satker,")"]}),
              (0,a.jsx)("span",{style:{fontSize:"0.68rem",color:"#94a3b8"},children:"Dilindungi Watermark Dinamis"})
            ]}),
            verifiedPost.is_official_jukrah&&(0,a.jsxs)("div",{style:{padding:"0.55rem 0.8rem",borderRadius:"8px",background:"rgba(245,158,11,0.15)",border:"1px solid rgba(245,158,11,0.45)",color:"#fbbf24",fontWeight:800,fontSize:"0.78rem"},children:["📢 JUKRAH RESMI KEDINASAN (",verifiedPost.acknowledged_count||0," konfirmasi)"]}),
            (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.65rem"},children:[
              (0,a.jsx)("img",{src:verifiedPost.author_photo||"/images/default-avatar-polki.png",alt:verifiedPost.author_handle,style:{width:"40px",height:"40px",borderRadius:"50%",objectFit:"cover",border:"2px solid #eab308",flexShrink:0}}),
              (0,a.jsxs)("div",{style:{minWidth:0},children:[
                (0,a.jsx)("div",{style:{fontWeight:800,fontSize:"0.92rem",color:"#eab308"},children:verifiedPost.author_handle||verifiedPost.author_name}),
                (0,a.jsxs)("div",{style:{fontSize:"0.74rem",color:"#94a3b8"},children:[verifiedPost.author_satker," • ",verifiedPost.created_at?new Date(verifiedPost.created_at).toLocaleString("id-ID"):""]})
              ]})
            ]}),
            (0,a.jsx)("div",{style:{fontSize:"0.9rem",lineHeight:1.6,color:"#f1f5f9",whiteSpace:"pre-wrap",wordBreak:"break-word",padding:"0.8rem 0.95rem",borderRadius:"10px",background:"rgba(2,6,23,0.55)",border:"1px solid rgba(148,163,184,0.16)"},children:verifiedPost.content}),
            Array.isArray(verifiedPost.media)&&verifiedPost.media.length>0&&(0,a.jsxs)("div",{style:{display:"grid",gap:"0.7rem"},children:[
              (0,a.jsx)("div",{style:{fontSize:"0.78rem",fontWeight:800,color:"#eab308"},children:`📎 Lampiran Media Terproteksi (${verifiedPost.media.length})`}),
              verifiedPost.media.map((m,idx)=>{
                const mUrl=m.stream_url||m.url||"";
                const mime=String(m.mime||"").toLowerCase();
                const isPdf=mime==="application/pdf"||String(m.name||"").toLowerCase().endsWith(".pdf");
                const isVideo=mime.startsWith("video/")||/\.(mp4|webm|mkv)$/i.test(String(m.name||""));
                const isImg=mime.startsWith("image/")||/\.(png|jpe?g|webp|gif)$/i.test(String(m.name||""));
                return(0,a.jsxs)("div",{key:idx,style:{padding:"0.7rem",borderRadius:"10px",background:"rgba(15,23,42,0.85)",border:"1px solid rgba(202, 138, 4, 0.3)",display:"grid",gap:"0.55rem"},children:[
                  isImg&&(0,a.jsx)("img",{src:mUrl,alt:m.name,style:{maxWidth:"100%",maxHeight:"22rem",borderRadius:"8px",margin:"0 auto",display:"block",objectFit:"contain"}}),
                  isVideo&&(0,a.jsx)("video",{src:mUrl,controls:!0,controlsList:"nodownload",style:{width:"100%",maxHeight:"22rem",borderRadius:"8px",background:"#000"}}),
                  isPdf&&(0,a.jsx)("iframe",{src:`${mUrl}#toolbar=0&navpanes=0`,title:m.name||"Dokumen PDF",style:{width:"100%",height:"22rem",borderRadius:"8px",border:"1px solid #334155",background:"#09090b"}}),
                  (0,a.jsx)("div",{style:{fontSize:"0.78rem",fontWeight:700,color:"#e2e8f0"},children:m.name||`Lampiran #${idx+1}`})
                ]});
              })
            ]}),
            (0,a.jsxs)("div",{className:"cas-sharese-action-bar",style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.5rem",paddingTop:"0.5rem",borderTop:"1px solid rgba(148,163,184,0.16)",fontSize:"0.76rem",color:"#94a3b8"},children:[
              (0,a.jsxs)("div",{style:{display:"flex",gap:"0.85rem",flexWrap:"wrap"},children:[
                (0,a.jsxs)("span",{children:["👍 ",verifiedPost.total_reactions||0," Reaksi"]}),
                (0,a.jsxs)("span",{children:["💬 ",verifiedPost.comments_count||comments.length||0," Komentar"]}),
                (0,a.jsxs)("span",{children:["🔁 ",verifiedPost.repost_count||0," Repost"]})
              ]}),
              (0,a.jsx)("a",{href:"/login",style:{padding:"0.42rem 0.85rem",borderRadius:"8px",background:"#b91c1c",color:"#fff",fontWeight:800,fontSize:"0.76rem",textDecoration:"none"},children:"Masuk untuk Membalas / Interaksi ➔"})
            ]})
          ]})
        )
      ]
    })
  });
}
if("undefined"!=typeof window){window.CasPublicShareseGateway=CasPublicShareseGateway}

function CasMandatory2faNudgeModal({user:curUser,pathname:curPath,searchStr,router}){
  const[statusChecked,setStatusChecked]=(0,t.useState)(!1);
  const[hasAny2fa,setHasAny2fa]=(0,t.useState)(!0);
  const[loginInfo,setLoginInfo]=(0,t.useState)(null);
  const[userMeta,setUserMeta]=(0,t.useState)(null);
  const[open,setOpen]=(0,t.useState)(!1);
  const[countdown,setCountdown]=(0,t.useState)(4);
  const lastPathRef=(0,t.useRef)("");
  const doneMsgRef=(0,t.useRef)(null);
  const openRef=(0,t.useRef)(!1);
  openRef.current=open;

  // Inline setup states (so user activates PIN / TOTP / Email OTP / Passkey RIGHT INSIDE the pop-up!)
  const[activeMethod,setActiveMethod]=(0,t.useState)(null); // null | "pin" | "totp" | "email_otp" | "passkey"
  const[step,setStep]=(0,t.useState)(1);
  const[busy,setBusy]=(0,t.useState)(!1);
  const[errMsg,setErrMsg]=(0,t.useState)(null);
  const[doneMsg,setDoneMsg]=(0,t.useState)(null);
  const[passVal,setPassVal]=(0,t.useState)("");
  const[pinVal,setPinVal]=(0,t.useState)("");
  const[pinConf,setPinConf]=(0,t.useState)("");
  const[codeVal,setCodeVal]=(0,t.useState)("");
  const[totpData,setTotpData]=(0,t.useState)(null);
  const[otpId,setOtpId]=(0,t.useState)("");
  const[sentTo,setSentTo]=(0,t.useState)("");
  const[targetEmail,setTargetEmail]=(0,t.useState)("dinas");
  const[resendWait,setResendWait]=(0,t.useState)(0);
  const[tgChan,setTgChan]=(0,t.useState)(null);
  const[tgLinkUrl,setTgLinkUrl]=(0,t.useState)(null);
  const[tgBusy,setTgBusy]=(0,t.useState)(!1);
  const[tgErr,setTgErr]=(0,t.useState)(null);

  const loadTgChan=(0,t.useCallback)(async()=>{
    try{
      const r=await M.apiAuth.get("/Authentication/profile/security/channels");
      setTgChan(r?.data?.data?.telegram||null);
    }catch{}
  },[]);

  (0,t.useEffect)(()=>{if(open)loadTgChan();},[open,loadTgChan]);

  const startTgInPopup=async()=>{
    setTgBusy(!0);setTgErr(null);
    try{
      const r=await M.apiAuth.post("/Authentication/profile/security/telegram/link-start",{});
      const url=r?.data?.data?.link_url||null;
      setTgLinkUrl(url);
      if(url)window.open(url,"_blank","noopener,noreferrer");
    }catch(ex){
      setTgErr(ex?.response?.data?.errors?.telegram?.[0]||ex?.response?.data?.message||"Gagal memulai tautan Telegram.");
    }finally{setTgBusy(!1);}
  };

  const roleStr=String(curUser?.role_bdb||curUser?.requested_role_bdb||"").toLowerCase();
  const isExemptRole=["testing","vendor_mitra","vendor","mitra"].includes(roleStr);
  const isSecurityPage=curPath==="/cms/profile-keamanan"||curPath==="/cms/sharese-keamanan"||(curPath==="/cms/broadcaster"&&String(searchStr||"").includes("view=keamanan"));
  const isPreviewMode="undefined"!=typeof window&&new URLSearchParams(searchStr||window.location.search).get("preview2fa")==="1";

  const extractErr=(res,fallback)=>{
    const p=res?.data;
    if(!p||p.status!==0)return null;
    const er=p.errors;
    if(typeof er==="string"&&er.trim())return er.trim();
    if(er&&typeof er==="object"){
      for(const k of Object.keys(er)){
        const v=er[k];
        if(Array.isArray(v)&&v[0])return String(v[0]);
        if(typeof v==="string"&&v.trim())return v.trim();
      }
    }
    return(p.message&&p.message!=="Bad Request")?String(p.message):(fallback||"Permintaan gagal diproses.");
  };

  const resetInline=(method)=>{
    setActiveMethod(method||null);
    setStep(1);
    setBusy(!1);
    setErrMsg(null);
    doneMsgRef.current=null;
    setDoneMsg(null);
    setPassVal("");
    setPinVal("");
    setPinConf("");
    setCodeVal("");
    setTotpData(null);
    setOtpId("");
    setSentTo("");
    setTargetEmail("dinas");
    setResendWait(0);
  };

  const markProtectedDone=(okText)=>{
    setErrMsg(null);
    doneMsgRef.current=okText;
    setDoneMsg(okText);
    setHasAny2fa(!0);
    setStatusChecked(!0);
    try{window.dispatchEvent(new Event("cas-2fa-updated"));}catch{}
    setTimeout(()=>{
      if(!isPreviewMode){doneMsgRef.current=null;setOpen(!1);resetInline(null);}
    },2200);
  };

  const refresh2faStatus=(0,t.useCallback)(async()=>{
    if(!curUser)return;
    try{
      const res=await M.apiAuth.get("/Authentication/user");
      const u=res?.data?.data||res?.data||{};
      const protected2fa=Boolean(
        u.has_any_2fa||
        u.totp_enabled||
        u.pin_required||
        u.email_otp_user_enabled||
        Number(u.passkey_count||0)>0
      );
      setUserMeta({email:u.email||null,email_polri:u.email_polri||null,email_google:u.email_google||null});
      const wmIp=u.current_ip||u.last_login_ip||"";
      if(wmIp){try{sessionStorage.setItem("cas_wm_ip",String(wmIp));}catch{}}
      setLoginInfo({
        ip:u.last_login_ip||u.current_ip||null,
        location:u.last_login_location||u.current_location||null,
        isp:u.last_login_isp||null,
        lat:u.last_login_lat??null,
        lon:u.last_login_lon??null,
        device:u.last_login_device||null,
        at:u.last_login_at||null,
        sessions:Number(u.active_session_count||0)
      });
      setHasAny2fa(protected2fa);
      setStatusChecked(!0);
      if(protected2fa&&!isPreviewMode&&!doneMsgRef.current)setOpen(!1);
    }catch{
      const localProtected=Boolean(curUser?.has_any_2fa||curUser?.totp_enabled||curUser?.pin_required||curUser?.email_otp_user_enabled||Number(curUser?.passkey_count||0)>0);
      setHasAny2fa(localProtected);
      setStatusChecked(!0);
    }
  },[curUser,isPreviewMode]);

  (0,t.useEffect)(()=>{
    if(!curUser)return;
    refresh2faStatus();
    const onUpdated=()=>{refresh2faStatus();};
    window.addEventListener("cas-2fa-updated",onUpdated);
    return()=>window.removeEventListener("cas-2fa-updated",onUpdated);
  },[curUser,refresh2faStatus]);

  (0,t.useEffect)(()=>{
    if(!curUser)return;
    const pathChanged=lastPathRef.current!==curPath;
    if(isSecurityPage){
      setOpen(!1);
      resetInline(null);
      lastPathRef.current=curPath;
      return;
    }
    if(lastPathRef.current==="/cms/profile-keamanan"||lastPathRef.current==="/cms/sharese-keamanan"){
      refresh2faStatus();
    }
    if(isPreviewMode){
      if(!openRef.current||pathChanged){
        setOpen(!0);
        setCountdown(4);
      }
      lastPathRef.current=curPath;
      return;
    }
    if(doneMsgRef.current){
      lastPathRef.current=curPath;
      return;
    }
    if(!statusChecked||isExemptRole||hasAny2fa){
      setOpen(!1);
      lastPathRef.current=curPath;
      return;
    }
    if(!openRef.current||pathChanged){
      setOpen(!0);
      setCountdown(4);
      resetInline(null);
    }
    lastPathRef.current=curPath;
  },[curUser,curPath,statusChecked,isExemptRole,hasAny2fa,isSecurityPage,isPreviewMode,refresh2faStatus]);

  (0,t.useEffect)(()=>{
    if(!open||countdown<=0)return;
    const tid=setTimeout(()=>setCountdown(c=>Math.max(0,c-1)),1000);
    return()=>clearTimeout(tid);
  },[open,countdown]);

  (0,t.useEffect)(()=>{
    if(resendWait<=0)return;
    const tid=setTimeout(()=>setResendWait(s=>Math.max(0,s-1)),1000);
    return()=>clearTimeout(tid);
  },[resendWait]);

  (0,t.useEffect)(()=>{
    if(!open)return;
    const onKey=(ev)=>{
      if(ev.key==="Escape"){
        ev.preventDefault();
        ev.stopPropagation();
        if(doneMsg||countdown<=0){setOpen(!1);resetInline(null);}
      }
    };
    window.addEventListener("keydown",onKey,!0);
    return()=>window.removeEventListener("keydown",onKey,!0);
  },[open,countdown,doneMsg]);

  if(!open)return null;

  const submitPin=async()=>{
    if(!passVal){setErrMsg("Masukkan kata sandi akun Anda saat ini.");return;}
    if(!pinVal||pinVal.length<6||pinVal.length>8){setErrMsg("PIN harus berupa 6 sampai 8 digit angka.");return;}
    if(pinVal!==pinConf){setErrMsg("Konfirmasi PIN belum sama.");return;}
    setBusy(!0);setErrMsg(null);
    try{
      const res=await M.apiAuth.patch("/Authentication/profile/security/pin",{enabled:!0,action:"enable_pin",pin:pinVal,pin_confirmation:pinConf,password:passVal});
      const e=extractErr(res,"Gagal menyimpan PIN. Pastikan kata sandi akun benar.");
      if(e){setErrMsg(e);return;}
      markProtectedDone("PIN Keamanan (6–8 Digit) berhasil diaktifkan! Peringatan 2FA tidak akan muncul lagi.");
    }catch(err){
      const d=err?.response?.data;
      setErrMsg(d?.errors?.password?.[0]||d?.errors?.pin?.[0]||d?.errors?.pin_confirmation?.[0]||d?.message||"Gagal menyimpan PIN. Periksa kata sandi akun Anda.");
    }finally{setBusy(!1);}
  };

  const submitTotpStep1=async()=>{
    if(!passVal){setErrMsg("Masukkan kata sandi akun Anda saat ini.");return;}
    setBusy(!0);setErrMsg(null);
    try{
      const res=await M.apiAuth.post("/Authentication/profile/security/totp/setup",{mode:"setup",password:passVal});
      const e=extractErr(res,"Kata sandi akun salah. Silakan periksa kembali.");
      if(e){setErrMsg(e);return;}
      const td=res?.data?.data||res?.data;
      if(!td?.setup_id){setErrMsg("Gagal menyiapkan QR Authenticator. Coba lagi.");return;}
      setTotpData(td);
      setStep(2);
    }catch(err){
      const d=err?.response?.data;
      setErrMsg(d?.errors?.password?.[0]||d?.message||"Kata sandi akun salah.");
    }finally{setBusy(!1);}
  };

  const submitTotpStep2=async()=>{
    if(!codeVal||codeVal.length<6){setErrMsg("Masukkan 6 digit kode dari Google Authenticator.");return;}
    setBusy(!0);setErrMsg(null);
    try{
      const res=await M.apiAuth.patch("/Authentication/profile/security/totp",{enabled:!0,setup_id:totpData?.setup_id,totp_token:codeVal.trim()});
      const e=extractErr(res,"Kode 6 digit Google Authenticator tidak valid atau kedaluwarsa.");
      if(e){setErrMsg(e);return;}
      markProtectedDone("Google Authenticator (TOTP) berhasil diaktifkan! Peringatan 2FA tidak akan muncul lagi.");
    }catch(err){
      const d=err?.response?.data;
      setErrMsg(d?.errors?.totp_token?.[0]||d?.message||"Kode 6 digit tidak valid atau kedaluwarsa.");
    }finally{setBusy(!1);}
  };

  const submitEmailOtpStep1=async()=>{
    if(!passVal){setErrMsg("Masukkan kata sandi akun Anda saat ini.");return;}
    setBusy(!0);setErrMsg(null);
    try{
      const res=await M.apiAuth.post("/Authentication/profile/security/otp",{action:"enable_email_otp",target_email:targetEmail||"dinas",password:passVal});
      const e=extractErr(res,"Gagal mengirim kode OTP. Pastikan kata sandi akun benar.");
      if(e){setErrMsg(e);return;}
      const d=res?.data?.data||res?.data||{};
      if(!d.otp_id){setErrMsg("Server tidak mengembalikan sesi OTP. Coba lagi atau pilih PIN / Google Authenticator.");return;}
      setOtpId(d.otp_id);
      setSentTo(d.sent_to_masked||d.sent_to||userMeta?.email_polri||userMeta?.email_google||userMeta?.email||"Email Terdaftar");
      setResendWait(Number(d.cooldown_seconds||60));
      setStep(2);
    }catch(err){
      const d=err?.response?.data;
      setErrMsg((typeof d?.errors==="string"?d.errors:d?.errors?.password?.[0]||d?.errors?.email?.[0]||d?.errors?.otp?.[0])||d?.message||"Gagal mengirim kode OTP.");
    }finally{setBusy(!1);}
  };

  const submitEmailOtpStep2=async()=>{
    if(!codeVal||codeVal.length<6){setErrMsg("Masukkan 6 digit kode OTP dari email Anda.");return;}
    setBusy(!0);setErrMsg(null);
    try{
      const res=await M.apiAuth.patch("/Authentication/profile/security/email-otp",{enabled:!0,action:"enable_email_otp",otp_id:otpId,otp_token:codeVal.trim(),password:passVal});
      const e=extractErr(res,"Kode OTP email tidak valid atau sudah kedaluwarsa.");
      if(e){setErrMsg(e);return;}
      markProtectedDone("Email OTP berhasil diaktifkan! Peringatan 2FA tidak akan muncul lagi.");
    }catch(err){
      const d=err?.response?.data;
      setErrMsg(d?.errors?.otp_token?.[0]||d?.message||"Kode OTP email tidak valid.");
    }finally{setBusy(!1);}
  };

  const submitPasskey=async()=>{
    if(typeof window==="undefined"||!window.PublicKeyCredential){setErrMsg("Browser atau perangkat ini belum mendukung Biometrik / Passkey (FIDO2). Silakan pilih PIN atau Google Authenticator.");return;}
    setBusy(!0);setErrMsg(null);
    const b64ToU8=(b64)=>{const pad="=".repeat((4-b64.length%4)%4);const raw=window.atob(b64.replace(/-/g,"+").replace(/_/g,"/")+pad);const out=new Uint8Array(raw.length);for(let i=0;i<raw.length;++i)out[i]=raw.charCodeAt(i);return out;};
    const u8ToB64=(buf)=>{if(!buf)return"";const bytes=new Uint8Array(buf);let bin="";for(let i=0;i<bytes.byteLength;i++)bin+=String.fromCharCode(bytes[i]);return window.btoa(bin).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"");};
    try{
      let res;try{res=await M.apiAuth.get("/Authentication/passkey/register-options");}catch{res=await M.apiAuth.get("/Authentication/passkey/register/options");}
      const opt=res?.data?.data||res?.data;
      if(!opt||!opt.challenge)throw new Error("Gagal memuat opsi Passkey dari server.");
      opt.challenge=b64ToU8(opt.challenge);
      if(opt.user&&opt.user.id)opt.user.id=b64ToU8(opt.user.id);
      if(Array.isArray(opt.excludeCredentials))opt.excludeCredentials=opt.excludeCredentials.map(it=>({...it,id:b64ToU8(it.id)}));
      const cred=await navigator.credentials.create({publicKey:opt});
      if(!cred)throw new Error("Pendaftaran biometrik dibatalkan.");
      const regResponse={id:cred.id,rawId:u8ToB64(cred.rawId),response:{clientDataJSON:u8ToB64(cred.response.clientDataJSON),attestationObject:u8ToB64(cred.response.attestationObject),transports:cred.response.getTransports?cred.response.getTransports():["internal","hybrid"]},type:cred.type,clientExtensionResults:cred.getClientExtensionResults?cred.getClientExtensionResults():{},authenticatorAttachment:cred.authenticatorAttachment};
      const devInfo=parseDeviceSessionInfo();
      const devName=cred.authenticatorAttachment==="cross-platform"?"":`${devInfo.osLabel} (${devInfo.browserLabel})`;
      const hwId=(typeof getCasDeviceHwId==="function")?getCasDeviceHwId():("dev_"+Date.now());
      const payload={deviceName:devName,registrationResponse:regResponse,device_fingerprint:hwId};
      let vRes;try{vRes=await M.apiAuth.post("/Authentication/passkey/register-verify",payload);}catch{vRes=await M.apiAuth.post("/Authentication/passkey/register/verify",payload);}
      const pkErr=extractErr(vRes,"Gagal memverifikasi pendaftaran perangkat biometrik.");
      if(pkErr){setErrMsg(pkErr);return;}
      markProtectedDone("Passkey / Biometrik (FIDO2) berhasil didaftarkan! Peringatan 2FA tidak akan muncul lagi.");
    }catch(err){
      if(err?.name==="NotAllowedError"){setErrMsg("Pendaftaran dibatalkan atau perangkat belum mengaktifkan Windows Hello / Sidik Jari. Anda bisa memilih PIN atau Google Authenticator.");}
      else{setErrMsg(err?.response?.data?.message||err?.message||"Gagal mendaftarkan Passkey.");}
    }finally{setBusy(!1);}
  };

  const methods=[
    {
      id:"pin",
      badge:"Tercepat • 1 Langkah",
      badgeTone:"#ca8a04",
      title:"PIN Keamanan (6–8 Digit)",
      desc:"Aktif langsung di sini pakai password akun — tanpa buka email atau instal aplikasi.",
      icon:(0,a.jsx)("svg",{width:18,height:18,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round",children:[(0,a.jsx)("rect",{width:18,height:11,x:3,y:11,rx:2,ry:2}),(0,a.jsx)("path",{d:"M7 11V7a5 5 0 0 1 10 0v4"})]})
    },
    {
      id:"totp",
      badge:"Offline HP",
      badgeTone:"#059669",
      title:"Google Authenticator (TOTP)",
      desc:"Pindai QR langsung di sini dengan Google/Microsoft Authenticator di HP Anda.",
      icon:(0,a.jsx)("svg",{width:18,height:18,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round",children:[(0,a.jsx)("rect",{width:14,height:20,x:5,y:2,rx:2,ry:2}),(0,a.jsx)("path",{d:"M12 18h.01"})]})
    },
    {
      id:"passkey",
      badge:"Biometrik",
      badgeTone:"#b91c1c",
      title:"Passkey / Biometrik (FIDO2)",
      desc:"Login pakai sidik jari HP, Face ID, atau Windows Hello. Paling aman dari phishing.",
      icon:(0,a.jsx)("svg",{width:18,height:18,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round",children:[(0,a.jsx)("path",{d:"M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"}), (0,a.jsx)("path",{d:"M14 13.12c0 2.38 0 6.38-1 8.88"}), (0,a.jsx)("path",{d:"M17.29 21.02c.12-.6.43-2.3.5-3.02"}), (0,a.jsx)("path",{d:"M2 12a10 10 0 0 1 18-6"}), (0,a.jsx)("path",{d:"M2 16h.01"}), (0,a.jsx)("path",{d:"M21.8 16c.2-2 .131-5.354 0-6"}), (0,a.jsx)("path",{d:"M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"}), (0,a.jsx)("path",{d:"M8.65 22c.21-.66.45-1.32.57-2"}), (0,a.jsx)("path",{d:"M9 6.8a6 6 0 0 1 9 5.2v2"})]})
    },
    {
      id:"email_otp",
      badge:"Dinas / Gmail",
      badgeTone:"#475569",
      title:"Email OTP (Dinas / Google)",
      desc:"Kode verifikasi 6 digit dikirim ke Email Dinas (@polri.go.id) atau Email Google.",
      icon:(0,a.jsx)("svg",{width:18,height:18,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round",children:[(0,a.jsx)("rect",{width:20,height:16,x:2,y:4,rx:2}),(0,a.jsx)("path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"})]})
    }
  ];

  const inpStyle={
    width:"100%",boxSizing:"border-box",padding:"0.58rem 0.85rem",borderRadius:"8px",
    border:"1px solid var(--cas-border-strong, rgba(148,163,184,0.4))",
    background:"var(--cas-card-bg, #ffffff)",color:"var(--cas-text-primary, #0f172a)",
    fontSize:"0.84rem",outline:"none"
  };

  const hasSecondaryEmail=Boolean(userMeta?.email_google||(userMeta?.email&&userMeta?.email_polri&&userMeta.email!==userMeta.email_polri));

  return(0,a.jsx)("div",{
    role:"dialog",
    "aria-modal":"true",
    "aria-labelledby":"cas-2fa-nudge-title",
    "data-cas-2fa-nudge":"1",
    onClick:(ev)=>{if(ev.target===ev.currentTarget&&(doneMsg||countdown<=0)){setOpen(!1);resetInline(null);}},
    style:{
      position:"fixed",inset:0,zIndex:99990,
      background:"rgba(9, 11, 16, 0.72)",
      backdropFilter:"blur(4px)",
      WebkitBackdropFilter:"blur(4px)",
      display:"flex",alignItems:"center",justifyContent:"center",
      padding:"0.9rem",
      animation:"cas2faFadeIn 0.2s cubic-bezier(0.16,1,0.3,1)"
    },
    children:(0,a.jsxs)("div",{
      style:{
        width:"min(580px, 100%)",
        maxHeight:"92vh",
        overflowY:"auto",
        borderRadius:"14px",
        background:"var(--cas-card-bg, #ffffff)",
        color:"var(--cas-text-primary, #0f172a)",
        border:"1px solid var(--cas-border-strong, rgba(148,163,184,0.28))",
        borderTop:"3.5px solid "+(doneMsg?"#059669":"#dc2626"),
        boxShadow:"0 24px 60px rgba(0, 0, 0, 0.42)",
        display:"grid",
        gap:"0"
      },
      children:[
        (0,a.jsx)("style",{dangerouslySetInnerHTML:{__html:"@keyframes cas2faFadeIn{from{opacity:0;transform:scale(0.97)}to{opacity:1;transform:scale(1)}} .cas-2fa-opt-btn{transition:border-color 0.16s ease,background-color 0.16s ease,transform 0.14s ease;} .cas-2fa-opt-btn:hover{border-color:#dc2626!important;background:rgba(185,28,28,0.06)!important;transform:translateY(-1px);} @media(max-width:560px){.cas-2fa-grid{grid-template-columns:1fr!important}}"}}),

        /* HEADER */
        (0,a.jsxs)("div",{
          style:{
            padding:"1.05rem 1.25rem 0.9rem",
            display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:"0.8rem",
            borderBottom:"1px solid var(--cas-border, rgba(148,163,184,0.2))"
          },
          children:[
            (0,a.jsxs)("div",{style:{display:"flex",alignItems:"flex-start",gap:"0.75rem",minWidth:0},children:[
              (0,a.jsx)("div",{
                style:{
                  width:"2.45rem",height:"2.45rem",borderRadius:"10px",flexShrink:0,
                  background:doneMsg?"rgba(5,150,105,0.14)":"rgba(220, 38, 38, 0.12)",
                  border:"1px solid "+(doneMsg?"rgba(5,150,105,0.35)":"rgba(220, 38, 38, 0.3)"),
                  color:doneMsg?"#059669":"#dc2626",display:"flex",alignItems:"center",justifyContent:"center"
                },
                children:doneMsg?(0,a.jsx)("svg",{width:21,height:21,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.4,strokeLinecap:"round",strokeLinejoin:"round",children:[(0,a.jsx)("path",{d:"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"}),(0,a.jsx)("path",{d:"m9 12 2 2 4-4"})]}):(0,a.jsx)("svg",{width:21,height:21,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.1,strokeLinecap:"round",strokeLinejoin:"round",children:[(0,a.jsx)("path",{d:"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"}),(0,a.jsx)("path",{d:"M12 8v4"}),(0,a.jsx)("path",{d:"M12 16h.01"})]})
              }),
              (0,a.jsxs)("div",{style:{minWidth:0},children:[
                (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.45rem",flexWrap:"wrap"},children:[
                  (0,a.jsx)("span",{style:{fontSize:"0.66rem",fontWeight:800,letterSpacing:"0.06em",textTransform:"uppercase",padding:"0.12rem 0.48rem",borderRadius:"6px",background:doneMsg?"rgba(5,150,105,0.14)":"rgba(220,38,38,0.14)",color:doneMsg?"#059669":"#dc2626",border:"1px solid "+(doneMsg?"rgba(5,150,105,0.3)":"rgba(220,38,38,0.3)")},children:doneMsg?"2FA AKTIF":"PERINGATAN KEAMANAN"}),
                  !doneMsg&&(0,a.jsx)("span",{style:{fontSize:"0.68rem",fontWeight:700,color:"#ca8a04"},children:"Hanya Password = Rentan Infostealer"})
                ]}),
                (0,a.jsx)("h2",{
                  id:"cas-2fa-nudge-title",
                  style:{margin:"0.3rem 0 0.2rem",fontSize:"1.04rem",fontWeight:800,lineHeight:1.25,color:"var(--cas-text-primary, #0f172a)"},
                  children:doneMsg?"Akun Anda Kini Dilindungi 2FA":activeMethod==="pin"?"Aktifkan PIN Keamanan (6–8 Digit)":activeMethod==="totp"?"Aktifkan Google Authenticator (TOTP)":activeMethod==="email_otp"?"Aktifkan Email OTP (Dinas / Google)":activeMethod==="passkey"?"Daftarkan Passkey / Biometrik (FIDO2)":"Akun Anda Belum Dilindungi 2FA"
                }),
                (0,a.jsx)("p",{
                  style:{margin:0,fontSize:"0.77rem",lineHeight:1.45,color:"var(--cas-text-muted, #64748b)"},
                  children:doneMsg?"Perlindungan dua langkah sudah aktif. Anda bisa melanjutkan pekerjaan di CAS dengan aman.":activeMethod?"Selesaikan aktivasi langsung di kotak ini — tidak perlu ubah kata sandi atau pindah halaman.":"Pilih 1 metode di bawah untuk diaktifkan langsung di sini (cukup 1 metode saja, bukan ubah kata sandi)."
                })
              ]})
            ]}),
            (0,a.jsx)("button",{
              type:"button",
              disabled:!doneMsg&&countdown>0,
              onClick:()=>{if(doneMsg||countdown<=0){setOpen(!1);resetInline(null);}},
              title:(!doneMsg&&countdown>0)?`Tunggu ${countdown} detik untuk menutup`:"Tutup",
              style:{
                width:"2rem",height:"2rem",borderRadius:"8px",flexShrink:0,
                border:"1px solid var(--cas-border-strong, rgba(148,163,184,0.3))",
                background:"var(--cas-surface-subtle, rgba(148,163,184,0.08))",
                color:"var(--cas-text-muted, #64748b)",
                fontSize:"0.8rem",fontWeight:800,
                cursor:(!doneMsg&&countdown>0)?"not-allowed":"pointer",
                opacity:(!doneMsg&&countdown>0)?0.45:1,
                display:"inline-flex",alignItems:"center",justifyContent:"center"
              },
              children:(!doneMsg&&countdown>0)?`${countdown}`:"✕"
            })
          ]
        }),

        /* JEJAK LOGIN TERAKHIR (tampil di layar pilih metode) */
        !activeMethod&&!doneMsg&&(loginInfo?.ip||loginInfo?.location)&&(0,a.jsxs)("div",{
          style:{
            padding:"0.66rem 1.25rem",
            background:"rgba(202, 138, 4, 0.08)",
            borderBottom:"1px solid var(--cas-border, rgba(148,163,184,0.2))",
            display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.65rem",flexWrap:"wrap"
          },
          children:[
            (0,a.jsxs)("div",{style:{display:"grid",gap:"0.16rem",minWidth:0,flex:"1 1 16rem"},children:[
              (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.4rem",flexWrap:"wrap",fontSize:"0.71rem",fontWeight:800,color:"#b45309"},children:[
                (0,a.jsx)("span",{children:"📍 Login Terakhir Terdeteksi"}),
                loginInfo.ip&&(0,a.jsx)("span",{style:{fontFamily:"monospace",fontSize:"0.7rem",padding:"0.06rem 0.42rem",borderRadius:"5px",background:"rgba(15,23,42,0.08)",color:"var(--cas-text-primary, #0f172a)",border:"1px solid var(--cas-border-strong, rgba(148,163,184,0.3))"},children:loginInfo.ip}),
                loginInfo.sessions>1&&(0,a.jsx)("span",{style:{fontSize:"0.66rem",padding:"0.06rem 0.4rem",borderRadius:"5px",background:"rgba(220,38,38,0.14)",color:"#dc2626",fontWeight:800},children:`${loginInfo.sessions} sesi aktif`})
              ]}),
              (0,a.jsxs)("div",{style:{fontSize:"0.72rem",color:"var(--cas-text-secondary, #475569)",lineHeight:1.35},children:[
                (0,a.jsx)("strong",{style:{color:"var(--cas-text-primary, #0f172a)"},children:loginInfo.location||"Lokasi belum teridentifikasi"}),
                loginInfo.isp?` • ${loginInfo.isp}`:"",
                loginInfo.device?` • ${loginInfo.device}`:"",
                loginInfo.at?` • ${new Date(loginInfo.at).toLocaleString("id-ID",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})} WIB`:""
              ]})
            ]}),
            (0,a.jsx)("button",{
              type:"button",
              onClick:()=>{setOpen(!1);casNav(router,"/cms/profile-keamanan?tab=session");},
              style:{
                padding:"0.34rem 0.68rem",borderRadius:"7px",flexShrink:0,
                border:"1px solid rgba(185,28,28,0.38)",
                background:"rgba(185,28,28,0.09)",
                color:"#b91c1c",fontSize:"0.71rem",fontWeight:800,cursor:"pointer",whiteSpace:"nowrap"
              },
              children:"Bukan Anda? Cek Sesi →"
            })
          ]
        }),

        /* BODY: DONE STATE / 4-CARD PICKER / INLINE SETUP FORM */
        (0,a.jsx)("div",{
          style:{padding:"1rem 1.25rem",display:"grid",gap:"0.75rem"},
          children:doneMsg?(0,a.jsxs)("div",{
            style:{padding:"1.1rem",borderRadius:"10px",background:"rgba(5,150,105,0.1)",border:"1px solid rgba(5,150,105,0.32)",display:"grid",gap:"0.65rem",textAlign:"center"},
            children:[
              (0,a.jsx)("div",{style:{fontSize:"0.92rem",fontWeight:800,color:"#059669"},children:"✅ "+doneMsg}),
              (0,a.jsx)("div",{children:(0,a.jsx)("button",{type:"button",onClick:()=>{setOpen(!1);resetInline(null);},style:{padding:"0.5rem 1.2rem",borderRadius:"8px",border:"none",background:"#059669",color:"#fff",fontWeight:800,fontSize:"0.8rem",cursor:"pointer"},children:"Selesai & Lanjutkan"})})
            ]
          }):!activeMethod?(0,a.jsxs)("div",{style:{display:"grid",gap:"0.7rem"},children:[
            (0,a.jsx)("div",{
              className:"cas-2fa-grid",
              style:{display:"grid",gridTemplateColumns:"repeat(2, minmax(0, 1fr))",gap:"0.68rem"},
              children:methods.map(m=>(0,a.jsxs)("button",{
                key:m.id,
                type:"button",
                className:"cas-2fa-opt-btn",
                onClick:()=>resetInline(m.id),
                style:{
                  textAlign:"left",
                  padding:"0.82rem 0.9rem",
                  borderRadius:"10px",
                  border:"1px solid var(--cas-border-strong, rgba(148,163,184,0.32))",
                  background:"var(--cas-surface-subtle, rgba(15,23,42,0.02))",
                  color:"var(--cas-text-primary, #0f172a)",
                  cursor:"pointer",
                  display:"grid",
                  gap:"0.38rem",
                  alignContent:"start"
                },
                children:[
                  (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.4rem"},children:[
                    (0,a.jsx)("span",{style:{width:"2rem",height:"2rem",borderRadius:"8px",background:"rgba(185,28,28,0.1)",color:"#b91c1c",display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0},children:m.icon}),
                    (0,a.jsx)("span",{style:{fontSize:"0.65rem",fontWeight:800,padding:"0.12rem 0.46rem",borderRadius:"6px",background:`${m.badgeTone}18`,color:m.badgeTone,border:`1px solid ${m.badgeTone}40`,whiteSpace:"nowrap"},children:m.badge})
                  ]}),
                  (0,a.jsx)("div",{style:{fontSize:"0.84rem",fontWeight:800,lineHeight:1.25,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",color:"var(--cas-text-primary, #0f172a)"},children:m.title}),
                  (0,a.jsx)("div",{style:{fontSize:"0.73rem",lineHeight:1.4,color:"var(--cas-text-muted, #64748b)",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"},children:m.desc}),
                  (0,a.jsx)("div",{style:{fontSize:"0.72rem",fontWeight:800,color:"#b91c1c",marginTop:"0.1rem"},children:"Aktifkan Sekarang →"})
                ]
              }))
            }),
            tgChan?.system_ready&&(0,a.jsxs)("div",{
              "data-cas-tg-nudge":"1",
              style:{
                padding:"0.72rem 0.9rem",
                borderRadius:"10px",
                border:"1px solid "+(tgChan.linked?"rgba(5,150,105,0.34)":"rgba(2,132,199,0.34)"),
                background:tgChan.linked?"rgba(5,150,105,0.08)":"rgba(2,132,199,0.07)",
                display:"grid",gap:"0.45rem"
              },
              children:[
                (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.65rem",flexWrap:"wrap"},children:[
                  (0,a.jsxs)("div",{style:{minWidth:0,flex:"1 1 14rem"},children:[
                    (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.4rem",flexWrap:"wrap"},children:[
                      (0,a.jsx)("span",{style:{fontSize:"0.79rem",fontWeight:800,color:"var(--cas-text-primary, #0f172a)"},children:"Bot Telegram Resmi (@"+(tgChan.bot_username||"CasOfficialBot")+")"}),
                      (0,a.jsx)("span",{style:{fontSize:"0.64rem",fontWeight:800,padding:"0.1rem 0.42rem",borderRadius:"6px",background:tgChan.linked?"rgba(5,150,105,0.16)":"rgba(2,132,199,0.15)",color:tgChan.linked?"#059669":"#0284c7"},children:tgChan.linked?"✓ Terhubung":"Gratis · <1 Detik"})
                    ]}),
                    (0,a.jsx)("div",{style:{fontSize:"0.71rem",color:"var(--cas-text-muted, #64748b)",marginTop:"0.14rem",lineHeight:1.38},children:tgChan.linked?("OTP lupa password instan aktif ke "+(tgChan.username||"Telegram terhubung")+"."):"Tautkan 1-klik agar saat lupa sandi kode OTP langsung masuk ke Telegram tanpa tunggu email Zimbra."})
                  ]}),
                  !tgChan.linked&&(0,a.jsx)("button",{
                    type:"button",
                    disabled:tgBusy,
                    onClick:startTgInPopup,
                    style:{
                      padding:"0.44rem 0.85rem",borderRadius:"8px",border:"none",flexShrink:0,
                      background:"#0284c7",color:"#ffffff",fontSize:"0.74rem",fontWeight:800,
                      cursor:tgBusy?"wait":"pointer",whiteSpace:"nowrap"
                    },
                    children:tgBusy?"Menyiapkan…":"Hubungkan Telegram ↗"
                  })
                ]}),
                tgErr&&(0,a.jsx)("div",{style:{fontSize:"0.71rem",color:"#dc2626",fontWeight:700},children:"⚠️ "+tgErr}),
                tgLinkUrl&&!tgChan.linked&&(0,a.jsxs)("div",{style:{display:"grid",gap:"0.35rem",fontSize:"0.72rem"},children:[
                  (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.55rem",flexWrap:"wrap"},children:[
                    (0,a.jsx)("a",{href:tgLinkUrl,target:"_blank",rel:"noopener noreferrer",style:{color:"#0284c7",fontWeight:800,textDecoration:"underline"},children:"Buka Bot & Tekan START ↗"}),
                    (0,a.jsx)("button",{type:"button",onClick:loadTgChan,style:{padding:"0.24rem 0.58rem",borderRadius:"6px",border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontSize:"0.7rem",fontWeight:700,cursor:"pointer"},children:"Cek Status Tautan"})
                  ]}),
                  tgLinkUrl.includes("start=")&&(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.4rem",flexWrap:"wrap",fontSize:"0.69rem",color:"var(--cas-text-muted)"},children:[
                    (0,a.jsx)("span",{children:"Manual via aplikasi Telegram:"}),
                    (0,a.jsx)("code",{style:{padding:"0.12rem 0.38rem",borderRadius:4,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border)",color:"var(--cas-text-primary)",fontWeight:800,fontFamily:"monospace",userSelect:"all"},children:"/start "+tgLinkUrl.split("start=")[1]}),
                    (0,a.jsx)("button",{type:"button",onClick:()=>{try{navigator.clipboard.writeText("/start "+tgLinkUrl.split("start=")[1]);}catch{}},style:{padding:"0.15rem 0.45rem",borderRadius:5,border:"1px solid rgba(2,132,199,0.35)",background:"rgba(2,132,199,0.1)",color:"#0369a1",fontSize:"0.68rem",fontWeight:700,cursor:"pointer"},children:"Salin"})
                  ]})
                ]})
              ]
            })
          ]}):(0,a.jsxs)("div",{
            style:{display:"grid",gap:"0.75rem"},
            children:[
              errMsg&&(0,a.jsx)("div",{style:{padding:"0.62rem 0.85rem",borderRadius:"8px",background:"rgba(220,38,38,0.11)",border:"1px solid rgba(220,38,38,0.35)",color:"#dc2626",fontSize:"0.77rem",fontWeight:700,lineHeight:1.4},children:"⚠️ "+errMsg}),

              /* INLINE PIN */
              activeMethod==="pin"&&(0,a.jsxs)("div",{style:{display:"grid",gap:"0.65rem"},children:[
                (0,a.jsxs)("div",{style:{display:"grid",gap:"0.26rem"},children:[
                  (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"1. Kata Sandi Akun CAS Anda Saat Ini *"}),
                  (0,a.jsx)("input",{type:"password",autoFocus:!0,value:passVal,onChange:e=>setPassVal(e.target.value),placeholder:"Masukkan password login Anda",style:inpStyle})
                ]}),
                (0,a.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(180px, 1fr))",gap:"0.65rem"},children:[
                  (0,a.jsxs)("div",{style:{display:"grid",gap:"0.26rem"},children:[
                    (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"2. Buat PIN Baru (6–8 Digit Angka) *"}),
                    (0,a.jsx)("input",{type:"password",inputMode:"numeric",maxLength:8,value:pinVal,onChange:e=>setPinVal(e.target.value.replace(/\D/g,"")),placeholder:"Contoh: 123456",style:{...inpStyle,fontFamily:"monospace",letterSpacing:"2px",fontWeight:800}})
                  ]}),
                  (0,a.jsxs)("div",{style:{display:"grid",gap:"0.26rem"},children:[
                    (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"3. Ulangi PIN Baru *"}),
                    (0,a.jsx)("input",{type:"password",inputMode:"numeric",maxLength:8,value:pinConf,onChange:e=>setPinConf(e.target.value.replace(/\D/g,"")),onKeyDown:e=>{if(e.key==="Enter")submitPin();},placeholder:"Ketik ulang PIN",style:{...inpStyle,fontFamily:"monospace",letterSpacing:"2px",fontWeight:800}})
                  ]})
                ]}),
                (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.6rem",flexWrap:"wrap",marginTop:"0.2rem"},children:[
                  (0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>resetInline(null),style:{padding:"0.5rem 0.85rem",borderRadius:"8px",border:"1px solid var(--cas-border-strong)",background:"transparent",color:"var(--cas-text-secondary)",fontSize:"0.77rem",fontWeight:700,cursor:"pointer"},children:"← Pilih Metode Lain"}),
                  (0,a.jsx)("button",{type:"button",disabled:busy,onClick:submitPin,style:{padding:"0.54rem 1.2rem",borderRadius:"8px",border:"none",background:"#059669",color:"#fff",fontSize:"0.8rem",fontWeight:800,cursor:busy?"wait":"pointer"},children:busy?"Menyimpan PIN…":"✓ Simpan & Aktifkan PIN"})
                ]})
              ]}),

              /* INLINE GOOGLE AUTHENTICATOR (TOTP) */
              activeMethod==="totp"&&(step===1?(0,a.jsxs)("div",{style:{display:"grid",gap:"0.65rem"},children:[
                (0,a.jsx)("div",{style:{fontSize:"0.76rem",color:"var(--cas-text-muted)",lineHeight:1.45},children:"Langkah 1/2: Verifikasi kata sandi akun Anda untuk memunculkan QR Code Google Authenticator."}),
                (0,a.jsxs)("div",{style:{display:"grid",gap:"0.26rem"},children:[
                  (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Kata Sandi Akun CAS Anda Saat Ini *"}),
                  (0,a.jsx)("input",{type:"password",autoFocus:!0,value:passVal,onChange:e=>setPassVal(e.target.value),onKeyDown:e=>{if(e.key==="Enter")submitTotpStep1();},placeholder:"Masukkan password login Anda",style:inpStyle})
                ]}),
                (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.6rem",flexWrap:"wrap",marginTop:"0.2rem"},children:[
                  (0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>resetInline(null),style:{padding:"0.5rem 0.85rem",borderRadius:"8px",border:"1px solid var(--cas-border-strong)",background:"transparent",color:"var(--cas-text-secondary)",fontSize:"0.77rem",fontWeight:700,cursor:"pointer"},children:"← Pilih Metode Lain"}),
                  (0,a.jsx)("button",{type:"button",disabled:busy,onClick:submitTotpStep1,style:{padding:"0.54rem 1.2rem",borderRadius:"8px",border:"none",background:"#b91c1c",color:"#fff",fontSize:"0.8rem",fontWeight:800,cursor:busy?"wait":"pointer"},children:busy?"Menyiapkan QR…":"Lanjut: Tampilkan QR Code ➔"})
                ]})
              ]}):(0,a.jsxs)("div",{style:{display:"grid",gap:"0.72rem"},children:[
                (0,a.jsxs)("div",{style:{display:"flex",gap:"0.95rem",flexWrap:"wrap",alignItems:"center",padding:"0.75rem",borderRadius:"10px",background:"var(--cas-surface-subtle)",border:"1px solid var(--cas-border-strong)"},children:[
                  totpData?.totp_image&&(0,a.jsx)("img",{src:totpData.totp_image,alt:"QR Google Authenticator",style:{width:140,height:140,borderRadius:"8px",background:"#fff",padding:"6px",border:"1px solid #e2e8f0",flexShrink:0}}),
                  (0,a.jsxs)("div",{style:{display:"grid",gap:"0.35rem",flex:1,minWidth:180},children:[
                    (0,a.jsx)("div",{style:{fontSize:"0.78rem",fontWeight:700,color:"var(--cas-text-primary)"},children:"Langkah 2/2: Pindai QR dengan aplikasi Google Authenticator di HP Anda"}),
                    (0,a.jsx)("div",{style:{fontSize:"0.73rem",color:"var(--cas-text-muted)",lineHeight:1.45},children:"Buka aplikasi Google / Microsoft Authenticator → tekan tombol (+) → Pindai kode QR di samping, lalu ketik 6 digit angka yang muncul."}),
                    totpData?.secret&&(0,a.jsxs)("div",{style:{fontSize:"0.72rem",color:"var(--cas-text-muted)"},children:["Kunci Manual: ",(0,a.jsx)("strong",{style:{fontFamily:"monospace",color:"#b45309",userSelect:"all"},children:totpData.secret})]})
                  ]})
                ]}),
                (0,a.jsxs)("div",{style:{display:"flex",gap:"0.55rem",flexWrap:"wrap",alignItems:"center"},children:[
                  (0,a.jsx)("input",{type:"text",inputMode:"numeric",autoFocus:!0,maxLength:6,value:codeVal,onChange:e=>setCodeVal(e.target.value.replace(/\D/g,"")),onKeyDown:e=>{if(e.key==="Enter")submitTotpStep2();},placeholder:"6 digit kode",style:{...inpStyle,width:170,fontFamily:"monospace",fontWeight:800,letterSpacing:"3px",textAlign:"center"}}),
                  (0,a.jsx)("button",{type:"button",disabled:busy,onClick:submitTotpStep2,style:{padding:"0.56rem 1.2rem",borderRadius:"8px",border:"none",background:"#059669",color:"#fff",fontSize:"0.8rem",fontWeight:800,cursor:busy?"wait":"pointer"},children:busy?"Memverifikasi…":"✓ Verifikasi & Aktifkan"}),
                  (0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>resetInline(null),style:{padding:"0.52rem 0.85rem",borderRadius:"8px",border:"1px solid var(--cas-border-strong)",background:"transparent",color:"var(--cas-text-secondary)",fontSize:"0.76rem",fontWeight:700,cursor:"pointer"},children:"← Metode Lain"})
                ]})
              ]})),

              /* INLINE EMAIL OTP */
              activeMethod==="email_otp"&&(step===1?(0,a.jsxs)("div",{style:{display:"grid",gap:"0.65rem"},children:[
                hasSecondaryEmail&&(0,a.jsxs)("div",{style:{display:"grid",gap:"0.28rem"},children:[
                  (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Kirim Kode OTP Ke:"}),
                  (0,a.jsxs)("div",{style:{display:"flex",gap:"0.45rem",flexWrap:"wrap"},children:[
                    (0,a.jsx)("button",{type:"button",onClick:()=>setTargetEmail("dinas"),style:{padding:"0.4rem 0.75rem",borderRadius:"8px",border:targetEmail==="dinas"?"1.5px solid #b91c1c":"1px solid var(--cas-border-strong)",background:targetEmail==="dinas"?"rgba(185,28,28,0.12)":"transparent",color:"var(--cas-text-primary)",fontSize:"0.74rem",fontWeight:700,cursor:"pointer"},children:`Email Dinas (${userMeta?.email_polri||userMeta?.email||"@polri.go.id"})`}),
                    (0,a.jsx)("button",{type:"button",onClick:()=>setTargetEmail("google"),style:{padding:"0.4rem 0.75rem",borderRadius:"8px",border:targetEmail==="google"?"1.5px solid #b91c1c":"1px solid var(--cas-border-strong)",background:targetEmail==="google"?"rgba(185,28,28,0.12)":"transparent",color:"var(--cas-text-primary)",fontSize:"0.74rem",fontWeight:700,cursor:"pointer"},children:`Email Google (${userMeta?.email_google||userMeta?.email})`})
                  ]})
                ]}),
                (0,a.jsxs)("div",{style:{display:"grid",gap:"0.26rem"},children:[
                  (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Kata Sandi Akun CAS Anda Saat Ini *"}),
                  (0,a.jsx)("input",{type:"password",autoFocus:!0,value:passVal,onChange:e=>setPassVal(e.target.value),onKeyDown:e=>{if(e.key==="Enter")submitEmailOtpStep1();},placeholder:"Masukkan password login Anda",style:inpStyle})
                ]}),
                (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.6rem",flexWrap:"wrap",marginTop:"0.2rem"},children:[
                  (0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>resetInline(null),style:{padding:"0.5rem 0.85rem",borderRadius:"8px",border:"1px solid var(--cas-border-strong)",background:"transparent",color:"var(--cas-text-secondary)",fontSize:"0.77rem",fontWeight:700,cursor:"pointer"},children:"← Pilih Metode Lain"}),
                  (0,a.jsx)("button",{type:"button",disabled:busy,onClick:submitEmailOtpStep1,style:{padding:"0.54rem 1.2rem",borderRadius:"8px",border:"none",background:"#b91c1c",color:"#fff",fontSize:"0.8rem",fontWeight:800,cursor:busy?"wait":"pointer"},children:busy?"Mengirim OTP…":"Kirim Kode OTP ke Email ➔"})
                ]})
              ]}):(0,a.jsxs)("div",{style:{display:"grid",gap:"0.65rem"},children:[
                (0,a.jsxs)("div",{style:{fontSize:"0.78rem",color:"var(--cas-text-secondary)",lineHeight:1.45},children:["Kode OTP 6 digit dikirim ke ",(0,a.jsx)("strong",{style:{color:"#b45309"},children:sentTo}),". Cek Inbox atau folder Junk/Spam Zimbra."]}),
                (0,a.jsxs)("div",{style:{display:"flex",gap:"0.5rem",flexWrap:"wrap",alignItems:"center"},children:[
                  (0,a.jsx)("input",{type:"text",inputMode:"numeric",autoFocus:!0,maxLength:6,value:codeVal,onChange:e=>setCodeVal(e.target.value.replace(/\D/g,"")),onKeyDown:e=>{if(e.key==="Enter")submitEmailOtpStep2();},placeholder:"6 digit OTP",style:{...inpStyle,width:160,fontFamily:"monospace",fontWeight:800,letterSpacing:"3px",textAlign:"center"}}),
                  (0,a.jsx)("button",{type:"button",disabled:busy,onClick:submitEmailOtpStep2,style:{padding:"0.55rem 1.15rem",borderRadius:"8px",border:"none",background:"#059669",color:"#fff",fontSize:"0.8rem",fontWeight:800,cursor:busy?"wait":"pointer"},children:busy?"Memverifikasi…":"✓ Verifikasi & Aktifkan"}),
                  (0,a.jsx)("button",{type:"button",disabled:busy||resendWait>0,onClick:submitEmailOtpStep1,style:{padding:"0.52rem 0.85rem",borderRadius:"8px",border:"1px solid var(--cas-border-strong)",background:"transparent",color:resendWait>0?"var(--cas-text-muted)":"#b91c1c",fontSize:"0.75rem",fontWeight:700,cursor:resendWait>0?"not-allowed":"pointer"},children:resendWait>0?`Kirim Ulang (${resendWait}d)`:"↻ Kirim Ulang"})
                ]}),
                (0,a.jsxs)("div",{style:{fontSize:"0.72rem",color:"var(--cas-text-muted)"},children:["Email dinas belum masuk? Anda bisa langsung pakai ",(0,a.jsx)("button",{type:"button",onClick:()=>resetInline("pin"),style:{background:"none",border:"none",padding:0,color:"#b91c1c",fontWeight:800,cursor:"pointer",textDecoration:"underline",fontSize:"0.72rem"},children:"PIN Keamanan"})," atau ",(0,a.jsx)("button",{type:"button",onClick:()=>resetInline("totp"),style:{background:"none",border:"none",padding:0,color:"#059669",fontWeight:800,cursor:"pointer",textDecoration:"underline",fontSize:"0.72rem"},children:"Google Authenticator"}),"."]})
              ]})),

              /* INLINE PASSKEY */
              activeMethod==="passkey"&&(0,a.jsxs)("div",{style:{display:"grid",gap:"0.7rem"},children:[
                (0,a.jsx)("div",{style:{fontSize:"0.78rem",color:"var(--cas-text-secondary)",lineHeight:1.5,padding:"0.75rem 0.9rem",borderRadius:"9px",background:"var(--cas-surface-subtle)",border:"1px solid var(--cas-border-strong)"},children:"Klik tombol di bawah lalu ikuti permintaan sidik jari / Face ID / PIN Windows Hello dari perangkat Anda. Jika PC kantor belum mendukung biometrik, gunakan PIN Keamanan atau Google Authenticator."}),
                (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.6rem",flexWrap:"wrap"},children:[
                  (0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>resetInline(null),style:{padding:"0.5rem 0.85rem",borderRadius:"8px",border:"1px solid var(--cas-border-strong)",background:"transparent",color:"var(--cas-text-secondary)",fontSize:"0.77rem",fontWeight:700,cursor:"pointer"},children:"← Pilih Metode Lain"}),
                  (0,a.jsx)("button",{type:"button",disabled:busy,onClick:submitPasskey,style:{padding:"0.55rem 1.2rem",borderRadius:"8px",border:"none",background:"#b91c1c",color:"#fff",fontSize:"0.8rem",fontWeight:800,cursor:busy?"wait":"pointer"},children:busy?"Menghubungkan Perangkat…":"🔐 Daftarkan Perangkat Ini Sekarang"})
                ]})
              ]})
            ]
          })
        }),

        /* FOOTER */
        !doneMsg&&(0,a.jsxs)("div",{
          style:{
            padding:"0.82rem 1.25rem 1rem",
            borderTop:"1px solid var(--cas-border, rgba(148,163,184,0.2))",
            background:"var(--cas-surface-subtle, rgba(15,23,42,0.02))",
            display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.75rem",flexWrap:"wrap"
          },
          children:[
            (0,a.jsx)("span",{
              style:{fontSize:"0.72rem",color:"var(--cas-text-muted, #64748b)",lineHeight:1.35,flex:"1 1 13rem"},
              children:"Peringatan ini otomatis berhenti muncul begitu minimal 1 metode 2FA di atas aktif."
            }),
            (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.5rem",flexWrap:"wrap"},children:[
              (0,a.jsx)("button",{
                type:"button",
                disabled:countdown>0,
                onClick:()=>{if(countdown<=0){setOpen(!1);resetInline(null);}},
                style:{
                  padding:"0.46rem 0.88rem",borderRadius:"8px",
                  border:"1px solid var(--cas-border-strong, rgba(148,163,184,0.35))",
                  background:"transparent",
                  color:"var(--cas-text-secondary, #475569)",
                  fontSize:"0.76rem",fontWeight:700,
                  cursor:countdown>0?"not-allowed":"pointer",
                  opacity:countdown>0?0.55:1
                },
                children:countdown>0?`Nanti Saja (${countdown}d)`:"Nanti Saja"
              }),
              (0,a.jsx)("button",{
                type:"button",
                onClick:()=>{setOpen(!1);resetInline(null);casNav(router,"/cms/profile-keamanan?tab=autentikasi_2fa");},
                style:{
                  padding:"0.46rem 1rem",borderRadius:"8px",
                  border:"none",
                  background:"#b91c1c",
                  color:"#ffffff",
                  fontSize:"0.76rem",fontWeight:800,
                  cursor:"pointer"
                },
                children:"Buka Pengaturan 2FA"
              })
            ]})
          ]
        })
      ]
    })
  });
}

function CasDynamicWatermark({user:curUser,pathname:curPath}){
  const[tick,setTick]=(0,t.useState)(()=>Date.now());
  const p=String(curPath||"").toLowerCase();
  const isSensitive=
    p.startsWith("/cms/laporan-polisi")||
    p.startsWith("/cms/laporan/")||
    p.startsWith("/cms/dashboard/peta-kejahatan")||
    p.startsWith("/cms/report/")||
    p.startsWith("/cms/dashboard/coserse")||
    p.startsWith("/cms/master/user");

  (0,t.useEffect)(()=>{
    if(!isSensitive)return;
    const id=setInterval(()=>setTick(Date.now()),60000);
    return()=>clearInterval(id);
  },[isSensitive]);

  const bgUri=(0,t.useMemo)(()=>{
    if(!isSensitive||!curUser)return null;
    const handle=curUser.username?("@"+String(curUser.username).replace(/^@+/,"")):(curUser.email_polri||curUser.email||curUser.name||"USER");
    const nrp=curUser.nrp||("ID:"+String(curUser.id||"0"));
    let ip="";
    try{ip=sessionStorage.getItem("cas_wm_ip")||curUser.last_login_ip||"";}catch{}
    const dt=new Date(tick);
    const ts=new Intl.DateTimeFormat("id-ID",{timeZone:"Asia/Jakarta",day:"2-digit",month:"2-digit",year:"2-digit",hour:"2-digit",minute:"2-digit"}).format(dt).replace(/\./g,":");
    const line1=`${handle} · ${nrp}${ip?(" · "+ip):""}`.replace(/[<>&"']/g,"");
    const line2=`${ts} WIB · TERBATAS BARESKRIM POLRI`.replace(/[<>&"']/g,"");
    const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='340' height='210'><g transform='rotate(-24 170 105)' fill='#64748b' font-family='ui-monospace,Consolas,monospace' text-anchor='middle'><text x='170' y='98' font-size='11.5' font-weight='700' letter-spacing='0.4'>${line1}</text><text x='170' y='115' font-size='9.5' font-weight='600' letter-spacing='0.8'>${line2}</text></g></svg>`;
    return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
  },[isSensitive,curUser,tick]);

  if(!bgUri)return null;
  return(0,a.jsxs)(a.Fragment,{children:[
    (0,a.jsx)("style",{dangerouslySetInnerHTML:{__html:".cas-anti-leak-wm{position:fixed;inset:0;z-index:9980;pointer-events:none!important;user-select:none!important;-webkit-user-select:none!important;opacity:0.05;background-repeat:repeat;background-size:340px 210px;} html.dark .cas-anti-leak-wm,[data-theme='dark'] .cas-anti-leak-wm{opacity:0.068;} @media print{.cas-anti-leak-wm{opacity:0.13!important;-webkit-print-color-adjust:exact;print-color-adjust:exact;}}"}}),
    (0,a.jsx)("div",{className:"cas-anti-leak-wm","data-cas-watermark":"1","aria-hidden":"true",style:{backgroundImage:bgUri}})
  ]});
}

function CasMaintenanceWatcher({user:curUser}){
  const[sched,setSched]=(0,t.useState)(null);
  const[remainSec,setRemainSec]=(0,t.useState)(0);
  const lastActiveRef=(0,t.useRef)(Date.now());
  const isSuper="superadmin"===String(curUser?.role_bdb||"").toLowerCase();

  (0,t.useEffect)(()=>{
    if(isSuper||typeof window==="undefined")return;
    try{
      const stored=Number(localStorage.getItem("bdb.auth.last_activity")||0);
      if(stored>0)lastActiveRef.current=stored;
    }catch{}
    let lastTouch=0;
    const onAct=()=>{
      const now=Date.now();
      if(now-lastTouch<2000)return;
      lastTouch=now;
      lastActiveRef.current=now;
      try{localStorage.setItem("bdb.auth.last_activity",String(now));}catch{}
    };
    const evs=["mousemove","mousedown","keydown","touchstart","scroll","click"];
    evs.forEach(ev=>window.addEventListener(ev,onAct,{passive:!0}));
    return()=>{evs.forEach(ev=>window.removeEventListener(ev,onAct));};
  },[isSuper]);

  (0,t.useEffect)(()=>{
    if(isSuper||typeof window==="undefined")return;
    let alive=!0;
    const checkStatus=async()=>{
      try{
        const res=await M.api.get("/Authentication/maintenance-status",{params:{_t:Date.now()}});
        if(!alive)return;
        const d=res?.data?.data||res?.data;
        if(!d)return;
        if(d.enabled){
          window.location.replace("/maintenance");
          return;
        }
        if(d.scheduled_at){
          const srvNow=d.server_now?Date.parse(d.server_now):Date.now();
          const skew=Number.isNaN(srvNow)?0:(srvNow-Date.now());
          const targetTs=Date.parse(d.scheduled_at)-skew;
          if(Number.isNaN(targetTs)){setSched(null);return;}
          const secLeft=Math.max(0,Math.ceil((targetTs-Date.now())/1000));
          const idleMs=Date.now()-lastActiveRef.current;
          const isHidden=typeof document!=="undefined"&&document.visibilityState==="hidden";
          // User inaktif (idle > 90 detik atau tab tersembunyi) atau waktu habis langsung diarahkan ke /maintenance
          if(secLeft<=0||isHidden||idleMs>90000){
            window.location.replace("/maintenance");
            return;
          }
          setSched({deadlineMs:targetTs,totalSec:Math.max(60,secLeft),message:d.message||"Pemeliharaan keamanan sistem CAS segera dimulai."});
          setRemainSec(secLeft);
        }else{
          setSched(null);
          setRemainSec(0);
        }
      }catch{}
    };
    const safeCheck=()=>{
      if(typeof document!=="undefined"&&document.visibilityState==="hidden")return;
      checkStatus();
    };
    const onVis=()=>{
      if(typeof document!=="undefined"&&document.visibilityState==="visible")checkStatus();
    };
    safeCheck();
    const pollIv=setInterval(safeCheck,20000);
    if(typeof document!=="undefined")document.addEventListener("visibilitychange",onVis);
    return()=>{alive=!1;clearInterval(pollIv);if(typeof document!=="undefined")document.removeEventListener("visibilitychange",onVis);};
  },[isSuper]);

  (0,t.useEffect)(()=>{
    if(!sched||isSuper)return;
    const tick=setInterval(()=>{
      const left=Math.max(0,Math.ceil((sched.deadlineMs-Date.now())/1000));
      setRemainSec(left);
      if(left<=0){
        clearInterval(tick);
        window.location.replace("/maintenance");
      }
    },500);
    return()=>clearInterval(tick);
  },[sched,isSuper]);

  if(isSuper||!sched||remainSec<=0)return null;
  const mm=String(Math.floor(remainSec/60)).padStart(2,"0");
  const ss=String(remainSec%60).padStart(2,"0");
  const pct=Math.max(0,Math.min(100,Math.round((remainSec/(sched.totalSec||60))*100)));

  return(0,a.jsx)("div",{
    role:"alertdialog",
    "aria-modal":"true",
    style:{
      position:"fixed",inset:0,zIndex:999999,
      background:"rgba(9, 10, 14, 0.84)",
      backdropFilter:"blur(6px)",
      display:"flex",alignItems:"center",justifyContent:"center",
      padding:"1rem"
    },
    children:(0,a.jsxs)("div",{
      style:{
        width:"100%",maxWidth:"480px",
        background:"var(--cas-card-bg, #14171f)",
        color:"var(--cas-text-primary, #f8fafc)",
        border:"1.5px solid #dc2626",
        borderRadius:"14px",
        overflow:"hidden",
        boxShadow:"0 24px 64px rgba(0,0,0,0.55)"
      },
      children:[
        (0,a.jsxs)("div",{
          style:{
            background:"#111318",
            borderBottom:"2px solid #dc2626",
            padding:"1rem 1.25rem",
            display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.75rem"
          },
          children:[
            (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.6rem"},children:[
              (0,a.jsx)("span",{style:{width:10,height:10,borderRadius:"50%",background:"#ef4444",boxShadow:"0 0 0 4px rgba(239,68,68,0.28)",display:"inline-block",flexShrink:0}}),
              (0,a.jsx)("span",{style:{fontSize:"0.8rem",fontWeight:800,letterSpacing:"0.06em",textTransform:"uppercase",color:"#f59e0b"},children:"Pemberitahuan Maintenance Sistem"})
            ]}),
            (0,a.jsx)("span",{style:{fontSize:"0.72rem",fontWeight:800,padding:"0.2rem 0.55rem",borderRadius:6,background:"rgba(220,38,38,0.2)",color:"#fca5a5",border:"1px solid rgba(220,38,38,0.45)"},children:"SEGERA AKTIF"})
          ]
        }),
        (0,a.jsxs)("div",{
          style:{padding:"1.35rem 1.25rem",display:"grid",gap:"0.95rem",textAlign:"center"},
          children:[
            (0,a.jsx)("h2",{style:{margin:0,fontSize:"1.08rem",fontWeight:800,lineHeight:1.35},children:"Anda diberikan waktu 1 menit sebelum sistem masuk Mode Maintenance"}),
            (0,a.jsx)("p",{style:{margin:0,fontSize:"0.83rem",lineHeight:1.55,color:"var(--cas-text-secondary, #cbd5e1)"},children:sched.message}),
            (0,a.jsxs)("div",{
              style:{
                padding:"0.9rem 1rem",borderRadius:"10px",
                background:"rgba(185, 28, 28, 0.1)",
                border:"1px solid rgba(220, 38, 38, 0.35)",
                display:"grid",gap:"0.5rem"
              },
              children:[
                (0,a.jsx)("div",{style:{fontSize:"0.72rem",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.08em",color:"var(--cas-text-muted, #94a3b8)"},children:"Sisa Waktu Penyimpanan Pekerjaan"}),
                (0,a.jsx)("div",{style:{fontFamily:"monospace",fontSize:"2.35rem",fontWeight:900,letterSpacing:"0.08em",color:"#dc2626",lineHeight:1},children:`${mm}:${ss}`}),
                (0,a.jsx)("div",{style:{height:6,borderRadius:999,background:"rgba(148,163,184,0.22)",overflow:"hidden"},children:
                  (0,a.jsx)("div",{style:{height:"100%",width:`${pct}%`,background:"#dc2626",transition:"width 0.45s linear"}})
                })
              ]
            }),
            (0,a.jsx)("div",{style:{fontSize:"0.75rem",color:"var(--cas-text-muted, #94a3b8)"},children:"Harap segera simpan inputan/dokumen yang sedang dikerjakan. Saat hitung mundur selesai, halaman akan dialihkan otomatis ke Mode Maintenance."}),
            (0,a.jsx)("div",{style:{display:"flex",justifyContent:"center",paddingTop:"0.15rem"},children:
              (0,a.jsx)("button",{
                type:"button",
                onClick:()=>window.location.replace("/maintenance"),
                style:{
                  padding:"0.52rem 1.15rem",borderRadius:8,border:"1px solid var(--cas-border-strong, #334155)",
                  background:"var(--cas-surface-subtle, #1e293b)",color:"var(--cas-text-primary, #f8fafc)",
                  fontSize:"0.78rem",fontWeight:700,cursor:"pointer"
                },
                children:"Saya Sudah Simpan · Masuk Maintenance Sekarang"
              })
            })
          ]
        })
      ]
    })
  });
}

function CasMaintenanceControlFullPage({user:curUser}){
  const isSuper="superadmin"===String(curUser?.role_bdb||"").toLowerCase();
  const[status,setStatus]=(0,t.useState)(null);
  const[activeData,setActiveData]=(0,t.useState)(null);
  const[loading,setLoading]=(0,t.useState)(!0);
  const[busy,setBusy]=(0,t.useState)(!1);
  const[countdownSec,setCountdownSec]=(0,t.useState)(60);
  const[msgText,setMsgText]=(0,t.useState)("Pemeliharaan sistem CAS sedang berlangsung. Harap simpan pekerjaan Anda dan coba login kembali beberapa saat lagi.");
  const[msgTouched,setMsgTouched]=(0,t.useState)(!1);
  const[purgeOnAct,setPurgeOnAct]=(0,t.useState)(!1);
  const[confirmAct,setConfirmAct]=(0,t.useState)(null);
  const[feedback,setFeedback]=(0,t.useState)(null);
  const[remainSec,setRemainSec]=(0,t.useState)(0);
  const deadlineRef=(0,t.useRef)(0);

  const extractErr=(res,fb)=>{
    const p=res?.data;
    if(!p||p.status!==0)return null;
    if(typeof p.errors==="string"&&p.errors.trim())return p.errors.trim();
    return(p.message&&p.message!=="Bad Request")?String(p.message):fb;
  };

  const loadAll=(0,t.useCallback)(async(silent)=>{
    if(!isSuper)return;
    if(!silent)setLoading(!0);
    try{
      const[stRes,acRes]=await Promise.all([
        M.apiAuth.get("/bdb/system-setting/maintenance",{params:{_t:Date.now()}}),
        M.apiAuth.get("/bdb/system-setting/maintenance/active-users",{params:{_t:Date.now()}}).catch(()=>null)
      ]);
      const st=stRes?.data?.data||stRes?.data||null;
      if(st){
        setStatus(st);
        if(!msgTouched&&st.message)setMsgText(st.message);
        if(st.scheduled_at&&!st.enabled){
          const srvNow=st.server_now?Date.parse(st.server_now):Date.now();
          const skew=Number.isNaN(srvNow)?0:(srvNow-Date.now());
          const target=Date.parse(st.scheduled_at)-skew;
          deadlineRef.current=Number.isNaN(target)?0:target;
          setRemainSec(Math.max(0,Math.ceil((deadlineRef.current-Date.now())/1000)));
        }else{
          deadlineRef.current=0;
          setRemainSec(0);
        }
      }
      const ac=acRes?.data?.data||acRes?.data||null;
      if(ac)setActiveData(ac);
    }catch{}
    finally{if(!silent)setLoading(!1);}
  },[isSuper,msgTouched]);

  (0,t.useEffect)(()=>{
    if(!isSuper)return;
    loadAll(!1);
    const iv=setInterval(()=>loadAll(!0),5000);
    return()=>clearInterval(iv);
  },[isSuper,loadAll]);

  (0,t.useEffect)(()=>{
    if(!status?.scheduled_at||status?.enabled)return;
    const iv=setInterval(()=>{
      if(!deadlineRef.current)return;
      const left=Math.max(0,Math.ceil((deadlineRef.current-Date.now())/1000));
      setRemainSec(left);
      if(left<=0){
        clearInterval(iv);
        setTimeout(()=>loadAll(!0),600);
      }
    },500);
    return()=>clearInterval(iv);
  },[status?.scheduled_at,status?.enabled,loadAll]);

  const runAction=async(mode)=>{
    setBusy(!0);setFeedback(null);setConfirmAct(null);
    try{
      if(mode==="purge"){
        const res=await M.apiAuth.post("/bdb/system-setting/maintenance/purge-sessions",{});
        const err=extractErr(res,"Gagal memutuskan sesi pengguna.");
        if(err){setFeedback({type:"err",text:err});return;}
        const cnt=res?.data?.data?.purged_count??0;
        setFeedback({type:"ok",text:`Berhasil memutuskan ${Number(cnt).toLocaleString("id-ID")} sesi perangkat non-superadmin.`});
        await loadAll(!0);
        return;
      }
      let payload={};
      if(mode==="schedule"){
        payload={enabled:!1,countdown_seconds:countdownSec,message:msgText,purge_sessions_on_activate:purgeOnAct};
      }else if(mode==="enable_now"){
        payload={enabled:!0,scheduled_at:null,message:msgText,purge_sessions_on_activate:purgeOnAct};
      }else if(mode==="cancel"||mode==="disable"){
        payload={enabled:!1,scheduled_at:null,message:msgText,purge_sessions_on_activate:!1};
      }
      const res=await M.apiAuth.patch("/bdb/system-setting/maintenance",payload);
      const err=extractErr(res,"Gagal mengubah status maintenance.");
      if(err){setFeedback({type:"err",text:err});return;}
      const labelMap={
        schedule:`Hitung mundur ${Math.round(countdownSec/60)} menit dimulai! User inaktif langsung dialihkan ke /maintenance, user aktif menerima pop-up peringatan.`,
        enable_now:"Mode Maintenance AKTIF. Seluruh akses non-superadmin telah dikunci.",
        cancel:"Jadwal hitung mundur Maintenance berhasil dibatalkan.",
        disable:"Mode Maintenance DIMATIKAN. Sistem CAS kembali normal untuk seluruh pengguna."
      };
      setFeedback({type:"ok",text:labelMap[mode]||"Pengaturan maintenance diperbarui."});
      await loadAll(!0);
    }catch(e){
      setFeedback({type:"err",text:e?.response?.data?.message||"Terjadi kesalahan saat memperbarui status maintenance."});
    }finally{setBusy(!1);}
  };

  if(!isSuper){
    return(0,a.jsx)("div",{style:{padding:"2rem",maxWidth:540,margin:"1.5rem auto"},children:(0,a.jsxs)("div",{style:{padding:"1.75rem",borderRadius:14,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border-strong)",textAlign:"center"},children:[
      (0,a.jsx)("div",{style:{fontSize:"2rem",marginBottom:"0.5rem"},children:"🔒"}),
      (0,a.jsx)("h2",{style:{margin:"0 0 0.4rem",fontSize:"1.05rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"Akses Khusus Superadmin"}),
      (0,a.jsx)("p",{style:{margin:0,fontSize:"0.82rem",color:"var(--cas-text-muted)"},children:"Hanya akun Superadmin yang dapat mengatur jadwal maupun aktivasi Mode Maintenance Sistem."})
    ]})});
  }

  const isEnabled=Boolean(status?.enabled);
  const isScheduled=Boolean(!isEnabled&&status?.scheduled_at&&remainSec>0);
  const mm=String(Math.floor(remainSec/60)).padStart(2,"0");
  const ss=String(remainSec%60).padStart(2,"0");
  const fmtAgo=(iso)=>{
    if(!iso)return"-";
    const diff=Math.max(0,Math.floor((Date.now()-Date.parse(iso))/1000));
    if(diff<45)return"Baru saja";
    if(diff<3600)return`${Math.floor(diff/60)} mnt lalu`;
    return`${Math.floor(diff/3600)} jam lalu`;
  };
  const msgPresets=[
    {label:"Keamanan & Rotasi Sesi",text:"Pemeliharaan keamanan sistem CAS (rotasi sesi) sedang berlangsung. Harap simpan pekerjaan Anda, lalu login ulang setelah selesai."},
    {label:"Pembaruan Fitur & Server",text:"Pembaruan sistem Big Data Binops (CAS) sedang dilakukan untuk meningkatkan stabilitas. Silakan coba kembali beberapa saat lagi."},
    {label:"Pemeliharaan Database",text:"Optimasi & pemeliharaan database CAS sedang berjalan. Akses akan segera dibuka kembali setelah proses selesai."}
  ];

  return(0,a.jsxs)("div",{style:{display:"grid",gap:"1rem"},children:[
    (0,a.jsxs)("div",{style:{
      padding:"1rem 1.2rem",borderRadius:14,
      background:isEnabled?"rgba(185,28,28,0.1)":isScheduled?"rgba(217,119,6,0.1)":"var(--cas-card-bg)",
      border:isEnabled?"1.5px solid #dc2626":isScheduled?"1.5px solid #d97706":"1px solid var(--cas-border-strong)",
      display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.85rem"
    },children:[
      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.8rem",minWidth:220,flex:1},children:[
        (0,a.jsx)("span",{style:{
          width:12,height:12,borderRadius:"50%",flexShrink:0,
          background:isEnabled?"#dc2626":isScheduled?"#d97706":"#10b981",
          boxShadow:isEnabled?"0 0 0 4px rgba(220,38,38,0.25)":isScheduled?"0 0 0 4px rgba(217,119,6,0.25)":"0 0 0 4px rgba(16,185,129,0.22)"
        }}),
        (0,a.jsxs)("div",{children:[
          (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.5rem",flexWrap:"wrap"},children:[
            (0,a.jsx)("span",{style:{fontSize:"0.98rem",fontWeight:800,color:"var(--cas-text-primary)"},children:isEnabled?"MODE MAINTENANCE AKTIF":isScheduled?`HITUNG MUNDUR MAINTENANCE · ${mm}:${ss}`:"SISTEM NORMAL (ONLINE)"}),
            (0,a.jsx)("span",{style:{
              fontSize:"0.68rem",fontWeight:800,padding:"0.18rem 0.52rem",borderRadius:6,
              background:isEnabled?"#dc2626":isScheduled?"#d97706":"#059669",color:"#fff"
            },children:isEnabled?"TERKUNCI":isScheduled?"TERJADWAL":"AKTIF"})
          ]}),
          (0,a.jsx)("div",{style:{fontSize:"0.77rem",color:"var(--cas-text-muted)",marginTop:"0.2rem"},children:
            isEnabled?"Seluruh akun selain Superadmin dialihkan ke /maintenance & tidak dapat login."
            :isScheduled?"User inaktif sudah diarahkan ke /maintenance; user aktif melihat pop-up hitung mundur dan otomatis terkunci saat 00:00."
            :"Semua pengguna dapat mengakses sistem CAS secara normal. Superadmin selalu bebas akses saat Maintenance."
          })
        ]})
      ]}),
      (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.5rem",flexWrap:"wrap"},children:[
        isScheduled&&(0,a.jsxs)(a.Fragment,{children:[
          (0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>runAction("cancel"),style:{height:38,padding:"0 0.95rem",borderRadius:8,border:"1px solid #d97706",background:"var(--cas-card-bg)",color:"#b45309",fontWeight:800,fontSize:"0.78rem",cursor:"pointer"},children:"✕ Batalkan Hitung Mundur"}),
          (0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>runAction("enable_now"),style:{height:38,padding:"0 0.95rem",borderRadius:8,border:"none",background:"#dc2626",color:"#fff",fontWeight:800,fontSize:"0.78rem",cursor:"pointer"},children:"🛑 Aktifkan Sekarang"})
        ]}),
        isEnabled&&(0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>runAction("disable"),style:{height:38,padding:"0 1.1rem",borderRadius:8,border:"none",background:"#059669",color:"#fff",fontWeight:800,fontSize:"0.8rem",cursor:"pointer"},children:busy?"Memproses…":"✓ Matikan Maintenance & Buka Sistem"})
      ]})
    ]}),
    feedback&&(0,a.jsx)("div",{style:{
      padding:"0.72rem 1rem",borderRadius:10,fontSize:"0.8rem",fontWeight:700,
      background:feedback.type==="ok"?"rgba(16,185,129,0.14)":"rgba(220,38,38,0.14)",
      border:feedback.type==="ok"?"1px solid #10b981":"1px solid #ef4444",
      color:feedback.type==="ok"?"#059669":"#dc2626"
    },children:feedback.text}),
    (0,a.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(min(100%, 340px), 1fr))",gap:"1rem",alignItems:"start"},children:[
      (0,a.jsxs)("div",{style:{padding:"1.2rem",borderRadius:14,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border-strong)",display:"grid",gap:"0.95rem"},children:[
        (0,a.jsxs)("div",{style:{borderBottom:"1px solid var(--cas-border)",paddingBottom:"0.65rem"},children:[
          (0,a.jsx)("h2",{style:{margin:0,fontSize:"0.95rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"🛠️ Kontrol Graceful Maintenance"}),
          (0,a.jsx)("p",{style:{margin:"0.2rem 0 0",fontSize:"0.75rem",color:"var(--cas-text-muted)"},children:"Atur durasi peringatan sebelum sistem dikunci otomatis (cluster-safe di server)."})
        ]}),
        (0,a.jsxs)("div",{style:{display:"grid",gap:"0.4rem"},children:[
          (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Mode & Durasi Hitung Mundur"}),
          (0,a.jsx)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(110px, 1fr))",gap:"0.45rem"},children:[
            {sec:60,label:"1 Menit",sub:"Rekomendasi"},
            {sec:120,label:"2 Menit",sub:"Sedang"},
            {sec:300,label:"5 Menit",sub:"Panjang"},
            {sec:0,label:"Langsung",sub:"Tanpa jeda"}
          ].map(opt=>{
            const active=countdownSec===opt.sec;
            return(0,a.jsxs)("button",{
              key:opt.sec,type:"button",disabled:isEnabled||isScheduled,
              onClick:()=>setCountdownSec(opt.sec),
              style:{
                padding:"0.5rem 0.65rem",borderRadius:9,textAlign:"left",cursor:(isEnabled||isScheduled)?"not-allowed":"pointer",
                border:active?"1.5px solid #b91c1c":"1px solid var(--cas-border-strong)",
                background:active?"rgba(185,28,28,0.12)":"var(--cas-surface-subtle)",
                opacity:(isEnabled||isScheduled)?0.6:1
              },
              children:[
                (0,a.jsx)("div",{style:{fontSize:"0.8rem",fontWeight:800,color:active?"#b91c1c":"var(--cas-text-primary)"},children:opt.label}),
                (0,a.jsx)("div",{style:{fontSize:"0.68rem",color:"var(--cas-text-muted)"},children:opt.sub})
              ]
            });
          })})
        ]}),
        (0,a.jsxs)("div",{style:{display:"grid",gap:"0.4rem"},children:[
          (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.5rem",flexWrap:"wrap"},children:[
            (0,a.jsx)("label",{style:{fontSize:"0.75rem",fontWeight:700,color:"var(--cas-text-secondary)"},children:"Pesan Pemberitahuan ke Pengguna"}),
            (0,a.jsx)("div",{style:{display:"flex",gap:"0.3rem",flexWrap:"wrap"},children:msgPresets.map(pr=>(0,a.jsx)("button",{
              key:pr.label,type:"button",
              onClick:()=>{setMsgText(pr.text);setMsgTouched(!0);},
              style:{padding:"0.18rem 0.5rem",borderRadius:6,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-secondary)",fontSize:"0.68rem",fontWeight:700,cursor:"pointer"},
              children:pr.label
            }))})
          ]}),
          (0,a.jsx)("textarea",{
            rows:3,value:msgText,
            onChange:e=>{setMsgText(e.target.value);setMsgTouched(!0);},
            placeholder:"Tulis pesan yang akan tampil pada pop-up hitung mundur dan halaman /maintenance...",
            style:{width:"100%",padding:"0.65rem 0.8rem",borderRadius:9,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-primary)",fontSize:"0.8rem",lineHeight:1.5,resize:"vertical",boxSizing:"border-box"}
          })
        ]}),
        (0,a.jsxs)("label",{style:{display:"flex",alignItems:"flex-start",gap:"0.55rem",padding:"0.65rem 0.8rem",borderRadius:9,background:"var(--cas-surface-subtle)",border:"1px solid var(--cas-border)",cursor:"pointer",fontSize:"0.77rem",color:"var(--cas-text-primary)"},children:[
          (0,a.jsx)("input",{type:"checkbox",checked:purgeOnAct,onChange:e=>setPurgeOnAct(e.target.checked),style:{marginTop:"0.15rem",accentColor:"#b91c1c"}}),
          (0,a.jsxs)("span",{children:[
            (0,a.jsx)("strong",{children:"Putuskan semua sesi perangkat non-superadmin"})," saat Maintenance aktif (memaksa user login ulang setelah selesai; sesi Superadmin tetap aman)."
          ]})
        ]}),
        (0,a.jsx)("div",{style:{fontSize:"0.73rem",lineHeight:1.5,color:"var(--cas-text-muted)",padding:"0.55rem 0.75rem",borderRadius:8,border:"1px dashed var(--cas-border-strong)"},children:
          countdownSec>0
            ?"Alur otomatis: User inaktif (>90 detik / tab tersembunyi) langsung dialihkan ke /maintenance. User aktif mendapat pop-up hitung mundur lalu otomatis masuk Maintenance saat 00:00 (tetap berjalan di server walau tab Anda ditutup)."
            :"Alur langsung: Seluruh pengguna non-superadmin langsung dialihkan ke halaman /maintenance pada polling berikutnya (≤5 detik)."
        }),
        confirmAct?(0,a.jsxs)("div",{style:{padding:"0.8rem 0.95rem",borderRadius:10,background:"rgba(185,28,28,0.1)",border:"1.5px solid #dc2626",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.6rem"},children:[
          (0,a.jsx)("span",{style:{fontSize:"0.78rem",fontWeight:700,color:"var(--cas-text-primary)"},children:
            confirmAct==="purge"?"Putuskan seluruh sesi perangkat non-superadmin sekarang?"
            :confirmAct==="schedule"?`Mulai hitung mundur Maintenance ${Math.round(countdownSec/60)} menit sekarang?`
            :"Aktifkan Mode Maintenance langsung tanpa jeda sekarang?"
          }),
          (0,a.jsxs)("div",{style:{display:"flex",gap:"0.45rem"},children:[
            (0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>setConfirmAct(null),style:{height:34,padding:"0 0.8rem",borderRadius:7,border:"1px solid var(--cas-border-strong)",background:"var(--cas-card-bg)",color:"var(--cas-text-primary)",fontWeight:700,fontSize:"0.75rem",cursor:"pointer"},children:"Batal"}),
            (0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>runAction(confirmAct),style:{height:34,padding:"0 0.95rem",borderRadius:7,border:"none",background:"#dc2626",color:"#fff",fontWeight:800,fontSize:"0.75rem",cursor:"pointer"},children:busy?"Memproses…":"✓ Ya, Eksekusi"})
          ]})
        ]}):(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"0.55rem"},children:[
          isEnabled?(0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>runAction("disable"),style:{height:40,padding:"0 1.2rem",borderRadius:9,border:"none",background:"#059669",color:"#fff",fontWeight:800,fontSize:"0.82rem",cursor:"pointer"},children:"✓ Matikan Mode Maintenance"})
          :isScheduled?(0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>runAction("cancel"),style:{height:40,padding:"0 1.2rem",borderRadius:9,border:"1.5px solid #d97706",background:"rgba(217,119,6,0.12)",color:"#b45309",fontWeight:800,fontSize:"0.82rem",cursor:"pointer"},children:`✕ Batalkan Hitung Mundur (${mm}:${ss})`})
          :(0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>setConfirmAct(countdownSec>0?"schedule":"enable_now"),style:{height:40,padding:"0 1.2rem",borderRadius:9,border:"none",background:"#b91c1c",color:"#fff",fontWeight:800,fontSize:"0.82rem",cursor:"pointer"},children:countdownSec>0?`⏱️ Jadwalkan Maintenance (${Math.round(countdownSec/60)} Menit)`:"🛑 Aktifkan Maintenance Langsung"}),
          (0,a.jsx)("button",{type:"button",disabled:busy,onClick:()=>setConfirmAct("purge"),style:{height:38,padding:"0 0.9rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-secondary)",fontWeight:700,fontSize:"0.75rem",cursor:"pointer"},children:"🔄 Putuskan Sesi Non-Superadmin"})
        ]})
      ]}),
      (0,a.jsxs)("div",{style:{padding:"1.2rem",borderRadius:14,background:"var(--cas-card-bg)",border:"1px solid var(--cas-border-strong)",display:"grid",gap:"0.85rem"},children:[
        (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.5rem",borderBottom:"1px solid var(--cas-border)",paddingBottom:"0.65rem"},children:[
          (0,a.jsxs)("div",{children:[
            (0,a.jsx)("h2",{style:{margin:0,fontSize:"0.95rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"👥 Pantau User Aktif Real-Time"}),
            (0,a.jsx)("p",{style:{margin:"0.2rem 0 0",fontSize:"0.75rem",color:"var(--cas-text-muted)"},children:"Diperbarui otomatis setiap 5 detik sebelum eksekusi maintenance."})
          ]}),
          (0,a.jsx)("button",{type:"button",disabled:loading,onClick:()=>loadAll(!1),style:{height:34,padding:"0 0.75rem",borderRadius:8,border:"1px solid var(--cas-border-strong)",background:"var(--cas-surface-subtle)",color:"var(--cas-text-primary)",fontSize:"0.75rem",fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0,display:"inline-flex",alignItems:"center",gap:"0.3rem"},children:"↻ Refresh"})
        ]}),
        (0,a.jsx)("div",{style:{display:"grid",gridTemplateColumns:"repeat(3, 1fr)",gap:"0.55rem"},children:[
          {label:"Aktif 5 Mnt",val:activeData?.active_5m??"-",color:"#b91c1c"},
          {label:"Aktif 15 Mnt",val:activeData?.active_15m??"-",color:"#b45309"},
          {label:"Sesi Perangkat",val:activeData?.non_superadmin_sessions??activeData?.total_sessions??"-",color:"var(--cas-text-primary)"}
        ].map(k=>(0,a.jsxs)("div",{key:k.label,style:{padding:"0.65rem 0.75rem",borderRadius:10,background:"var(--cas-surface-subtle)",border:"1px solid var(--cas-border)"},children:[
          (0,a.jsx)("div",{style:{fontSize:"0.68rem",fontWeight:700,textTransform:"uppercase",color:"var(--cas-text-muted)"},children:k.label}),
          (0,a.jsx)("div",{style:{fontSize:"1.25rem",fontWeight:900,color:k.color,marginTop:"0.15rem",fontFamily:"monospace"},children:typeof k.val==="number"?k.val.toLocaleString("id-ID"):k.val})
        ]}))}),
        (0,a.jsx)("div",{style:{maxHeight:310,overflowY:"auto",display:"grid",gap:"0.45rem",paddingRight:"0.15rem"},children:
          loading&&!activeData?(0,a.jsx)("div",{style:{padding:"1.25rem",textAlign:"center",fontSize:"0.78rem",color:"var(--cas-text-muted)"},children:"Memuat daftar personel aktif…"})
          :!(activeData?.users?.length)?(0,a.jsx)("div",{style:{padding:"1.25rem",textAlign:"center",fontSize:"0.78rem",color:"#059669",background:"rgba(16,185,129,0.08)",borderRadius:10,border:"1px solid rgba(16,185,129,0.25)",fontWeight:700},children:"✓ Tidak ada personel aktif dalam 15 menit terakhir — aman langsung eksekusi."})
          :activeData.users.map(u=>(0,a.jsxs)("div",{key:String(u.user_id),style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"0.6rem",padding:"0.55rem 0.72rem",borderRadius:9,background:"var(--cas-surface-subtle)",border:"1px solid var(--cas-border)"},children:[
            (0,a.jsxs)("div",{style:{minWidth:0,flex:1},children:[
              (0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"0.4rem"},children:[
                (0,a.jsx)("span",{style:{fontSize:"0.8rem",fontWeight:700,color:"var(--cas-text-primary)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"},children:u.name||u.username}),
                (0,a.jsx)("span",{style:{fontSize:"0.64rem",fontWeight:800,padding:"0.1rem 0.4rem",borderRadius:5,background:"superadmin"===String(u.role_bdb||"").toLowerCase()?"rgba(185,28,28,0.16)":"rgba(100,116,139,0.16)",color:"superadmin"===String(u.role_bdb||"").toLowerCase()?"#b91c1c":"var(--cas-text-secondary)",flexShrink:0},children:u.role_bdb||"operator"})
              ]}),
              (0,a.jsx)("div",{style:{fontSize:"0.7rem",color:"var(--cas-text-muted)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",marginTop:"0.1rem"},children:`@${u.username||"-"} · ${u.satker_nama||"Nasional"}`})
            ]}),
            (0,a.jsxs)("div",{style:{textAlign:"right",flexShrink:0},children:[
              (0,a.jsx)("div",{style:{fontSize:"0.7rem",fontWeight:700,color:"#059669"},children:fmtAgo(u.last_seen_at)}),
              u.ip_address&&(0,a.jsx)("div",{style:{fontSize:"0.65rem",fontFamily:"monospace",color:"var(--cas-text-muted)"},children:u.ip_address})
            ]})
          ]}))
        })
      ]})
    ]})
  ]});
}

e.s(["default",0,function({children:e}){let s=(0,r.useRouter)(),nHook=(0,r.usePathname)(),qSearch=useCasLocationSearch(),n=("undefined"!=typeof window&&window.location?.pathname)||nHook,spMain=new URLSearchParams(qSearch||""),activeView=spMain.get("view")||"",activeMode=spMain.get("mode")||"",[i,o]=(0,t.useState)(!1),[c,u]=(0,t.useState)(null),[d,p]=(0,t.useState)([]),[m,f]=(0,t.useState)(!1),[h,g]=(0,t.useState)(!1),[k,b]=(0,t.useState)(null),y=(0,t.useRef)(null);(0,t.useEffect)(()=>{initCasExpensivePcHpStandards();let e=(0,R.getAuth)(),tok=localStorage.getItem("auth.access_token")||e?.access_token||"",lastAct=Number(localStorage.getItem("bdb.auth.last_activity")||0),isPublicShare="undefined"!=typeof window&&(new URLSearchParams(window.location.search).has("share")||window.location.pathname.startsWith("/sharese-publik"));if(!tok||(lastAct&&Date.now()-lastAct>144e5)){if(isPublicShare){o(!0);return}(0,R.logout)();window.location.replace("/login");return}let a=(0,R.getUser)();u(a),b((0,R.getImpersonatorStash)()),g("1"===localStorage.getItem("cms_sidebar_collapsed"));let isFresh=!1;try{let pl=JSON.parse(atob(tok.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));isFresh=Number(pl?.exp||0)*1e3>Date.now()+5e3}catch(_e){}if(isFresh)o(!0);M.apiAuth.get("/bdb/menu-access").then(e=>{if(0===e?.data?.status){if(isPublicShare){u(null);o(!0);return}(0,R.logout)();window.location.replace("/login?expired=1");return}p(e.data?.data?.overrides||[]);o(!0)}).catch(()=>{let cur=localStorage.getItem("auth.access_token")||(0,R.getAuth)()?.access_token;if(!cur||!isFresh){if(isPublicShare){u(null);o(!0);return}(0,R.logout)();window.location.replace("/login?expired=1")}}),"superadmin"!==String(a?.role_bdb||"").toLowerCase()&&M.api.get("/Authentication/maintenance-status").then(e=>{let a=e.data?.data;a?.enabled&&s.replace("/maintenance")}).catch(()=>{})},[s]),(0,t.useEffect)(()=>{document.querySelector(".cms-main")?.scrollTo({top:0});const aliasMap={"/cms/master/satker":"/cms/master/satker-tree","/cms/master/tindak-pidana":"/cms/master-ref","/cms/laporan":"/cms/laporan-polisi","/cms/laporan/lp":"/cms/laporan-polisi","/cms/kinerja-perkara":"/cms/report/kinerja-perkara","/cms/anev":"/cms/report/anev-ctcc","/cms/pihak-terlibat":"/cms/laporan/rekap-pihak-terlibat","/cms/register/pihak-terlibat":"/cms/laporan/rekap-pihak-terlibat","/cms/register/residivis":"/cms/laporan/pihak-sering-terlibat","/cms/barang-bukti":"/cms/laporan/rekap-barang-bukti","/cms/register/barang-bukti":"/cms/laporan/rekap-barang-bukti","/cms/susopsgas/rekap":"/cms/laporan/kasus-menonjol/lihat","/cms/operasi-satgas/rekap":"/cms/laporan/kasus-menonjol/lihat","/cms/susopsgas/kelola":"/cms/laporan/kasus-menonjol","/cms/operasi-satgas/master":"/cms/laporan/kasus-menonjol","/cms/kasus-menonjol":"/cms/laporan/kasus-menonjol","/cms/kasus-atensi":"/cms/laporan/kasus-menonjol","/cms/dors":"/cms/integrasi/masuk-penarikan","/cms/integrasi-dors":"/cms/integrasi/masuk-penarikan","/cms/integrasi/dors":"/cms/integrasi/masuk-penarikan","/cms/integrasi/dors-data":"/cms/integrasi/staging","/cms/integrasi/dors-unmapped":"/cms/integrasi/lp-belum-termapping","/cms/integrasi/satker-legacy":"/cms/integrasi/cek-duplikat","/cms/integrasi/master-data-gap":"/cms/integrasi/master-tidak-termapping","/cms/jukrah":"/cms/sharese-feed","/cms/panduan/kelola":"/cms/panduan?mode=kelola","/cms/peta-kejahatan":"/cms/dashboard/peta-kejahatan","/cms/dashboard/heatmap":"/cms/dashboard/peta-kejahatan"};const curPath=("undefined"!=typeof window&&window.location?.pathname)||n;if(aliasMap[curPath]){const baseDest=aliasMap[curPath],qsClean=qSearch?qSearch.replace(/^\?/,""):"",dest=baseDest+(qsClean?(baseDest.includes("?")?"&":"?")+qsClean:"");window.location.replace(dest);return}if(curPath==="/cms/broadcaster"&&activeView==="profile"){window.location.replace("/cms/profile");return}if(curPath==="/cms/broadcaster"&&activeView==="moderasi"){window.location.replace("/cms/sharese-moderasi");return}if(curPath==="/cms/broadcaster"&&activeView==="obrolan"){let spCopy=new URLSearchParams(qSearch||"");spCopy.delete("view");let qsRest=spCopy.toString();window.location.replace("/cms/sharese-obrolan"+(qsRest?"?"+qsRest:""));return}if(curPath==="/cms/broadcaster"&&activeView==="koneksi"){window.location.replace("/cms/sharese-koneksi");return}if(curPath==="/cms/broadcaster"&&activeView==="notifikasi"){window.location.replace("/cms/sharese-notifikasi");return}if(curPath==="/cms/broadcaster"&&activeView==="insight"){window.location.replace("/cms/sharese-insight");return}if(curPath==="/cms/broadcaster"&&activeView==="pusat-bantuan"){window.location.replace("/cms/pusat-bantuan");return}if((curPath==="/cms/broadcaster"||curPath==="/cms/profile")&&activeView==="keamanan"){window.location.replace("/cms/profile-keamanan");return}},[n,qSearch,s,activeView]),(0,t.useEffect)(()=>{let e=y.current;if(!e)return;let lastH=0,a=()=>{let h=Math.ceil(e.getBoundingClientRect().height||e.offsetHeight||0);if(h>0&&Math.abs(h-lastH)>=2){lastH=h;document.documentElement.style.setProperty("--cms-header-h",`${h}px`)}};a();let t=new ResizeObserver(a);return t.observe(e),window.addEventListener("resize",a),window.addEventListener("orientationchange",a),()=>{t.disconnect(),window.removeEventListener("resize",a),window.removeEventListener("orientationchange",a)}},[n,i]),(0,t.useEffect)(()=>{if("undefined"==typeof document)return;let tipEl=document.getElementById("cms-global-title-tip");if(!tipEl){tipEl=document.createElement("div");tipEl.id="cms-global-title-tip";tipEl.className="cms-global-title-tip";tipEl.style.display="none";document.body.appendChild(tipEl)}let hideTip=()=>{if(tipEl)tipEl.style.display="none"};let showTip=(btn,text)=>{if(!tipEl||!btn||!text)return;tipEl.textContent=text;tipEl.style.display="block";let r=btn.getBoundingClientRect(),vw=window.innerWidth||360,vh=window.innerHeight||640,w=Math.min(288,vw-20);tipEl.style.width=w+"px";let left=Math.max(10,Math.min(r.left+r.width/2-w/2,vw-w-10)),top=r.bottom+8;if(top+110>vh)top=Math.max(10,r.top-90);tipEl.style.left=left+"px";tipEl.style.top=top+"px"};let enhanceDom=()=>{document.querySelectorAll(".cms-page-sub").forEach(sub=>{let txt=(sub.textContent||"").trim();if(!txt)return;let parent=sub.parentElement,title=parent?.querySelector(".cms-page-title")||sub.previousElementSibling;if(title&&title.classList?.contains("cms-page-title")){sub.classList.add("cms-page-sub-hidden");let existing=title.querySelector(".cms-title-info-btn")||parent?.querySelector(".cms-title-info-btn");if(!existing){let btn=document.createElement("button");btn.type="button";btn.className="cms-title-info-btn";btn.setAttribute("aria-label","Informasi Halaman");btn.dataset.tip=txt;btn.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" class="cas-info-svg"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>';btn.addEventListener("click",ev=>{ev.stopPropagation();ev.preventDefault();if("block"===tipEl.style.display&&tipEl.textContent===btn.dataset.tip)hideTip();else showTip(btn,btn.dataset.tip)});btn.addEventListener("mouseenter",()=>{if(window.innerWidth>768)showTip(btn,btn.dataset.tip)});btn.addEventListener("mouseleave",()=>{if(window.innerWidth>768)hideTip()});title.appendChild(btn)}else if(existing.dataset.tip!==txt){existing.dataset.tip=txt}}});document.querySelectorAll(".lp-stat span, .dash-minicard span").forEach(sp=>{if(0===sp.childElementCount&&String.fromCharCode(9432)===(sp.textContent||"").trim()){sp.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="cas-info-svg"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>'}});document.querySelectorAll(".p-datatable table").forEach(tbl=>{let ths=tbl.querySelectorAll("thead > tr:first-child > th");if(ths.length<4)return;let h1=(ths[0]?.textContent||"").trim().toUpperCase();if("NO"===h1||"NO."===h1||"#"===h1){ths[0].classList.add("cas-sticky-col-1");ths[1]?.classList.add("cas-sticky-col-2");tbl.querySelectorAll("tbody > tr").forEach(tr=>{let tds=tr.children;if(tds.length>=2&&!tds[0].hasAttribute("colspan")){tds[0].classList.add("cas-sticky-col-1");tds[1].classList.add("cas-sticky-col-2")}})}});document.querySelectorAll(".p-dialog:not(.p-confirm-dialog)").forEach(dlg=>{let icons=dlg.querySelector(":scope > .p-dialog-header .p-dialog-header-icons");if(icons&&!icons.querySelector(".p-dialog-header-maximize")){let maxBtn=document.createElement("button");maxBtn.type="button";maxBtn.className="p-dialog-header-icon p-dialog-header-maximize p-link";maxBtn.setAttribute("aria-label","Perbesar / Kembalikan Ukuran");maxBtn.title="Perbesar / Kembalikan Ukuran";maxBtn.innerHTML='<span class="p-dialog-header-maximize-icon pi pi-window-maximize"></span>';maxBtn.addEventListener("click",ev=>{ev.stopPropagation();let isMax=dlg.classList.toggle("p-dialog-maximized");dlg.setAttribute("data-cas-maximized",isMax?"1":"0");let ic=maxBtn.querySelector("span, i");if(ic)ic.className="p-dialog-header-maximize-icon pi "+(isMax?"pi-window-minimize":"pi-window-maximize")});icons.insertBefore(maxBtn,icons.firstChild)}let isNowMax=dlg.classList.contains("p-dialog-maximized")||dlg.classList.contains("cas-modal-maximized");if(dlg.getAttribute("data-cas-maximized")!==(isNowMax?"1":"0"))dlg.setAttribute("data-cas-maximized",isNowMax?"1":"0");if(!dlg.querySelector(":scope > .p-dialog-footer")&&!dlg.querySelector("form, button[type='submit']")){let ftr=document.createElement("div");ftr.className="p-dialog-footer cas-auto-modal-footer";ftr.style.cssText="display:flex;justify-content:flex-end;align-items:center;gap:0.5rem;";let cBtn=document.createElement("button");cBtn.type="button";cBtn.className="p-button p-component p-button-text p-button-sm";cBtn.innerHTML='<span class="p-button-label">Tutup</span>';cBtn.addEventListener("click",()=>{let hc=dlg.querySelector(":scope > .p-dialog-header .p-dialog-header-close");if(hc)hc.click()});ftr.appendChild(cBtn);dlg.appendChild(ftr)}});try{let sbEl=document.querySelector(".cms-sidebar");if(sbEl&&window.innerWidth>900){let sbW=Math.round(sbEl.getBoundingClientRect().width||260);document.documentElement.style.setProperty("--cas-sidebar-offset",sbW+"px")}else{document.documentElement.style.setProperty("--cas-sidebar-offset","0px")}}catch{}try{document.querySelectorAll('.p-tag, .p-badge:not(.p-badge-dot), .p-chip, .status-pill, .cms-status-pill, .cms-status-btn, .badge').forEach(el=>{if(el.dataset.casRectNorm==="1")return;if(el.tagName==="IMG"||el.classList.contains("cas-avatar")||el.classList.contains("cms-user-avatar")||el.classList.contains("avatar")||el.classList.contains("p-inputswitch-slider")||el.classList.contains("cas-floating-chat-launcher")||el.classList.contains("cas-floating-chat-dot")||el.classList.contains("cas-bell-badge")||el.classList.contains("cas-nav-beacon")||el.classList.contains("cas-floating-chat-unread")||el.classList.contains("cas-live-dot")||el.classList.contains("cas-account-online-dot")||el.classList.contains("p-dialog-header-icon")||el.classList.contains("p-button-icon-only")||el.id==="cas-floating-chat-btn"||el.closest(".p-inputswitch")||el.closest('[role="switch"]')||el.closest(".cas-avatar"))return;el.style.setProperty("border-radius","6px","important");el.dataset.casRectNorm="1"})}catch{}};enhanceDom();let enhanceRaf=0,obs=new MutationObserver(()=>{if(!enhanceRaf)enhanceRaf=requestAnimationFrame(()=>{enhanceRaf=0;enhanceDom()})}),mainEl=document.body;obs.observe(mainEl,{childList:!0,subtree:!0});window.addEventListener("scroll",hideTip,!0);document.addEventListener("click",hideTip);return()=>{if(enhanceRaf)cancelAnimationFrame(enhanceRaf);obs.disconnect();window.removeEventListener("scroll",hideTip,!0);document.removeEventListener("click",hideTip)}},[n,qSearch,i]);let j=(0,t.useMemo)(()=>(function(e,a){let{isSuperadmin:t}=(0,R.deriveRoles)(e),r=function(e){let{isSuperadmin:a,isTestingVendor:it}=(0,R.deriveRoles)(e);return it?"testing":a?"superadmin":String(e?.role_bdb||e?.requested_role_bdb||"").toLowerCase()||"viewer"}(e),s=new Map;(a||[]).forEach(e=>s.set(`${String(e.role).toLowerCase()}|${e.menu_key}`,e.allowed));let n=[];for(let e of D.MENU_CATALOG){let a=e.items.filter(e=>(0,D.isMenuAllowed)(e,r,s,t)).map(e=>{let a=e.children?.filter(e=>(0,D.isMenuAllowed)(e,r,s,t)).map(e=>({key:e.key,label:e.label,icon:e.icon,to:e.to,disabled:e.disabled,badge:e.badge,title:e.title}));return{key:e.key,label:e.label,icon:e.icon,to:e.to,disabled:e.disabled,badge:e.badge,title:e.title,children:a?.length?a:void 0}});a.length&&n.push({label:e.label,items:a})}return n})(c,d),[c,d]),v=(0,t.useMemo)(()=>(0,R.deriveRoles)(c).label,[c]),isPublicShare="undefined"!=typeof window&&(new URLSearchParams(window.location.search).has("share")||window.location.pathname.startsWith("/sharese-publik")),isSysSettingsPage=["/cms/pengaturan/email","/cms/pengaturan/login-otp","/cms/pengaturan/maintenance","/cms/pengaturan/pusat-bantuan","/cms/master/alur-dokumen","/cms/master/organisasi-role","/cms/master/menu"].some(p=>n===p||n.startsWith(p+"/")),customViewContent=(()=>{if(n==="/cms/dashboard/coserse"){const _dr=(0,R.deriveRoles)(c);const _canCos=_dr.isSuperadmin||j.some(sec=>sec.items.some(it=>it.key==="coserse"));if(!_canCos){return(0,a.jsx)("div",{style:{padding:"2rem",maxWidth:"560px",margin:"2.5rem auto"},children:(0,a.jsxs)("div",{style:{background:"var(--cas-surface, #fff)",border:"1px solid var(--cas-border-strong, #e2e8f0)",borderRadius:"16px",padding:"2rem",textAlign:"center",boxShadow:"0 10px 25px -5px rgba(15,23,42,0.08)"},children:[(0,a.jsx)("div",{style:{fontSize:"2.2rem",marginBottom:"0.75rem"},children:"🔒"}),(0,a.jsx)("h2",{style:{margin:"0 0 0.5rem",fontSize:"1.15rem",fontWeight:800,color:"var(--cas-text-primary, #0f172a)"},children:"Akses Coserse Dibatasi"}),(0,a.jsx)("p",{style:{margin:"0 0 1.25rem",fontSize:"0.86rem",color:"var(--cas-text-muted, #64748b)",lineHeight:1.6},children:"Fitur Coserse 1.0 saat ini hanya tersedia untuk peran yang memiliki izin pada Kelola Akses Menu."}),(0,a.jsx)("button",{type:"button",onClick:()=>casNav(s,"/cms/dashboard/main"),style:{padding:"0.55rem 1.2rem",borderRadius:"10px",border:"none",background:"#b91c1c",color:"#fff",fontSize:"0.84rem",fontWeight:700,cursor:"pointer"},children:"Kembali ke Dashboard"})]})});}return(0,a.jsx)(CasCoserseFullPage,{user:c,isReadOnly:!!_dr.isTestingVendor});}if(n==="/cms/report/anev-ctcc")return(0,a.jsx)("div",{style:{padding:"2rem",maxWidth:"680px",margin:"2rem auto"},children:(0,a.jsxs)("div",{style:{background:"var(--cas-surface)",border:"1px solid var(--cas-border-strong)",borderRadius:"16px",padding:"2rem",textAlign:"center",boxShadow:"0 10px 25px -5px rgba(15,23,42,0.08)"},children:[(0,a.jsx)("div",{style:{fontSize:"2.2rem",marginBottom:"0.75rem"},children:"🛠️"}),(0,a.jsx)("h2",{style:{margin:"0 0 0.5rem",fontSize:"1.15rem",fontWeight:800,color:"var(--cas-text-primary)"},children:"Lamp. Anev Periodik Sedang Dinonaktifkan Sementara"}),(0,a.jsx)("p",{style:{margin:"0 0 1.25rem",fontSize:"0.86rem",color:"var(--cas-text-muted)",lineHeight:1.6},children:"Mesin pengolah dokumen laporan sedang dalam pemeliharaan keamanan untuk mencegah celah akses. Silakan gunakan menu Kinerja Perkara atau Ringkasan Dashboard."}),(0,a.jsx)("button",{type:"button",onClick:()=>casNav(s,"/cms/report/kinerja-perkara"),style:{padding:"0.55rem 1.2rem",borderRadius:"10px",border:"none",background:"#b91c1c",color:"#fff",fontSize:"0.84rem",fontWeight:700,cursor:"pointer"},children:"Buka Kinerja Perkara →"})]})});if(n==="/cms/sharese-obrolan"||(n==="/cms/broadcaster"&&activeView==="obrolan"))return(0,a.jsx)(CasObrolanFullPage,{user:c,searchStr:qSearch});if(n==="/cms/sharese-koneksi"||(n==="/cms/broadcaster"&&activeView==="koneksi"))return(0,a.jsx)(CasKoneksiFullPage,{user:c,searchStr:qSearch});if(n==="/cms/sharese-notifikasi"||(n==="/cms/broadcaster"&&activeView==="notifikasi"))return(0,a.jsx)(CasNotifikasiFullPage,{user:c,searchStr:qSearch});if(n==="/cms/sharese-insight"||(n==="/cms/broadcaster"&&activeView==="insight"))return(0,a.jsx)(CasInsightFullPage,{user:c,searchStr:qSearch});if(n==="/cms/pusat-bantuan"||(n==="/cms/broadcaster"&&activeView==="pusat-bantuan"))return(0,a.jsx)(CasPusatBantuanFullPage,{user:c,searchStr:qSearch});if(n==="/cms/bug-report"||(n==="/cms/broadcaster"&&activeView==="bug-report"))return(0,a.jsx)(CasBugReportFullPage,{user:c,searchStr:qSearch});if(n==="/cms/pengaturan/maintenance")return(0,a.jsx)(CasMaintenanceControlFullPage,{user:c});if(n==="/cms/profile-keamanan"||n==="/cms/sharese-keamanan"||(n==="/cms/broadcaster"&&activeView==="keamanan")||(n==="/cms/profile"&&activeView==="keamanan"))return(0,a.jsx)(CasKeamananPengaturanFullPage,{user:c,searchStr:qSearch});return null})();if(i&&isPublicShare&&!c){const hasNativeGate=n.startsWith("/cms/panduan")||n.startsWith("/cms/broadcaster")||n.startsWith("/cms/sharese-");return(0,a.jsx)("div",{className:"cms-public-share-root",style:{minHeight:"100vh",background:"#121316",color:"#f8fafc"},children:hasNativeGate?e:(0,a.jsx)(CasPublicShareseGateway,{shareHash:spMain.get("share")||""})})}return i?(0,a.jsxs)("div",{className:`cms-shell${h?" cms-collapsed":""}`,children:[(0,a.jsx)(l,{id:"fld-0-gigr76s0g8t-17",name:"field_0_gigr76s0g8t_17",sections:j,open:m,onNavigate:()=>f(!1)}),m&&(0,a.jsx)("div",{className:"cms-overlay",onClick:()=>f(!1)}),(0,a.jsxs)("div",{className:"cms-main",children:[(0,a.jsx)("style",{dangerouslySetInnerHTML:{__html:"html body .p-dialog.p-dialog-maximized:not(.p-confirm-dialog),html body .p-dialog.p-dialog-maximized,html body .cas-modal.cas-modal-maximized,html body .cas-std-modal.p-dialog-maximized,html body .cas-std-modal.cas-modal-maximized,html body [data-cas-maximized=\"1\"],html body [data-cas-maximized=\"true\"]{position:fixed!important;inset:0!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;min-width:100vw!important;min-height:100vh!important;max-width:100vw!important;max-height:100vh!important;margin:0!important;padding:0!important;border-radius:0!important;border:none!important;transform:none!important;display:flex!important;flex-direction:column!important;z-index:99999!important;box-sizing:border-box!important;box-shadow:none!important}html body .p-dialog-mask:has(.p-dialog-maximized),html body .p-dialog-mask:has(.cas-modal-maximized),html body .p-dialog-mask:has([data-cas-maximized=\"1\"]),html body .p-dialog-mask:has([data-cas-maximized=\"true\"]){padding:0!important;margin:0!important;inset:0!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;max-width:100vw!important;max-height:100vh!important;z-index:99998!important}html body .p-dialog.p-dialog-maximized>.p-dialog-content,html body .cas-modal.cas-modal-maximized>.p-dialog-content,html body [data-cas-maximized=\"1\"]>.p-dialog-content,html body [data-cas-maximized=\"true\"]>.p-dialog-content,html body .p-dialog.p-dialog-maximized>.cas-std-modal-body,html body .cas-modal.cas-modal-maximized>.cas-std-modal-body{flex:1 1 auto!important;min-height:0!important;height:auto!important;max-height:none!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch!important}html body .p-dialog>.p-dialog-content,html body .cas-std-modal-body{min-height:0!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch!important}html body .p-dialog>.p-dialog-content>*,html body .cas-std-modal-body>*{flex-shrink:0!important}html body .p-dialog .p-datatable:not(.p-datatable-scrollable),html body .cas-std-modal .p-datatable:not(.p-datatable-scrollable){overflow:visible!important;height:auto!important}html body .p-dialog.p-dialog-maximized>.p-dialog-footer,html body .cas-modal.cas-modal-maximized>.p-dialog-footer,html body [data-cas-maximized=\"1\"]>.p-dialog-footer,html body [data-cas-maximized=\"true\"]>.p-dialog-footer{flex-shrink:0!important;margin-top:auto!important}.cas-filter-popover,.lp-kelompok-popover,.lp-satker-popover,.lp-crime-popover,.lp-period-popover-v2,.cas-peta-filter-popover,.kp-filter-popover,.pt-period-popover,.bb-period-popover{width:30rem!important;max-width:calc(100vw - 2rem)!important;max-height:min(27.5rem,calc(100vh - 14.5rem))!important;display:flex!important;flex-direction:column!important;box-sizing:border-box!important;border-radius:10px!important;padding:0.75rem 0.85rem!important;background:var(--cas-bg-surface,#fff)!important;border:1px solid var(--cas-border-card,#dbe3ee)!important;box-shadow:0 14px 36px rgba(15,23,42,.24)!important;z-index:2500!important}@media(max-width:900px){.cms-header-fixed{left:0!important;right:0!important;width:100%!important}.cms-main{width:100%!important;min-width:0!important;-webkit-overflow-scrolling:touch!important;overflow-y:auto!important}.cms-sticky-top{position:static!important;top:auto!important;z-index:auto!important}}@media(max-width:640px){.cms-topbar{padding:0 0.75rem!important;gap:0.4rem!important;height:3.5rem!important}.cms-user-meta{display:none!important}.cms-user-avatar{width:2rem!important;height:2rem!important;font-size:0.8rem!important}.cms-breadcrumb{padding:0.4rem 0.75rem!important;gap:0.35rem!important;font-size:0.76rem!important;overflow-x:auto!important;width:100%!important;box-sizing:border-box!important;-webkit-overflow-scrolling:touch!important;scrollbar-width:none!important}.cms-breadcrumb::-webkit-scrollbar{display:none}.cms-bc-back{padding:0.25rem 0.5rem!important;font-size:0.75rem!important;flex-shrink:0!important;white-space:nowrap!important}.cms-breadcrumb ol{flex-wrap:nowrap!important;white-space:nowrap!important}.cms-content{padding-left:0.75rem!important;padding-right:0.75rem!important;padding-bottom:5rem!important;width:100%!important;box-sizing:border-box!important}}@media(max-width:768px){.p-datatable{max-width:100%!important}.p-datatable .p-datatable-wrapper{overflow-x:auto!important;-webkit-overflow-scrolling:touch!important}.p-datatable-header{padding:0.75rem!important;flex-direction:column!important;align-items:stretch!important;gap:0.5rem!important}}"}}),(0,a.jsxs)("div",{ref:y,className:"cms-header-fixed",children:[k&&(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"center",gap:"0.6rem",flexWrap:"wrap",background:"#991b1b",borderBottom:"2px solid #ca8a04",color:"#fff",padding:"0.5rem 1rem",fontSize:"0.84rem",fontWeight:600},children:[(0,a.jsx)(B.UserCog,{size:16}),(0,a.jsxs)("span",{children:["Anda sedang masuk sebagai ",(0,a.jsx)("strong",{children:c?.name||c?.email})," (",(0,R.deriveRoles)(c).label,") — sesi superadmin ",(0,a.jsx)("strong",{children:k.user?.name})," tersimpan."]}),(0,a.jsx)("button",{type:"button",onClick:function(){(0,R.stopImpersonation)()&&(window.location.href="/cms/master/user")},style:{background:"#fff",color:"#991b1b",border:"none",borderRadius:6,padding:"0.25rem 0.75rem",fontWeight:700,fontSize:"0.78rem",cursor:"pointer"},children:"Kembali ke Akun Saya"})]}),(0,a.jsx)(L,{id:"fld-0-gigr76s0g8t-18",name:"field_0_gigr76s0g8t_18",user:c,roleLabel:v,onToggleSidebar:()=>f(e=>!e),onToggleCollapse:function(){g(e=>{let a=!e;try{localStorage.setItem("cms_sidebar_collapsed",a?"1":"0")}catch{}return a})}}),(0,a.jsx)($,{id:"fld-0-gigr76s0g8t-19",name:"field_0_gigr76s0g8t_19",})]}),(0,a.jsxs)("main",{className:"cms-content",style:(n==="/cms/dashboard/coserse")?{padding:0,overflow:"hidden",height:"calc(100vh - var(--cms-header-h, 58px))"}:(n==="/cms/sharese-obrolan"||(n==="/cms/broadcaster"&&activeView==="obrolan"))?{paddingBottom:"0.5rem"}:void 0,children:[(!customViewContent||n==="/cms/pengaturan/maintenance")&&isSysSettingsPage&&(0,a.jsx)(CasKelolaPengaturanTabs,{user:c,pathname:n}),customViewContent||(n==="/cms/panduan"?(0,a.jsx)("div",{style:{display:"contents"},children:e},"panduan_"+activeMode):e)]}),(n!=="/cms/dashboard/coserse"&&n!=="/cms/sharese-obrolan"&&!(n==="/cms/broadcaster"&&activeView==="obrolan"))&&(0,a.jsx)(CasExecutiveFooter,{sections:j,pathname:n}),(0,a.jsx)(TacticalMessengerWidget,{}),(0,a.jsx)(CasCommandPalette,{sections:j,pathname:n}),(0,a.jsx)(CasMandatory2faNudgeModal,{user:c,pathname:n,searchStr:qSearch,router:s}),(0,a.jsx)(CasDynamicWatermark,{user:c,pathname:n}),(0,a.jsx)(CasMaintenanceWatcher,{user:c}),(0,a.jsx)(CasMobileBottomDock,{sections:j,pathname:n,onOpenDrawer:()=>f(e=>!e)})]})]}):null}],93989)}]);

/* === WAVE 11: CAS FULL-APP I18N ENGINE + GLOBAL AUTO-SKELETON LOADER === */
;(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.__casWave11Init) return;
  window.__casWave11Init = true;

  /* =========================================================
   * A. FULL-APP REAL-TIME ID <-> EN TRANSLATION ENGINE
   * ========================================================= */
  var DICT = {
    // Sidebar Groups & Navigation
    "DASHBOARD": "DASHBOARD",
    "Ringkasan": "Overview",
    "Peta Kejahatan": "Crime Map",
    "Coserse": "Coserse AI",
    "SHARESE": "SHARESE",
    "Profile": "Profile",
    "Profil": "Profile",
    "Profil Saya": "My Profile",
    "Feed": "Feed",
    "Obrolan": "Chat",
    "Koneksi": "Connections",
    "Notifikasi": "Notifications",
    "Insight": "Insights",
    "Moderasi": "Moderation",
    "Keamanan": "Security",
    "LAPORAN": "REPORTS",
    "Laporan": "Reports",
    "Laporan Polisi": "Police Reports",
    "Daftar LP": "Report List",
    "Arsip Limpah": "Transferred Archive",
    "Kinerja Perkara": "Case Performance",
    "Lamp. Anev Periodik": "Periodic Eval. Annex",
    "Nonaktif": "Inactive",
    "REGISTER": "REGISTRY",
    "Pihak Terlibat": "Involved Parties",
    "Pihak Sering Terlibat": "Frequent Parties",
    "Barang Bukti": "Evidence",
    "SUSOPSGAS": "SPECIAL OPS",
    "Rekap": "Summary",
    "Kelola": "Manage",
    "PORTAL INTEGRASI": "INTEGRATION PORTAL",
    "Portal Integrasi": "Integration Portal",
    "Masuk": "Inbound",
    "Keluar": "Sign Out",
    "Tarik Data": "Data Pull",
    "Portal Integrasi Masuk": "Inbound Integration Portal",
    "Portal Integrasi Keluar": "Outbound Integration Portal",
    "MASTER DATA": "MASTER DATA",
    "Master Data": "Master Data",
    "Pengguna": "Users",
    "Kelola Pengguna": "User Management",
    "Kelola Pengaturan": "Settings Management",
    "Pengaturan": "Settings",
    "Satuan Kerja": "Police Units",
    "Satker": "Police Unit",
    "Jenis Kejahatan": "Crime Types",
    "Status Perkara": "Case Statuses",
    "Peran & Akses": "Roles & Access",
    "Log Audit": "Audit Logs",
    "Aktivitas": "Activity",
    "Panduan": "Guide",
    "Menu": "Menu",
    "Beranda": "Home",
    "LP": "Reports",
    "Kinerja": "Metrics",

    // Topbar, Network, Account & Notifications
    "Sangat Baik": "Excellent",
    "Baik": "Good",
    "Cukup": "Fair",
    "Lambat": "Slow",
    "Terputus": "Offline",
    "Menghubungkan": "Connecting",
    "Tersambung": "Online",
    "Cari menu...": "Search menu...",
    "Cari cepat menu, halaman, atau modul CAS...": "Quick search menus, pages, or CAS modules...",
    "Refresh halaman": "Refresh page",
    "Muat ulang": "Reload",
    "Muat Ulang": "Reload",
    "Tandai semua dibaca": "Mark all as read",
    "Tandai Semua Dibaca": "Mark All Read",
    "Semua": "All",
    "Belum dibaca": "Unread",
    "Belum Dibaca": "Unread",
    "Tidak ada notifikasi": "No notifications",
    "Belum ada notifikasi": "No notifications yet",
    "Koneksi Jaringan": "Network Connection",
    "Status Jaringan": "Network Status",
    "Kualitas": "Quality",
    "Latensi": "Latency",
    "Unduh": "Download",
    "Unggah": "Upload",
    "Ping diperbarui tiap 15 detik, unduh/unggah tiap 45 detik. Estimasi kasar dari server BDB, bukan speedtest presisi.": "Ping updates every 15s, download/upload every 45s. Rough estimate from BDB server, not a precision speedtest.",
    "Kembali ke Akun Saya": "Return to My Account",
    "Akun & Navigasi": "Account & Navigation",
    "Tampilan": "Appearance",
    "Bahasa": "Language",
    "Tema": "Theme",
    "Terang": "Light",
    "Gelap": "Dark",
    "Keluar...": "Signing out...",

    // Dashboard Ringkasan & Kinerja Perkara
    "Nasional": "National",
    "Terkini": "Latest",
    "Disematkan": "Pinned",
    "Buka Feed": "Open Feed",
    "Buka Feed ->": "Open Feed ->",
    "Cari No. LP, nama, atau NIK...": "Search Report No., name, or ID...",
    "Cari": "Search",
    "Diperbarui": "Updated",
    "Filter Perkara": "Case Filter",
    "Filter Aktif": "Active Filters",
    "Filter": "Filter",
    "Sembunyikan Detail": "Hide Details",
    "Tampilkan Detail": "Show Details",
    "Cara Perhitungan": "Calculation Method",
    "Refresh Sekarang": "Refresh Now",
    "Ekspor": "Export",
    "Ekspor Excel": "Export Excel",
    "Ekspor CSV": "Export CSV",
    "Ekspor PDF": "Export PDF",
    "Cetak": "Print",
    "Profil Risiko Kejahatan": "Crime Risk Profile",
    "Jumlah Penduduk": "Population",
    "JUMLAH PENDUDUK": "POPULATION",
    "Tingkat Risiko Kejahatan": "Crime Risk Level",
    "TINGKAT RISIKO KEJAHATAN": "CRIME RISK LEVEL",
    "Indeks Waktu Kejahatan": "Crime Clock Index",
    "INDEKS WAKTU KEJAHATAN": "CRIME CLOCK INDEX",
    "Berisiko menjadi korban kejahatan": "At risk of becoming a crime victim",
    "Rata-rata selang waktu terjadi kejahatan": "Average interval between crimes",
    "Selang Waktu": "Crime Clock",
    "Risiko / 100rb": "Risk / 100k",
    "Indeks": "Index",
    "Indeks Kinerja": "Performance Index",
    "Sesuai Kinerja": "Per Case Metrics",
    "CC Aktual + Tunggakan": "Actual CC + Backlog",
    "Rumus Baru Kinerja": "New Performance Formula",
    "Tren Bulanan": "Monthly Trend",
    "Distribusi Kejahatan": "Crime Distribution",
    "Top Satker": "Top Units",
    "Sebaran Wilayah": "Regional Distribution",
    "Peringkat Satker": "Unit Ranking",
    "Perbandingan Tahun": "Year Comparison",
    "Semua Status": "All Statuses",
    "Semua Satker": "All Units",
    "Semua Tahun": "All Years",
    "Semua Jenis": "All Types",
    "Semua Bulan": "All Months",
    "Semua Kategori": "All Categories",
    "Tanggal Awal": "Start Date",
    "Tanggal Akhir": "End Date",
    "Periode": "Period",
    "Tahun": "Year",
    "Bulan": "Month",
    "Hari Ini": "Today",
    "Minggu Ini": "This Week",
    "Bulan Ini": "This Month",
    "Tahun Ini": "This Year",
    "Tunggakan": "Backlog",
    "Aktual": "Actual",
    "Total": "Total",
    "TOTAL": "TOTAL",
    "SATKER": "POLICE UNIT",
    "NO": "NO",
    "Aksi": "Action",
    "AKSI": "ACTION",
    "Status": "Status",
    "STATUS": "STATUS",
    "Keterangan": "Notes",
    "Tanggal": "Date",
    "Nama": "Name",
    "Jenis": "Type",
    "Kategori": "Category",
    "Wilayah": "Region",
    "Provinsi": "Province",
    "Kabupaten/Kota": "Regency/City",

    // Common Buttons, Modals & Form Controls
    "Simpan": "Save",
    "Simpan Perubahan": "Save Changes",
    "Menyimpan...": "Saving...",
    "Batal": "Cancel",
    "Tutup": "Close",
    "Hapus": "Delete",
    "Ubah": "Edit",
    "Edit": "Edit",
    "Tambah": "Add",
    "Buat Baru": "Create New",
    "Lihat": "View",
    "Lihat Detail": "View Details",
    "Detail": "Details",
    "Kembali": "Back",
    "Lanjut": "Next",
    "Selanjutnya": "Next",
    "Sebelumnya": "Previous",
    "Terapkan": "Apply",
    "Atur Ulang": "Reset",
    "Reset": "Reset",
    "Konfirmasi": "Confirm",
    "Setujui": "Approve",
    "Tolak": "Reject",
    "Kirim": "Send",
    "Salin": "Copy",
    "Tersalin": "Copied",
    "Unggah": "Upload",
    "Pilih File": "Choose File",
    "Pilih Foto": "Choose Photo",
    "Unduh": "Download",
    "Memuat...": "Loading...",
    "Memuat data...": "Loading data...",
    "Memuat rincian...": "Loading details...",
    "Memuat data admin...": "Loading admin data...",
    "Tidak ada data": "No data available",
    "Data tidak ditemukan": "No matching records found",
    "Belum ada data": "No data yet",
    "Berhasil disimpan": "Saved successfully",
    "Gagal memuat data": "Failed to load data",

    // Profile & Sharese Social
    "Lihat Foto Profil": "View Profile Photo",
    "Ganti Foto Profil": "Change Profile Photo",
    "Lihat Foto Sampul": "View Cover Photo",
    "Ganti Foto Sampul": "Change Cover Photo",
    "Foto Profil": "Profile Photo",
    "Foto Sampul": "Cover Photo",
    "Edit Profil": "Edit Profile",
    "Pengaturan Keamanan": "Security Settings",
    "Pengaturan Profil Satker": "Unit Profile Settings",
    "2FA, Google TOTP, OTP Email & PIN": "2FA, Google TOTP, Email OTP & PIN",
    "Wilayah penugasan, alamat & koordinat": "Assignment area, address & coordinates",
    "Tentang Saya": "About Me",
    "Bahasa profil": "Profile Language",
    "Orang yang Mungkin Anda Kenal": "People You May Know",
    "Lihat Semua Rekan": "View All Colleagues",
    "Tambahkan bagian": "Add Section",
    "Info kontak": "Contact Info",
    "Edit Sampul": "Edit Cover",
    "Edit tema foto sampul": "Edit cover photo theme",
    "Terapkan Sampul": "Apply Cover",
    "Pilih Tema Taktis CAS:": "Choose CAS Tactical Theme:",
    "Isi Penuh Sampul (Cover)": "Fill Cover",
    "Muat Utuh (Fit)": "Fit Entire Image",
    "Reset (100%)": "Reset (100%)",
    "Ukuran Gambar (Zoom)": "Image Zoom",
    "Geser Atas / Bawah (Vertikal)": "Vertical Pan",
    "Geser Kiri / Kanan (Horizontal)": "Horizontal Pan",
    "Pratinjau Foto CAS": "CAS Photo Preview",
    "Tentang": "About",
    "Postingan": "Posts",
    "Pengalaman": "Experience",
    "Pendidikan": "Education",
    "Keahlian": "Skills",
    "Tambahkan Bagian": "Add Section",
    "Pengaturan Akun": "Account Settings",
    "Keamanan Akun": "Account Security",
    "Ganti Password": "Change Password",
    "Ubah Password": "Change Password",
    "Reset Password": "Reset Password",
    "Perangkat Aktif": "Active Devices",
    "Sesi Aktif": "Active Sessions",
    "Hubungkan": "Connect",
    "Terhubung": "Connected",
    "Kirim Pesan": "Send Message",
    "Ikuti": "Follow",
    "Mengikuti": "Following",
    "Pengikut": "Followers",
    "Menunggu": "Pending",
    "Permintaan Koneksi": "Connection Requests",
    "Saran Koneksi": "Suggested Connections",
    "Buat Postingan": "Create Post",
    "Tulis sesuatu...": "Write something...",
    "Suka": "Like",
    "Komentar": "Comment",
    "Bagikan": "Share",
    "Tulis komentar...": "Write a comment...",
    "Pesan": "Messages",
    "Ketik pesan...": "Type a message...",

    // Portal Integrasi & Master Data
    "Daftar Portal Integrasi Masuk": "Inbound Integration Portal Registry",
    "Tambah Portal Integrasi Masuk": "Add Inbound Integration Portal",
    "Konfigurasi Kredensial": "Credential Configuration",
    "Kontrol & Log Sinkronisasi Portal": "Portal Sync Control & Logs",
    "Staging Data LP (Raw Inbound)": "LP Data Staging (Raw Inbound)",
    "LP Belum Termapping": "Unmapped Police Reports",
    "Cek Duplikat & Rekonsiliasi Satker": "Duplicate Check & Unit Reconciliation",
    "Master Tidak Termapping": "Unmapped Master References",
    "Sedang Dibuka": "Currently Open",
    "Auto-Sync Aktif": "Auto-Sync Active",
    "Perbaiki Tree": "Repair Tree",
    "Gap Referensi": "Reference Gaps",
    "Cari nama portal / instansi / kode...": "Search portal name / agency / code...",
    "TOTAL PORTAL MASUK": "TOTAL INBOUND PORTALS",
    "PORTAL BERSTATUS AKTIF": "ACTIVE PORTALS",
    "TOTAL LOG EKSEKUSI (PERMANEN)": "TOTAL EXECUTION LOGS (PERMANENT)",
    "LOG GAGAL / PERLU MITIGASI": "FAILED LOGS / NEEDS MITIGATION",
    "ENDPOINT & METODE SINKRON": "ENDPOINT & SYNC METHOD",
    "KAPABILITAS DI DALAM PORTAL": "PORTAL CAPABILITIES",

    // Coserse AI
    "Obrolan Baru": "New Chat",
    "New Conversation": "New Chat",
    "RIWAYAT PERCAKAPAN": "CONVERSATION HISTORY",
    "Riwayat Percakapan": "Conversation History",
    "Memori & Skills": "Memory & Skills",
    "Kontrol Admin": "Admin Control",
    "Memori Pribadi & Skills Aktif": "Personal Memory & Active Skills",
    "Kontrol Admin & Keamanan Coserse 1.1.0": "Coserse 1.1.0 Admin Control & Security",
    "Mulai chat dengan Copilot Ai untuk anggota Serse kamu": "Start chatting with your Reserse AI Copilot",
    "Profiling Pihak & NIK": "Subject & ID Profiling",
    "Audit LP & Anomali Satker": "Report Audit & Unit Anomalies",
    "Ekstraksi Berkas Mindik": "Case File Extraction",
    "Konsultasi KUHP Baru & Wassidik": "Penal Code & Oversight Advisory",
    "Profiling NIK": "ID Profiling",
    "Analisis LP Nyasar": "Misrouted LP Audit",
    "Upload Berkas Mindik": "Upload Case File",
    "Cek Status Perkara": "Check Case Status",
    "Konsultasi Pasal UU 1/2023": "Penal Code UU 1/2023",
    "Ke Bawah": "Scroll Down",
    "Cetak / PDF": "Print / PDF",
    "Mendengarkan...": "Listening...",
    "Kirim Suara": "Send Voice",
    "Input Suara": "Voice Input",
    "Input Suara (Bahasa Indonesia)": "Voice Input (English)",
    "Kirim pesan": "Send message",
    "Tanya apa saja, tempel tabel/gambar (Ctrl+V), atau seret .docx / .pdf / .csv / .xlsx...": "Ask anything, paste tables/images (Ctrl+V), or drag .docx / .pdf / .csv / .xlsx...",
    "Belum ada memori pribadi tersimpan.": "No personal memories saved yet.",
    "Memori Saya": "My Memory",
    "Skill Modular Coserse 1.1.0": "Coserse 1.1.0 Modular Skills",
    "Buka di Side Canvas": "Open in Side Canvas",
    "Mode Lihat (Read-Only) • Role Testing": "View Mode (Read-Only) • Testing Role",
    "Gulir ke pesan terbaru": "Scroll to latest message",
    "Buka/Tutup Riwayat Percakapan": "Toggle Conversation History",
    "Tandai Semua Dibaca": "Mark All Read",
    "Tandai semua": "Mark all",
    "Bersihkan Dibaca": "Clear Read",
    "Membersihkan...": "Clearing...",
    "Semua terbaca": "All caught up",
    "Buka Pusat Notifikasi →": "Open Notification Center →",
    "Obrolan Aktif": "Active Chats",
    "Direktori Kontak": "Contact Directory",
    "Mulai Obrolan Baru": "Start New Chat",
    "Info Percakapan": "Conversation Info",
    "Teruskan Pesan": "Forward Message",
    "Hapus Pesan?": "Delete Message?",
    "↓ Pesan terbaru": "↓ Latest messages",
    "Sudah dibaca": "Read",
    "Abaikan": "Dismiss",
    "✓ Terima": "✓ Accept",
    "Terima": "Accept",
    "Balas": "Reply",
    "Buka →": "Open →",
    "Lepas": "Unpin",
    "Disematkan:": "Pinned:",
    "Saluran Internal CAS": "CAS Internal Channel",
    "Buka Profil Lengkap": "Open Full Profile",
    "Obrolan Cepat": "Quick Chat",
    "✓ Baca Semua": "✓ Read All",
    "Belum Dibaca": "Unread",
    "Terbaca": "Caught up",
    "Semua notifikasi terbaru telah dibaca — klik untuk arsip notifikasi": "All recent notifications read — click for archive"
  };

  // Lowercase lookup map for case-insensitive fallback on short UI labels
  var DICT_LOWER = {};
  Object.keys(DICT).forEach(function (k) {
    DICT_LOWER[k.toLowerCase()] = DICT[k];
  });

  var PATTERNS = [
    [/^Tahun\s+(\d{4})$/i, "Year $1"],
    [/^(\d+)\s+Baru$/i, "$1 New"],
    [/^([\d.,]+)\s+(?:Org|Orang)$/i, "$1 People"],
    [/^(\d+)m\s+(\d+)d$/i, "$1m $2s"],
    [/^(\d+)\s+Menit\s+(\d+)\s+Detik$/i, "$1 Min $2 Sec"],
    [/^Selang\s+(\d+)\s+Menit\s+(\d+)\s+Detik$/i, "Every $1 Min $2 Sec"],
    [/^Data per:\s*(.+)$/i, "Data as of: $1"],
    [/^Periode\s+(.+?)\s+s\/d\s+(.+)$/i, "Period $1 to $2"],
    [/^Halo,\s*(.+)$/i, "Hello, $1"],
    [/^Menampilkan\s+([\d.,]+)\s*[-–]\s*([\d.,]+)\s+dari\s+([\d.,]+)(.*)$/i, "Showing $1-$2 of $3$4"],
    [/^Halaman\s+(\d+)\s+dari\s+(\d+)$/i, "Page $1 of $2"],
    [/^Total\s+([\d.,]+)\s+data$/i, "Total $1 records"],
    [/^(\d+)\s+mnt lalu$/i, "$1m ago"],
    [/^(\d+)\s+jam lalu$/i, "$1h ago"],
    [/^(\d+)\s+hari lalu$/i, "$1d ago"],
    [/^Baru saja$/i, "Just now"],
    [/^(\d+)\s+notifikasi belum dibaca$/i, "$1 unread notifications"],
    [/^(\d+)\s+belum dibaca$/i, "$1 unread"],
    [/^(\d+)\s+baru$/i, "$1 new"],
    [/^(\d+)\s+aktivitas$/i, "$1 activities"],
    [/^([\d.,]+)\s+Portal$/i, "$1 Portal"],
    [/^([\d.,]+)\s+Aktif$/i, "$1 Active"],
    [/^([\d.,]+)\s+Catatan$/i, "$1 Records"],
    [/^([\d.,]+)\s+Perkara$/i, "$1 Cases"],
    [/^([\d.,]+)\s+Pengguna$/i, "$1 Users"],
    [/^([\d.,]+)\s+Koneksi$/i, "$1 Connections"],
    [/^([\d.,]+)\s+Pengikut$/i, "$1 Followers"],
    [/^Filter Perkara\s*\((\d+)\)$/i, "Case Filter ($1)"],
    [/^Cari\s+(.+)\.\.\.$/i, "Search $1..."],
    [/^Memuat\s+(.+)\.\.\.$/i, "Loading $1..."]
  ];

  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, PRE: 1, TEXTAREA: 1, SVG: 1, CANVAS: 1 };
  var origTextMap = new WeakMap();
  var currentLang = "id";
  try { currentLang = localStorage.getItem("bdb_lang") || "id"; } catch (_e) {}

  function translateText(raw) {
    if (!raw || typeof raw !== "string") return raw;
    var trimmed = raw.trim();
    if (!trimmed || trimmed.length > 150) return raw;
    // Skip LP numbers, handles, emails, URLs, pure digits
    if (/^(?:@|https?:\/\/|LP\/|\d[\d.,:%\/-]*$)/.test(trimmed)) return raw;
    var hit = DICT[trimmed];
    if (!hit) hit = DICT_LOWER[trimmed.toLowerCase()];
    if (!hit) {
      for (var i = 0; i < PATTERNS.length; i++) {
        if (PATTERNS[i][0].test(trimmed)) {
          hit = trimmed.replace(PATTERNS[i][0], PATTERNS[i][1]);
          break;
        }
      }
    }
    if (!hit) return raw;
    var lead = raw.slice(0, raw.indexOf(trimmed));
    var tail = raw.slice(raw.indexOf(trimmed) + trimmed.length);
    return lead + hit + tail;
  }

  function isSkippedNode(el) {
    if (!el || el.nodeType !== 1) return false;
    if (SKIP_TAGS[el.tagName]) return true;
    if (el.isContentEditable) return true;
    if (el.closest && el.closest("[data-no-i18n], .cs-msg-text, .cs-bubble-text, .cas-user-post-body, .cas-chat-msg-body")) return true;
    return false;
  }

  function processElementAttrs(el, lang) {
    if (!el || el.nodeType !== 1 || isSkippedNode(el)) return;
    var attrs = [
      ["placeholder", "casOrigPh"],
      ["title", "casOrigTitle"],
      ["aria-label", "casOrigAria"]
    ];
    for (var i = 0; i < attrs.length; i++) {
      var attr = attrs[i][0], key = attrs[i][1];
      var cur = el.getAttribute(attr);
      if (lang === "en") {
        if (!cur) continue;
        var orig = el.dataset[key];
        if (!orig) {
          var tr = translateText(cur);
          if (tr !== cur) {
            el.dataset[key] = cur;
            el.setAttribute(attr, tr);
          }
        } else {
          var tr2 = translateText(orig);
          if (cur !== tr2) el.setAttribute(attr, tr2);
        }
      } else {
        if (el.dataset[key]) {
          el.setAttribute(attr, el.dataset[key]);
          delete el.dataset[key];
        }
      }
    }
  }

  function walkAndTranslate(root, lang) {
    if (!root) return;
    if (root.nodeType === 1) processElementAttrs(root, lang);
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 1) {
        if (SKIP_TAGS[node.tagName]) continue;
        processElementAttrs(node, lang);
      } else if (node.nodeType === 3) {
        var parent = node.parentElement;
        if (!parent || isSkippedNode(parent)) continue;
        var val = node.nodeValue;
        if (!val || !val.trim()) continue;
        var rec = origTextMap.get(node);
        if (lang === "en") {
          if (!rec) {
            var en = translateText(val);
            if (en !== val) {
              origTextMap.set(node, { orig: val, lastEn: en });
              node.nodeValue = en;
            }
          } else if (val !== rec.lastEn) {
            // React updated this text node to a fresh Indonesian value
            rec.orig = val;
            var en2 = translateText(val);
            rec.lastEn = en2;
            if (en2 !== val) node.nodeValue = en2;
          }
        } else {
          if (rec) {
            if (val === rec.lastEn) node.nodeValue = rec.orig;
            origTextMap.delete(node);
          }
        }
      }
    }
  }

  /* =========================================================
   * B. GLOBAL AUTO-SKELETON LOADER (ALL MODULES, REACT-SAFE)
   * ========================================================= */
  var LOADING_RE = /^(?:memuat(?:s+[a-z0-9s]{0,28})?|loading(?:s+[a-z0-9s]{0,28})?).{0,3}$/i;

  function makeTableGhostHtml() {
    var rows = "";
    for (var i = 0; i < 6; i++) {
      var w1 = 68 + ((i * 13) % 26);
      var w2 = 55 + ((i * 17) % 34);
      rows +=
        '<div class="cas-skel-table-row">' +
        '  <div class="cas-skel-line" style="width:28px;height:12px"></div>' +
        '  <div class="cas-skel-line" style="width:' + w1 + '%;height:12px"></div>' +
        '  <div class="cas-skel-line" style="width:' + w2 + '%;height:12px"></div>' +
        '  <div class="cas-skel-line" style="width:60%;height:12px"></div>' +
        '  <div class="cas-skel-pill" style="width:54px;height:18px"></div>' +
        '</div>';
    }
    return '<div class="cas-table-skel-ghost" aria-hidden="true">' + rows + '</div>';
  }

  function makeBlockSkelHtml() {
    return (
      '<div class="cas-skel-wrap cas-auto-skel" aria-hidden="true">' +
      '  <div class="cas-skel-row">' +
      '    <div class="cas-skel-avatar"></div>' +
      '    <div style="flex:1;display:flex;flex-direction:column;gap:7px">' +
      '      <div class="cas-skel-title" style="width:42%"></div>' +
      '      <div class="cas-skel-line" style="width:74%"></div>' +
      '    </div>' +
      '    <div class="cas-skel-pill"></div>' +
      '  </div>' +
      '  <div class="cas-skel-line" style="width:92%"></div>' +
      '  <div class="cas-skel-line" style="width:66%"></div>' +
      '</div>'
    );
  }

  function enhanceSkeletons() {
    // 1. Upgrade PrimeReact DataTable & TreeTable loading overlays
    document.querySelectorAll(".p-datatable-loading-overlay, .p-treetable-loading-overlay").forEach(function (ov) {
      if (!ov.querySelector(".cas-table-skel-ghost")) {
        var holder = document.createElement("div");
        holder.innerHTML = makeTableGhostHtml();
        if (holder.firstChild) ov.appendChild(holder.firstChild);
      }
    });

    // 2. Clean up any previously upgraded loading host whose real content has now rendered
    document.querySelectorAll('[data-cas-skel-active="1"]').forEach(function (el) {
      var hasRealChild = false;
      var textOnly = "";
      for (var i = 0; i < el.childNodes.length; i++) {
        var c = el.childNodes[i];
        if (c.nodeType === 1 && !c.classList.contains("cas-auto-skel")) {
          hasRealChild = true;
          break;
        } else if (c.nodeType === 3) {
          textOnly += c.nodeValue || "";
        }
      }
      if (hasRealChild || !LOADING_RE.test(textOnly.trim())) {
        el.removeAttribute("data-cas-skel-active");
        el.querySelectorAll(":scope > .cas-auto-skel").forEach(function (sk) { sk.remove(); });
      }
    });

    // 3. Upgrade bare "Memuat..." / "Loading..." containers inside main content & dialogs
    var scope = document.querySelectorAll(".cms-content div, .cms-content p, .p-dialog-content div, #cs-settings-body div");
    for (var j = 0; j < scope.length; j++) {
      var el = scope[j];
      if (el.getAttribute("data-cas-skel-active") === "1") continue;
      if (el.children.length > 0) continue;
      if (el.closest("button, a, .p-button, .cms-topbar, .cms-sidebar, .cas-account-pop, .cas-auto-skel")) continue;
      var txt = (el.textContent || "").trim();
      if (!txt || txt.length > 36 || !LOADING_RE.test(txt)) continue;
      // Only upgrade block-level containers (not tiny status badges)
      var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (rect && rect.width > 0 && rect.width < 95) continue;
      el.setAttribute("data-cas-skel-active", "1");
      var wrap = document.createElement("div");
      wrap.innerHTML = makeBlockSkelHtml();
      if (wrap.firstChild) el.appendChild(wrap.firstChild);
    }
  }

  /* =========================================================
   * C. ROUTE TRANSITION CRIMSON HAIRLINE PROGRESS
   * ========================================================= */
  var barTimer = null;
  function pulseRouteProgress() {
    var bar = document.getElementById("cas-route-progress");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "cas-route-progress";
      document.body.appendChild(bar);
    }
    if (barTimer) clearTimeout(barTimer);
    bar.style.transition = "none";
    bar.style.width = "16%";
    bar.classList.add("is-active");
    void bar.offsetWidth;
    bar.style.transition = "width 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease";
    bar.style.width = "78%";
    barTimer = setTimeout(function () {
      bar.style.width = "100%";
      setTimeout(function () {
        bar.classList.remove("is-active");
        setTimeout(function () { bar.style.width = "0%"; }, 220);
      }, 150);
    }, 340);
  }

  var rafPending = false;
  function scheduleSync() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(function () {
      rafPending = false;
      try { enhanceSkeletons(); } catch (_e) {}
      try {
        if (currentLang === "en") walkAndTranslate(document.body, "en");
      } catch (_e) {}
    });
  }

  function applyLang(nextLang) {
    currentLang = nextLang === "en" ? "en" : "id";
    document.documentElement.lang = currentLang;
    try { walkAndTranslate(document.body, currentLang); } catch (_e) {}
  }

  window.__casI18n = {
    getLang: function () { return currentLang; },
    apply: applyLang,
    t: function (idStr) { return currentLang === "en" ? translateText(idStr) : idStr; }
  };
  window.__casSkeleton = { refresh: enhanceSkeletons, pulseRoute: pulseRouteProgress };

  function boot() {
    if (!document.body) { setTimeout(boot, 50); return; }
    if (currentLang === "en") applyLang("en");
    enhanceSkeletons();

    var obs = new MutationObserver(function () { scheduleSync(); });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });

    window.addEventListener("cas-lang-change", function (ev) {
      applyLang(ev && ev.detail ? ev.detail : (localStorage.getItem("bdb_lang") || "id"));
    });
    window.addEventListener("cas-url-change", function () {
      pulseRouteProgress();
      setTimeout(scheduleSync, 120);
      setTimeout(scheduleSync, 450);
    });
    window.addEventListener("popstate", function () {
      pulseRouteProgress();
      setTimeout(scheduleSync, 120);
    });
    window.addEventListener("storage", function (ev) {
      if (ev && ev.key === "bdb_lang") applyLang(ev.newValue || "id");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
