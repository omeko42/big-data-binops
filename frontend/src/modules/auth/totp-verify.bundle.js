(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,40623,e=>{"use strict";var t=e.i(71645),n=e.i(48264),r=e.i(43456),o=e.i(29168),a=e.i(27259),i=e.i(73193);function l(){return(l=Object.assign.bind()).apply(null,arguments)}function u(e){return(u="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(e)}function s(e,t,n){var r;return(r=function(e,t){if("object"!=u(e)||!e)return e;var n=e[Symbol.toPrimitive];if(void 0!==n){var r=n.call(e,t||"default");if("object"!=u(r))return r;throw TypeError("@@toPrimitive must return a primitive value.")}return("string"===t?String:Number)(e)}(t,"string"),(t="symbol"==u(r)?r:r+"")in e)?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function c(e,t){(null==t||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function p(e,t){if(e){if("string"==typeof e)return c(e,t);var n=({}).toString.call(e).slice(8,-1);return"Object"===n&&e.constructor&&(n=e.constructor.name),"Map"===n||"Set"===n?Array.from(e):"Arguments"===n||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?c(e,t):void 0}}function d(e,t){return function(e){if(Array.isArray(e))return e}(e)||function(e,t){var n=null==e?null:"u">typeof Symbol&&e[Symbol.iterator]||e["@@iterator"];if(null!=n){var r,o,a,i,l=[],u=!0,s=!1;try{if(a=(n=n.call(e)).next,0===t){if(Object(n)!==n)return;u=!1}else for(;!(u=(r=a.call(n)).done)&&(l.push(r.value),l.length!==t);u=!0);}catch(e){s=!0,o=e}finally{try{if(!u&&null!=n.return&&(i=n.return(),Object(i)!==i))return}finally{if(s)throw o}}return l}}(e,t)||p(e,t)||function(){throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()}var f=r.ComponentBase.extend({defaultProps:{__TYPE:"Tooltip",appendTo:null,at:null,autoHide:!0,autoZIndex:!0,baseZIndex:0,className:null,closeOnEscape:!1,content:null,disabled:!1,event:null,hideDelay:0,hideEvent:"mouseleave",id:null,mouseTrack:!1,mouseTrackLeft:5,mouseTrackTop:5,my:null,onBeforeHide:null,onBeforeShow:null,onHide:null,onShow:null,position:"right",showDelay:0,showEvent:"mouseenter",showOnDisabled:!1,style:null,target:null,updateDelay:0,children:void 0},css:{classes:{root:function(e){var t=e.positionState,n=e.classNameState;return(0,i.classNames)("p-tooltip p-component",s({},"p-tooltip-".concat(t),!0),n)},arrow:"p-tooltip-arrow",text:"p-tooltip-text"},styles:"\n@layer primereact {\n    .p-tooltip {\n        position: absolute;\n        padding: .25em .5rem;\n        /* #3687: Tooltip prevent scrollbar flickering */\n        top: -9999px;\n        left: -9999px;\n    }\n    \n    .p-tooltip.p-tooltip-right,\n    .p-tooltip.p-tooltip-left {\n        padding: 0 .25rem;\n    }\n    \n    .p-tooltip.p-tooltip-top,\n    .p-tooltip.p-tooltip-bottom {\n        padding:.25em 0;\n    }\n    \n    .p-tooltip .p-tooltip-text {\n       white-space: pre-line;\n       word-break: break-word;\n    }\n    \n    .p-tooltip-arrow {\n        position: absolute;\n        width: 0;\n        height: 0;\n        border-color: transparent;\n        border-style: solid;\n    }\n    \n    .p-tooltip-right .p-tooltip-arrow {\n        top: 50%;\n        left: 0;\n        margin-top: -.25rem;\n        border-width: .25em .25em .25em 0;\n    }\n    \n    .p-tooltip-left .p-tooltip-arrow {\n        top: 50%;\n        right: 0;\n        margin-top: -.25rem;\n        border-width: .25em 0 .25em .25rem;\n    }\n    \n    .p-tooltip.p-tooltip-top {\n        padding: .25em 0;\n    }\n    \n    .p-tooltip-top .p-tooltip-arrow {\n        bottom: 0;\n        left: 50%;\n        margin-left: -.25rem;\n        border-width: .25em .25em 0;\n    }\n    \n    .p-tooltip-bottom .p-tooltip-arrow {\n        top: 0;\n        left: 50%;\n        margin-left: -.25rem;\n        border-width: 0 .25em .25rem;\n    }\n\n    .p-tooltip-target-wrapper {\n        display: inline-flex;\n    }\n}\n",inlineStyles:{arrow:function(e){var t=e.context;return{top:t.bottom?"0":!t.right&&!t.left&&(t.right||t.left||t.top||t.bottom)?null:"50%",bottom:t.top?"0":null,left:!t.right&&(t.right||t.left||t.top||t.bottom)?t.top||t.bottom?"50%":null:"0",right:t.left?"0":null}}}}});function m(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}var y=t.memo(t.forwardRef(function(e,u){var y=(0,o.useMergeProps)(),h=t.useContext(n.PrimeReactContext),v=f.getProps(e,h),g=d(t.useState(!1),2),b=g[0],S=g[1],x=d(t.useState(v.position||"right"),2),w=x[0],O=x[1],E=d(t.useState(""),2),j=E[0],k=E[1],I=d(t.useState(!1),2),P=I[0],N=I[1],D=b&&v.closeOnEscape,A=(0,o.useDisplayOrder)("tooltip",D),_={props:v,state:{visible:b,position:w,className:j},context:{right:"right"===w,left:"left"===w,top:"top"===w,bottom:"bottom"===w}},T=f.setMetaData(_),C=T.ptm,R=T.cx,U=T.sx,H=T.isUnstyled;(0,r.useHandleStyle)(f.css.styles,H,{name:"tooltip"}),(0,o.useGlobalOnEscapeKey)({callback:function(){eu()},when:D,priority:[o.ESC_KEY_HANDLING_PRIORITIES.TOOLTIP,A]});var K=t.useRef(null),M=t.useRef(null),B=t.useRef(null),L=t.useRef(null),F=t.useRef(!0),z=t.useRef({}),W=t.useRef(null),Z=d((0,o.useResizeListener)({listener:function(e){i.DomHandler.isTouchDevice()||eu(e)}}),2),J=Z[0],$=Z[1],V=d((0,o.useOverlayScrollListener)({target:B.current,listener:function(e){eu(e)},when:b}),2),Q=V[0],Y=V[1],q=function(e){return et(e,"mousetrack")||v.mouseTrack},G=function(e){return"true"===et(e,"disabled")||en(e,"disabled")||v.disabled},X=function(e){return et(e,"showondisabled")||v.showOnDisabled},ee=function(){return et(B.current,"autohide")||v.autoHide},et=function(e,t){return en(e,"data-pr-".concat(t))?e.getAttribute("data-pr-".concat(t)):null},en=function(e,t){return e&&e.hasAttribute(t)},er=function(e){var t=[et(e,"showevent")||v.showEvent],n=[et(e,"hideevent")||v.hideEvent];if(q(e))t=["mousemove"],n=["mouseleave"];else{var r=et(e,"event")||v.event;"focus"===r&&(t=["focus"],n=["blur"]),"both"===r&&(t=["focus","mouseenter"],n=P?["blur"]:["mouseleave","blur"])}return{showEvents:t,hideEvents:n}},eo=function(e){return et(e,"position")||w},ea=function(e,t){if(M.current){var n=et(e,"tooltip")||v.content;n?(M.current.innerHTML="",M.current.appendChild(document.createTextNode(n)),t()):v.children&&t()}},ei=function(e){ea(B.current,function(){var t=W.current,r=t.pageX,o=t.pageY;v.autoZIndex&&!i.ZIndexUtils.get(K.current)&&i.ZIndexUtils.set("tooltip",K.current,h&&h.autoZIndex||n.default.autoZIndex,v.baseZIndex||h&&h.zIndex.tooltip||n.default.zIndex.tooltip),K.current.style.left="",K.current.style.top="",ee()&&(K.current.style.pointerEvents="none");var a=q(B.current)||"mouse"===e;(a&&!L.current||a)&&(L.current={width:i.DomHandler.getOuterWidth(K.current),height:i.DomHandler.getOuterHeight(K.current)}),es(B.current,{x:r,y:o},e)})},el=function(e){e.type&&"focus"===e.type&&N(!0),B.current=e.currentTarget;var t,n=G(B.current);t=X(B.current)&&n?B.current.firstChild:B.current,(v.content||et(t,"tooltip")||v.children)&&!n&&(W.current=e,b?eh("updateDelay",ei):ev(v.onBeforeShow,{originalEvent:e,target:B.current})&&eh("showDelay",function(){S(!0),ev(v.onShow,{originalEvent:e,target:B.current})}))},eu=function(e){e&&"blur"===e.type&&N(!1),eg(),b?ev(v.onBeforeHide,{originalEvent:e,target:B.current})&&eh("hideDelay",function(){(ee()||!1!==F.current)&&(i.ZIndexUtils.clear(K.current),i.DomHandler.removeClass(K.current,"p-tooltip-active"),S(!1),ev(v.onHide,{originalEvent:e,target:B.current}))}):v.onBeforeHide||ey("hideDelay")||S(!1)},es=function(e,t,n){var r=0,o=0,a=n||w;if((q(e)||"mouse"==a)&&t){var l={width:i.DomHandler.getOuterWidth(K.current),height:i.DomHandler.getOuterHeight(K.current)};r=t.x,o=t.y;var u={top:et(e,"mousetracktop")||v.mouseTrackTop,left:et(e,"mousetrackleft")||v.mouseTrackLeft},s=u.top,c=u.left;switch(a){case"left":r-=l.width+c,o-=l.height/2-s;break;case"right":case"mouse":r+=c,o-=l.height/2-s;break;case"top":r-=l.width/2-c,o-=l.height+s;break;case"bottom":r-=l.width/2-c,o+=s}r<=0||L.current.width>l.width?(K.current.style.left="0px",K.current.style.right=window.innerWidth-l.width-r+"px"):(K.current.style.right="",K.current.style.left=r+"px"),K.current.style.top=o+"px",i.DomHandler.addClass(K.current,"p-tooltip-active")}else{var p=i.DomHandler.findCollisionPosition(a),d=et(e,"my")||v.my||p.my,f=et(e,"at")||v.at||p.at;K.current.style.padding="0px",i.DomHandler.flipfitCollision(K.current,e,d,f,function(e){var t=e.at,n=t.x,r=t.y,o=e.my.x,a=v.at?"center"!==n&&n!==o?n:r:e.at["".concat(p.axis)];K.current.style.padding="",O(a),ec(a),i.DomHandler.addClass(K.current,"p-tooltip-active")})}},ec=function(e){if(K.current){var t=getComputedStyle(K.current);"left"===e?K.current.style.left=parseFloat(t.left)-2*parseFloat(t.paddingLeft)+"px":"top"===e&&(K.current.style.top=parseFloat(t.top)-2*parseFloat(t.paddingTop)+"px")}},ep=function(){ee()||(F.current=!1)},ed=function(e){ee()||(F.current=!0,eu(e))},ef=function(e){if(e){var t=er(e),n=t.showEvents,r=t.hideEvents,o=eb(e);n.forEach(function(e){return null==o?void 0:o.addEventListener(e,el)}),r.forEach(function(e){return null==o?void 0:o.addEventListener(e,eu)})}},em=function(e){if(e){var t=er(e),n=t.showEvents,r=t.hideEvents,o=eb(e);n.forEach(function(e){return null==o?void 0:o.removeEventListener(e,el)}),r.forEach(function(e){return null==o?void 0:o.removeEventListener(e,eu)})}},ey=function(e){return et(B.current,e.toLowerCase())||v[e]},eh=function(e,t){eg();var n=ey(e);n?z.current["".concat(e)]=setTimeout(function(){return t()},n):t()},ev=function(e){if(e){for(var t=arguments.length,n=Array(t>1?t-1:0),r=1;r<t;r++)n[r-1]=arguments[r];var o=e.apply(void 0,n);return void 0===o&&(o=!0),o}return!0},eg=function(){Object.values(z.current).forEach(function(e){return clearTimeout(e)})},eb=function(e){if(e){if(X(e)){if(!e.hasWrapper){var t,n,r=document.createElement("div");return"INPUT"===e.nodeName?i.DomHandler.addMultipleClasses(r,"p-tooltip-target-wrapper p-inputwrapper"):i.DomHandler.addClass(r,"p-tooltip-target-wrapper"),e.parentNode.insertBefore(r,e),r.appendChild(e),e.hasWrapper=!0,r}return e.parentElement}return e.hasWrapper&&((n=e.parentElement).replaceWith.apply(n,function(e){if(Array.isArray(e))return c(e)}(t=e.parentElement.childNodes)||function(e){if("u">typeof Symbol&&null!=e[Symbol.iterator]||null!=e["@@iterator"])return Array.from(e)}(t)||p(t)||function(){throw TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()),delete e.hasWrapper),e}return null},eS=function(e){ew(e),ex(e)},ex=function(e){eO(e||v.target,ef)},ew=function(e){eO(e||v.target,em)},eO=function(e,t){if(e=i.ObjectUtils.getRefElement(e))if(i.DomHandler.isElement(e))t(e);else{var n=function(e){i.DomHandler.find(document,e).forEach(function(e){t(e)})};e instanceof Array?e.forEach(function(e){n(e)}):n(e)}};if((0,o.useMountEffect)(function(){b&&B.current&&G(B.current)&&eu()}),(0,o.useUpdateEffect)(function(){return ex(),function(){ew()}},[el,eu,v.target]),(0,o.useUpdateEffect)(function(){if(b){var e=eo(B.current),t=et(B.current,"classname");e!==w&&O(e),t!==j&&k(t),ei(e),J(),Q()}else O(v.position||"right"),k(""),B.current=null,L.current=null,F.current=!0;return function(){$(),Y()}},[b]),(0,o.useUpdateEffect)(function(){var e=eo(B.current);b&&"mouse"!==e&&eh("updateDelay",function(){ea(B.current,function(){es(B.current)})})},[v.content]),(0,o.useUnmountEffect)(function(){eu(),i.ZIndexUtils.clear(K.current)}),t.useImperativeHandle(u,function(){return{props:v,updateTargetEvents:eS,loadTargetEvents:ex,unloadTargetEvents:ew,show:el,hide:eu,getElement:function(){return K.current},getTarget:function(){return B.current}}}),b){var eE,ej,ek,eI,eP,eN=(eE=B.current,ej=!(v.content||et(eE,"tooltip")),ek=y({id:v.id,className:(0,i.classNames)(v.className,R("root",{positionState:w,classNameState:j})),style:v.style,role:"tooltip","aria-hidden":b,onMouseEnter:function(e){return ep()},onMouseLeave:function(e){return ed(e)}},f.getOtherProps(v),C("root")),eI=y({className:R("arrow"),style:U("arrow",function(e){for(var t=1;t<arguments.length;t++){var n=null!=arguments[t]?arguments[t]:{};t%2?m(Object(n),!0).forEach(function(t){s(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):m(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}({},_))},C("arrow")),eP=y({className:R("text")},C("text")),t.createElement("div",l({ref:K},ek),t.createElement("div",eI),t.createElement("div",l({ref:M},eP),ej&&v.children)));return t.createElement(a.Portal,{element:eN,appendTo:v.appendTo,visible:!0})}return null}));y.displayName="Tooltip",e.s(["Tooltip",0,y])},83128,e=>{"use strict";var t=e.i(73193);function n(e,t){(null==t||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}var r={DEFAULT_MASKS:{pint:/[\d]/,int:/[\d\-]/,pnum:/[\d\.]/,money:/[\d\.\s,]/,num:/[\d\-\.]/,hex:/[0-9a-f]/i,email:/[a-z0-9_\.\-@]/i,alpha:/[a-z_]/i,alphanum:/[a-z0-9_]/i},getRegex:function(e){return r.DEFAULT_MASKS[e]?r.DEFAULT_MASKS[e]:e},onBeforeInput:function(e,n,r){!r&&t.DomHandler.isAndroid()&&this.validateKey(e,e.data,n)},onKeyPress:function(e,n,r){r||t.DomHandler.isAndroid()||e.ctrlKey||e.altKey||e.metaKey||this.validateKey(e,e.key,n)},onPaste:function(e,t,r){if(!r){var o,a=this.getRegex(t);((function(e){if(Array.isArray(e))return n(e)})(o=e.clipboardData.getData("text"))||function(e){if("u">typeof Symbol&&null!=e[Symbol.iterator]||null!=e["@@iterator"])return Array.from(e)}(o)||function(e){if(e){if("string"==typeof e)return n(e,void 0);var t=({}).toString.call(e).slice(8,-1);return"Object"===t&&e.constructor&&(t=e.constructor.name),"Map"===t||"Set"===t?Array.from(e):"Arguments"===t||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t)?n(e,void 0):void 0}}(o)||function(){throw TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()).forEach(function(t){if(!a.test(t))return e.preventDefault(),!1})}},validateKey:function(e,t,n){null==t||t.length<=2&&(this.getRegex(n).test(t)||e.preventDefault())},validate:function(e,t){var n=e.target.value,r=!0,o=this.getRegex(t);return n&&!o.test(n)&&(r=!1),r}};e.s(["KeyFilter",0,r])},44080,e=>{"use strict";var t=e.i(71645),n=e.i(48264),r=e.i(43456),o=e.i(29168),a=e.i(83128),i=e.i(40623),l=e.i(73193);function u(){return(u=Object.assign.bind()).apply(null,arguments)}function s(e){return(s="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(e)}var c=r.ComponentBase.extend({defaultProps:{__TYPE:"InputText",__parentMetadata:null,children:void 0,className:null,invalid:!1,variant:null,keyfilter:null,onBeforeInput:null,onInput:null,onKeyDown:null,onPaste:null,tooltip:null,tooltipOptions:null,validateOnly:!1,iconPosition:null},css:{classes:{root:function(e){var t=e.props,n=e.isFilled,r=e.context;return(0,l.classNames)("p-inputtext p-component",{"p-disabled":t.disabled,"p-filled":n,"p-invalid":t.invalid,"p-variant-filled":t.variant?"filled"===t.variant:r&&"filled"===r.inputStyle})}}}});function p(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function d(e){for(var t=1;t<arguments.length;t++){var n=null!=arguments[t]?arguments[t]:{};t%2?p(Object(n),!0).forEach(function(t){!function(e,t,n){var r;(r=function(e,t){if("object"!=s(e)||!e)return e;var n=e[Symbol.toPrimitive];if(void 0!==n){var r=n.call(e,t||"default");if("object"!=s(r))return r;throw TypeError("@@toPrimitive must return a primitive value.")}return("string"===t?String:Number)(e)}(t,"string"),(t="symbol"==s(r)?r:r+"")in e)?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n}(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):p(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}var f=t.memo(t.forwardRef(function(e,s){var p=(0,o.useMergeProps)(),f=t.useContext(n.PrimeReactContext),m=c.getProps(e,f),y=c.setMetaData(d(d({props:m},m.__parentMetadata),{},{context:{disabled:m.disabled,iconPosition:m.iconPosition}})),h=y.ptm,v=y.cx,g=y.isUnstyled;(0,r.useHandleStyle)(c.css.styles,g,{name:"inputtext",styled:!0});var b=t.useRef(s);t.useEffect(function(){l.ObjectUtils.combinedRefs(b,s)},[b,s]);var S=t.useMemo(function(){return l.ObjectUtils.isNotEmpty(m.value)||l.ObjectUtils.isNotEmpty(m.defaultValue)},[m.value,m.defaultValue]),x=l.ObjectUtils.isNotEmpty(m.tooltip);t.useEffect(function(){var e;S||null!=(e=b.current)&&e.value?l.DomHandler.addClass(b.current,"p-filled"):l.DomHandler.removeClass(b.current,"p-filled")},[m.disabled,S]);var w=p({className:(0,l.classNames)(m.className,v("root",{context:f,isFilled:S})),autoComplete:m.autoComplete,onBeforeInput:function(e){m.onBeforeInput&&m.onBeforeInput(e),m.keyfilter&&a.KeyFilter.onBeforeInput(e,m.keyfilter,m.validateOnly)},onInput:function(e){var t=e.target,n=!0;m.keyfilter&&m.validateOnly&&(n=a.KeyFilter.validate(e,m.keyfilter)),m.onInput&&m.onInput(e,n),l.ObjectUtils.isNotEmpty(t.value)?l.DomHandler.addClass(t,"p-filled"):l.DomHandler.removeClass(t,"p-filled")},onKeyDown:function(e){m.onKeyDown&&m.onKeyDown(e),m.keyfilter&&a.KeyFilter.onKeyPress(e,m.keyfilter,m.validateOnly)},onPaste:function(e){m.onPaste&&m.onPaste(e),m.keyfilter&&a.KeyFilter.onPaste(e,m.keyfilter,m.validateOnly)}},c.getOtherProps(m),h("root"));return t.createElement(t.Fragment,null,t.createElement("input",u({ref:b},w)),x&&t.createElement(i.Tooltip,u({target:b,content:m.tooltip,pt:h("tooltip")},m.tooltipOptions)))}));f.displayName="InputText",e.s(["InputText",0,f])},56420,e=>{"use strict";var t=e.i(71645);let n=(...e)=>e.filter((e,t,n)=>!!e&&""!==e.trim()&&n.indexOf(e)===t).join(" ").trim(),r=e=>{let t=e.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,t,n)=>n?n.toUpperCase():t.toLowerCase());return t.charAt(0).toUpperCase()+t.slice(1)};var o={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};let a=(0,t.createContext)({}),i=(0,t.forwardRef)(({color:e,size:r,strokeWidth:i,absoluteStrokeWidth:l,className:u="",children:s,iconNode:c,...p},d)=>{let{size:f=24,strokeWidth:m=2,absoluteStrokeWidth:y=!1,color:h="currentColor",className:v=""}=(0,t.useContext)(a)??{},g=l??y?24*Number(i??m)/Number(r??f):i??m;return(0,t.createElement)("svg",{ref:d,...o,width:r??f??o.width,height:r??f??o.height,stroke:e??h,strokeWidth:g,className:n("lucide",v,u),...!s&&!(e=>{for(let t in e)if(t.startsWith("aria-")||"role"===t||"title"===t)return!0;return!1})(p)&&{"aria-hidden":"true"},...p},[...c.map(([e,n])=>(0,t.createElement)(e,n)),...Array.isArray(s)?s:[s]])});e.s(["default",0,(e,o)=>{let a=(0,t.forwardRef)(({className:a,...l},u)=>(0,t.createElement)(i,{ref:u,iconNode:o,className:n(`lucide-${r(e).replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()}`,`lucide-${e}`,a),...l}));return a.displayName=r(e),a}],56420)},18566,(e,t,n)=>{t.exports=e.r(76562)},38036,e=>{"use strict";var t=e.i(54858);function n(){try{return JSON.parse(localStorage.getItem("auth")||"null")}catch{return null}}function r(){try{return JSON.parse(localStorage.getItem("user")||"null")}catch{return null}}async function o(e){let n=await t.api.get("/Authentication/user",{headers:{Authorization:`Bearer ${e.access_token||""}`}}),r={role:{permission:[]},...n.data?.data};return localStorage.setItem("user",JSON.stringify(r)),localStorage.setItem("auth",JSON.stringify(e)),e.expires_at&&localStorage.setItem("auth.expires_at",e.expires_at),e.access_token&&localStorage.setItem("auth.access_token",e.access_token),e.refresh_token&&localStorage.setItem("auth.refresh",e.refresh_token),r}let a="impersonator_stash";async function i(e){let t=n(),i=r();return t?.access_token&&i&&localStorage.setItem(a,JSON.stringify({auth:t,user:i})),o(e)}function l(){try{return JSON.parse(localStorage.getItem(a)||"null")}catch{return null}}e.s(["deriveRoles",0,function(e){let t=String(e?.role?.role_name||e?.role_name||"").toLowerCase(),n=String(e?.role_bdb||e?.requested_role_bdb||"").toLowerCase(),r="superadmin"===n||t.includes("super"),o="admin_binops"===n||!r&&("admin"===t||t.includes("binops"));return{isSuperadmin:r,isAdminBinops:o,canManageUsers:r||o,canUseBroadcaster:r||o,label:n||t||"viewer"}},"fetchAndStoreUser",0,o,"getAuth",0,n,"getImpersonatorStash",0,l,"getUser",0,r,"logout",0,function(){try{let _tok=localStorage.getItem("auth.access_token")||(JSON.parse(localStorage.getItem("auth")||"null")?.access_token)||"";if(_tok&&typeof fetch==="function"){fetch("/api/Authentication/logout",{method:"GET",headers:{Authorization:"Bearer "+_tok},keepalive:!0}).catch(()=>{})}}catch(_e){}try{window.bdbClearAllCache&&window.bdbClearAllCache()}catch(_e){}try{if(window.caches)caches.keys().then(k=>Promise.all(k.map(n=>caches.delete(n))))}catch(_e){}try{if(navigator.serviceWorker)navigator.serviceWorker.getRegistrations().then(r=>r.forEach(reg=>reg.unregister()))}catch(_e){}try{sessionStorage.clear()}catch(_e){}try{["auth.access_token","auth","user","auth.expires_at","auth.refresh","impersonator_stash","bdb.auth.last_activity"].forEach(k=>localStorage.removeItem(k));localStorage.setItem("bdb.auth.logout_broadcast",String(Date.now()));localStorage.clear()}catch(_e){}try{if(typeof BroadcastChannel!=="undefined"){let bc=new BroadcastChannel("bdb_auth_channel");bc.postMessage({type:"LOGOUT",ts:Date.now()});bc.close()}}catch(_e){}try{if(window.indexedDB){indexedDB.deleteDatabase("bdb_offline_db");indexedDB.deleteDatabase("keyval-store")}}catch(_e){}},"startImpersonation",0,i,"stopImpersonation",0,function(){let e=l();return!!e?.auth?.access_token&&(localStorage.setItem("user",JSON.stringify(e.user)),localStorage.setItem("auth",JSON.stringify(e.auth)),e.auth.expires_at&&localStorage.setItem("auth.expires_at",String(e.auth.expires_at)),e.auth.access_token&&localStorage.setItem("auth.access_token",String(e.auth.access_token)),e.auth.refresh_token&&localStorage.setItem("auth.refresh",String(e.auth.refresh_token)),localStorage.removeItem(a),!0)}])},96315,e=>{"use strict";let t=(0,e.i(56420).default)("mail",[["path",{d:"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",key:"132q7q"}],["rect",{x:"2",y:"4",width:"20",height:"16",rx:"2",key:"izxlao"}]]);e.s(["Mail",0,t],96315)},75387,e=>{"use strict";let t=(0,e.i(56420).default)("phone",[["path",{d:"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384",key:"9njp5v"}]]);e.s(["Phone",0,t],75387)},45868,e=>{"use strict";e.s(["APP_VERSION",0,"1.1.0"])},24439,e=>{"use strict";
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
}])},49514,e=>{"use strict";var t=e.i(71645),n=e.i(48264),r=e.i(43456),o=e.i(29168),a=e.i(44080),i=e.i(73193);function l(){return(l=Object.assign.bind()).apply(null,arguments)}function u(e,t){(null==t||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function s(e,t){if(e){if("string"==typeof e)return u(e,t);var n=({}).toString.call(e).slice(8,-1);return"Object"===n&&e.constructor&&(n=e.constructor.name),"Map"===n||"Set"===n?Array.from(e):"Arguments"===n||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?u(e,t):void 0}}function c(e){return function(e){if(Array.isArray(e))return u(e)}(e)||function(e){if("u">typeof Symbol&&null!=e[Symbol.iterator]||null!=e["@@iterator"])return Array.from(e)}(e)||s(e)||function(){throw TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()}function p(e){return(p="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(e)}var d=r.ComponentBase.extend({defaultProps:{__TYPE:"InputOtp",__parentMetadata:null,className:null,modelValue:!1,invalid:!1,disabled:!1,readOnly:!1,variant:null,tabIndex:null,length:4,mask:!1,integerOnly:!1},css:{classes:{root:"p-inputotp p-component",input:"p-inputotp-input"}}});function f(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function m(e){for(var t=1;t<arguments.length;t++){var n=null!=arguments[t]?arguments[t]:{};t%2?f(Object(n),!0).forEach(function(t){!function(e,t,n){var r;(r=function(e,t){if("object"!=p(e)||!e)return e;var n=e[Symbol.toPrimitive];if(void 0!==n){var r=n.call(e,t||"default");if("object"!=p(r))return r;throw TypeError("@@toPrimitive must return a primitive value.")}return("string"===t?String:Number)(e)}(t,"string"),(t="symbol"==p(r)?r:r+"")in e)?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n}(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):f(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}var y=t.default.memo(t.default.forwardRef(function(e,u){var p,f,y,h=(0,t.useRef)(u),v=(0,o.useMergeProps)(),g=(0,t.useContext)(n.PrimeReactContext),b=d.getProps(e,g),S=d.setMetaData(m(m({props:b},b.__parentMetadata),{},{context:{disabled:b.disabled}})),x=S.ptm,w=S.cx,O=S.isUnstyled;(0,r.useHandleStyle)(d.css.styles,O,{name:"inputotp"});var E=b.value?null==(f=b.value)||null==(f=f.toString())||null==(y=f.split)?void 0:y.call(f,""):Array(b.length),j=function(e){if(Array.isArray(e))return e}(p=(0,t.useState)(E))||function(e){var t=null==e?null:"u">typeof Symbol&&e[Symbol.iterator]||e["@@iterator"];if(null!=t){var n,r,o,a,i=[],l=!0,u=!1;try{o=(t=t.call(e)).next,!1;for(;!(l=(n=o.call(t)).done)&&(i.push(n.value),2!==i.length);l=!0);}catch(e){u=!0,r=e}finally{try{if(!l&&null!=t.return&&(a=t.return(),Object(a)!==a))return}finally{if(u)throw r}}return i}}(p)||s(p,2)||function(){throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}(),k=j[0],I=j[1],P=function(e){var t=e.nextElementSibling;if(t)return"INPUT"===t.nodeName?t:P(t)},N=function(e){var t=e.previousElementSibling;if(t)return"INPUT"===t.nodeName?t:N(t)},D=function(e){var t=P(e.target);t&&(t.focus(),t.select())},A=function(e){var t=N(e.target);t&&(t.focus(),t.select())},_=function(e,t){var n;null==b||null==(n=b.onChange)||n.call(b,{originalEvent:e,value:t.join("")})},T=function(e,t){var n=e.target.value,r=c(k);r[t]=n,I(r=(r=r.join(""))?r.split(""):Array(b.length)),_(e,r)},C=function(e,t){b.disabled||b.readOnly||"insertFromPaste"!==e.nativeEvent.inputType&&(T(e,t),"deleteContentBackward"===e.nativeEvent.inputType?A(e):"insertText"===e.nativeEvent.inputType&&D(e))},R=function(e){if(!b.disabled&&!b.readOnly){var raw=e.clipboardData.getData("text")||"";var t=b.integerOnly?raw.trim().replace(/\D/g,""):raw.trim();if(t.length){e.preventDefault();var n=t.substring(0,b.length);if(!b.integerOnly||!isNaN(n)){var r=n.split("");I(r),_(e,r)}}}},U=function(e){var t;e.target.select(),null==b||null==(t=b.focus)||t.call(b,e)},H=function(e){var t;null==b||null==(t=b.blur)||t.call(b,e)},K=function(e){if(!b.disabled&&!b.readOnly&&!e.altKey&&!e.ctrlKey&&!e.metaKey)switch(e.code){case"ArrowLeft":A(e),e.preventDefault();break;case"ArrowRight":D(e),e.preventDefault();break;case"Delete":e.preventDefault();var t,n=Number(e.target.id);Number.isNaN(n)||M(k,b.length)||(T(m(m({},e),{},{target:m(m({},e.target),{},{value:""})}),n),D(e));break;case"Backspace":(null==(t=e.target)||null==(t=t.value)?void 0:t.length)===0&&(A(e),e.preventDefault());break;case"ArrowUp":case"ArrowDown":e.preventDefault();break;case"Tab":case"NumpadEnter":case"Enter":break;default:var r=e.target,o=r.selectionStart!==r.selectionEnd,a=k.join("").length>=b.length;(!b.integerOnly||/^[0-9]$/.test(e.key))&&(!a||"Delete"===e.code||o)||e.preventDefault()}},M=function(e,t){return e.length===t&&e.every(function(e){return""===e||null==e})};(0,o.useUpdateEffect)(function(){var e,t;I(b.value?null==(e=b.value)||null==(e=e.toString())||null==(t=e.split)?void 0:t.call(e,""):Array(b.length))},[b.value]);var B=function(e){if(e<=0)return[];var r=b.length-e,o={onInput:function(e){return C(e,r)},onKeyDown:K,onFocus:U,onBlur:H,onPaste:R},u={value:k[r]||"",type:null!=b&&b.mask?"password":"text",variant:null==b?void 0:b.variant,readOnly:null==b?void 0:b.readOnly,disabled:null==b?void 0:b.disabled,tabIndex:null==b?void 0:b.tabIndex,autoFocus:(null==b?void 0:b.autoFocus)&&0===r,"aria-label":(0,n.ariaLabel)("otpLabel",{0:r+1}),"data-index":r,className:w("input"),autoComplete:"one-time-code",pattern:null!=b&&b.integerOnly?"[0-9]*":void 0,style:{fontFamily:"monospace",letterSpacing:"0.08em",fontWeight:700,textAlign:"center"}};return[null!=b&&b.inputTemplate?i.ObjectUtils.getJSXElement(null==b?void 0:b.inputTemplate,{events:o,props:u}):t.default.createElement(a.InputText,l({},u,o,{invalid:null==b?void 0:b.invalid,unstyled:null==b?void 0:b.unstyled,pt:x("input"),inputMode:null!=b&&b.integerOnly?"numeric":"text",key:r}))].concat(c(B(e-1))).map(function(e,n){return t.default.createElement(t.default.Fragment,{key:n},e)})},L=v({className:(0,i.classNames)(b.className,w("root")),ref:h,style:null==b?void 0:b.style},x("root"));return t.default.createElement("div",L,B(b.length))}));y.displayName="InputOtp",e.s(["InputOtp",0,y])},16846,e=>{
"use strict";
var t=e.i(43476),n=e.i(71645),r=e.i(18566),o=e.i(49514),a=e.i(54858),i=e.i(38036),l=e.i(24439);
e.s(["default",0,function(){
  let e=(0,r.useRouter)(),
      [u,s]=(0,n.useState)(null),
      [c,p]=(0,n.useState)(""),
      [d,f]=(0,n.useState)(""),
      [m,y]=(0,n.useState)(""),
      [h,v]=(0,n.useState)(!1),
      [rem,setRem]=(0,n.useState)(()=>30-(Math.floor(Date.now()/1000)%30)),
      errRef=(0,n.useRef)(null),
      g=u?.totp_secret==="registration",
      b=(0,n.useCallback)(async e=>{
        v(!0);
        try{
          let t=await a.api.post("/Authentication/totp-registration/",{email:e.email,password:e.password,pin_session_id:e.pin_session_id});
          t.data?.data?.totp_image?p(t.data.data.totp_image):y("QR authenticator gagal dibuat.");
        }catch(e){
          y(e.response?.data?.message||"QR authenticator gagal dibuat.");
        }finally{v(!1);}
      },[]);
  (0,n.useEffect)(()=>{
    let iv=setInterval(()=>setRem(30-(Math.floor(Date.now()/1000)%30)),1000);
    return()=>clearInterval(iv);
  },[]);
  (0,n.useEffect)(()=>{
    if(m&&errRef.current){try{errRef.current.focus();}catch(_e){}}
  },[m]);
  async function S(){
    if(!u)return;
    let clean=String(d||"").replace(/\D/g,"");
    if(clean.length<6)return void y("Masukkan 6 digit kode dari Google Authenticator.");
    v(!0);y("");
    try{
      let res=await a.api.post("/Authentication/verify-totp",{email:u.email,password:u.password,totp_token:clean,pin_session_id:u.pin_session_id});
      let data=res.data?.data;
      if(res.data?.status===1&&data){
        if(data.requires_otp&&data.otp_id){
          sessionStorage.setItem("bdb_login_otp",JSON.stringify({
            otp_id:data.otp_id,
            email:data.otp_email_masked||data.otp_email||u.email,
            email_polri_masked:data.email_polri_masked||null,
            email_sekunder_masked:data.email_sekunder_masked||null,
            expired_at:data.expired_at||null,
            cooldown_seconds:Number(data.cooldown_seconds||60),
            from_step:"totp"
          }));
          sessionStorage.removeItem("bdb_login");
          e.replace("/login-otp");
          return;
        }
        if(data.access_token){
          localStorage.setItem("auth",JSON.stringify(data));
          try{await (0,i.fetchAndStoreUser)(data);}catch(_e){}
          sessionStorage.removeItem("bdb_login");
          e.replace("/cms/dashboard/main");
          return;
        }
      }
      let msg=res.data?.message;
      if(!msg||msg==="Internal server error"||msg==="Success"){
        msg="Kode 6 digit salah atau sudah berganti. Cek kode terbaru di Google Authenticator dan pastikan jam HP otomatis aktif.";
      }
      y(msg);
    }catch(err){
      let errs=err.response?.data?.errors;
      let msg=errs?.totp_token?.[0]||errs?.pin?.[0]||errs?.password?.[0]||(errs&&Object.values(errs)[0]?.[0])||err.response?.data?.message;
      if(!msg||msg==="Internal server error"||msg==="Success"){
        msg="Kode 6 digit salah atau sudah berganti. Cek kode terbaru di Google Authenticator dan pastikan jam HP otomatis aktif.";
      }
      y(msg);
    }finally{v(!1);}
  }
  (0,n.useEffect)(()=>{
    let t=sessionStorage.getItem("bdb_login");
    if(!t)return void e.replace("/login");
    let parsed=JSON.parse(t);
    s(parsed);
    "registration"===parsed.totp_secret&&b(parsed);
  },[e,b]);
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
          (0,t.jsx)("path",{d:"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"}),
          (0,t.jsx)("path",{d:"m9 12 2 2 4-4"})
        ]})}),
        (0,t.jsx)("span",{
          className:u?.has_email_otp?"cas-2fa-step-pill is-amber":u?.pin_session_id?"cas-2fa-step-pill is-done":"cas-2fa-step-pill",
          children:u?.has_email_otp?"Langkah 1 dari 2 · Authenticator → OTP Email":u?.pin_session_id?"✓ PIN Terverifikasi · Langkah 2: Authenticator":"Verifikasi 2FA · Google Authenticator"
        }),
        (0,t.jsx)("h1",{children:"Verifikasi Authenticator"}),
        (0,t.jsx)("p",{children:g?"Scan QR dengan Google Authenticator, lalu masukkan kode 6 digit.":"Masukkan kode 6 digit dari aplikasi Google Authenticator Anda."})
      ]}),
      (0,t.jsxs)("div",{className:"bdb-account-card",children:[
        u?.email&&(0,t.jsx)("div",{style:{textAlign:"center"},children:(0,t.jsxs)("span",{className:"cas-2fa-identity",children:[
          (0,t.jsx)("span",{style:{width:7,height:7,borderRadius:"50%",background:"#16a34a",flexShrink:0}}),
          u.email
        ]})}),
        g&&(0,t.jsxs)("div",{className:"bdb-field",style:{textAlign:"center"},children:[
          c?(0,t.jsx)("img",{src:c,alt:"QR Authenticator",style:{width:"11rem",height:"11rem",border:"1px solid #e2e8f0",borderRadius:10,padding:8,background:"#fff"}}):(0,t.jsx)("div",{style:{color:"#94a3b8",padding:"2rem 0"},children:"Menyiapkan QR…"}),
          (0,t.jsx)("p",{style:{fontSize:"0.78rem",color:"#64748b",marginTop:"0.5rem"},children:"Buka Google Authenticator → klik + → Scan QR di atas."})
        ]}),
        (0,t.jsx)("div",{className:"bdb-field",style:{display:"flex",justifyContent:"center"},onKeyDown:ev=>{if("Enter"===ev.key&&d.length>=6&&!h){ev.preventDefault();S();}},children:
          (0,t.jsx)(o.InputOtp,{value:d,onChange:ev=>{f(String(ev.value??"").replace(/\D/g,"").slice(0,6));y("");},length:6,integerOnly:!0,autoFocus:!0,className:m?"cas-otp-shake":""})
        }),
        (0,t.jsxs)("div",{className:"cas-2fa-timer",children:[
          (0,t.jsxs)("div",{className:rem<=6?"cas-2fa-timer-meta is-urgent":"cas-2fa-timer-meta",children:[
            (0,t.jsx)("span",{children:rem<=6?"Kode segera berganti…":"Masa aktif kode saat ini"}),
            (0,t.jsxs)("span",{children:[rem," dtk"]})
          ]}),
          (0,t.jsx)("div",{className:"cas-2fa-timer-track",children:
            (0,t.jsx)("div",{className:rem<=6?"cas-2fa-timer-fill is-urgent":"cas-2fa-timer-fill",style:{width:Math.max(4,Math.round((rem/30)*100))+"%"}})
          })
        ]}),
        m&&(0,t.jsx)("div",{ref:errRef,tabIndex:-1,role:"alert","aria-live":"assertive",className:"cas-2fa-alert",children:m}),
        (0,t.jsx)("button",{type:"button",className:"bdb-primary-button",onClick:S,disabled:h||d.length<6,style:{marginTop:"1rem"},children:h?"Memverifikasi…":"Verifikasi"}),
        (0,t.jsx)("p",{className:"cas-2fa-tip",children:u?.has_email_otp?"Setelah Authenticator lolos, sistem akan mengirim kode OTP ke email Anda sebagai lapisan kedua.":"Kode dapat ditempel (paste) langsung dari aplikasi Authenticator."}),
        (0,t.jsx)("div",{className:"bdb-auth-footer",children:(0,t.jsx)("button",{type:"button",onClick:()=>{sessionStorage.removeItem("bdb_login");e.replace("/login");},children:"Kembali ke login"})})
      ]}),
      (0,t.jsx)(l.default,{})
    ]})
  ]});
}])}]);