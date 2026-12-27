(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,28797,e=>{"use strict";var t=(0,e.i(73193).EventBus)();e.s(["OverlayService",0,t])},56420,e=>{"use strict";var t=e.i(71645);let n=(...e)=>e.filter((e,t,n)=>!!e&&""!==e.trim()&&n.indexOf(e)===t).join(" ").trim(),r=e=>{let t=e.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,t,n)=>n?n.toUpperCase():t.toLowerCase());return t.charAt(0).toUpperCase()+t.slice(1)};var a={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};let o=(0,t.createContext)({}),s=(0,t.forwardRef)(({color:e,size:r,strokeWidth:s,absoluteStrokeWidth:i,className:l="",children:c,iconNode:u,...p},d)=>{let{size:f=24,strokeWidth:m=2,absoluteStrokeWidth:h=!1,color:g="currentColor",className:b=""}=(0,t.useContext)(o)??{},y=i??h?24*Number(s??m)/Number(r??f):s??m;return(0,t.createElement)("svg",{ref:d,...a,width:r??f??a.width,height:r??f??a.height,stroke:e??g,strokeWidth:y,className:n("lucide",b,l),...!c&&!(e=>{for(let t in e)if(t.startsWith("aria-")||"role"===t||"title"===t)return!0;return!1})(p)&&{"aria-hidden":"true"},...p},[...u.map(([e,n])=>(0,t.createElement)(e,n)),...Array.isArray(c)?c:[c]])});e.s(["default",0,(e,a)=>{let o=(0,t.forwardRef)(({className:o,...i},l)=>(0,t.createElement)(s,{ref:l,iconNode:a,className:n(`lucide-${r(e).replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()}`,`lucide-${e}`,o),...i}));return o.displayName=r(e),o}],56420)},18566,(e,t,n)=>{t.exports=e.r(76562)},38036,e=>{"use strict";var t=e.i(54858);function n(){try{return JSON.parse(localStorage.getItem("auth")||"null")}catch{return null}}function r(){try{return JSON.parse(localStorage.getItem("user")||"null")}catch{return null}}async function a(e){let n=await t.api.get("/Authentication/user",{headers:{Authorization:`Bearer ${e.access_token||""}`}}),r={role:{permission:[]},...n.data?.data};return localStorage.setItem("user",JSON.stringify(r)),localStorage.setItem("auth",JSON.stringify(e)),e.expires_at&&localStorage.setItem("auth.expires_at",e.expires_at),e.access_token&&localStorage.setItem("auth.access_token",e.access_token),e.refresh_token&&localStorage.setItem("auth.refresh",e.refresh_token),r}let o="impersonator_stash";async function s(e){let t=n(),s=r();return t?.access_token&&s&&localStorage.setItem(o,JSON.stringify({auth:t,user:s})),a(e)}function i(){try{return JSON.parse(localStorage.getItem(o)||"null")}catch{return null}}e.s(["deriveRoles",0,function(e){let t=String(e?.role?.role_name||e?.role_name||"").toLowerCase(),n=String(e?.role_bdb||e?.requested_role_bdb||"").toLowerCase(),r="superadmin"===n||t.includes("super"),a="admin_binops"===n||!r&&("admin"===t||t.includes("binops"));return{isSuperadmin:r,isAdminBinops:a,canManageUsers:r||a,canUseBroadcaster:r||a,label:n||t||"viewer"}},"fetchAndStoreUser",0,a,"getAuth",0,n,"getImpersonatorStash",0,i,"getUser",0,r,"logout",0,function(){try{let _tok=localStorage.getItem("auth.access_token")||(JSON.parse(localStorage.getItem("auth")||"null")?.access_token)||"";if(_tok&&typeof fetch==="function"){fetch("/api/Authentication/logout",{method:"GET",headers:{Authorization:"Bearer "+_tok},keepalive:!0}).catch(()=>{})}}catch(_e){}try{window.bdbClearAllCache&&window.bdbClearAllCache()}catch(_e){}try{if(window.caches)caches.keys().then(k=>Promise.all(k.map(n=>caches.delete(n))))}catch(_e){}try{if(navigator.serviceWorker)navigator.serviceWorker.getRegistrations().then(r=>r.forEach(reg=>reg.unregister()))}catch(_e){}try{sessionStorage.clear()}catch(_e){}try{["auth.access_token","auth","user","auth.expires_at","auth.refresh","impersonator_stash","bdb.auth.last_activity"].forEach(k=>localStorage.removeItem(k));localStorage.setItem("bdb.auth.logout_broadcast",String(Date.now()));localStorage.clear()}catch(_e){}try{if(typeof BroadcastChannel!=="undefined"){let bc=new BroadcastChannel("bdb_auth_channel");bc.postMessage({type:"LOGOUT",ts:Date.now()});bc.close()}}catch(_e){}try{if(window.indexedDB){indexedDB.deleteDatabase("bdb_offline_db");indexedDB.deleteDatabase("keyval-store")}}catch(_e){}},"startImpersonation",0,s,"stopImpersonation",0,function(){let e=i();return!!e?.auth?.access_token&&(localStorage.setItem("user",JSON.stringify(e.user)),localStorage.setItem("auth",JSON.stringify(e.auth)),e.auth.expires_at&&localStorage.setItem("auth.expires_at",String(e.auth.expires_at)),e.auth.access_token&&localStorage.setItem("auth.access_token",String(e.auth.access_token)),e.auth.refresh_token&&localStorage.setItem("auth.refresh",String(e.auth.refresh_token)),localStorage.removeItem(o),!0)}])},73342,e=>{"use strict";var t=e.i(71645),n=e.i(48264),r=e.i(43456),a=e.i(83438),o=e.i(29168),s=e.i(73193),i=e.i(44506);function l(){return(l=Object.assign.bind()).apply(null,arguments)}var c=t.memo(t.forwardRef(function(e,n){var r=i.IconBase.getPTI(e);return t.createElement("svg",l({ref:n,width:"14",height:"14",viewBox:"0 0 14 14",fill:"none",xmlns:"http://www.w3.org/2000/svg"},r),t.createElement("path",{fillRule:"evenodd",clipRule:"evenodd",d:"M0.0535499 7.25213C0.208567 7.59162 2.40413 12.4 7 12.4C11.5959 12.4 13.7914 7.59162 13.9465 7.25213C13.9487 7.2471 13.9506 7.24304 13.952 7.24001C13.9837 7.16396 14 7.08239 14 7.00001C14 6.91762 13.9837 6.83605 13.952 6.76001C13.9506 6.75697 13.9487 6.75292 13.9465 6.74788C13.7914 6.4084 11.5959 1.60001 7 1.60001C2.40413 1.60001 0.208567 6.40839 0.0535499 6.74788C0.0512519 6.75292 0.0494023 6.75697 0.048 6.76001C0.0163137 6.83605 0 6.91762 0 7.00001C0 7.08239 0.0163137 7.16396 0.048 7.24001C0.0494023 7.24304 0.0512519 7.2471 0.0535499 7.25213ZM7 11.2C3.664 11.2 1.736 7.92001 1.264 7.00001C1.736 6.08001 3.664 2.80001 7 2.80001C10.336 2.80001 12.264 6.08001 12.736 7.00001C12.264 7.92001 10.336 11.2 7 11.2ZM5.55551 9.16182C5.98308 9.44751 6.48576 9.6 7 9.6C7.68891 9.59789 8.349 9.32328 8.83614 8.83614C9.32328 8.349 9.59789 7.68891 9.59999 7C9.59999 6.48576 9.44751 5.98308 9.16182 5.55551C8.87612 5.12794 8.47006 4.7947 7.99497 4.59791C7.51988 4.40112 6.99711 4.34963 6.49276 4.44995C5.98841 4.55027 5.52513 4.7979 5.16152 5.16152C4.7979 5.52513 4.55027 5.98841 4.44995 6.49276C4.34963 6.99711 4.40112 7.51988 4.59791 7.99497C4.7947 8.47006 5.12794 8.87612 5.55551 9.16182ZM6.2222 5.83594C6.45243 5.6821 6.7231 5.6 7 5.6C7.37065 5.6021 7.72553 5.75027 7.98762 6.01237C8.24972 6.27446 8.39789 6.62934 8.4 7C8.4 7.27689 8.31789 7.54756 8.16405 7.77779C8.01022 8.00802 7.79157 8.18746 7.53575 8.29343C7.27994 8.39939 6.99844 8.42711 6.72687 8.37309C6.4553 8.31908 6.20584 8.18574 6.01005 7.98994C5.81425 7.79415 5.68091 7.54469 5.6269 7.27312C5.57288 7.00155 5.6006 6.72006 5.70656 6.46424C5.81253 6.20842 5.99197 5.98977 6.2222 5.83594Z",fill:"currentColor"}))}));function u(){return(u=Object.assign.bind()).apply(null,arguments)}c.displayName="EyeIcon";var p=t.memo(t.forwardRef(function(e,n){var r=i.IconBase.getPTI(e);return t.createElement("svg",u({ref:n,width:"14",height:"14",viewBox:"0 0 14 14",fill:"none",xmlns:"http://www.w3.org/2000/svg"},r),t.createElement("path",{fillRule:"evenodd",clipRule:"evenodd",d:"M13.9414 6.74792C13.9437 6.75295 13.9455 6.757 13.9469 6.76003C13.982 6.8394 14.0001 6.9252 14.0001 7.01195C14.0001 7.0987 13.982 7.1845 13.9469 7.26386C13.6004 8.00059 13.1711 8.69549 12.6674 9.33515C12.6115 9.4071 12.54 9.46538 12.4582 9.50556C12.3765 9.54574 12.2866 9.56678 12.1955 9.56707C12.0834 9.56671 11.9737 9.53496 11.8788 9.47541C11.7838 9.41586 11.7074 9.3309 11.6583 9.23015C11.6092 9.12941 11.5893 9.01691 11.6008 8.90543C11.6124 8.79394 11.6549 8.68793 11.7237 8.5994C12.1065 8.09726 12.4437 7.56199 12.7313 6.99995C12.2595 6.08027 10.3402 2.8014 6.99732 2.8014C6.63723 2.80218 6.27816 2.83969 5.92569 2.91336C5.77666 2.93304 5.62568 2.89606 5.50263 2.80972C5.37958 2.72337 5.29344 2.59398 5.26125 2.44714C5.22907 2.30031 5.2532 2.14674 5.32885 2.01685C5.40451 1.88696 5.52618 1.79021 5.66978 1.74576C6.10574 1.64961 6.55089 1.60134 6.99732 1.60181C11.5916 1.60181 13.7864 6.40856 13.9414 6.74792ZM2.20333 1.61685C2.35871 1.61411 2.5091 1.67179 2.6228 1.77774L12.2195 11.3744C12.3318 11.4869 12.3949 11.6393 12.3949 11.7983C12.3949 11.9572 12.3318 12.1097 12.2195 12.2221C12.107 12.3345 11.9546 12.3976 11.7956 12.3976C11.6367 12.3976 11.4842 12.3345 11.3718 12.2221L10.5081 11.3584C9.46549 12.0426 8.24432 12.4042 6.99729 12.3981C2.403 12.3981 0.208197 7.59135 0.0532336 7.25198C0.0509364 7.24694 0.0490875 7.2429 0.0476856 7.23986C0.0162332 7.16518 3.05176e-05 7.08497 3.05176e-05 7.00394C3.05176e-05 6.92291 0.0162332 6.8427 0.0476856 6.76802C0.631261 5.47831 1.46902 4.31959 2.51084 3.36119L1.77509 2.62545C1.66914 2.51175 1.61146 2.36136 1.61421 2.20597C1.61695 2.05059 1.6799 1.90233 1.78979 1.79244C1.89968 1.68254 2.04794 1.6196 2.20333 1.61685ZM7.45314 8.35147L5.68574 6.57609V6.5361C5.5872 6.78938 5.56498 7.06597 5.62183 7.33173C5.67868 7.59749 5.8121 7.84078 6.00563 8.03158C6.19567 8.21043 6.43052 8.33458 6.68533 8.39089C6.94014 8.44721 7.20543 8.43359 7.45314 8.35147ZM1.26327 6.99994C1.7351 7.91163 3.64645 11.1985 6.99729 11.1985C7.9267 11.2048 8.8408 10.9618 9.64438 10.4947L8.35682 9.20718C7.86027 9.51441 7.27449 9.64491 6.69448 9.57752C6.11446 9.51014 5.57421 9.24881 5.16131 8.83592C4.74842 8.42303 4.4871 7.88277 4.41971 7.30276C4.35232 6.72274 4.48282 6.13697 4.79005 5.64041L3.35855 4.2089C2.4954 5.00336 1.78523 5.94935 1.26327 6.99994Z",fill:"currentColor"}))}));p.displayName="EyeSlashIcon";var d=e.i(44080),f=e.i(28797),m=e.i(27259);function h(){return(h=Object.assign.bind()).apply(null,arguments)}function g(e){return(g="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(e)}function b(e,t,n){var r;return(r=function(e,t){if("object"!=g(e)||!e)return e;var n=e[Symbol.toPrimitive];if(void 0!==n){var r=n.call(e,t||"default");if("object"!=g(r))return r;throw TypeError("@@toPrimitive must return a primitive value.")}return("string"===t?String:Number)(e)}(t,"string"),(t="symbol"==g(r)?r:r+"")in e)?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function y(e,t){(null==t||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function v(e,t){return function(e){if(Array.isArray(e))return e}(e)||function(e,t){var n=null==e?null:"u">typeof Symbol&&e[Symbol.iterator]||e["@@iterator"];if(null!=n){var r,a,o,s,i=[],l=!0,c=!1;try{if(o=(n=n.call(e)).next,0===t){if(Object(n)!==n)return;l=!1}else for(;!(l=(r=o.call(n)).done)&&(i.push(r.value),i.length!==t);l=!0);}catch(e){c=!0,a=e}finally{try{if(!l&&null!=n.return&&(s=n.return(),Object(s)!==s))return}finally{if(c)throw a}}return i}}(e,t)||function(e,t){if(e){if("string"==typeof e)return y(e,t);var n=({}).toString.call(e).slice(8,-1);return"Object"===n&&e.constructor&&(n=e.constructor.name),"Map"===n||"Set"===n?Array.from(e):"Arguments"===n||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?y(e,t):void 0}}(e,t)||function(){throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()}var w=r.ComponentBase.extend({defaultProps:{__TYPE:"IconField",__parentMetadata:null,children:void 0,className:null,iconPosition:"right"},css:{classes:{root:function(e){var t=e.props;return(0,s.classNames)("p-icon-field",{"p-icon-field-right":"right"===t.iconPosition,"p-icon-field-left":"left"===t.iconPosition})}}}});function C(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function O(e){for(var t=1;t<arguments.length;t++){var n=null!=arguments[t]?arguments[t]:{};t%2?C(Object(n),!0).forEach(function(t){b(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):C(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}var S=t.default.memo(t.default.forwardRef(function(e,r){var a=(0,t.useRef)(r),i=(0,o.useMergeProps)(),l=(0,t.useContext)(n.PrimeReactContext),c=w.getProps(e,l),u=w.setMetaData(O(O({props:c},c.__parentMetadata),{},{context:{iconPosition:c.iconPosition}})),p=u.ptm,d=u.cx,f=i({className:(0,s.classNames)(c.className,d("root",{iconPosition:c.iconPosition}))},w.getOtherProps(c),p("root"));return t.default.createElement("div",h({},f,{ref:a}),t.Children.map(c.children,function(e,n){return(0,t.cloneElement)(e,{iconPosition:c.iconPosition})}))}));S.displayName="IconField";var x=r.ComponentBase.extend({defaultProps:{__TYPE:"InputIcon",__parentMetadata:null,className:null,iconPosition:null},css:{classes:{root:"p-input-icon"}}});function I(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function P(e){for(var t=1;t<arguments.length;t++){var n=null!=arguments[t]?arguments[t]:{};t%2?I(Object(n),!0).forEach(function(t){b(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):I(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}var N=t.default.memo(t.default.forwardRef(function(e,r){var a=(0,t.useRef)(r),i=(0,o.useMergeProps)(),l=(0,t.useContext)(n.PrimeReactContext),c=x.getProps(e,l),u=x.setMetaData(P(P({props:c},c.__parentMetadata),{},{context:{iconPosition:c.iconPosition}})),p=u.ptm,d=u.cx,f=i({className:(0,s.classNames)(c.className,d("root"))},x.getOtherProps(c),p("root"));return t.default.createElement(t.default.Fragment,null,t.default.createElement("span",h({},f,{ref:a}),c.children))}));N.displayName="InputIcon";var j=r.ComponentBase.extend({defaultProps:{__TYPE:"Password",id:null,inputId:null,inputRef:null,promptLabel:null,weakLabel:null,mediumLabel:null,strongLabel:null,mediumRegex:"^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})",strongRegex:"^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.{8,})",feedback:!0,toggleMask:!1,appendTo:null,header:null,content:null,footer:null,showIcon:null,hideIcon:null,icon:null,tooltip:null,tooltipOptions:null,style:null,className:null,inputStyle:null,inputClassName:null,invalid:!1,variant:null,panelStyle:null,panelClassName:null,transitionOptions:null,tabIndex:null,value:void 0,onInput:null,onShow:null,onHide:null,children:void 0},css:{classes:{root:function(e){var t=e.props,n=e.isFilled,r=e.focusedState;return(0,s.classNames)("p-password p-component p-inputwrapper",{"p-inputwrapper-filled":n,"p-inputwrapper-focus":r,"p-input-icon-right":t.toggleMask})},input:function(e){var t=e.props;return(0,s.classNames)("p-password-input",t.inputClassName)},panel:function(e){var t=e.props,r=e.context;return(0,s.classNames)("p-password-panel p-component",t.panelClassName,{"p-input-filled":r&&"filled"===r.inputStyle||"filled"===n.default.inputStyle,"p-ripple-disabled":r&&!1===r.ripple||!1===n.default.ripple})},meter:"p-password-meter",meterLabel:function(e){var t=e.strength;return(0,s.classNames)("p-password-strength",t)},info:function(e){var t=e.strength;return(0,s.classNames)("p-password-info",t)},showIcon:"p-password-show-icon",hideIcon:"p-password-hide-icon",transition:"p-connected-overlay"},styles:"\n@layer primereact {\n    .p-password {\n        position: relative;\n        display: inline-flex;\n    }\n    \n    .p-password-panel {\n        position: absolute;\n        top: 0;\n        left: 0;\n    }\n    \n    .p-password .p-password-panel {\n        min-width: 100%;\n    }\n    \n    .p-password-meter {\n        height: 10px;\n    }\n    \n    .p-password-strength {\n        height: 100%;\n        width: 0%;\n        transition: width 1s ease-in-out;\n    }\n    \n    .p-fluid .p-password {\n        display: flex;\n    }\n    \n    .p-password-input::-ms-reveal,\n    .p-password-input::-ms-clear {\n        display: none;\n    }\n\n    .p-password .p-password-show-icon,\n    .p-password .p-password-hide-icon {\n        line-height: 1.5;\n        cursor: pointer;\n    }\n}\n"}});function E(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function k(e){for(var t=1;t<arguments.length;t++){var n=null!=arguments[t]?arguments[t]:{};t%2?E(Object(n),!0).forEach(function(t){b(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):E(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}var _=t.memo(t.forwardRef(function(e,i){var l,u,g,b,y,w,C,O,x,I,P,E,_=(0,o.useMergeProps)(),R=t.useContext(n.PrimeReactContext),M=j.getProps(e,R),D=M.promptLabel||(0,n.localeOption)("passwordPrompt"),A=M.weakLabel||(0,n.localeOption)("weak"),U=M.mediumLabel||(0,n.localeOption)("medium"),L=M.strongLabel||(0,n.localeOption)("strong"),T=v(t.useState(!1),2),B=T[0],Z=T[1],H=v(t.useState(null),2),J=H[0],z=H[1],F=v(t.useState(D),2),K=F[0],W=F[1],V=v(t.useState(!1),2),$=V[0],q=V[1],X=v(t.useState(!1),2),Y=X[0],G=X[1],Q=t.useRef(null),ee=t.useRef(null),et=t.useRef(M.inputRef),en=t.useRef(new RegExp(M.mediumRegex)),er=t.useRef(new RegExp(M.strongRegex)),ea=Y?"text":"password",eo={props:M,state:{overlayVisible:B,meter:J,infoText:K,focused:$,unmasked:Y}},es=j.setMetaData(eo),ei=es.ptm,el=es.cx,ec=es.isUnstyled;(0,r.useHandleStyle)(j.css.styles,ec,{name:"password"});var eu=(0,o.useDisplayOrder)("password",B);(0,o.useGlobalOnEscapeKey)({callback:function(){ew()},when:B&&M.feedback&&eu,priority:[o.ESC_KEY_HANDLING_PRIORITIES.PASSWORD,eu]});var ep=v((0,o.useOverlayListener)({target:Q,overlay:ee,listener:function(e,t){var n=t.valid,r=t.type;n&&("outside"===r||R.hideOverlaysOnDocumentScrolling?ew():s.DomHandler.isDocument(e.target)||eC())},when:B}),2),ed=ep[0],ef=ep[1],em=et.current&&et.current.value,eh=t.useMemo(function(){return s.ObjectUtils.isNotEmpty(M.value)||s.ObjectUtils.isNotEmpty(M.defaultValue)||s.ObjectUtils.isNotEmpty(em)},[M.value,M.defaultValue,em]),eg=function(){if(J){var e=null;switch(J.strength){case"weak":e=A;break;case"medium":e=U;break;case"strong":e=L}e&&K!==e&&W(e)}else K!==D&&W(D)},eb=function(e){if(!M.feedback)return!1;var t=null,n=null;switch(eO(e)){case 1:t=A,n={strength:"weak",width:"33.33%"};break;case 2:t=U,n={strength:"medium",width:"66.66%"};break;case 3:t=L,n={strength:"strong",width:"100%"};break;default:t=D,n=null}return z(n),W(t),!0},ey=function(){G(function(e){return!e})},ev=function(){eg(),Z(!0)},ew=function(){Z(!1)},eC=function(){et.current&&s.DomHandler.alignOverlay(ee.current,et.current.parentElement,M.appendTo||R&&R.appendTo||n.default.appendTo)},eO=function(e){return e&&0!==e.length?er.current.test(e)?3:en.current.test(e)?2:1*!!(e.length>0):0};t.useImperativeHandle(i,function(){return{props:M,toggleMask:ey,focus:function(){return s.DomHandler.focus(et.current)},getElement:function(){return Q.current},getOverlay:function(){return ee.current},getInput:function(){return et.current}}}),t.useEffect(function(){s.ObjectUtils.combinedRefs(et,M.inputRef)},[et,M.inputRef]),t.useEffect(function(){en.current=new RegExp(M.mediumRegex)},[M.mediumRegex]),t.useEffect(function(){er.current=new RegExp(M.strongRegex)},[M.strongRegex]),t.useEffect(function(){!eh&&s.DomHandler.hasClass(Q.current,"p-inputwrapper-filled")&&s.DomHandler.removeClass(Q.current,"p-inputwrapper-filled")},[eh]),(0,o.useUpdateEffect)(function(){eb(M.value)},[M.value]),(0,o.useMountEffect)(function(){eC()}),(0,o.useUnmountEffect)(function(){s.ZIndexUtils.clear(ee.current)});var eS=function(e){("Enter"===e.key||"Space"===e.code)&&(ey(),e.preventDefault())},ex=(0,s.classNames)("p-password p-component p-inputwrapper",{"p-inputwrapper-filled":eh,"p-inputwrapper-focus":$,"p-input-icon-right":M.toggleMask},M.className),eI=j.getOtherProps(M),eP=function(){if(!M.toggleMask)return null;var e,r=_({role:"switch",tabIndex:M.tabIndex||"0",className:el("hideIcon"),onClick:ey,onKeyDown:eS,"aria-label":(0,n.ariaLabel)("passwordHide")||"Hide Password","aria-checked":"false"},ei("hideIcon")),a=_({role:"switch",tabIndex:M.tabIndex||"0",className:el("showIcon"),onClick:ey,onKeyDown:eS,"aria-label":(0,n.ariaLabel)("passwordShow")||"Show Password","aria-checked":"true"},ei("showIcon"));e=Y?M.hideIcon||t.createElement(p,r):M.showIcon||t.createElement(c,a);var o=s.IconUtils.getJSXIcon(e,Y?k({},r):k({},a),{props:M});if(M.icon){var i={onClick:ey,className:ex,element:o,props:M};o=s.ObjectUtils.getJSXElement(M.icon,i)}return o}(),eN=(u=(l=J||{strength:"",width:"0%"}).strength,g=l.width,b=s.ObjectUtils.getJSXElement(M.header,M),y=s.ObjectUtils.getJSXElement(M.footer,M),w=_({className:el("panel",{context:R}),style:M.panelStyle,onClick:function(e){M.feedback&&f.OverlayService.emit("overlay-click",{originalEvent:e,target:Q.current})}},ei("panel")),C=_({className:el("meter")},ei("meter")),O=_({className:el("meterLabel",{strength:u}),style:{width:g}},ei("meterLabel")),x=_({className:el("info",{strength:u})},ei("info")),I=M.content?s.ObjectUtils.getJSXElement(M.content,M):t.createElement(t.Fragment,null,t.createElement("div",C,t.createElement("div",O)),t.createElement("div",x,K)),P=_({classNames:el("transition"),in:B,timeout:{enter:120,exit:100},options:M.transitionOptions,unmountOnExit:!0,onEnter:function(){s.ZIndexUtils.set("overlay",ee.current,R&&R.autoZIndex||n.default.autoZIndex,R&&R.zIndex.overlay||n.default.zIndex.overlay),s.DomHandler.addStyles(ee.current,{position:"absolute",top:"0",left:"0"}),eC()},onEntered:function(){ed(),M.onShow&&M.onShow()},onExit:function(){ef()},onExited:function(){s.ZIndexUtils.clear(ee.current),M.onHide&&M.onHide()}},ei("transition")),E=t.createElement(a.CSSTransition,h({nodeRef:ee},P),t.createElement("div",h({ref:ee},w),b,I,y)),t.createElement(m.Portal,{element:E,appendTo:M.appendTo})),ej=_({ref:Q,id:M.id,className:(0,s.classNames)(M.className,el("root",{isFilled:eh,focusedState:$})),style:M.style},ei("root")),eE=_(k(k({ref:et,id:M.inputId,autoComplete:M.autoComplete},eI),{},{className:(0,s.classNames)(M.inputClassName,el("input")),onBlur:function(e){q(!1),M.feedback&&ew(),M.onBlur&&M.onBlur(e)},onFocus:function(e){q(!0),M.feedback&&ev(),M.onFocus&&M.onFocus(e)},onInput:function(e,t){M.onInput&&M.onInput(e,t),M.onChange||(s.ObjectUtils.isNotEmpty(e.target.value)?s.DomHandler.addClass(Q.current,"p-inputwrapper-filled"):s.DomHandler.removeClass(Q.current,"p-inputwrapper-filled"))},onKeyUp:function(e){var t=e.code;M.feedback&&t&&"Escape"!==t&&!B&&ev(),M.onKeyUp&&M.onKeyUp(e)},invalid:M.invalid,variant:M.variant,style:M.inputStyle,unstyled:M.unstyled,tabIndex:M.tabIndex||"0",tooltip:M.tooltip,tooltipOptions:M.tooltipOptions,type:ea,value:M.value,__parentMetadata:{parent:eo}}),ei("input")),ek=t.createElement(d.InputText,eE);return eP&&(ek=t.createElement(S,{className:el("iconField"),pt:ei("iconField"),__parentMetadata:{parent:eo}},ek,t.createElement(N,{className:el("inputIcon"),pt:ei("inputIcon"),__parentMetadata:{parent:eo}},eP))),t.createElement("div",ej,ek,eN)}));_.displayName="Password",e.s(["Password",0,_],73342)},96315,e=>{"use strict";let t=(0,e.i(56420).default)("mail",[["path",{d:"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",key:"132q7q"}],["rect",{x:"2",y:"4",width:"20",height:"16",rx:"2",key:"izxlao"}]]);e.s(["Mail",0,t],96315)},75387,e=>{"use strict";let t=(0,e.i(56420).default)("phone",[["path",{d:"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384",key:"9njp5v"}]]);e.s(["Phone",0,t],75387)},45868,e=>{"use strict";e.s(["APP_VERSION",0,"1.1.0"])},24439,e=>{"use strict";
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
}])},85809,e=>{
"use strict";
var t=e.i(43476),n=e.i(71645),r=e.i(18566),a=e.i(73342),o=e.i(54858),s=e.i(38036),i=e.i(24439);
e.s(["default",0,function(){
  let e=(0,r.useRouter)(),
      [l,c]=(0,n.useState)(null),
      [u,p]=(0,n.useState)(""),
      [d,f]=(0,n.useState)(""),
      [m,h]=(0,n.useState)(!1),
      errRef=(0,n.useRef)(null);
  (0,n.useEffect)(()=>{
    if(d&&errRef.current){try{errRef.current.focus();}catch(_e){}}
  },[d]);
  async function g(){
    if(!l)return;
    if(!/^\d{6,8}$/.test(u))return void f("PIN wajib 6–8 digit angka.");
    h(!0);f("");
    try{
      let t=await o.api.post("/Authentication/verify-pin",{email:l.email,password:l.password,pin:u});
      let n=t.data?.data;
      if(t.data?.status===1&&n){
        if(!0===n.requires_totp||!0===l.requires_totp){
          sessionStorage.setItem("bdb_login",JSON.stringify({
            email:l.email,
            password:l.password,
            pin_session_id:n.pin_session_id,
            has_email_otp:Boolean(n.has_email_otp||l.has_email_otp),
            totp_secret:!0===n.totp_secret?"validation":l.totp_secret||"registration"
          }));
          e.replace("/totp");
          return;
        }
        if(n.requires_otp&&n.otp_id){
          sessionStorage.setItem("bdb_login_otp",JSON.stringify({
            otp_id:n.otp_id,
            email:n.otp_email_masked||n.otp_email||l.email,
            email_polri_masked:n.email_polri_masked||null,
            email_sekunder_masked:n.email_sekunder_masked||null,
            expired_at:n.expired_at||null,
            cooldown_seconds:Number(n.cooldown_seconds||60),
            from_step:"pin"
          }));
          sessionStorage.removeItem("bdb_login");
          e.replace("/login-otp");
          return;
        }
        if(n.access_token){
          localStorage.setItem("auth",JSON.stringify(n));
          try{await (0,s.fetchAndStoreUser)(n);}catch(_e){}
          sessionStorage.removeItem("bdb_login");
          e.replace("/cms/dashboard/main");
          return;
        }
      }
      let msg=t.data?.message;
      if(!msg||msg==="Internal server error"||msg==="Success")msg="PIN keamanan salah. Periksa kembali 6–8 digit PIN Anda.";
      f(msg);
    }catch(err){
      let errs=err.response?.data?.errors;
      let msg=errs?.pin?.[0]||errs?.password?.[0]||(errs&&Object.values(errs)[0]?.[0])||err.response?.data?.message;
      if(!msg||msg==="Internal server error"||msg==="Success")msg="PIN keamanan salah. Periksa kembali 6–8 digit PIN Anda.";
      f(msg);
    }finally{h(!1);}
  }
  (0,n.useEffect)(()=>{
    let t=sessionStorage.getItem("bdb_login");
    t?c(JSON.parse(t)):e.replace("/login");
  },[e]);
  return (0,t.jsxs)("main",{className:"bdb-auth-page",children:[
    (0,t.jsxs)("div",{className:"bdb-brand-corner",children:[
      (0,t.jsx)("img",{src:"/bdb-mark.svg",alt:"BDB",className:"bdb-brand-logo-img"}),
      (0,t.jsxs)("div",{children:[
        (0,t.jsx)("div",{className:"bdb-brand-name",children:"BIG DATA BINOPS"}),
        (0,t.jsx)("div",{className:"bdb-brand-caption",children:"Portal Keamanan 2FA"})
      ]})
    ]}),
    (0,t.jsxs)("section",{className:"bdb-account-shell",children:[
      (0,t.jsxs)("header",{className:"bdb-form-heading cas-2fa-header-wrap",children:[
        (0,t.jsx)("div",{className:"cas-2fa-icon-ring","aria-hidden":"true",children:(0,t.jsxs)("svg",{width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round",children:[
          (0,t.jsx)("rect",{width:18,height:11,x:3,y:11,rx:2,ry:2}),
          (0,t.jsx)("path",{d:"M7 11V7a5 5 0 0 1 10 0v4"})
        ]})}),
        (0,t.jsx)("span",{
          className:(l?.requires_totp||l?.has_email_otp)?"cas-2fa-step-pill is-amber":"cas-2fa-step-pill",
          children:l?.requires_totp?"Langkah 1 dari 2 · PIN → Authenticator":l?.has_email_otp?"Langkah 1 dari 2 · PIN → OTP Email":"Verifikasi 2FA · PIN Keamanan"
        }),
        (0,t.jsx)("h1",{children:"Masukkan PIN"}),
        (0,t.jsx)("p",{children:"Masukkan 6–8 digit PIN keamanan mandiri akun Anda."})
      ]}),
      (0,t.jsxs)("div",{className:"bdb-account-card",children:[
        l?.email&&(0,t.jsx)("div",{style:{textAlign:"center"},children:(0,t.jsxs)("span",{className:"cas-2fa-identity",children:[
          (0,t.jsx)("span",{style:{width:7,height:7,borderRadius:"50%",background:"#16a34a",flexShrink:0}}),
          l.email
        ]})}),
        (0,t.jsxs)("div",{className:"bdb-field",children:[
          (0,t.jsx)("label",{children:"PIN Keamanan (6–8 digit)"}),
          (0,t.jsx)(a.Password,{
            value:u,
            onChange:ev=>{p(String(ev.target.value||"").replace(/\D/g,"").slice(0,8));f("");},
            onPaste:ev=>{ev.preventDefault();let v=(ev.clipboardData?.getData("text")||"").trim().replace(/\D/g,"").slice(0,8);if(v){p(v);f("");}},
            toggleMask:!0,feedback:!1,autoFocus:!0,
            className:d?"cas-otp-shake":"",
            inputClassName:"bdb-input",
            inputStyle:{width:"100%",fontFamily:"monospace",letterSpacing:"0.28em",fontWeight:800,fontSize:"1.15rem",textAlign:"center"},
            inputMode:"numeric",pattern:"[0-9]*",maxLength:8,autoComplete:"one-time-code",placeholder:"••••••",
            onKeyDown:ev=>"Enter"===ev.key&&g()
          })
        ]}),
        d&&(0,t.jsx)("div",{ref:errRef,tabIndex:-1,role:"alert","aria-live":"assertive",className:"cas-2fa-alert",children:d}),
        (0,t.jsx)("button",{type:"button",className:"bdb-primary-button",onClick:g,disabled:m||u.length<6,style:{marginTop:"1rem"},children:m?"Memverifikasi…":"Verifikasi PIN"}),
        (0,t.jsx)("p",{className:"cas-2fa-tip",children:l?.has_email_otp?"Setelah PIN lolos, sistem akan mengirim kode OTP ke email Anda sebagai lapisan kedua.":"PIN keamanan dapat diubah kapan saja di menu Sharese → Keamanan."}),
        (0,t.jsx)("div",{className:"bdb-auth-footer",children:(0,t.jsx)("button",{type:"button",onClick:()=>{sessionStorage.removeItem("bdb_login");e.replace("/login");},children:"Kembali ke login"})})
      ]}),
      (0,t.jsx)(i.default,{})
    ]})
  ]});
}])}]);