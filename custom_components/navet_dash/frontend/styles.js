export const STYLES = `
:host{display:block;height:100vh;height:100dvh;position:relative;overflow:hidden;color:var(--nd-text);font-family:var(--nd-font);background:var(--nd-bg)}
*{box-sizing:border-box}
.bg,.scenery,.sprites,canvas{position:absolute;inset:0;pointer-events:none}.bg{background:var(--nd-page)}.scenery{background-size:cover;background-position:center}.sprites{overflow:hidden}.sprites img{position:absolute;height:auto}
.app{position:absolute;inset:0;display:flex;flex-direction:column}
header{display:flex;gap:8px;align-items:center;padding:calc(8px + var(--safe-area-inset-top,0px)) 12px 8px;background:var(--nd-surface);border-bottom:var(--nd-bw) solid var(--nd-border)}
.tabs{display:flex;gap:6px;overflow-x:auto;flex:1;min-width:0;scrollbar-width:none}.tabs button{flex:none}
@media(max-width:700px){header{flex-wrap:wrap;justify-content:flex-end}.tabs{order:1;flex-basis:100%}header>.btn:first-child{margin-right:auto}}
button,input,select,textarea{font:inherit;color:inherit}
button{cursor:pointer}
button:focus-visible,.card:focus-visible{outline:3px solid var(--nd-accent2);outline-offset:2px}
.btn,.tabs button,.chip{display:inline-flex;gap:6px;align-items:center;justify-content:center;min-height:38px;min-width:40px;padding:6px 12px;border:var(--nd-bw) solid var(--nd-border);border-radius:var(--nd-radius);background:var(--nd-surface);white-space:nowrap}
.btn.on,.tabs button.on,.chip.on,.btn.primary{background:var(--nd-accent);color:var(--nd-on-accent)}
main{flex:1;overflow:auto;padding:14px 14px calc(40px + var(--safe-area-inset-bottom,0px))}
.toolbar,.row,.chips{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.row{justify-content:center;margin-top:10px}.toolbar{margin-bottom:14px}.toolbar:empty{display:none}
input[type=text],input[type=password],input[type=search],input[type=number],input[type=url],select,textarea{background:var(--nd-surface);color:var(--nd-text);border:max(1px,var(--nd-bw)) solid var(--nd-border);border-radius:min(var(--nd-radius),12px);padding:8px 10px;min-height:38px;max-width:100%}
option{background:var(--nd-bg);color:var(--nd-text)}
input[type=range]{width:100%;accent-color:var(--nd-accent);margin-top:10px}
input[type=checkbox]{accent-color:var(--nd-accent);width:18px;height:18px}
.section{margin-bottom:22px}
.section>.shead{display:flex;gap:8px;align-items:center;margin:0 0 10px;flex-wrap:wrap}
h1,h2{font-family:var(--nd-heading);margin:0}
.section h2,.type-heading h2{font-size:1.15em;display:inline-flex;gap:8px;align-items:center;padding:6px 14px;background:var(--nd-surface);border:var(--nd-bw) solid var(--nd-border);border-radius:var(--nd-radius)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(var(--min),calc(50% - 6px)),1fr));gap:12px;grid-auto-flow:row dense}
.w1{grid-column:span 1}.w2{grid-column:span 2}.w3{grid-column:span 3}.w4{grid-column:span 4}.camgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.legend{display:flex;flex-wrap:wrap;gap:4px 12px}.full{grid-column:1/-1}
@media(max-width:560px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.w3,.w4{grid-column:span 2}.type-light,.type-climate,.type-cover,.type-vacuum,.type-alarm{grid-column:span 2}}
.card{position:relative;min-width:0;background:var(--nd-card);border:var(--nd-bw) solid var(--nd-border);border-radius:var(--nd-radius);box-shadow:var(--nd-shadow);padding:12px;overflow:hidden}
.card.active{border-color:var(--nd-accent)}
.card.tappable{cursor:pointer}.card.tappable:active{transform:scale(.97)}
.wrap{position:relative;min-width:0}
.card>.look{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;z-index:0}.card>.body{position:relative;z-index:1}
.dialog .looksample{min-height:120px}.thumb{max-width:120px;max-height:90px;display:block;margin-bottom:6px}
.head{display:flex;gap:10px;align-items:center}.grow{flex:1;min-width:0}
.title{font-weight:700;overflow-wrap:anywhere}.state{color:var(--nd-muted);font-size:.9em}
.mid,.center{text-align:center}.center{display:flex;flex-direction:column;align-items:center;gap:6px}
.badge{display:inline-flex;align-items:center;justify-content:center;flex:none;width:40px;height:40px;border-radius:var(--nd-radius);background:color-mix(in srgb,var(--nd-muted) 18%,transparent);color:var(--nd-muted)}
.card.active .badge{background:var(--nd-accent);color:var(--nd-on-accent)}
.badge.huge{width:68px;height:68px;--mdc-icon-size:38px}
.big{font-family:var(--nd-heading);font-size:2rem;text-align:center;margin:6px 8px;line-height:1.25;overflow-wrap:anywhere}.big small{font-size:.5em;color:var(--nd-muted);margin-left:4px}
.switch{width:56px;height:32px;border-radius:min(var(--nd-radius),16px);border:2px solid var(--nd-border);background:color-mix(in srgb,var(--nd-muted) 30%,transparent);position:relative;flex:none}
.switch i{position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:inherit;background:var(--nd-surface);transition:left .2s}
.switch.on{background:var(--nd-accent)}.switch.on i{left:27px;background:var(--nd-on-accent)}
.swatch{width:28px;height:28px;border-radius:min(var(--nd-radius),50%);border:2px solid var(--nd-border)}
.bar{height:14px;margin-top:12px;border:1px solid var(--nd-border);border-radius:var(--nd-radius);overflow:hidden}.bar i{display:block;height:100%;background:var(--nd-accent)}
.gauge{width:130px;aspect-ratio:1;margin:10px auto 0;border-radius:50%;display:grid;place-items:center;background:radial-gradient(closest-side,var(--nd-surface) 74%,transparent 75%),conic-gradient(from 225deg,var(--nd-accent) var(--p),color-mix(in srgb,var(--nd-muted) 30%,transparent) 0 270deg,transparent 0)}
.gauge .big{font-size:1.4rem}
.chart{width:100%;height:90px;margin-top:8px;display:block}
.art,.cam{width:100%;max-height:240px;object-fit:cover;border-radius:min(var(--nd-radius),14px);margin-top:10px;display:block}
.avatar{width:68px;height:68px;border-radius:50%;object-fit:cover}
.listrow{display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid color-mix(in srgb,var(--nd-muted) 30%,transparent);cursor:pointer}
.day{display:flex;flex-direction:column;align-items:center;min-width:44px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:8px;text-align:center}
.stat{display:flex;flex-direction:column;align-items:center}
.note{white-space:pre-wrap;margin-top:6px}
iframe{width:100%;height:320px;border:0;margin-top:8px;background:#fff;border-radius:min(var(--nd-radius),14px)}
.editing .card,.editing .wrap{outline:2px dashed var(--nd-accent2);outline-offset:2px}
.editing .card>.body,.editing .wrap>.body{pointer-events:none}
.tools{display:flex;gap:4px;justify-content:flex-end;margin-top:8px;flex-wrap:wrap;position:relative;z-index:2}
.tools .btn{min-height:32px;min-width:32px;padding:4px;background:var(--nd-surface)}
.hiddenitem{opacity:.4}
.overlay{position:absolute;inset:0;background:#000a;display:flex;align-items:flex-start;justify-content:center;padding:24px 12px;z-index:10;overflow:auto}
.dialog{width:min(620px,100%);background:var(--nd-bg);border:var(--nd-bw) solid var(--nd-border);border-radius:var(--nd-radius);box-shadow:var(--nd-shadow);padding:16px;display:flex;flex-direction:column;gap:12px}
.dialog label{display:flex;flex-direction:column;gap:4px}.dialog label.check{flex-direction:row;align-items:center;gap:8px}
.dialog textarea{min-height:130px;width:100%;resize:vertical}
.picklist{max-height:220px;overflow:auto;border:1px solid var(--nd-border);padding:6px;display:flex;flex-direction:column;gap:4px}
.themes{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.swatchcard{padding:10px;text-align:left;border:3px solid;border-radius:12px;min-height:84px}
.swatchcard.on{outline:4px solid var(--nd-accent2)}
.dots{display:flex;gap:5px;margin-top:8px}.dots i{width:16px;height:16px;border-radius:50%;border:1px solid #0004}
.preview .full{flex-basis:100%}
.pictures,.object{display:flex;flex-direction:column;gap:8px}.object{border-top:1px solid var(--nd-border);padding-top:8px}.object img{align-self:flex-start}
.preview{position:absolute;left:0;right:0;bottom:0;z-index:9;background:linear-gradient(var(--nd-surface),var(--nd-surface)),var(--nd-bg);border-top:var(--nd-bw) solid var(--nd-border);padding:10px calc(10px) calc(10px + var(--safe-area-inset-bottom,0px));display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.preview input{flex:1;min-width:180px}
.error{color:#ff5c5c}

/* storlekar */
.app{font-size:calc(1em * var(--nd-fs))}
.grid{gap:var(--nd-gap)}.card{padding:var(--nd-pad)}.section{margin-bottom:calc(var(--nd-gap) + 10px)}
.btn,.tabs button,.chip{min-height:calc(38px * var(--nd-cs));min-width:calc(40px * var(--nd-cs))}
.swatch{width:calc(28px * var(--nd-cs));height:calc(28px * var(--nd-cs))}
.badge{width:calc(40px * var(--nd-is));height:calc(40px * var(--nd-is));--mdc-icon-size:calc(24px * var(--nd-is))}
.badge.huge{width:calc(68px * var(--nd-is));height:calc(68px * var(--nd-is));--mdc-icon-size:calc(38px * var(--nd-is))}
.switch{width:calc(56px * var(--nd-cs));height:calc(32px * var(--nd-cs))}
.switch i{width:calc(32px * var(--nd-cs) - 10px);height:calc(32px * var(--nd-cs) - 10px)}
.switch.on i{left:calc(24px * var(--nd-cs) + 3px)}
.card{backdrop-filter:blur(var(--nd-blur))}
/* övergångar */
.card,.btn,.tabs button,.chip,.badge,.switch,.switch i,.swatch,.bar i{transition:all var(--nd-dur) var(--nd-ease)}
/* kortformer */
:host([data-cardshape="cut"]) .card{border-radius:0;clip-path:polygon(16px 0,100% 0,100% calc(100% - 16px),calc(100% - 16px) 100%,0 100%,0 16px)}
:host([data-cardshape="notch"]) .card{border-radius:0;clip-path:polygon(10px 0,calc(100% - 10px) 0,calc(100% - 10px) 10px,100% 10px,100% calc(100% - 10px),calc(100% - 10px) calc(100% - 10px),calc(100% - 10px) 100%,10px 100%,10px calc(100% - 10px),0 calc(100% - 10px),0 10px,10px 10px)}
:host([data-cardshape="ticket"]) .card{border-radius:4px;mask:radial-gradient(circle 10px at 0 50%,#0000 98%,#000) 0 0/51% 100% no-repeat,radial-gradient(circle 10px at 100% 50%,#0000 98%,#000) 100% 0/51% 100% no-repeat}
:host([data-cardshape="leaf"]) .card{border-radius:30px 4px 30px 4px}
/* knappformer */
:host([data-buttonshape="square"]) :is(.btn,.tabs button,.chip){border-radius:0}
:host([data-buttonshape="rounded"]) :is(.btn,.tabs button,.chip){border-radius:10px}
:host([data-buttonshape="pill"]) :is(.btn,.tabs button,.chip){border-radius:999px}
:host([data-buttonshape="cut"]) :is(.btn,.tabs button,.chip){border-radius:0;clip-path:polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)}
:host([data-buttonshape="hexagon"]) :is(.btn,.tabs button,.chip){border-radius:0;padding-inline:16px;clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,10px 100%,0 50%)}
:host([data-buttonshape="leaf"]) :is(.btn,.tabs button,.chip){border-radius:16px 3px 16px 3px}
/* knappstilar */
:host([data-buttonstyle="raised"]) :is(.btn,.tabs button,.chip){box-shadow:0 4px 0 color-mix(in srgb,var(--nd-border) 70%,#000)}
:host([data-buttonstyle="outline"]) :is(.btn,.tabs button,.chip):not(.on,.primary){background:transparent;border:2px solid var(--nd-accent)}
:host([data-buttonstyle="glass"]) :is(.btn,.tabs button,.chip):not(.on,.primary){background:color-mix(in srgb,var(--nd-text) 12%,transparent);backdrop-filter:blur(8px)}
:host([data-buttonstyle="neon"]) :is(.btn,.tabs button,.chip){border:2px solid var(--nd-accent);box-shadow:0 0 8px var(--nd-accent),inset 0 0 6px color-mix(in srgb,var(--nd-accent) 50%,transparent)}
/* reglage */
:host([data-switchstyle="square"]) .switch,:host([data-switchstyle="square"]) .switch i{border-radius:0}
:host([data-switchstyle="big"]) .switch{width:calc(72px * var(--nd-cs));height:calc(40px * var(--nd-cs));border-radius:999px}
:host([data-switchstyle="big"]) .switch i{width:calc(40px * var(--nd-cs) - 10px);height:calc(40px * var(--nd-cs) - 10px);border-radius:50%}
:host([data-switchstyle="big"]) .switch.on i{left:calc(32px * var(--nd-cs) + 3px)}
:host([data-switchstyle="thin"]) .switch{height:calc(14px * var(--nd-cs));border-radius:999px;margin-block:9px}
:host([data-switchstyle="thin"]) .switch i{top:calc(7px * var(--nd-cs) - 13px);width:22px;height:22px;border-radius:50%;border:2px solid var(--nd-border)}
:host([data-switchstyle="thin"]) .switch.on i{left:calc(56px * var(--nd-cs) - 25px)}
:host(:not([data-sliderstyle="standard"])) input[type=range]{-webkit-appearance:none;appearance:none;background:transparent;height:calc(30px * var(--nd-cs));--track:10px;--thumb:22px;--fill:color-mix(in srgb,var(--nd-muted) 35%,transparent)}
:host([data-sliderstyle="thick"]) input[type=range]{--track:20px!important;--thumb:28px!important}
:host([data-sliderstyle="thin"]) input[type=range]{--track:3px!important;--thumb:16px!important}
:host([data-sliderstyle="segmented"]) input[type=range]{--track:16px!important;--fill:repeating-linear-gradient(90deg,var(--nd-accent) 0 8px,transparent 8px 12px)!important}
:host([data-sliderstyle="glow"]) input[type=range]{--track:6px!important;--fill:linear-gradient(90deg,var(--nd-accent),var(--nd-accent2))!important}
:host(:not([data-sliderstyle="standard"])) input[type=range]::-webkit-slider-runnable-track{height:var(--track);background:var(--fill);border-radius:var(--nd-radius)}
:host(:not([data-sliderstyle="standard"])) input[type=range]::-moz-range-track{height:var(--track);background:var(--fill);border-radius:var(--nd-radius)}
:host(:not([data-sliderstyle="standard"])) input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:var(--thumb);height:var(--thumb);margin-top:calc((var(--track) - var(--thumb)) / 2);background:var(--nd-accent);border:3px solid var(--nd-surface);border-radius:min(var(--nd-radius),50%);box-shadow:0 0 0 1px var(--nd-accent)}
:host(:not([data-sliderstyle="standard"])) input[type=range]::-moz-range-thumb{width:var(--thumb);height:var(--thumb);background:var(--nd-accent);border:3px solid var(--nd-surface);border-radius:min(var(--nd-radius),50%)}
:host([data-sliderstyle="glow"]) input[type=range]::-webkit-slider-thumb{box-shadow:0 0 12px 3px var(--nd-accent)}
/* ikonformer */
:host([data-iconshape="circle"]) .badge{border-radius:50%}
:host([data-iconshape="square"]) .badge{border-radius:0}
:host([data-iconshape="hexagon"]) .badge{border-radius:0;clip-path:polygon(25% 3%,75% 3%,100% 50%,75% 97%,25% 97%,0 50%)}
:host([data-iconshape="diamond"]) .badge{border-radius:0;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}
:host([data-iconshape="none"]) .badge{background:none;color:var(--nd-muted)}
:host([data-iconshape="none"]) .card.active .badge{color:var(--nd-accent)}
/* hovring och tryck */
@media(hover:hover){
:host([data-hover="lift"]) .card:hover{transform:translateY(-4px);box-shadow:0 10px 24px #0006}
:host([data-hover="grow"]) .card:hover{transform:scale(1.03)}
:host([data-hover="glow"]) .card:hover{box-shadow:0 0 18px var(--nd-accent);border-color:var(--nd-accent)}
:host([data-hover="tilt"]) .card:hover{transform:rotate(-1deg) scale(1.02)}
}
.card.tappable:active{transform:none}
:host([data-press="shrink"]) :is(.card.tappable,.btn,.chip):active{transform:scale(.95)}
:host([data-press="push"]) :is(.card.tappable,.btn,.chip):active{transform:translateY(4px);box-shadow:none}
:host([data-press="pop"]) :is(.card.tappable,.btn,.chip):active{transform:scale(1.08)}
.editing .card:hover{transform:none}
/* aktiva kort */
:host([data-activeanim="pulse"]) .card.active{animation:nd-pulse 2s infinite}
:host([data-activeanim="glow"]) .card.active{animation:nd-glow 2.4s ease-in-out infinite alternate}
:host([data-activeanim="breathe"]) .card.active{animation:nd-breathe 3.5s ease-in-out infinite}
:host([data-activeanim="float"]) .card.active{animation:nd-float 3.5s ease-in-out infinite}
:host([data-activeanim="shimmer"]) .card.active::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(110deg,transparent 40%,color-mix(in srgb,var(--nd-accent) 35%,transparent) 50%,transparent 60%) 0 0/250% 100%;animation:nd-shimmer 3s linear infinite}
@keyframes nd-pulse{0%{box-shadow:0 0 0 0 var(--nd-accent)}70%,100%{box-shadow:0 0 0 9px transparent}}
@keyframes nd-glow{from{box-shadow:0 0 3px var(--nd-accent)}to{box-shadow:0 0 22px var(--nd-accent)}}
@keyframes nd-breathe{50%{transform:scale(1.025)}}
@keyframes nd-float{50%{transform:translateY(-5px)}}
@keyframes nd-shimmer{from{background-position:150% 0}to{background-position:-100% 0}}
/* ikonanimationer */
:host([data-iconanim="smart"]) .type-fan.active .badge ha-icon{animation:nd-spin 1.6s linear infinite}
:host([data-iconanim="smart"]) .type-media.active .badge ha-icon{animation:nd-beat 1s ease-in-out infinite}
:host([data-iconanim="smart"]) .type-light.active .badge{box-shadow:0 0 16px var(--nd-accent)}
:host([data-iconanim="smart"]) .type-vacuum.active .badge ha-icon{animation:nd-wiggle 1s ease-in-out infinite}
:host([data-iconanim="pulse"]) .card.active .badge ha-icon{animation:nd-beat 1.4s ease-in-out infinite}
:host([data-iconanim="bounce"]) .card.active .badge ha-icon{animation:nd-hop 1.2s ease-in-out infinite}
@keyframes nd-spin{to{transform:rotate(360deg)}}
@keyframes nd-beat{50%{transform:scale(1.22)}}
@keyframes nd-wiggle{25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}
@keyframes nd-hop{40%{transform:translateY(-6px)}}
/* när en vy öppnas */
:host([data-enter="fade"]) .entering .card{animation:nd-fade calc(var(--nd-dur) * 2) var(--nd-ease) backwards;animation-delay:calc(var(--i,0) * 35ms)}
:host([data-enter="rise"]) .entering .card{animation:nd-rise calc(var(--nd-dur) * 2) var(--nd-ease) backwards;animation-delay:calc(var(--i,0) * 35ms)}
:host([data-enter="zoom"]) .entering .card{animation:nd-zoom calc(var(--nd-dur) * 2) var(--nd-ease) backwards;animation-delay:calc(var(--i,0) * 35ms)}
:host([data-enter="flip"]) .entering .card{animation:nd-flip calc(var(--nd-dur) * 2.5) var(--nd-ease) backwards;animation-delay:calc(var(--i,0) * 35ms)}
:host([data-enter="bounce"]) .entering .card{animation:nd-bounce calc(var(--nd-dur) * 3) var(--nd-ease) backwards;animation-delay:calc(var(--i,0) * 35ms)}
@keyframes nd-fade{from{opacity:0}}
@keyframes nd-rise{from{opacity:0;transform:translateY(28px)}}
@keyframes nd-zoom{from{opacity:0;transform:scale(.7)}}
@keyframes nd-flip{from{opacity:0;transform:perspective(600px) rotateY(80deg)}}
@keyframes nd-bounce{0%{opacity:0;transform:translateY(-40px)}60%{opacity:1;transform:translateY(8px)}80%{transform:translateY(-4px)}}
/* temaredigeraren ligger vid sidan så att dashboarden syns */
.overlay.side{background:transparent;justify-content:flex-end;padding:0;overflow:hidden}
.overlay.side .dialog{width:min(420px,100%);height:100%;overflow:auto;border-radius:0}
.dialog details{border:1px solid var(--nd-border);padding:8px 10px;border-radius:min(var(--nd-radius),12px)}
.dialog summary{cursor:pointer;font-weight:700}
.dialog details>*:not(summary){margin-top:10px}
  .dialog>*{flex:none}
.dialog textarea[rows]{min-height:170px;font-family:ui-monospace,Consolas,monospace;font-size:13px}
.sample{display:flex;flex-direction:column;gap:6px}
pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:220px;overflow:auto;font-size:12px;margin:0}
@media(max-width:700px){.overlay.side{align-items:flex-end}.overlay.side .dialog{height:62%}}
@media(prefers-reduced-motion:reduce){*,*::after{transition:none!important;animation:none!important}}

[hidden]{display:none!important}
.grip{position:absolute;right:2px;bottom:2px;width:24px;height:24px;cursor:nwse-resize;z-index:3;touch-action:none;background:linear-gradient(135deg,transparent 50%,var(--nd-accent2) 50%);border-radius:0 0 var(--nd-radius) 0;opacity:.85}
.editing .card,.editing .wrap{position:relative}
.kiosk header{display:none}.kiosk.showhead header{display:flex}
.kioskbtn{position:fixed;right:8px;top:8px;z-index:40;opacity:.35;min-width:36px;min-height:36px}.kioskbtn:hover{opacity:1}
.saver{position:fixed;inset:0;z-index:60;display:grid;place-items:center;opacity:0;pointer-events:none;transition:opacity .8s;color:#fff;text-align:center}
.saver.on{opacity:1;pointer-events:auto}
.sclock{transition:transform 3s}.stime{font-size:min(22vw,22vh);font-weight:300;line-height:1}.sdate{font-size:min(5vw,5vh);opacity:.8;margin-top:1vh}
.app.hc{--nd-muted:var(--nd-text);--nd-border:var(--nd-text);--nd-bw:2px}
.app.hc .card,.app.hc .wrap>.body{border:2px solid var(--nd-text)}
.app.hc .btn{border:2px solid var(--nd-text)}
.app.hc .look{display:none}

.fwrap{position:relative;width:100%;overflow:visible;margin:4px 0 20px}
.fstage{position:absolute;left:50%;top:0;transform-origin:50% 0;transform-style:preserve-3d}
.fcell{position:absolute;transform-style:preserve-3d;transform-origin:50% 50%}
.fcell>.card,.fcell>.wrap{position:relative;overflow:hidden}
.fcell>.card{padding:var(--nd-pad)}
.fcell>.card>.body{height:100%}
.fempty{position:absolute;left:30px;top:30px;width:420px}
.editing-cell{cursor:move;touch-action:none;outline:2px dashed var(--nd-accent2);outline-offset:3px}
.editing-cell>.card,.editing-cell>.wrap{outline:none}
.ftools{position:absolute;left:0;bottom:calc(100% + 10px);display:flex;gap:4px;flex-wrap:wrap;z-index:5}
.ftools .btn{min-height:32px;min-width:32px;padding:4px;background:var(--nd-surface)}
.frot{position:absolute;left:50%;top:-30px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--nd-accent2);border:2px solid var(--nd-surface);cursor:grab;z-index:5;touch-action:none}
.frot::after{content:"";position:absolute;left:50%;top:100%;width:2px;height:12px;margin-left:-1px;background:var(--nd-accent2)}
.fgrip{right:-4px;bottom:-4px}
.type-globe,.type-model3d{padding:0!important;overflow:hidden}
.type-globe>.body,.type-model3d>.body{position:static}
.globe{position:absolute;inset:0;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;overflow:hidden}
.globe:active{cursor:grabbing}
.globe-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.globe-nodes{position:absolute;inset:0}
.globe-title{position:absolute;left:12px;top:10px;font-weight:600;opacity:.85;pointer-events:none}
.globe-empty{position:absolute;inset:0;display:grid;place-items:center}
.gnode{position:absolute;left:0;top:0;display:flex;align-items:center;gap:6px;white-space:nowrap;padding:6px 10px;border-radius:999px;background:var(--gbg,var(--nd-surface));color:var(--gtext,var(--nd-text));border:var(--nd-bw) solid var(--gborder,var(--nd-border));font:inherit;font-size:12px;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.25);will-change:transform}
.gnode.on{border-color:var(--gaccent,var(--nd-accent));box-shadow:0 0 14px color-mix(in srgb,var(--gaccent,var(--nd-accent)) 55%,transparent)}
.gnode .icon,.gnode svg,.gnode ha-icon{color:var(--gaccent,currentColor)}
.gname{max-width:7em;overflow:hidden;text-overflow:ellipsis}
.gstate{color:var(--nd-muted);font-size:11px;max-width:5em;overflow:hidden;text-overflow:ellipsis}
@media(prefers-reduced-motion:reduce){.globe{cursor:default}}
`;
