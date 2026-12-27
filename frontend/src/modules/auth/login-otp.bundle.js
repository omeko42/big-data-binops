(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,40623,e=>{"use strict";var t=e.i(71645),r=e.i(48264),n=e.i(43456),o=e.i(29168),a=e.i(27259),i=e.i(73193);function l(){return(l=Object.assign.bind()).apply(null,arguments)}function s(e){return(s="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(e)}function u(e,t,r){var n;return(n=function(e,t){if("object"!=s(e)||!e)return e;var r=e[Symbol.toPrimitive];if(void 0!==r){var n=r.call(e,t||"default");if("object"!=s(n))return n;throw TypeError("@@toPrimitive must return a primitive value.")}return("string"===t?String:Number)(e)}(t,"string"),(t="symbol"==s(n)?n:n+"")in e)?Object.defineProperty(e,t,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[t]=r,e}function c(e,t){(null==t||t>e.length)&&(t=e.length);for(var r=0,n=Array(t);r<t;r++)n[r]=e[r];return n}function p(e,t){if(e){if("string"==typeof e)return c(e,t);var r=({}).toString.call(e).slice(8,-1);return"Object"===r&&e.constructor&&(r=e.constructor.name),"Map"===r||"Set"===r?Array.from(e):"Arguments"===r||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r)?c(e,t):void 0}}function d(e,t){return function(e){if(Array.isArray(e))return e}(e)||function(e,t){var r=null==e?null:"u">typeof Symbol&&e[Symbol.iterator]||e["@@iterator"];if(null!=r){var n,o,a,i,l=[],s=!0,u=!1;try{if(a=(r=r.call(e)).next,0===t){if(Object(r)!==r)return;s=!1}else for(;!(s=(n=a.call(r)).done)&&(l.push(n.value),l.length!==t);s=!0);}catch(e){u=!0,o=e}finally{try{if(!s&&null!=r.return&&(i=r.return(),Object(i)!==i))return}finally{if(u)throw o}}return l}}(e,t)||p(e,t)||function(){throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()}var f=n.ComponentBase.extend({defaultProps:{__TYPE:"Tooltip",appendTo:null,at:null,autoHide:!0,autoZIndex:!0,baseZIndex:0,className:null,closeOnEscape:!1,content:null,disabled:!1,event:null,hideDelay:0,hideEvent:"mouseleave",id:null,mouseTrack:!1,mouseTrackLeft:5,mouseTrackTop:5,my:null,onBeforeHide:null,onBeforeShow:null,onHide:null,onShow:null,position:"right",showDelay:0,showEvent:"mouseenter",showOnDisabled:!1,style:null,target:null,updateDelay:0,children:void 0},css:{classes:{root:function(e){var t=e.positionState,r=e.classNameState;return(0,i.classNames)("p-tooltip p-component",u({},"p-tooltip-".concat(t),!0),r)},arrow:"p-tooltip-arrow",text:"p-tooltip-text"},styles:"\n@layer primereact {\n    .p-tooltip {\n        position: absolute;\n        padding: .25em .5rem;\n        /* #3687: Tooltip prevent scrollbar flickering */\n        top: -9999px;\n        left: -9999px;\n    }\n    \n    .p-tooltip.p-tooltip-right,\n    .p-tooltip.p-tooltip-left {\n        padding: 0 .25rem;\n    }\n    \n    .p-tooltip.p-tooltip-top,\n    .p-tooltip.p-tooltip-bottom {\n        padding:.25em 0;\n    }\n    \n    .p-tooltip .p-tooltip-text {\n       white-space: pre-line;\n       word-break: break-word;\n    }\n    \n    .p-tooltip-arrow {\n        position: absolute;\n        width: 0;\n        height: 0;\n        border-color: transparent;\n        border-style: solid;\n    }\n    \n    .p-tooltip-right .p-tooltip-arrow {\n        top: 50%;\n        left: 0;\n        margin-top: -.25rem;\n        border-width: .25em .25em .25em 0;\n    }\n    \n    .p-tooltip-left .p-tooltip-arrow {\n        top: 50%;\n        right: 0;\n        margin-top: -.25rem;\n        border-width: .25em 0 .25em .25rem;\n    }\n    \n    .p-tooltip.p-tooltip-top {\n        padding: .25em 0;\n    }\n    \n    .p-tooltip-top .p-tooltip-arrow {\n        bottom: 0;\n        left: 50%;\n        margin-left: -.25rem;\n        border-width: .25em .25em 0;\n    }\n    \n    .p-tooltip-bottom .p-tooltip-arrow {\n        top: 0;\n        left: 50%;\n        margin-left: -.25rem;\n        border-width: 0 .25em .25rem;\n    }\n\n    .p-tooltip-target-wrapper {\n        display: inline-flex;\n    }\n}\n",inlineStyles:{arrow:function(e){var t=e.context;return{top:t.bottom?"0":!t.right&&!t.left&&(t.right||t.left||t.top||t.bottom)?null:"50%",bottom:t.top?"0":null,left:!t.right&&(t.right||t.left||t.top||t.bottom)?t.top||t.bottom?"50%":null:"0",right:t.left?"0":null}}}}});function m(e,t){var r=Object.keys(e);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(e);t&&(n=n.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),r.push.apply(r,n)}return r}var y=t.memo(t.forwardRef(function(e,s){var y=(0,o.useMergeProps)(),h=t.useContext(r.PrimeReactContext),b=f.getProps(e,h),v=d(t.useState(!1),2),g=v[0],x=v[1],S=d(t.useState(b.position||"right"),2),O=S[0],w=S[1],j=d(t.useState(""),2),E=j[0],k=j[1],P=d(t.useState(!1),2),I=P[0],N=P[1],A=g&&b.closeOnEscape,D=(0,o.useDisplayOrder)("tooltip",A),T={props:b,state:{visible:g,position:O,className:E},context:{right:"right"===O,left:"left"===O,top:"top"===O,bottom:"bottom"===O}},_=f.setMetaData(T),C=_.ptm,U=_.cx,K=_.sx,H=_.isUnstyled;(0,n.useHandleStyle)(f.css.styles,H,{name:"tooltip"}),(0,o.useGlobalOnEscapeKey)({callback:function(){es()},when:A,priority:[o.ESC_KEY_HANDLING_PRIORITIES.TOOLTIP,D]});var R=t.useRef(null),B=t.useRef(null),M=t.useRef(null),L=t.useRef(null),F=t.useRef(!0),W=t.useRef({}),z=t.useRef(null),J=d((0,o.useResizeListener)({listener:function(e){i.DomHandler.isTouchDevice()||es(e)}}),2),Z=J[0],$=J[1],V=d((0,o.useOverlayScrollListener)({target:M.current,listener:function(e){es(e)},when:g}),2),G=V[0],Y=V[1],q=function(e){return et(e,"mousetrack")||b.mouseTrack},X=function(e){return"true"===et(e,"disabled")||er(e,"disabled")||b.disabled},Q=function(e){return et(e,"showondisabled")||b.showOnDisabled},ee=function(){return et(M.current,"autohide")||b.autoHide},et=function(e,t){return er(e,"data-pr-".concat(t))?e.getAttribute("data-pr-".concat(t)):null},er=function(e,t){return e&&e.hasAttribute(t)},en=function(e){var t=[et(e,"showevent")||b.showEvent],r=[et(e,"hideevent")||b.hideEvent];if(q(e))t=["mousemove"],r=["mouseleave"];else{var n=et(e,"event")||b.event;"focus"===n&&(t=["focus"],r=["blur"]),"both"===n&&(t=["focus","mouseenter"],r=I?["blur"]:["mouseleave","blur"])}return{showEvents:t,hideEvents:r}},eo=function(e){return et(e,"position")||O},ea=function(e,t){if(B.current){var r=et(e,"tooltip")||b.content;r?(B.current.innerHTML="",B.current.appendChild(document.createTextNode(r)),t()):b.children&&t()}},ei=function(e){ea(M.current,function(){var t=z.current,n=t.pageX,o=t.pageY;b.autoZIndex&&!i.ZIndexUtils.get(R.current)&&i.ZIndexUtils.set("tooltip",R.current,h&&h.autoZIndex||r.default.autoZIndex,b.baseZIndex||h&&h.zIndex.tooltip||r.default.zIndex.tooltip),R.current.style.left="",R.current.style.top="",ee()&&(R.current.style.pointerEvents="none");var a=q(M.current)||"mouse"===e;(a&&!L.current||a)&&(L.current={width:i.DomHandler.getOuterWidth(R.current),height:i.DomHandler.getOuterHeight(R.current)}),eu(M.current,{x:n,y:o},e)})},el=function(e){e.type&&"focus"===e.type&&N(!0),M.current=e.currentTarget;var t,r=X(M.current);t=Q(M.current)&&r?M.current.firstChild:M.current,(b.content||et(t,"tooltip")||b.children)&&!r&&(z.current=e,g?eh("updateDelay",ei):eb(b.onBeforeShow,{originalEvent:e,target:M.current})&&eh("showDelay",function(){x(!0),eb(b.onShow,{originalEvent:e,target:M.current})}))},es=function(e){e&&"blur"===e.type&&N(!1),ev(),g?eb(b.onBeforeHide,{originalEvent:e,target:M.current})&&eh("hideDelay",function(){(ee()||!1!==F.current)&&(i.ZIndexUtils.clear(R.current),i.DomHandler.removeClass(R.current,"p-tooltip-active"),x(!1),eb(b.onHide,{originalEvent:e,target:M.current}))}):b.onBeforeHide||ey("hideDelay")||x(!1)},eu=function(e,t,r){var n=0,o=0,a=r||O;if((q(e)||"mouse"==a)&&t){var l={width:i.DomHandler.getOuterWidth(R.current),height:i.DomHandler.getOuterHeight(R.current)};n=t.x,o=t.y;var s={top:et(e,"mousetracktop")||b.mouseTrackTop,left:et(e,"mousetrackleft")||b.mouseTrackLeft},u=s.top,c=s.left;switch(a){case"left":n-=l.width+c,o-=l.height/2-u;break;case"right":case"mouse":n+=c,o-=l.height/2-u;break;case"top":n-=l.width/2-c,o-=l.height+u;break;case"bottom":n-=l.width/2-c,o+=u}n<=0||L.current.width>l.width?(R.current.style.left="0px",R.current.style.right=window.innerWidth-l.width-n+"px"):(R.current.style.right="",R.current.style.left=n+"px"),R.current.style.top=o+"px",i.DomHandler.addClass(R.current,"p-tooltip-active")}else{var p=i.DomHandler.findCollisionPosition(a),d=et(e,"my")||b.my||p.my,f=et(e,"at")||b.at||p.at;R.current.style.padding="0px",i.DomHandler.flipfitCollision(R.current,e,d,f,function(e){var t=e.at,r=t.x,n=t.y,o=e.my.x,a=b.at?"center"!==r&&r!==o?r:n:e.at["".concat(p.axis)];R.current.style.padding="",w(a),ec(a),i.DomHandler.addClass(R.current,"p-tooltip-active")})}},ec=function(e){if(R.current){var t=getComputedStyle(R.current);"left"===e?R.current.style.left=parseFloat(t.left)-2*parseFloat(t.paddingLeft)+"px":"top"===e&&(R.current.style.top=parseFloat(t.top)-2*parseFloat(t.paddingTop)+"px")}},ep=function(){ee()||(F.current=!1)},ed=function(e){ee()||(F.current=!0,es(e))},ef=function(e){if(e){var t=en(e),r=t.showEvents,n=t.hideEvents,o=eg(e);r.forEach(function(e){return null==o?void 0:o.addEventListener(e,el)}),n.forEach(function(e){return null==o?void 0:o.addEventListener(e,es)})}},em=function(e){if(e){var t=en(e),r=t.showEvents,n=t.hideEvents,o=eg(e);r.forEach(function(e){return null==o?void 0:o.removeEventListener(e,el)}),n.forEach(function(e){return null==o?void 0:o.removeEventListener(e,es)})}},ey=function(e){return et(M.current,e.toLowerCase())||b[e]},eh=function(e,t){ev();var r=ey(e);r?W.current["".concat(e)]=setTimeout(function(){return t()},r):t()},eb=function(e){if(e){for(var t=arguments.length,r=Array(t>1?t-1:0),n=1;n<t;n++)r[n-1]=arguments[n];var o=e.apply(void 0,r);return void 0===o&&(o=!0),o}return!0},ev=function(){Object.values(W.current).forEach(function(e){return clearTimeout(e)})},eg=function(e){if(e){if(Q(e)){if(!e.hasWrapper){var t,r,n=document.createElement("div");return"INPUT"===e.nodeName?i.DomHandler.addMultipleClasses(n,"p-tooltip-target-wrapper p-inputwrapper"):i.DomHandler.addClass(n,"p-tooltip-target-wrapper"),e.parentNode.insertBefore(n,e),n.appendChild(e),e.hasWrapper=!0,n}return e.parentElement}return e.hasWrapper&&((r=e.parentElement).replaceWith.apply(r,function(e){if(Array.isArray(e))return c(e)}(t=e.parentElement.childNodes)||function(e){if("u">typeof Symbol&&null!=e[Symbol.iterator]||null!=e["@@iterator"])return Array.from(e)}(t)||p(t)||function(){throw TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()),delete e.hasWrapper),e}return null},ex=function(e){eO(e),eS(e)},eS=function(e){ew(e||b.target,ef)},eO=function(e){ew(e||b.target,em)},ew=function(e,t){if(e=i.ObjectUtils.getRefElement(e))if(i.DomHandler.isElement(e))t(e);else{var r=function(e){i.DomHandler.find(document,e).forEach(function(e){t(e)})};e instanceof Array?e.forEach(function(e){r(e)}):r(e)}};if((0,o.useMountEffect)(function(){g&&M.current&&X(M.current)&&es()}),(0,o.useUpdateEffect)(function(){return eS(),function(){eO()}},[el,es,b.target]),(0,o.useUpdateEffect)(function(){if(g){var e=eo(M.current),t=et(M.current,"classname");e!==O&&w(e),t!==E&&k(t),ei(e),Z(),G()}else w(b.position||"right"),k(""),M.current=null,L.current=null,F.current=!0;return function(){$(),Y()}},[g]),(0,o.useUpdateEffect)(function(){var e=eo(M.current);g&&"mouse"!==e&&eh("updateDelay",function(){ea(M.current,function(){eu(M.current)})})},[b.content]),(0,o.useUnmountEffect)(function(){es(),i.ZIndexUtils.clear(R.current)}),t.useImperativeHandle(s,function(){return{props:b,updateTargetEvents:ex,loadTargetEvents:eS,unloadTargetEvents:eO,show:el,hide:es,getElement:function(){return R.current},getTarget:function(){return M.current}}}),g){var ej,eE,ek,eP,eI,eN=(ej=M.current,eE=!(b.content||et(ej,"tooltip")),ek=y({id:b.id,className:(0,i.classNames)(b.className,U("root",{positionState:O,classNameState:E})),style:b.style,role:"tooltip","aria-hidden":g,onMouseEnter:function(e){return ep()},onMouseLeave:function(e){return ed(e)}},f.getOtherProps(b),C("root")),eP=y({className:U("arrow"),style:K("arrow",function(e){for(var t=1;t<arguments.length;t++){var r=null!=arguments[t]?arguments[t]:{};t%2?m(Object(r),!0).forEach(function(t){u(e,t,r[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(r)):m(Object(r)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(r,t))})}return e}({},T))},C("arrow")),eI=y({className:U("text")},C("text")),t.createElement("div",l({ref:R},ek),t.createElement("div",eP),t.createElement("div",l({ref:B},eI),eE&&b.children)));return t.createElement(a.Portal,{element:eN,appendTo:b.appendTo,visible:!0})}return null}));y.displayName="Tooltip",e.s(["Tooltip",0,y])},83128,e=>{"use strict";var t=e.i(73193);function r(e,t){(null==t||t>e.length)&&(t=e.length);for(var r=0,n=Array(t);r<t;r++)n[r]=e[r];return n}var n={DEFAULT_MASKS:{pint:/[\d]/,int:/[\d\-]/,pnum:/[\d\.]/,money:/[\d\.\s,]/,num:/[\d\-\.]/,hex:/[0-9a-f]/i,email:/[a-z0-9_\.\-@]/i,alpha:/[a-z_]/i,alphanum:/[a-z0-9_]/i},getRegex:function(e){return n.DEFAULT_MASKS[e]?n.DEFAULT_MASKS[e]:e},onBeforeInput:function(e,r,n){!n&&t.DomHandler.isAndroid()&&this.validateKey(e,e.data,r)},onKeyPress:function(e,r,n){n||t.DomHandler.isAndroid()||e.ctrlKey||e.altKey||e.metaKey||this.validateKey(e,e.key,r)},onPaste:function(e,t,n){if(!n){var o,a=this.getRegex(t);((function(e){if(Array.isArray(e))return r(e)})(o=e.clipboardData.getData("text"))||function(e){if("u">typeof Symbol&&null!=e[Symbol.iterator]||null!=e["@@iterator"])return Array.from(e)}(o)||function(e){if(e){if("string"==typeof e)return r(e,void 0);var t=({}).toString.call(e).slice(8,-1);return"Object"===t&&e.constructor&&(t=e.constructor.name),"Map"===t||"Set"===t?Array.from(e):"Arguments"===t||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t)?r(e,void 0):void 0}}(o)||function(){throw TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()).forEach(function(t){if(!a.test(t))return e.preventDefault(),!1})}},validateKey:function(e,t,r){null==t||t.length<=2&&(this.getRegex(r).test(t)||e.preventDefault())},validate:function(e,t){var r=e.target.value,n=!0,o=this.getRegex(t);return r&&!o.test(r)&&(n=!1),n}};e.s(["KeyFilter",0,n])},44080,e=>{"use strict";var t=e.i(71645),r=e.i(48264),n=e.i(43456),o=e.i(29168),a=e.i(83128),i=e.i(40623),l=e.i(73193);function s(){return(s=Object.assign.bind()).apply(null,arguments)}function u(e){return(u="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(e)}var c=n.ComponentBase.extend({defaultProps:{__TYPE:"InputText",__parentMetadata:null,children:void 0,className:null,invalid:!1,variant:null,keyfilter:null,onBeforeInput:null,onInput:null,onKeyDown:null,onPaste:null,tooltip:null,tooltipOptions:null,validateOnly:!1,iconPosition:null},css:{classes:{root:function(e){var t=e.props,r=e.isFilled,n=e.context;return(0,l.classNames)("p-inputtext p-component",{"p-disabled":t.disabled,"p-filled":r,"p-invalid":t.invalid,"p-variant-filled":t.variant?"filled"===t.variant:n&&"filled"===n.inputStyle})}}}});function p(e,t){var r=Object.keys(e);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(e);t&&(n=n.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),r.push.apply(r,n)}return r}function d(e){for(var t=1;t<arguments.length;t++){var r=null!=arguments[t]?arguments[t]:{};t%2?p(Object(r),!0).forEach(function(t){!function(e,t,r){var n;(n=function(e,t){if("object"!=u(e)||!e)return e;var r=e[Symbol.toPrimitive];if(void 0!==r){var n=r.call(e,t||"default");if("object"!=u(n))return n;throw TypeError("@@toPrimitive must return a primitive value.")}return("string"===t?String:Number)(e)}(t,"string"),(t="symbol"==u(n)?n:n+"")in e)?Object.defineProperty(e,t,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[t]=r}(e,t,r[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(r)):p(Object(r)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(r,t))})}return e}var f=t.memo(t.forwardRef(function(e,u){var p=(0,o.useMergeProps)(),f=t.useContext(r.PrimeReactContext),m=c.getProps(e,f),y=c.setMetaData(d(d({props:m},m.__parentMetadata),{},{context:{disabled:m.disabled,iconPosition:m.iconPosition}})),h=y.ptm,b=y.cx,v=y.isUnstyled;(0,n.useHandleStyle)(c.css.styles,v,{name:"inputtext",styled:!0});var g=t.useRef(u);t.useEffect(function(){l.ObjectUtils.combinedRefs(g,u)},[g,u]);var x=t.useMemo(function(){return l.ObjectUtils.isNotEmpty(m.value)||l.ObjectUtils.isNotEmpty(m.defaultValue)},[m.value,m.defaultValue]),S=l.ObjectUtils.isNotEmpty(m.tooltip);t.useEffect(function(){var e;x||null!=(e=g.current)&&e.value?l.DomHandler.addClass(g.current,"p-filled"):l.DomHandler.removeClass(g.current,"p-filled")},[m.disabled,x]);var O=p({className:(0,l.classNames)(m.className,b("root",{context:f,isFilled:x})),autoComplete:m.autoComplete,onBeforeInput:function(e){m.onBeforeInput&&m.onBeforeInput(e),m.keyfilter&&a.KeyFilter.onBeforeInput(e,m.keyfilter,m.validateOnly)},onInput:function(e){var t=e.target,r=!0;m.keyfilter&&m.validateOnly&&(r=a.KeyFilter.validate(e,m.keyfilter)),m.onInput&&m.onInput(e,r),l.ObjectUtils.isNotEmpty(t.value)?l.DomHandler.addClass(t,"p-filled"):l.DomHandler.removeClass(t,"p-filled")},onKeyDown:function(e){m.onKeyDown&&m.onKeyDown(e),m.keyfilter&&a.KeyFilter.onKeyPress(e,m.keyfilter,m.validateOnly)},onPaste:function(e){m.onPaste&&m.onPaste(e),m.keyfilter&&a.KeyFilter.onPaste(e,m.keyfilter,m.validateOnly)}},c.getOtherProps(m),h("root"));return t.createElement(t.Fragment,null,t.createElement("input",s({ref:g},O)),S&&t.createElement(i.Tooltip,s({target:g,content:m.tooltip,pt:h("tooltip")},m.tooltipOptions)))}));f.displayName="InputText",e.s(["InputText",0,f])},56420,e=>{"use strict";var t=e.i(71645);let r=(...e)=>e.filter((e,t,r)=>!!e&&""!==e.trim()&&r.indexOf(e)===t).join(" ").trim(),n=e=>{let t=e.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,t,r)=>r?r.toUpperCase():t.toLowerCase());return t.charAt(0).toUpperCase()+t.slice(1)};var o={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};let a=(0,t.createContext)({}),i=(0,t.forwardRef)(({color:e,size:n,strokeWidth:i,absoluteStrokeWidth:l,className:s="",children:u,iconNode:c,...p},d)=>{let{size:f=24,strokeWidth:m=2,absoluteStrokeWidth:y=!1,color:h="currentColor",className:b=""}=(0,t.useContext)(a)??{},v=l??y?24*Number(i??m)/Number(n??f):i??m;return(0,t.createElement)("svg",{ref:d,...o,width:n??f??o.width,height:n??f??o.height,stroke:e??h,strokeWidth:v,className:r("lucide",b,s),...!u&&!(e=>{for(let t in e)if(t.startsWith("aria-")||"role"===t||"title"===t)return!0;return!1})(p)&&{"aria-hidden":"true"},...p},[...c.map(([e,r])=>(0,t.createElement)(e,r)),...Array.isArray(u)?u:[u]])});e.s(["default",0,(e,o)=>{let a=(0,t.forwardRef)(({className:a,...l},s)=>(0,t.createElement)(i,{ref:s,iconNode:o,className:r(`lucide-${n(e).replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()}`,`lucide-${e}`,a),...l}));return a.displayName=n(e),a}],56420)},18566,(e,t,r)=>{t.exports=e.r(76562)},38036,e=>{"use strict";var t=e.i(54858);function r(){try{return JSON.parse(localStorage.getItem("auth")||"null")}catch{return null}}function n(){try{return JSON.parse(localStorage.getItem("user")||"null")}catch{return null}}async function o(e){let r=await t.api.get("/Authentication/user",{headers:{Authorization:`Bearer ${e.access_token||""}`}}),n={role:{permission:[]},...r.data?.data};return localStorage.setItem("user",JSON.stringify(n)),localStorage.setItem("auth",JSON.stringify(e)),e.expires_at&&localStorage.setItem("auth.expires_at",e.expires_at),e.access_token&&localStorage.setItem("auth.access_token",e.access_token),e.refresh_token&&localStorage.setItem("auth.refresh",e.refresh_token),n}let a="impersonator_stash";async function i(e){let t=r(),i=n();return t?.access_token&&i&&localStorage.setItem(a,JSON.stringify({auth:t,user:i})),o(e)}function l(){try{return JSON.parse(localStorage.getItem(a)||"null")}catch{return null}}e.s(["deriveRoles",0,function(e){let t=String(e?.role?.role_name||e?.role_name||"").toLowerCase(),r=String(e?.role_bdb||e?.requested_role_bdb||"").toLowerCase(),n="superadmin"===r||t.includes("super"),o="admin_binops"===r||!n&&("admin"===t||t.includes("binops"));return{isSuperadmin:n,isAdminBinops:o,canManageUsers:n||o,canUseBroadcaster:n||o,label:r||t||"viewer"}},"fetchAndStoreUser",0,o,"getAuth",0,r,"getImpersonatorStash",0,l,"getUser",0,n,"logout",0,function(){try{let _tok=localStorage.getItem("auth.access_token")||(JSON.parse(localStorage.getItem("auth")||"null")?.access_token)||"";if(_tok&&typeof fetch==="function"){fetch("/api/Authentication/logout",{method:"GET",headers:{Authorization:"Bearer "+_tok},keepalive:!0}).catch(()=>{})}}catch(_e){}try{window.bdbClearAllCache&&window.bdbClearAllCache()}catch(_e){}try{if(window.caches)caches.keys().then(k=>Promise.all(k.map(n=>caches.delete(n))))}catch(_e){}try{if(navigator.serviceWorker)navigator.serviceWorker.getRegistrations().then(r=>r.forEach(reg=>reg.unregister()))}catch(_e){}try{sessionStorage.clear()}catch(_e){}try{["auth.access_token","auth","user","auth.expires_at","auth.refresh","impersonator_stash","bdb.auth.last_activity"].forEach(k=>localStorage.removeItem(k));localStorage.setItem("bdb.auth.logout_broadcast",String(Date.now()));localStorage.clear()}catch(_e){}try{if(typeof BroadcastChannel!=="undefined"){let bc=new BroadcastChannel("bdb_auth_channel");bc.postMessage({type:"LOGOUT",ts:Date.now()});bc.close()}}catch(_e){}try{if(window.indexedDB){indexedDB.deleteDatabase("bdb_offline_db");indexedDB.deleteDatabase("keyval-store")}}catch(_e){}},"startImpersonation",0,i,"stopImpersonation",0,function(){let e=l();return!!e?.auth?.access_token&&(localStorage.setItem("user",JSON.stringify(e.user)),localStorage.setItem("auth",JSON.stringify(e.auth)),e.auth.expires_at&&localStorage.setItem("auth.expires_at",String(e.auth.expires_at)),e.auth.access_token&&localStorage.setItem("auth.access_token",String(e.auth.access_token)),e.auth.refresh_token&&localStorage.setItem("auth.refresh",String(e.auth.refresh_token)),localStorage.removeItem(a),!0)}])},96315,e=>{"use strict";let t=(0,e.i(56420).default)("mail",[["path",{d:"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",key:"132q7q"}],["rect",{x:"2",y:"4",width:"20",height:"16",rx:"2",key:"izxlao"}]]);e.s(["Mail",0,t],96315)},75387,e=>{"use strict";let t=(0,e.i(56420).default)("phone",[["path",{d:"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384",key:"9njp5v"}]]);e.s(["Phone",0,t],75387)},45868,e=>{"use strict";e.s(["APP_VERSION",0,"1.1.0"])},24439,e=>{"use strict";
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
}])},49514,e=>{"use strict";var t=e.i(71645),r=e.i(48264),n=e.i(43456),o=e.i(29168),a=e.i(44080),i=e.i(73193);function l(){return(l=Object.assign.bind()).apply(null,arguments)}function s(e,t){(null==t||t>e.length)&&(t=e.length);for(var r=0,n=Array(t);r<t;r++)n[r]=e[r];return n}function u(e,t){if(e){if("string"==typeof e)return s(e,t);var r=({}).toString.call(e).slice(8,-1);return"Object"===r&&e.constructor&&(r=e.constructor.name),"Map"===r||"Set"===r?Array.from(e):"Arguments"===r||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r)?s(e,t):void 0}}function c(e){return function(e){if(Array.isArray(e))return s(e)}(e)||function(e){if("u">typeof Symbol&&null!=e[Symbol.iterator]||null!=e["@@iterator"])return Array.from(e)}(e)||u(e)||function(){throw TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()}function p(e){return(p="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(e)}var d=n.ComponentBase.extend({defaultProps:{__TYPE:"InputOtp",__parentMetadata:null,className:null,modelValue:!1,invalid:!1,disabled:!1,readOnly:!1,variant:null,tabIndex:null,length:4,mask:!1,integerOnly:!1},css:{classes:{root:"p-inputotp p-component",input:"p-inputotp-input"}}});function f(e,t){var r=Object.keys(e);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(e);t&&(n=n.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),r.push.apply(r,n)}return r}function m(e){for(var t=1;t<arguments.length;t++){var r=null!=arguments[t]?arguments[t]:{};t%2?f(Object(r),!0).forEach(function(t){!function(e,t,r){var n;(n=function(e,t){if("object"!=p(e)||!e)return e;var r=e[Symbol.toPrimitive];if(void 0!==r){var n=r.call(e,t||"default");if("object"!=p(n))return n;throw TypeError("@@toPrimitive must return a primitive value.")}return("string"===t?String:Number)(e)}(t,"string"),(t="symbol"==p(n)?n:n+"")in e)?Object.defineProperty(e,t,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[t]=r}(e,t,r[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(r)):f(Object(r)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(r,t))})}return e}var y=t.default.memo(t.default.forwardRef(function(e,s){var p,f,y,h=(0,t.useRef)(s),b=(0,o.useMergeProps)(),v=(0,t.useContext)(r.PrimeReactContext),g=d.getProps(e,v),x=d.setMetaData(m(m({props:g},g.__parentMetadata),{},{context:{disabled:g.disabled}})),S=x.ptm,O=x.cx,w=x.isUnstyled;(0,n.useHandleStyle)(d.css.styles,w,{name:"inputotp"});var j=g.value?null==(f=g.value)||null==(f=f.toString())||null==(y=f.split)?void 0:y.call(f,""):Array(g.length),E=function(e){if(Array.isArray(e))return e}(p=(0,t.useState)(j))||function(e){var t=null==e?null:"u">typeof Symbol&&e[Symbol.iterator]||e["@@iterator"];if(null!=t){var r,n,o,a,i=[],l=!0,s=!1;try{o=(t=t.call(e)).next,!1;for(;!(l=(r=o.call(t)).done)&&(i.push(r.value),2!==i.length);l=!0);}catch(e){s=!0,n=e}finally{try{if(!l&&null!=t.return&&(a=t.return(),Object(a)!==a))return}finally{if(s)throw n}}return i}}(p)||u(p,2)||function(){throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}(),k=E[0],P=E[1],I=function(e){var t=e.nextElementSibling;if(t)return"INPUT"===t.nodeName?t:I(t)},N=function(e){var t=e.previousElementSibling;if(t)return"INPUT"===t.nodeName?t:N(t)},A=function(e){var t=I(e.target);t&&(t.focus(),t.select())},D=function(e){var t=N(e.target);t&&(t.focus(),t.select())},T=function(e,t){var r;null==g||null==(r=g.onChange)||r.call(g,{originalEvent:e,value:t.join("")})},_=function(e,t){var r=e.target.value,n=c(k);n[t]=r,P(n=(n=n.join(""))?n.split(""):Array(g.length)),T(e,n)},C=function(e,t){g.disabled||g.readOnly||"insertFromPaste"!==e.nativeEvent.inputType&&(_(e,t),"deleteContentBackward"===e.nativeEvent.inputType?D(e):"insertText"===e.nativeEvent.inputType&&A(e))},U=function(e){if(!g.disabled&&!g.readOnly){var raw=e.clipboardData.getData("text")||"";var t=g.integerOnly?raw.trim().replace(/\D/g,""):raw.trim();if(t.length){e.preventDefault();var r=t.substring(0,g.length);if(!g.integerOnly||!isNaN(r)){var n=r.split("");P(n),T(e,n)}}}},K=function(e){var t;e.target.select(),null==g||null==(t=g.focus)||t.call(g,e)},H=function(e){var t;null==g||null==(t=g.blur)||t.call(g,e)},R=function(e){if(!g.disabled&&!g.readOnly&&!e.altKey&&!e.ctrlKey&&!e.metaKey)switch(e.code){case"ArrowLeft":D(e),e.preventDefault();break;case"ArrowRight":A(e),e.preventDefault();break;case"Delete":e.preventDefault();var t,r=Number(e.target.id);Number.isNaN(r)||B(k,g.length)||(_(m(m({},e),{},{target:m(m({},e.target),{},{value:""})}),r),A(e));break;case"Backspace":(null==(t=e.target)||null==(t=t.value)?void 0:t.length)===0&&(D(e),e.preventDefault());break;case"ArrowUp":case"ArrowDown":e.preventDefault();break;case"Tab":case"NumpadEnter":case"Enter":break;default:var n=e.target,o=n.selectionStart!==n.selectionEnd,a=k.join("").length>=g.length;(!g.integerOnly||/^[0-9]$/.test(e.key))&&(!a||"Delete"===e.code||o)||e.preventDefault()}},B=function(e,t){return e.length===t&&e.every(function(e){return""===e||null==e})};(0,o.useUpdateEffect)(function(){var e,t;P(g.value?null==(e=g.value)||null==(e=e.toString())||null==(t=e.split)?void 0:t.call(e,""):Array(g.length))},[g.value]);var M=function(e){if(e<=0)return[];var n=g.length-e,o={onInput:function(e){return C(e,n)},onKeyDown:R,onFocus:K,onBlur:H,onPaste:U},s={value:k[n]||"",type:null!=g&&g.mask?"password":"text",variant:null==g?void 0:g.variant,readOnly:null==g?void 0:g.readOnly,disabled:null==g?void 0:g.disabled,tabIndex:null==g?void 0:g.tabIndex,autoFocus:(null==g?void 0:g.autoFocus)&&0===n,"aria-label":(0,r.ariaLabel)("otpLabel",{0:n+1}),"data-index":n,className:O("input"),autoComplete:"one-time-code",pattern:null!=g&&g.integerOnly?"[0-9]*":void 0,style:{fontFamily:"monospace",letterSpacing:"0.08em",fontWeight:700,textAlign:"center"}};return[null!=g&&g.inputTemplate?i.ObjectUtils.getJSXElement(null==g?void 0:g.inputTemplate,{events:o,props:s}):t.default.createElement(a.InputText,l({},s,o,{invalid:null==g?void 0:g.invalid,unstyled:null==g?void 0:g.unstyled,pt:S("input"),inputMode:null!=g&&g.integerOnly?"numeric":"text",key:n}))].concat(c(M(e-1))).map(function(e,r){return t.default.createElement(t.default.Fragment,{key:r},e)})},L=b({className:(0,i.classNames)(g.className,O("root")),ref:h,style:null==g?void 0:g.style},S("root"));return t.default.createElement("div",L,M(g.length))}));y.displayName="InputOtp",e.s(["InputOtp",0,y])},43878,e=>{
"use strict";
var t=e.i(43476),r=e.i(71645),n=e.i(18566),o=e.i(49514),a=e.i(54858),i=e.i(38036),l=e.i(24439);
function s(e){
  if(!e||e==="Internal server error"||e==="Success")return"Kode OTP salah. Periksa kembali 6 digit kode dari kotak masuk / folder spam email Anda.";
  let t=String(e).toLowerCase();
  return t.includes("expired")||t.includes("kedaluwarsa")?'Kode OTP sudah kedaluwarsa. Klik "Kirim Ulang Kode" untuk meminta kode baru.':t.includes("invalid")||t.includes("salah")||t.includes("sesuai")?"Kode OTP salah. Periksa kembali kode terbaru dari email Anda.":e;
}
e.s(["default",0,function(){
  let e=(0,n.useRouter)(),
      [u,c]=(0,r.useState)(null),
      [p,d]=(0,r.useState)(""),
      [f,m]=(0,r.useState)(""),
      [y,h]=(0,r.useState)(""),
      [b,v]=(0,r.useState)(!1),
      [g,x]=(0,r.useState)(!1),
      [cd,setCd]=(0,r.useState)(45),
      errRef=(0,r.useRef)(null);
  (0,r.useEffect)(()=>{
    if(cd<=0)return;
    let iv=setInterval(()=>setCd(val=>Math.max(0,val-1)),1000);
    return()=>clearInterval(iv);
  },[cd>0]);
  (0,r.useEffect)(()=>{
    if(f&&errRef.current){try{errRef.current.focus();}catch(_e){}}
  },[f]);
  async function S(){
    if(!u)return;
    let clean=String(p||"").replace(/\D/g,"");
    if(clean.length<6)return void m("Masukkan 6 digit kode OTP dari email Anda.");
    v(!0);m("");h("");
    try{
      let res=await a.api.post("/Authentication/verify-login-otp",{otp_id:u.otp_id,otp_token:clean});
      let data=res.data?.data;
      if(res.data?.status===1&&data?.access_token){
        localStorage.setItem("auth",JSON.stringify(data));
        try{await (0,i.fetchAndStoreUser)(data);}catch(_e){}
        sessionStorage.removeItem("bdb_login_otp");
        e.replace("/cms/dashboard/main");
        return;
      }
      let errs=res.data?.errors;
      m(s(errs&&Object.values(errs)[0]?.[0]||res.data?.message));
    }catch(err){
      let errs=err.response?.data?.errors;
      m(s(errs&&Object.values(errs)[0]?.[0]||err.response?.data?.message));
    }finally{v(!1);}
  }
  async function O(targetChoice){
    if(!u||g)return;
    x(!0);m("");h("");
    try{
      let payload={otp_id:u.otp_id};
      if(targetChoice)payload.target_email=targetChoice;
      let res=await a.api.post("/Authentication/resend-login-otp",payload);
      let data=res.data?.data;
      if(res.data?.status===1&&data?.otp_id){
        let nextState={
          ...u,
          otp_id:data.otp_id,
          email:data.otp_email_masked||data.otp_email||u.email,
          email_polri_masked:data.email_polri_masked||u.email_polri_masked||null,
          email_sekunder_masked:data.email_sekunder_masked||u.email_sekunder_masked||null,
          expired_at:data.expired_at||null
        };
        sessionStorage.setItem("bdb_login_otp",JSON.stringify(nextState));
        c(nextState);d("");
        setCd(Number(data.cooldown_seconds||60));
        h("Kode OTP baru berhasil dikirim ke "+(nextState.email||"email Anda")+".");
        return;
      }
      let errs=res.data?.errors;
      m(errs&&Object.values(errs)[0]?.[0]||res.data?.message||"Gagal mengirim ulang kode OTP.");
    }catch(err){
      let errs=err.response?.data?.errors;
      m(errs&&Object.values(errs)[0]?.[0]||err.response?.data?.message||"Gagal mengirim ulang kode OTP.");
    }finally{x(!1);}
  }
  (0,r.useEffect)(()=>{
    let t=sessionStorage.getItem("bdb_login_otp");
    if(!t)return void e.replace("/login");
    let parsed=JSON.parse(t);
    c(parsed);
    if(parsed?.cooldown_seconds)setCd(Math.min(60,Number(parsed.cooldown_seconds)));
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
          (0,t.jsx)("rect",{width:20,height:16,x:2,y:4,rx:2}),
          (0,t.jsx)("path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"})
        ]})}),
        (0,t.jsx)("span",{
          className:u?.from_step?"cas-2fa-step-pill is-done":"cas-2fa-step-pill",
          children:u?.from_step==="totp"?"✓ Authenticator Terverifikasi · Langkah 2/2: OTP Email":u?.from_step==="pin"?"✓ PIN Terverifikasi · Langkah 2/2: OTP Email":"Verifikasi 2FA · OTP Email"
        }),
        (0,t.jsx)("h1",{children:"Verifikasi Email OTP"}),
        (0,t.jsx)("p",{children:"Masukkan 6 digit kode yang baru dikirim ke email Anda."})
      ]}),
      (0,t.jsxs)("div",{className:"bdb-account-card",children:[
        u?.email&&(0,t.jsx)("div",{style:{textAlign:"center"},children:(0,t.jsxs)("span",{className:"cas-2fa-identity",children:[
          (0,t.jsx)("span",{style:{width:7,height:7,borderRadius:"50%",background:"#16a34a",flexShrink:0}}),
          u.email
        ]})}),
        (0,t.jsx)("div",{className:"bdb-field",style:{display:"flex",justifyContent:"center"},onKeyDown:ev=>{if("Enter"===ev.key&&p.length>=6&&!b){ev.preventDefault();S();}},children:
          (0,t.jsx)(o.InputOtp,{value:p,onChange:ev=>{d(String(ev.value??"").replace(/\D/g,"").slice(0,6));m("");},length:6,integerOnly:!0,autoFocus:!0,className:f?"cas-otp-shake":""})
        }),
        f&&(0,t.jsx)("div",{ref:errRef,tabIndex:-1,role:"alert","aria-live":"assertive",className:"cas-2fa-alert",children:f}),
        y&&!f&&(0,t.jsx)("div",{role:"status",className:"cas-2fa-success",children:y}),
        (0,t.jsx)("button",{type:"button",className:"bdb-primary-button",onClick:S,disabled:b||p.length<6,style:{marginTop:"1rem"},children:b?"Memverifikasi…":"Verifikasi & Masuk"}),
        (0,t.jsxs)("div",{className:"bdb-auth-footer",children:[
          (0,t.jsx)("span",{children:"Tidak menerima kode?"}),
          (0,t.jsx)("button",{type:"button",onClick:()=>O(),disabled:g||cd>0,children:g?"Mengirim…":cd>0?"Kirim Ulang ("+cd+" dtk)":"Kirim Ulang Kode"})
        ]}),
        u?.email_polri_masked&&u?.email_sekunder_masked&&(0,t.jsxs)("div",{className:"cas-2fa-email-switch",children:[
          (0,t.jsx)("div",{className:"cas-2fa-email-switch-label",children:"Atau kirim OTP ke email terdaftar lainnya:"}),
          (0,t.jsxs)("div",{className:"cas-2fa-email-btns",children:[
            (0,t.jsx)("button",{type:"button",className:"cas-2fa-switch-btn",disabled:g,onClick:()=>O("dinas"),title:u.email_polri_masked,children:"Dinas: "+u.email_polri_masked}),
            (0,t.jsx)("button",{type:"button",className:"cas-2fa-switch-btn",disabled:g,onClick:()=>O("sekunder"),title:u.email_sekunder_masked,children:"Google/Alt: "+u.email_sekunder_masked})
          ]})
        ]}),
        u?.from_step&&(0,t.jsx)("p",{className:"cas-2fa-tip",children:"Akun Anda mengaktifkan 2 lapisan 2FA. Untuk login cukup 1 metode saja, atur di Sharese → Keamanan setelah masuk."}),
        (0,t.jsx)("div",{className:"bdb-auth-footer",children:(0,t.jsx)("button",{type:"button",onClick:()=>{sessionStorage.removeItem("bdb_login_otp");e.replace("/login");},children:"Kembali ke login"})})
      ]}),
      (0,t.jsx)(l.default,{})
    ]})
  ]});
}])}]);