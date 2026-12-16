// All of Murray's Game styling, kept as one tagged template so the single
// UI component stays self-contained. Imported by App.jsx into a <style> tag.
export const CSS = `
.fb-root{
  --paper:#E7EAED; --panel:#FBFCFD; --slip:#FFFFFF; --ink:#14181D; --muted:#5C636C; --line:#D6DBE0;
  --green:#1AA67E; --amber:#E8920A; --red:#E0322B; --paper0:rgba(231,234,237,0); --shadow:#14181D;
  /* a cool, neutral paper desk, lit unevenly - pages sit on top of it */
  min-height:100vh;min-height:100dvh;color:var(--ink);touch-action:manipulation;-webkit-tap-highlight-color:transparent;
  background-color:var(--paper);
  --track:rgba(20,26,34,.12);
  --glow1:rgba(255,255,255,.6); --glow2:rgba(247,249,251,.5); --shade:rgba(64,76,92,.12);
  --padl:max(18px, env(safe-area-inset-left)); --padr:max(18px, env(safe-area-inset-right));
  font-family:Archivo,system-ui,sans-serif;display:flex;justify-content:center;padding:18px var(--padr) 18px var(--padl);box-sizing:border-box;position:relative;isolation:isolate;
}
/* the uneven light sits on its own fixed layer: background-attachment:fixed misbehaves on iOS */
.fb-root::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
  background-image:
    radial-gradient(150% 100% at 50% -25%, var(--glow1), transparent 60%),
    radial-gradient(95% 80% at 9% 5%, var(--glow2), transparent 46%),
    radial-gradient(130% 120% at 93% 105%, var(--shade), transparent 55%);}
/* fine fibre grain printed over the whole surface - paper, cards and all */
.fb-root::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:100;mix-blend-mode:multiply;opacity:.1;
  background-image:url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='180'%20height='180'%3E%3Cfilter%20id='n'%3E%3CfeTurbulence%20type='fractalNoise'%20baseFrequency='0.82'%20numOctaves='2'%20stitchTiles='stitch'/%3E%3CfeColorMatrix%20type='saturate'%20values='0'/%3E%3C/filter%3E%3Crect%20width='180'%20height='180'%20filter='url(%23n)'/%3E%3C/svg%3E");
  background-size:180px 180px;}
.fb-shell{width:100%;max-width:540px;position:relative;z-index:1;}
.fb-brand{font-family:Anton,'Arial Narrow',sans-serif;letter-spacing:.03em;font-size:clamp(32px,9.5vw,46px);line-height:.9;text-align:center;width:max-content;max-width:100%;margin:0;color:var(--ink);text-transform:uppercase;text-shadow:3px 3px 0 var(--accent);
  background:none;border:none;padding:0;cursor:pointer;display:block;transition:text-shadow .08s,transform .08s;}
.fb-brand:hover{text-shadow:4px 4px 0 var(--accent);}
.fb-brand:active{transform:translate(1px,1px);text-shadow:2px 2px 0 var(--accent);}
.fb-brand:focus-visible{outline:2.5px solid var(--ink);outline-offset:4px;border-radius:4px;}

/* brand + language toggle - neo-brutalist hard-edged EN/NO codes */
.fb-langs{display:inline-flex;gap:7px;}
.fb-lang{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:40px;box-sizing:border-box;background:var(--panel);border:2.5px solid var(--ink);border-radius:6px;padding:6px 10px;cursor:pointer;
  font-family:'Space Mono',monospace;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);
  box-shadow:2px 2px 0 var(--shadow);transition:transform .07s,box-shadow .07s;}
.fb-lang:hover{transform:translate(-1px,-1px);box-shadow:3px 3px 0 var(--shadow);color:var(--ink);}
.fb-lang:active{transform:translate(2px,2px);box-shadow:0 0 0 var(--shadow);}
.fb-lang.on{background:var(--ink);color:var(--paper);box-shadow:3px 3px 0 var(--accent);}
.fb-lang.on:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--accent);color:var(--paper);}
.fb-lang.on:active{transform:translate(3px,3px);box-shadow:0 0 0 var(--accent);}
.fb-lang:focus-visible{outline:3px solid var(--accent);outline-offset:3px;}

/* landing hero - a bold solid accent band, brand oversized on top */
.fb-hero{position:relative;background:var(--accent) radial-gradient(rgba(255,255,255,.17) 1.6px, transparent 2.3px) 0 0/16px 16px;border:3px solid var(--ink);border-radius:8px;box-shadow:8px 8px 0 var(--shadow);
  padding:22px 18px 24px;margin:2px 2px 22px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px;overflow:hidden;}
.fb-hero>*{position:relative;z-index:1;}
.fb-herobrand{font-family:Anton,'Arial Narrow',sans-serif;font-weight:400;font-size:clamp(46px,15.5vw,82px);line-height:.96;margin:0;
  color:var(--paper);text-transform:uppercase;letter-spacing:.015em;text-shadow:4px 4px 0 var(--shadow);}
.fb-herotag{font-family:Anton,sans-serif;font-size:clamp(15px,4.4vw,22px);letter-spacing:.02em;text-transform:uppercase;
  color:var(--ink);background:var(--paper);border:2.5px solid var(--ink);border-radius:6px;padding:5px 13px;box-shadow:3px 3px 0 var(--shadow);transform:rotate(-1.4deg);}
.fb-herosub{font-family:'Space Mono',monospace;font-weight:700;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--paper);margin:-2px 0 0;opacity:.95;}
/* sit the decorative slips right under the brand inside the hero */
.fb-hero .fb-sliprow{margin-bottom:0;}
.fb-hero .fb-sliprow span{color:var(--ink);}
/* Murray, framed beside his credit line */
.fb-murray{display:flex;align-items:center;gap:13px;text-align:left;margin-top:2px;}
.fb-murraypic{flex:none;display:inline-flex;background:#FFFFFF;border:2.5px solid var(--ink);border-radius:6px;box-shadow:3px 3px 0 var(--shadow);padding:5px;}
.fb-murraypic svg{display:block;}
.fb-murray .fb-tiny{margin:0;}

/* neo-brutalist paper cards: thick ink border + hard offset shadow. */
.fb-card{position:relative;border:3px solid var(--ink);border-radius:6px;padding:22px;
  background-color:var(--panel);
  box-shadow:6px 6px 0 var(--shadow);}
.fb-stack{display:flex;flex-direction:column;gap:12px;}
.fb-center{text-align:center;align-items:center;}

.fb-h1{font-family:Anton,'Arial Narrow',sans-serif;font-weight:400;letter-spacing:.01em;font-size:27px;margin:0;text-transform:uppercase;line-height:1;}
.fb-h2{font-family:'Space Mono',monospace;font-weight:700;font-size:12px;letter-spacing:.14em;margin:0;text-transform:uppercase;color:var(--muted);}
.fb-xl{font-size:clamp(38px,11vw,58px);line-height:.96;}
.fb-center .fb-h1.fb-xl{margin:6px 0 2px;}
.fb-muted{color:var(--muted);margin:0;font-size:15px;line-height:1.62;}
.fb-muted b{color:var(--ink);}
.fb-tiny{color:var(--muted);font-size:12px;margin:0;font-family:'Space Mono',monospace;}
.fb-hostnote{margin:2px 0 0;font-family:'Space Mono',monospace;font-size:11.5px;line-height:1.55;color:var(--ink);
  background:var(--panel);border:2.5px solid var(--ink);border-radius:6px;box-shadow:3px 3px 0 var(--accent);padding:11px 13px;text-align:left;}

.fb-label{display:flex;flex-direction:column;gap:6px;font-family:'Space Mono',monospace;font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.12em;}
.fb-input{background:var(--slip);border:2.5px solid var(--ink);border-radius:6px;color:var(--ink);padding:12px 13px;font-size:16px;font-family:inherit;width:100%;box-sizing:border-box;}
.fb-input:focus{outline:none;border-color:var(--ink);box-shadow:3px 3px 0 var(--accent);}
.fb-input.bare{background:transparent;border:none;padding:6px 0;font-weight:800;font-size:17px;box-shadow:none;}
.fb-input.bare:focus{outline:none;box-shadow:none;border-bottom:2px solid var(--tc);}
.fb-row{display:flex;gap:8px;}
.fb-add{width:auto;padding-left:18px;padding-right:18px;}
/* host's running wordlist total - a small status eyebrow, not a title */
.fb-wordtotal{margin:0;font-family:'Space Mono',monospace;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);}
.fb-wordtotal b{font-family:Anton,sans-serif;font-weight:400;font-size:22px;color:var(--accent);vertical-align:-3px;margin-right:5px;}
/* "Your words" heading + inline tally */
.fb-yourwords{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap;margin-top:8px;}
.fb-yourwordsnum{font-family:Anton,sans-serif;font-weight:400;font-size:19px;color:var(--accent);}
.fb-wordhint{margin:-6px 0 0;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);}
.fb-wordhint.done{color:var(--green);}
/* your own words, each removable */
.fb-mywords{display:flex;flex-wrap:wrap;gap:7px;}
.fb-myword{display:inline-flex;align-items:center;gap:7px;background:var(--slip);border:2px solid var(--ink);border-radius:7px;box-shadow:2px 2px 0 var(--shadow);
  padding:4px 4px 4px 11px;font-family:Archivo,sans-serif;font-weight:800;font-size:14px;color:var(--ink);}
.fb-wordx{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border:1.5px solid var(--ink);border-radius:5px;
  background:var(--panel);color:var(--muted);font-size:16px;line-height:1;cursor:pointer;padding:0;flex:none;}
.fb-wordx:hover{background:var(--red);color:#fff;}
/* a small fixed status badge - overlays the corner, never shifts the layout */
.fb-reconnect{position:fixed;top:13px;right:13px;z-index:80;width:38px;height:38px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;background:var(--amber);color:var(--ink);
  border:2.5px solid var(--ink);box-shadow:3px 3px 0 var(--shadow);}
.fb-reconnect.offline{background:#9AA0A8;}
.fb-reconnect-ico{width:20px;height:20px;vertical-align:0;transform-origin:50% 50%;animation:fbspin 1s linear infinite;}
.fb-reconnect.offline .fb-reconnect-ico{animation:none;}
@keyframes fbspin{to{transform:rotate(360deg);}}
@media (prefers-reduced-motion:reduce){.fb-reconnect-ico{animation:none;}}
/* join-handshake progress checklist */
.fb-connsteps{list-style:none;margin:10px auto;padding:0;display:flex;flex-direction:column;gap:11px;align-items:flex-start;}
.fb-connstep{display:flex;align-items:center;gap:11px;font-family:'Space Mono',monospace;font-weight:700;font-size:14px;letter-spacing:.03em;color:var(--muted);}
.fb-connstep.now,.fb-connstep.done{color:var(--ink);}
.fb-connmark{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;font-size:15px;line-height:1;flex:none;border-radius:50%;}
.fb-connstep:not(.now):not(.done) .fb-connmark{border:2px solid var(--line);}
.fb-connstep.done .fb-connmark{background:var(--green);color:#fff;font-size:13px;}
.fb-connstep.now .fb-connmark{color:var(--accent);}
/* Spin the icon itself, pinned to its own centre - rotating the wrapper box
   let the icon's baseline offset throw the pivot off and made it wobble. */
.fb-connstep.now .fb-connmark .fb-pixicon{width:17px;height:17px;vertical-align:0;transform-origin:50% 50%;animation:fbspin 1s linear infinite;}
.fb-connhint{margin:2px 0 0;text-align:center;font-family:'Space Mono',monospace;font-size:12px;line-height:1.5;color:var(--muted);}
@media (prefers-reduced-motion:reduce){.fb-connstep.now .fb-connmark .fb-pixicon{animation:none;}}

.fb-btn{background:var(--ink);color:var(--paper);border:3px solid var(--ink);border-radius:6px;padding:13px 16px;font-size:16px;font-weight:800;
  font-family:Archivo,sans-serif;cursor:pointer;width:100%;box-shadow:5px 5px 0 var(--accent);transition:transform .07s,box-shadow .07s;}
.fb-btn:hover:not(:disabled){transform:translate(-1px,-1px);box-shadow:6px 6px 0 var(--accent);}
.fb-btn:active:not(:disabled){transform:translate(4px,4px);box-shadow:1px 1px 0 var(--accent);}
.fb-btn:disabled{opacity:.5;cursor:not-allowed;box-shadow:none;background:var(--panel);color:var(--muted);border-style:dashed;}
.fb-btn:focus-visible{outline:3px solid var(--accent);outline-offset:3px;}
.fb-ghost{background:var(--panel);color:var(--ink);border:3px solid var(--ink);box-shadow:4px 4px 0 var(--shadow);}
.fb-ghost:hover:not(:disabled){transform:translate(-1px,-1px);box-shadow:5px 5px 0 var(--shadow);border-color:var(--ink);}
.fb-ghost:active:not(:disabled){transform:translate(4px,4px);box-shadow:1px 1px 0 var(--shadow);}
.fb-big{padding:17px;font-size:18px;}
.fb-x{background:var(--panel);border:2.5px solid var(--ink);color:var(--ink);border-radius:6px;width:38px;height:38px;font-size:19px;cursor:pointer;flex:none;}
.fb-x:hover{color:var(--ink);border-color:var(--tc);box-shadow:2px 2px 0 var(--tc);}
.fb-err{color:var(--red);margin:0;font-size:13px;font-family:'Space Mono',monospace;}

.fb-sliprow{display:flex;gap:12px;justify-content:center;margin-bottom:6px;}
.fb-sliprow span{position:relative;font-family:'Space Mono',monospace;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:var(--accent);
  background:var(--slip);padding:8px 12px;border:2.5px solid var(--ink);border-radius:5px;box-shadow:3px 3px 0 var(--shadow);}
.fb-sliprow span:nth-child(1){transform:rotate(-3deg);}
.fb-sliprow span:nth-child(2){transform:rotate(2deg);}
.fb-sliprow span:nth-child(3){transform:rotate(-2deg);}

/* landing round-by-round breakdown */
.fb-roundlist{width:100%;display:flex;flex-direction:column;gap:10px;}
.fb-roundlisttop{font-family:'Space Mono',monospace;font-weight:700;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);text-align:left;}
/* pixel-art round glyphs - scale with the text, inherit its colour */
.fb-pixicon{display:inline-flex;width:1.2em;height:1.2em;vertical-align:-0.24em;flex:none;}
.fb-pixicon svg{width:100%;height:100%;display:block;}
.fb-roundtag .fb-pixicon{width:1.35em;height:1.35em;vertical-align:-0.3em;}
.fb-pixicon-th{width:1.7em;height:1.7em;vertical-align:0;}
/* inline glyph icons sitting beside button/label text */
.fb-ico-l{margin-right:.34em;}
.fb-ico-r{margin-left:.34em;}
/* close (×) buttons centre their icon via flex, so kill the baseline nudge */
.fb-x .fb-pixicon{width:20px;height:20px;vertical-align:0;}
.fb-wordx .fb-pixicon{width:15px;height:15px;vertical-align:0;}

.fb-steps{display:flex;gap:8px;}
.fb-step{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;background:var(--panel);border:2.5px solid var(--ink);border-radius:6px;padding:11px 6px;font-family:'Space Mono',monospace;font-weight:700;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);cursor:pointer;}
.fb-step.on{border-color:var(--ink);color:var(--ink);box-shadow:4px 4px 0 var(--accent);}
.fb-step.done{color:var(--ink);}
.fb-stepn{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;border:1.6px solid currentColor;font-size:11px;flex:none;}
.fb-step.done .fb-stepn{background:var(--green);border-color:var(--green);color:#fff;}

.fb-tcount{font-family:'Space Mono',monospace;color:var(--muted);font-size:13px;min-width:16px;text-align:right;}
.fb-dot{width:11px;height:11px;border-radius:50%;background:var(--tc);flex:none;}
.fb-rosterwrap{display:flex;flex-wrap:wrap;gap:7px;}
.fb-chip{background:var(--slip);border:2px solid var(--ink);border-radius:999px;padding:6px 11px;color:var(--ink);font-size:13px;display:inline-flex;align-items:center;gap:7px;}
.fb-chip.off{opacity:.5;border-style:dashed;}
.fb-chip.off .fb-dot{background:var(--muted);}
/* live arrivals roster - players pop in as little minifigures */
.fb-arrlist{display:flex;flex-wrap:wrap;gap:9px;}
.fb-arrchip{display:inline-flex;align-items:center;gap:7px;background:var(--slip);border:2.5px solid var(--ink);border-radius:9px;
  box-shadow:3px 3px 0 var(--shadow);padding:5px 15px 5px 7px;font-size:14px;animation:arrpop .34s cubic-bezier(.2,.9,.3,1.35);}
.fb-arrchip svg{display:block;flex:none;}
.fb-arrchip b{font-family:Archivo,sans-serif;font-weight:800;color:var(--ink);}
.fb-arrtag{font-family:'Space Mono',monospace;font-size:9px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#fff;
  background:var(--accent);border:1.5px solid var(--ink);border-radius:4px;padding:1px 5px;}
@keyframes arrpop{0%{transform:translateY(-9px) scale(.55);opacity:0;}60%{transform:translateY(0) scale(1.1);}100%{transform:scale(1);opacity:1;}}

.fb-group{background:var(--slip);border:2.5px solid var(--ink);border-radius:6px;padding:11px 13px;display:flex;flex-direction:column;gap:9px;box-shadow:3px 3px 0 var(--shadow);}
.fb-group.mine{box-shadow:4px 4px 0 var(--tc);}
.fb-grouphead{display:flex;align-items:center;gap:10px;}
.fb-grouphead .fb-input.bare{flex:1;}
.fb-empty{color:var(--muted);font-size:12px;font-family:'Space Mono',monospace;letter-spacing:.06em;}
.fb-joinbtn{background:transparent;border:2.5px solid var(--ink);color:var(--ink);border-radius:6px;padding:9px;font-weight:800;font-family:inherit;font-size:14px;cursor:pointer;}
.fb-joinbtn:hover{border-color:var(--tc);color:var(--tc);}
.fb-joinbtn.on{background:var(--tc);border-color:var(--ink);color:#fff;box-shadow:3px 3px 0 var(--shadow);}

.fb-qr{width:200px;height:200px;border-radius:6px;background:var(--slip);border:3px solid var(--ink);padding:8px;box-shadow:6px 6px 0 var(--shadow);image-rendering:pixelated;}
.fb-sharetitle{display:flex;align-items:center;justify-content:center;gap:8px;}
.fb-sharetitle .fb-code{font-size:16px;}
.fb-statusdot{width:10px;height:10px;border-radius:50%;flex:none;border:1.5px solid var(--ink);}
.fb-code{font-family:'Space Mono',monospace;letter-spacing:.12em;color:var(--accent);text-transform:uppercase;}
.fb-linkfield{font-size:12px;text-align:center;}
.fb-sharebtns{width:100%;}

.fb-roundline{display:flex;flex-direction:column;gap:6px;align-items:flex-start;}
.fb-center .fb-roundline{align-items:center;}
.fb-roundtag{font-family:'Space Mono',monospace;font-weight:700;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--accent);}
/* themed round-progress strip under the card: one dot per round, in its colour */
.fb-progress{display:flex;gap:13px;justify-content:center;align-items:center;margin:16px auto 0;}
.fb-progdot{width:16px;height:16px;border-radius:50%;border:2.5px solid var(--ink);background:var(--panel);box-shadow:2px 2px 0 var(--shadow);box-sizing:border-box;flex:none;transition:transform .12s;}
.fb-progdot.done{background:var(--dc);}
.fb-progdot.now{width:24px;height:24px;background:var(--dc);box-shadow:3px 3px 0 var(--shadow);}

/* Time Timer-style disc - a depleting wedge on a clock face. */
@property --fbdeg{syntax:'<angle>';inherits:false;initial-value:360deg;}
.fb-vtimer{align-self:center;position:relative;width:min(244px,64vw);aspect-ratio:1;margin:2px auto;}
.fb-vtimer.green{--zone:var(--green);}
.fb-vtimer.yellow{--zone:var(--amber);}
.fb-vtimer.red{--zone:var(--red);}
.fb-vt-disc{position:absolute;inset:0;border-radius:50%;border:3px solid var(--ink);
  background:conic-gradient(var(--zone) var(--fbdeg), var(--track) var(--fbdeg) 360deg);
  transition:--fbdeg 1s linear;box-shadow:5px 5px 0 var(--shadow);}
.fb-vt-ticks{position:absolute;inset:0;border-radius:50%;pointer-events:none;opacity:.5;
  background:repeating-conic-gradient(from -.7deg, var(--ink) 0 1.4deg, transparent 1.4deg 30deg);
  -webkit-mask:radial-gradient(circle, transparent 0 calc(50% - 15px), #000 calc(50% - 15px) calc(50% - 4px), transparent calc(50% - 4px));
          mask:radial-gradient(circle, transparent 0 calc(50% - 15px), #000 calc(50% - 15px) calc(50% - 4px), transparent calc(50% - 4px));}
.fb-vt-hub{position:absolute;inset:23%;border-radius:50%;background:var(--slip);border:2px solid var(--ink);
  display:flex;flex-direction:column;align-items:center;justify-content:center;}
.fb-vt-secs{font-family:Anton,'Arial Narrow',sans-serif;font-weight:400;font-size:clamp(38px,15vw,58px);line-height:.85;color:var(--ink);font-variant-numeric:tabular-nums;}
.fb-vtimer.red .fb-vt-secs{color:var(--red);}
.fb-vt-unit{font-family:'Space Mono',monospace;font-weight:700;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--muted);margin-top:3px;}
.fb-vtimer.pulse{animation:fbvt .85s ease-in-out infinite;}@keyframes fbvt{50%{transform:scale(1.045);}}

.fb-slip{position:relative;align-self:center;max-width:100%;background:var(--slip);padding:26px 20px 22px;border-radius:4px;border:4px solid var(--ink);
  box-shadow:8px 8px 0 var(--shadow);transform:rotate(-1deg);animation:slipdrop .28s cubic-bezier(.2,.85,.3,1);}
.fb-slip.tap{cursor:pointer;transition:box-shadow .08s;}
.fb-slip.tap:hover{box-shadow:10px 10px 0 var(--shadow);}
.fb-slip.tap:active{box-shadow:3px 3px 0 var(--shadow);}
.fb-slip.tap:focus-visible{outline:3px solid var(--accent);outline-offset:4px;}
.fb-slip::before{content:"";position:absolute;top:-2px;left:10px;right:10px;height:8px;
  background:radial-gradient(circle at 6px -2px, var(--paper) 0 5px, transparent 5.5px) repeat-x;background-size:12px 8px;}
@keyframes slipdrop{from{transform:translateY(-18px) rotate(2.5deg);opacity:0;}to{transform:translateY(0) rotate(-1.1deg);opacity:1;}}
.fb-word{position:relative;z-index:0;font-family:Anton,'Arial Narrow',sans-serif;text-transform:uppercase;text-align:center;
  font-size:clamp(40px,13vw,78px);line-height:1.02;letter-spacing:.01em;color:var(--ink);white-space:nowrap;}
.fb-word::before{content:attr(data-word);position:absolute;inset:0;color:var(--accent);transform:translate(2px,2px);
  opacity:.5;z-index:-1;}

.fb-watch{text-align:center;padding:14px 4px 4px;display:flex;flex-direction:column;gap:8px;}.fb-watch p{margin:0;}.fb-watch>p:first-child{font-size:17px;}.fb-watch .fb-rules{text-align:left;margin-top:6px;}
.fb-rules{display:flex;flex-direction:column;gap:6px;font-size:13.5px;color:var(--muted);border-top:1.5px dashed var(--line);padding-top:11px;}
.fb-rules.tight{border-top:none;padding-top:0;}
.fb-rules b{font-family:'Space Mono',monospace;font-weight:700;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink);margin-right:7px;}
.fb-correct{display:flex;flex-direction:column;align-items:center;gap:2px;background:var(--accent);color:#fff;border:3px solid var(--ink);font-family:Anton,sans-serif;font-weight:400;font-size:32px;letter-spacing:.04em;padding:18px 20px;box-shadow:6px 6px 0 var(--shadow);}
.fb-correct:hover:not(:disabled){box-shadow:7px 7px 0 var(--shadow);}
.fb-correct:active:not(:disabled){box-shadow:1px 1px 0 var(--shadow);}
.fb-correct span{font-family:'Space Mono',monospace;font-size:12px;opacity:.75;font-weight:700;line-height:1;}
.fb-noskip{text-align:center;color:var(--muted);font-size:12px;margin:0;font-family:'Space Mono',monospace;}

.fb-flash{font-family:'Space Mono',monospace;font-weight:700;font-size:13px;letter-spacing:.04em;color:#fff;
  background:var(--accent);border:2.5px solid var(--ink);padding:9px 13px;border-radius:6px;box-shadow:3px 3px 0 var(--shadow);}
.fb-flash.big{font-family:Anton,sans-serif;font-weight:400;font-size:20px;letter-spacing:.03em;}
.fb-inherit{color:var(--muted);font-weight:400;margin:0;font-size:13px;font-family:'Space Mono',monospace;}
.fb-inherit::before{content:"\\21B3  ";opacity:.7;}
.fb-paused{margin:0;color:var(--muted);font-family:'Space Mono',monospace;font-size:13px;}.fb-paused b{color:var(--ink);font-size:18px;}
.fb-nextsetup{font-family:Anton,sans-serif;font-size:21px;color:var(--accent);display:flex;flex-direction:column;gap:5px;line-height:1.1;}
.fb-nextsetup span{font-family:Archivo,sans-serif;font-size:13px;color:var(--muted);}
.fb-nextsetup .fb-nextsetuphead{font-family:Anton,sans-serif;font-size:21px;color:var(--accent);display:inline-flex;align-items:center;justify-content:center;gap:7px;}

/* your own team, marked right in the score box */
.fb-youtag{font-family:'Space Mono',monospace;font-size:9px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#fff;border-radius:4px;padding:1px 5px;}
/* whose turn it is - an eyebrow above the big team name */
.fb-uplabel{font-family:'Space Mono',monospace;font-weight:700;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-bottom:-6px;}

.fb-modal{position:fixed;inset:0;background:rgba(20,26,34,.55);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:18px;z-index:50;}
.fb-modal .fb-card{max-width:500px;width:100%;}

.fb-rankname{flex:1;font-weight:800;}
.fb-ranktotal{font-family:Anton,sans-serif;font-size:24px;color:var(--tc);}
.fb-details{color:var(--muted);font-size:14px;font-family:'Space Mono',monospace;}
.fb-details summary{cursor:pointer;padding:6px 0;letter-spacing:.06em;text-transform:uppercase;font-size:12px;}
.fb-scroll{overflow-x:auto;}
.fb-table{width:100%;border-collapse:collapse;font-size:14px;margin-top:8px;font-family:'Space Mono',monospace;}
.fb-table th,.fb-table td{padding:8px 4px;border-bottom:1px solid var(--line);text-align:center;white-space:nowrap;}
.fb-table th{color:var(--muted);font-weight:700;}
.fb-th2{display:flex;flex-direction:column;align-items:center;gap:1px;}
.fb-th2 span{font-size:9px;letter-spacing:.06em;color:var(--muted);}
.fb-table th:first-child,.fb-table td:first-child{text-align:left;font-family:Archivo;font-weight:800;max-width:0;width:99%;overflow:hidden;text-overflow:ellipsis;}


.fb-herosub,.fb-free,.fb-h1,.fb-flash,.fb-noskip,.fb-inherit,.fb-suggest,.fb-center>.fb-muted,.fb-watch p,.fb-centertext{text-wrap:balance;}
/* ---------- top bar ---------- */
.fb-topbar{display:flex;flex-direction:column;align-items:center;gap:11px;margin:6px 0 18px;}
.fb-topbar.inroom{flex-direction:row;justify-content:space-between;gap:10px;margin:2px 0 16px;}
.fb-topbar.inroom .fb-brand{font-size:clamp(22px,6.6vw,30px);text-shadow:2px 2px 0 var(--accent);text-align:left;}
.fb-tools{display:inline-flex;gap:7px;align-items:center;}
.fb-sound{min-width:40px;padding:6px 8px;}
.fb-sound .fb-pixicon{width:18px;height:18px;vertical-align:0;}

/* ---------- landing ---------- */
.fb-landing{gap:18px;}
.fb-landing .fb-hero{margin:2px 2px 0;}
.fb-cta{display:flex;flex-direction:column;gap:12px;margin:4px 2px 2px;}
.fb-free{text-align:center;letter-spacing:.04em;}
.fb-how{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px;}
.fb-how li{display:flex;gap:13px;align-items:flex-start;}
.fb-hown{flex:none;width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;font-family:Anton,sans-serif;font-size:19px;
  background:var(--accent);color:#fff;border:2.5px solid var(--ink);border-radius:6px;box-shadow:3px 3px 0 var(--shadow);}
.fb-how li:nth-child(2) .fb-hown{transform:rotate(3deg);}
.fb-how li:nth-child(odd) .fb-hown{transform:rotate(-3deg);}
.fb-how b{font-weight:800;font-size:16px;}
.fb-how p{margin:3px 0 0;color:var(--muted);font-size:14px;line-height:1.5;}
.fb-harder{margin-top:-4px;font-size:14px;}
.fb-rounds{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;width:100%;}
.fb-rounds li{display:flex;align-items:center;gap:12px;text-align:left;}
.fb-rbadge{flex:none;width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;background:var(--tc);color:#fff;
  border:2.5px solid var(--ink);border-radius:6px;box-shadow:3px 3px 0 var(--shadow);}
.fb-rbadge .fb-pixicon{width:22px;height:22px;vertical-align:0;}
.fb-rname{display:block;font-family:Archivo,sans-serif;font-weight:800;font-size:15.5px;color:var(--ink);}
.fb-rgloss{display:block;color:var(--muted);font-size:13.5px;line-height:1.35;}
.fb-foot{align-self:center;font-family:'Space Mono',monospace;font-size:12px;letter-spacing:.06em;color:var(--muted);padding:6px 10px 18px;}
.fb-foot:hover{color:var(--ink);}
}

/* ---------- house rules ---------- */
.fb-options{padding:0;}
.fb-options summary{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:14px 18px;cursor:pointer;list-style:none;min-height:44px;box-sizing:border-box;}
.fb-options summary::-webkit-details-marker{display:none;}
.fb-options summary .fb-rulesline{flex:1;min-width:0;}
.fb-options summary:focus-visible{outline:3px solid var(--accent);outline-offset:-3px;}
.fb-optchev{transition:transform .15s;}
.fb-options[open] .fb-optchev{transform:rotate(90deg);}
.fb-optbody{gap:11px;padding:2px 18px 18px;}
.fb-seg{display:flex;align-items:center;gap:10px;}
@media (max-width:370px){.fb-seg{flex-direction:column;align-items:stretch;gap:5px;}.fb-seglabel{width:auto!important;}}
.fb-segbtn{min-width:0;overflow-wrap:anywhere;}
/* the host's Start button rides at the bottom of the screen on every tab */
.fb-startbar{position:-webkit-sticky;position:sticky;bottom:0;z-index:20;margin:0 calc(-1 * var(--padr)) -18px calc(-1 * var(--padl));padding:10px var(--padr) calc(14px + env(safe-area-inset-bottom, 0px)) var(--padl);
  background:linear-gradient(to bottom, var(--paper0), var(--paper) 30%);}
.fb-inroom .fb-code{font-size:.8em;}
.fb-startbar .fb-btn:disabled{opacity:1;background:var(--paper);color:var(--muted);}
.fb-myword{max-width:100%;box-sizing:border-box;overflow-wrap:anywhere;}
.fb-seglabel{flex:none;width:74px;font-family:'Space Mono',monospace;font-weight:700;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);}
.fb-segopts{flex:1;display:flex;border:2.5px solid var(--ink);border-radius:6px;overflow:hidden;background:var(--slip);}
.fb-segbtn{flex:1;min-height:40px;border:none;border-left:2px solid var(--ink);background:transparent;color:var(--ink);font-family:Archivo,sans-serif;font-weight:800;font-size:13px;padding:6px 4px;cursor:pointer;}
.fb-segbtn:first-child{border-left:none;}
.fb-segbtn.on{background:var(--ink);color:var(--paper);}
.fb-segbtn:focus-visible{outline:3px solid var(--accent);outline-offset:-3px;}
.fb-rulesline{margin:0;font-family:'Space Mono',monospace;font-size:11.5px;letter-spacing:.03em;color:var(--muted);}
.fb-lobbyfoot{display:flex;flex-direction:column;gap:5px;border-top:1.5px dashed var(--line);padding-top:12px;}
.fb-codefield{text-transform:lowercase;letter-spacing:.14em;font-family:'Space Mono',monospace;}
.fb-groupbtns{flex-wrap:wrap;}
.fb-groupbtns .fb-btn{flex:1;min-width:150px;}
.fb-start:not(:disabled){background:var(--green);border-color:var(--ink);color:#fff;box-shadow:6px 6px 0 var(--shadow);font-family:Anton,sans-serif;font-weight:400;font-size:24px;letter-spacing:.04em;text-transform:uppercase;}
.fb-start:not(:disabled):hover{box-shadow:7px 7px 0 var(--shadow);}
.fb-start:not(:disabled):active{box-shadow:1px 1px 0 var(--shadow);}

/* ---------- between turns ---------- */
.fb-recap{width:100%;box-sizing:border-box;background:var(--slip);border:2.5px solid var(--ink);border-radius:6px;box-shadow:3px 3px 0 var(--tc,var(--ink));padding:10px 12px;display:flex;flex-direction:column;gap:8px;animation:arrpop .34s cubic-bezier(.2,.9,.3,1.35);}
.fb-recaphead{font-family:'Space Mono',monospace;font-weight:700;font-size:13px;letter-spacing:.03em;color:var(--tc,var(--ink));}
.fb-recapwords{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;}
.fb-recapwords span{font-weight:800;font-size:13px;background:var(--panel);border:2px solid var(--ink);border-radius:5px;padding:3px 8px;}
.fb-suggest{margin:0;font-family:'Space Mono',monospace;font-size:12px;color:var(--ink);background:var(--panel);border:2px dashed var(--tc,var(--ink));border-radius:6px;padding:7px 11px;}
.fb-go{background:var(--tc,var(--accent));color:#fff;box-shadow:6px 6px 0 var(--shadow);font-family:Anton,sans-serif;font-weight:400;font-size:26px;letter-spacing:.04em;text-transform:uppercase;}
.fb-go:hover:not(:disabled){box-shadow:7px 7px 0 var(--shadow);}
.fb-go:active:not(:disabled){box-shadow:1px 1px 0 var(--shadow);}

/* ---------- playing ---------- */
.fb-playhead{display:flex;align-items:center;justify-content:space-between;gap:10px;}
.fb-turncount{font-family:'Space Mono',monospace;font-weight:700;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);animation:fbpop .3s cubic-bezier(.2,.9,.3,1.5);}
.fb-turncount b{font-family:Anton,sans-serif;font-weight:400;font-size:26px;color:var(--tc,var(--accent));vertical-align:-3px;margin-right:3px;}
@keyframes fbpop{0%{transform:scale(1.5);}100%{transform:scale(1);}}
.fb-vtimer.compact{width:min(104px,28vw);margin:-4px auto 2px;}
.fb-vtimer.compact .fb-vt-disc{box-shadow:3px 3px 0 var(--shadow);}
.fb-vtimer.compact .fb-vt-ticks{display:none;}
.fb-vtimer.compact .fb-vt-hub{inset:20%;}
.fb-vtimer.compact .fb-vt-secs{font-size:clamp(24px,7.5vw,30px);}
.fb-vtimer.compact .fb-vt-unit{display:none;}
.fb-turnbtns .fb-btn{flex:1;}
.fb-small{padding:10px 8px;font-size:14px;box-shadow:3px 3px 0 var(--shadow);white-space:nowrap;min-height:44px;}
.fb-small:disabled{box-shadow:none;}
.fb-watch b{font-weight:800;}

.fb-vtimer.paused{filter:grayscale(1);opacity:.6;}
.fb-pausedbar{text-align:center;font-family:'Space Mono',monospace;font-size:12px;color:var(--ink);background:var(--amber);border:2.5px solid var(--ink);border-radius:6px;box-shadow:3px 3px 0 var(--shadow);padding:8px 12px;}
.fb-pausedbar b{font-family:Anton,sans-serif;font-weight:400;font-size:17px;letter-spacing:.05em;text-transform:uppercase;margin-right:6px;}
button.fb-chip.move{cursor:pointer;font-family:inherit;}
button.fb-chip.move .fb-pixicon{width:13px;height:13px;vertical-align:0;opacity:.55;}
button.fb-chip.move:hover{box-shadow:2px 2px 0 var(--tc);}
button.fb-chip.move:focus-visible{outline:3px solid var(--accent);outline-offset:2px;}
.fb-tough{display:flex;flex-direction:column;gap:7px;align-items:center;}
.fb-tough i{font-style:normal;font-family:'Space Mono',monospace;font-weight:400;font-size:11px;color:var(--muted);margin-left:3px;}
/* ---------- scoreboard ---------- */
.fb-standings{display:flex;flex-direction:column;gap:7px;width:100%;box-sizing:border-box;}
.fb-stand{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--slip);border:2.5px solid var(--ink);border-radius:6px;padding:7px 12px;overflow:hidden;isolation:isolate;text-align:left;}
.fb-stand::before{content:"";position:absolute;inset:0 auto 0 0;width:var(--w,0%);background:var(--tc);opacity:.2;z-index:-1;transition:width .5s cubic-bezier(.2,.8,.3,1);}
.fb-stand::after{content:"";position:absolute;inset:0 auto 0 0;width:6px;background:var(--tc);}
.fb-stand.up{box-shadow:3px 3px 0 var(--tc);}
.fb-standname{font-weight:800;font-size:14px;padding-left:6px;display:inline-flex;align-items:center;gap:7px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.fb-stand b{font-family:Anton,sans-serif;font-weight:400;font-size:22px;color:var(--tc);animation:fbpop .3s cubic-bezier(.2,.9,.3,1.5);}
.fb-bowlleft{margin:2px 0 0;text-align:center;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);}

/* ---------- final scoreboard ---------- */
.fb-end{position:relative;overflow:hidden;}
.fb-end>*{position:relative;z-index:1;}
.fb-endhead{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;}
.fb-endhead .fb-uplabel{margin:8px 0 -6px;}
.fb-trophy{display:inline-flex;align-items:center;justify-content:center;width:64px;height:64px;background:var(--tc);color:#fff;border:3px solid var(--ink);border-radius:8px;box-shadow:5px 5px 0 var(--shadow);transform:rotate(-4deg);animation:arrpop .5s cubic-bezier(.2,.9,.3,1.35);}
.fb-trophy .fb-pixicon{width:40px;height:40px;vertical-align:0;}
.fb-rankrow{position:relative;display:flex;align-items:center;gap:11px;background:var(--slip);border:2.5px solid var(--ink);border-radius:6px;padding:11px 14px;box-shadow:3px 3px 0 var(--shadow);overflow:hidden;isolation:isolate;}
.fb-rankrow::before{content:"";position:absolute;inset:0 auto 0 0;width:var(--w,0%);background:var(--tc);opacity:.2;z-index:-1;animation:fbgrow .9s cubic-bezier(.2,.8,.3,1);}
@keyframes fbgrow{from{width:0;}}
.fb-rankrow.top{box-shadow:5px 5px 0 var(--tc);}
.fb-rank{font-family:Anton,sans-serif;color:var(--muted);width:20px;}
.fb-rankname{display:inline-flex;align-items:center;gap:7px;}
.fb-mvp{display:flex;flex-direction:column;gap:3px;align-items:center;text-align:center;border:2.5px dashed var(--tc,var(--ink));border-radius:6px;padding:10px 12px;background:var(--panel);}
.fb-mvp b{font-weight:800;font-size:16px;}
.fb-centertext{text-align:center;}
.fb-confetti{position:absolute!important;inset:0;pointer-events:none;z-index:0!important;overflow:hidden;}
.fb-confetti i{position:absolute;top:-24px;border:1.5px solid var(--ink);animation:fbfall linear 1 both;}
@keyframes fbfall{0%{transform:translateY(0) rotate(var(--rot));opacity:1;}85%{opacity:1;}100%{transform:translateY(900px) rotate(calc(var(--rot) + 540deg));opacity:0;}}
@media (prefers-reduced-motion:reduce){
  .fb-confetti{display:none;}.fb-recap,.fb-turncount,.fb-stand b,.fb-trophy,.fb-rankrow::before{animation:none;}.fb-stand::before{transition:none;}
}

@media (prefers-reduced-motion:reduce){
  .fb-vtimer.pulse{animation:none;}.fb-vt-disc{transition:none;}.fb-btn{transition:none;}.fb-slip{animation:none;}
  .fb-arrchip{animation:none;}
}

/* ---- the stage: in a game the whole screen wears the colour of the moment ---- */
.fb-stagebg{position:fixed;inset:0;z-index:-1;pointer-events:none;background-color:var(--accent);transition:background-color .5s;
  background-image:radial-gradient(rgba(255,255,255,.17) 1.6px, transparent 2.3px);background-size:16px 16px;}
[data-theme=dark] .fb-stagebg{background-color:color-mix(in srgb, var(--accent) 56%, #0B0D10);background-image:radial-gradient(rgba(255,255,255,.07) 1.6px, transparent 2.3px);}
/* last ten seconds: the room turns red in time with the clock */
.fb-stagebg.low{animation:fbalarm 1s ease-in-out infinite;}
@keyframes fbalarm{50%{background-color:var(--red);}}
.fb-game>.fb-card{box-shadow:8px 8px 0 var(--stageshadow);}
.fb-root{--stageshadow:#14181D;}
[data-theme=dark] .fb-root{--stageshadow:#000;}
.fb-shell:has(.fb-stagebg) .fb-brand{color:#fff;text-shadow:3px 3px 0 #14181D;}
.fb-shell:has(.fb-stagebg) .fb-lang{box-shadow:2px 2px 0 #14181D;}
.fb-shell:has(.fb-stagebg) .fb-lang.on{box-shadow:3px 3px 0 #14181D;}
.fb-game .fb-progdot{box-shadow:2px 2px 0 #14181D;border-color:#14181D;}
.fb-game .fb-progdot:not(.done):not(.now){background:rgba(255,255,255,.85);}
/* TIME! - stamped across every phone when the clock runs out */
.fb-timeup{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;pointer-events:none;padding:20px;
  background:color-mix(in srgb, var(--red) 90%, transparent);animation:fbtimeup 1.3s both;}
.fb-timeup span{font-family:Anton,'Arial Narrow',sans-serif;font-size:clamp(54px,21vw,150px);line-height:.95;text-transform:uppercase;text-align:center;color:#fff;
  background:#E0322B;border:6px solid #fff;border-radius:10px;padding:.12em .3em;text-shadow:5px 5px 0 #14181D;box-shadow:8px 8px 0 #14181D;transform:rotate(-6deg);animation:fbstamp .28s cubic-bezier(.2,.9,.3,1.4) both;}
@keyframes fbtimeup{0%{opacity:0;}8%{opacity:1;}78%{opacity:1;}100%{opacity:0;}}
@keyframes fbstamp{from{transform:rotate(-6deg) scale(2.2);opacity:0;}to{transform:rotate(-6deg) scale(1);opacity:1;}}
/* took-the-lead callout on the turn recap */
.fb-lead{align-self:center;display:inline-flex;align-items:center;gap:6px;font-family:Anton,sans-serif;font-size:17px;letter-spacing:.03em;text-transform:uppercase;color:#fff;
  background:var(--tc,var(--accent));border:2.5px solid var(--ink);border-radius:5px;padding:4px 11px;transform:rotate(-1.5deg);box-shadow:3px 3px 0 var(--shadow);animation:arrpop .45s .25s cubic-bezier(.2,.9,.3,1.35) both;}
.fb-lead .fb-pixicon{width:17px;height:17px;vertical-align:0;}
/* a streak: three or more in one turn */
.fb-turncount.hot{color:var(--ink);}
.fb-turncount.hot .fb-pixicon{width:18px;height:18px;vertical-align:-2px;margin-right:3px;color:var(--amber);animation:fbflame .5s ease-in-out infinite alternate;}
@keyframes fbflame{to{transform:translateY(-2px) scale(1.12);}}
/* round poster: a new round takes over the screen in its own colour */
.fb-poster{flex-direction:column;justify-content:flex-start;gap:18px;overflow-y:auto;background-color:var(--accent);backdrop-filter:none;
  background-image:radial-gradient(rgba(255,255,255,.17) 1.6px, transparent 2.3px);background-size:16px 16px;
  padding:max(26px, env(safe-area-inset-top)) var(--padr) max(22px, env(safe-area-inset-bottom)) var(--padl);animation:fbposter .4s cubic-bezier(.2,.8,.3,1) both;}
[data-theme=dark] .fb-poster{background-color:color-mix(in srgb, var(--accent) 56%, #0B0D10);}
.fb-poster>:first-child{margin-top:auto;}.fb-poster>:last-child{margin-bottom:auto;}
.fb-poster .fb-card{box-shadow:8px 8px 0 var(--stageshadow);flex:none;box-sizing:border-box;}
@keyframes fbposter{from{clip-path:circle(0% at 50% 40%);}to{clip-path:circle(150% at 50% 40%);}}
.fb-posterhead{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;color:#fff;max-width:500px;width:100%;flex:none;}
.fb-posterkick{font-family:'Space Mono',monospace;font-weight:700;font-size:12px;letter-spacing:.2em;text-transform:uppercase;background:#14181D;color:#fff;border-radius:4px;padding:5px 11px;}
.fb-posterico{display:inline-flex;align-items:center;justify-content:center;width:76px;height:76px;background:#fff;color:#14181D;border:3px solid #14181D;border-radius:10px;box-shadow:6px 6px 0 #14181D;transform:rotate(-5deg);animation:arrpop .5s .15s cubic-bezier(.2,.9,.3,1.35) both;}
.fb-posterico .fb-pixicon{width:48px;height:48px;vertical-align:0;}
.fb-postername{margin:4px 0 0;font-family:Anton,'Arial Narrow',sans-serif;font-weight:400;font-size:clamp(50px,17vw,92px);line-height:.92;text-transform:uppercase;letter-spacing:.01em;text-shadow:5px 5px 0 #14181D;overflow-wrap:anywhere;}
.fb-postersub{margin:0;font-weight:600;font-size:15px;line-height:1.35;max-width:34ch;text-wrap:balance;}
/* awards on the final scoreboard */
.fb-awards{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:9px;}
.fb-award{display:flex;align-items:center;gap:11px;background:var(--slip);border:2.5px solid var(--ink);border-radius:6px;padding:9px 12px;box-shadow:3px 3px 0 var(--tc,var(--shadow));min-width:0;}
.fb-awardico{flex:none;display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;background:var(--tc,var(--accent));color:#fff;border:2.5px solid var(--ink);border-radius:6px;transform:rotate(-4deg);}
.fb-awardico .fb-pixicon{width:22px;height:22px;vertical-align:0;}
.fb-awardtext{display:flex;flex-direction:column;gap:2px;min-width:0;text-align:left;}
.fb-awardtext b{font-weight:800;font-size:15px;overflow-wrap:anywhere;}
@media (prefers-reduced-motion:reduce){.fb-stagebg.low,.fb-poster,.fb-timeup span,.fb-turncount.hot .fb-pixicon{animation:none;}}

/* ---- the lobby: backstage in the team colour ---- */
.fb-root{--stage:var(--accent);}
[data-theme=dark] .fb-root{--stage:color-mix(in srgb, var(--accent) 56%, #0B0D10);}
.fb-shell:has(.fb-stagebg) .fb-startbar{background:linear-gradient(to bottom, transparent, var(--stage) 34%);}
.fb-shell:has(.fb-stagebg) .fb-stack>.fb-card{box-shadow:7px 7px 0 var(--stageshadow);}
.fb-shell:has(.fb-stagebg) .fb-stack>.fb-btn.fb-ghost{box-shadow:5px 5px 0 var(--stageshadow);}
.fb-shell:has(.fb-stagebg) .fb-start:not(:disabled){box-shadow:6px 6px 0 var(--stageshadow);}
.fb-shell:has(.fb-stagebg) .fb-startbar .fb-btn:disabled{background:var(--panel);border-color:var(--ink);box-shadow:5px 5px 0 var(--stageshadow);}
/* three live counters that are also the tabs */
.fb-step{position:relative;flex-direction:column;gap:1px;padding:9px 4px 8px;box-shadow:3px 3px 0 var(--stageshadow);transition:transform .08s,box-shadow .08s;color:var(--ink);min-width:0;}
.fb-step:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--stageshadow);}
.fb-step.on{background:var(--ink);color:var(--panel);box-shadow:5px 5px 0 var(--stageshadow);transform:translate(-1px,-2px);}
.fb-step.done{color:var(--ink);}.fb-step.on.done{color:var(--panel);}
.fb-step:focus-visible{outline:3px solid #fff;outline-offset:2px;}
.fb-stepnum{font-family:Anton,'Arial Narrow',sans-serif;font-weight:400;font-size:30px;line-height:1;letter-spacing:0;animation:fbpop .3s cubic-bezier(.2,.9,.3,1.5);}
.fb-steplabel{font-size:10.5px;letter-spacing:.08em;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.fb-stepcheck{position:absolute;top:-9px;right:-7px;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:var(--green);color:#fff;border:2.5px solid #14181D;animation:arrpop .35s cubic-bezier(.2,.9,.3,1.35);}
.fb-stepcheck .fb-pixicon{width:13px;height:13px;vertical-align:0;}
/* room-code ticket */
.fb-bigcode{display:flex;justify-content:center;gap:4px;flex-wrap:nowrap;max-width:100%;}
.fb-bigcode span{font-family:Anton,'Arial Narrow',sans-serif;font-size:clamp(22px,8vw,44px);line-height:1;text-transform:uppercase;color:var(--ink);background:var(--slip);
  border:2.5px solid var(--ink);border-radius:6px;min-width:1.02em;padding:.16em .1em .1em;text-align:center;box-shadow:3px 3px 0 var(--accent);}
.fb-bigcode span:nth-child(odd){transform:rotate(-2deg);}.fb-bigcode span:nth-child(even){transform:rotate(1.5deg);}
.fb-tear{align-self:stretch;margin:4px -22px;border-top:3px dashed var(--ink);opacity:.35;position:relative;}
.fb-ticket .fb-sharebtns{width:100%;}.fb-ticket .fb-sharebtns .fb-btn{flex:1;}
.fb-ticket .fb-linkfield{border-width:2px;border-style:dashed;color:var(--muted);background:transparent;padding:8px 10px;}
/* word progress next to each name */
.fb-pips{font-family:'Space Mono',monospace;font-size:10.5px;font-weight:700;color:var(--muted);border-left:1.5px solid var(--line);padding-left:7px;margin-left:1px;line-height:1;display:inline-flex;align-items:center;}
.fb-pips.done{color:var(--green);}
.fb-pips .fb-pixicon{width:13px;height:13px;vertical-align:0;}
/* the bowl filling up */
.fb-meter{display:flex;flex-direction:column;gap:6px;width:100%;}
.fb-meterhead{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap;}
.fb-meterhead .fb-wordtotal b{display:inline-block;animation:fbpop .3s cubic-bezier(.2,.9,.3,1.5);}
.fb-meternote{font-family:'Space Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--green);}
.fb-meter.low .fb-meternote{color:var(--muted);}
.fb-meterbar{height:14px;border:2.5px solid var(--ink);border-radius:999px;background:var(--slip);overflow:hidden;}
.fb-meterbar i{display:block;height:100%;background:var(--green) repeating-linear-gradient(-45deg, rgba(255,255,255,.28) 0 6px, transparent 6px 12px);border-right:2.5px solid var(--ink);box-sizing:border-box;min-width:10px;transition:width .5s cubic-bezier(.2,.8,.3,1);}
.fb-meter.low .fb-meterbar i{background-color:var(--amber);}
/* guests: a status card that rides at the bottom of the screen */
.fb-waitcard{display:flex;flex-direction:column;gap:7px;background:var(--panel);border:3px solid var(--ink);border-radius:6px;padding:11px 14px 10px;box-shadow:6px 6px 0 var(--stageshadow);}
.fb-waitcard.todo{background:var(--amber);--muted:#14181D;--ink:#14181D;color:#14181D;}
.fb-waitline{margin:0;font-weight:800;font-size:14px;display:flex;align-items:center;gap:8px;}
.fb-waitcard .fb-rulesline{font-size:10.5px;}
.fb-waitdots{display:inline-flex;gap:3px;flex:none;}
.fb-waitdots i{width:6px;height:6px;border-radius:50%;background:var(--accent);animation:fbwait 1.1s ease-in-out infinite;}
[data-theme=dark] .fb-waitdots i{background:var(--ink);}
.fb-waitdots i:nth-child(2){animation-delay:.15s;}.fb-waitdots i:nth-child(3){animation-delay:.3s;}
@keyframes fbwait{0%,60%,100%{transform:translateY(0);opacity:.45;}30%{transform:translateY(-4px);opacity:1;}}
@media (prefers-reduced-motion:reduce){.fb-waitdots i,.fb-stepnum,.fb-stepcheck{animation:none;}}

/* ---- landing: a poster that plays the game at you ---- */
.fb-landing{display:flex;flex-direction:column;gap:22px;}
.fb-shell:has(.fb-landing) .fb-topbar{margin-bottom:6px;}
.fb-lhero{display:flex;flex-direction:column;align-items:center;gap:20px;text-align:center;padding:4px 2px 6px;}
.fb-lhead{display:flex;flex-direction:column;align-items:center;gap:10px;}
.fb-landing .fb-herobrand{color:#fff;font-size:clamp(64px,22vw,128px);line-height:.88;letter-spacing:.005em;text-shadow:6px 6px 0 #14181D;}
.fb-landing .fb-herotag{--ink:#14181D;background:#fff;color:#14181D;box-shadow:4px 4px 0 #14181D;transform:rotate(-2deg);}
.fb-demo{display:flex;flex-direction:column;align-items:center;gap:13px;width:100%;min-height:196px;justify-content:center;}
.fb-demoslip{--ink:#14181D;--slip:#fff;--shadow:#14181D;padding:20px 22px 16px;max-width:calc(100% - 16px);box-sizing:border-box;}
.fb-demoslip::before{background:radial-gradient(circle at 6px -2px, var(--stage) 0 5px, transparent 5.5px) repeat-x;background-size:12px 8px;}
.fb-demoslip .fb-word{font-size:clamp(34px,12vw,66px);}
.fb-demoround{display:inline-flex;align-items:center;gap:10px;text-align:left;color:#fff;animation:arrpop .4s cubic-bezier(.2,.9,.3,1.35);}
.fb-demoico{flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;background:#fff;color:#14181D;border:2.5px solid #14181D;border-radius:7px;box-shadow:3px 3px 0 #14181D;transform:rotate(-4deg);}
.fb-demoico .fb-pixicon{width:24px;height:24px;vertical-align:0;}
.fb-demoround b{display:block;font-family:Anton,sans-serif;font-weight:400;font-size:21px;letter-spacing:.03em;text-transform:uppercase;line-height:1.05;text-shadow:2px 2px 0 #14181D;}
.fb-demoround i{display:block;font-style:normal;font-family:'Space Mono',monospace;font-size:11.5px;font-weight:700;letter-spacing:.04em;opacity:.95;}
.fb-demodots{display:flex;gap:7px;}
.fb-demodots i{width:9px;height:9px;border-radius:50%;border:2px solid #14181D;background:rgba(255,255,255,.45);transition:transform .2s,background .2s;}
.fb-demodots i.on{background:#fff;transform:scale(1.35);}
.fb-landing .fb-cta{width:100%;max-width:440px;margin:0;}
.fb-landing .fb-cta .fb-btn{box-shadow:6px 6px 0 #14181D;}
.fb-ctamain{font-family:Anton,sans-serif;font-weight:400;font-size:25px;letter-spacing:.04em;text-transform:uppercase;padding:18px;}
.fb-ctamain,[data-theme=dark] .fb-ctamain{background:#14181D;color:#fff;border-color:#14181D;}
[data-theme=dark] .fb-landing .fb-cta .fb-ghost{box-shadow:6px 6px 0 #000;}
[data-theme=dark] .fb-landing .fb-cta .fb-btn{box-shadow:6px 6px 0 #000;}
[data-theme=dark] .fb-ctamain{border-color:#EDF0F3;}
.fb-landing .fb-free{margin:2px 0 0;color:#fff;font-family:'Space Mono',monospace;font-size:12px;font-weight:700;letter-spacing:.05em;text-align:center;}
.fb-landing>.fb-card{box-shadow:7px 7px 0 var(--stageshadow);}
.fb-lsect{margin:0;font-family:Anton,sans-serif;font-weight:400;font-size:clamp(30px,9vw,44px);line-height:1;text-transform:uppercase;color:#fff;text-shadow:4px 4px 0 #14181D;}
.fb-lsectsub{margin:6px 0 14px;color:#fff;font-weight:600;font-size:15px;}
.fb-rtiles{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;}
.fb-rtiles li{display:flex;align-items:center;gap:12px;background:var(--tc);color:#fff;border:3px solid #14181D;border-radius:7px;padding:10px 14px 10px 10px;box-shadow:5px 5px 0 #14181D;transition:transform .25s cubic-bezier(.2,.9,.3,1.3);}
.fb-rtiles li.now{transform:translateX(6px) rotate(-.8deg);}
.fb-rtnum{flex:none;width:34px;text-align:center;font-family:Anton,sans-serif;font-size:40px;line-height:1;text-shadow:3px 3px 0 #14181D;}
.fb-rtico{flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;background:#fff;color:#14181D;border:2.5px solid #14181D;border-radius:7px;}
.fb-rtico .fb-pixicon{width:24px;height:24px;vertical-align:0;}
.fb-rttext{min-width:0;text-align:left;}
.fb-rttext b{display:block;font-family:Anton,sans-serif;font-weight:400;font-size:21px;letter-spacing:.03em;text-transform:uppercase;line-height:1.1;}
.fb-rttext i{display:block;font-style:normal;font-size:13.5px;font-weight:600;line-height:1.3;opacity:.96;}
.fb-shell:has(.fb-landing) .fb-foot,.fb-landing .fb-foot{color:#fff;}
@media (min-width:900px){
  .fb-shell:has(.fb-landing){max-width:1040px;}
  .fb-landing{gap:34px;}
  .fb-lhero{display:grid;grid-template-columns:1.05fr 1fr;grid-template-areas:"head demo" "cta demo";gap:26px 40px;align-items:center;text-align:left;padding:28px 0 20px;}
  .fb-lhead{grid-area:head;align-items:flex-start;align-self:end;}
  .fb-landing .fb-herobrand{font-size:clamp(110px,12.5vw,168px);text-shadow:9px 9px 0 #14181D;}
  .fb-landing .fb-herotag{font-size:26px;margin-top:10px;}
  .fb-demo{grid-area:demo;min-height:320px;gap:20px;}
  .fb-demoslip{padding:34px 34px 28px;}
  .fb-demoslip .fb-word{font-size:clamp(56px,6.4vw,92px);}
  .fb-demoround b{font-size:28px;}.fb-demoround i{font-size:13px;}
  .fb-landing .fb-cta{grid-area:cta;align-self:start;}
  .fb-landing .fb-free{text-align:left;}
  .fb-how{flex-direction:row;gap:26px;}.fb-how li{flex:1;flex-direction:column;gap:10px;}
  .fb-lhow{padding:28px;}
  .fb-rtiles{flex-direction:row;gap:14px;}
  .fb-rtiles li{flex:1;flex-direction:column;align-items:flex-start;gap:10px;padding:16px 14px 18px;position:relative;}
  .fb-rtiles li.now{transform:translateY(-8px) rotate(-1deg);}
  .fb-rtnum{position:absolute;top:8px;right:12px;font-size:54px;width:auto;}
  .fb-labout{max-width:640px;}
}
@media (prefers-reduced-motion:reduce){.fb-demoround{animation:none;}.fb-rtiles li{transition:none;}}

/* ---- joining: code tiles, your figure, and a friendlier wait ---- */
.fb-joinh{font-size:clamp(30px,9vw,40px);}
.fb-codetiles{position:relative;display:flex;gap:6px;justify-content:space-between;}
.fb-codetiles span{flex:1;min-width:0;aspect-ratio:1/1.15;display:flex;align-items:center;justify-content:center;font-family:Anton,'Arial Narrow',sans-serif;font-size:clamp(24px,8.5vw,40px);
  text-transform:uppercase;letter-spacing:0;color:var(--ink);background:var(--slip);border:2.5px dashed var(--muted);border-radius:7px;transition:transform .1s,box-shadow .1s;}
.fb-codetiles span.filled{border-style:solid;border-color:var(--ink);box-shadow:3px 3px 0 var(--accent);animation:arrpop .22s cubic-bezier(.2,.9,.3,1.35);}
.fb-codetiles span.cur{border-style:solid;border-color:var(--ink);box-shadow:0 0 0 3px var(--accent);}
.fb-codetiles span.cur:not(.filled)::after{content:"";width:3px;height:48%;background:var(--ink);animation:fbcaret 1s steps(2,jump-none) infinite;}
@keyframes fbcaret{50%{opacity:0;}}
.fb-codetiles input{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;border:0;padding:0;margin:0;cursor:text;}
.fb-namerow{display:flex;align-items:flex-end;gap:12px;}
.fb-namerow .fb-label{flex:1;min-width:0;}
.fb-avatar{flex:none;display:inline-flex;background:var(--accent) radial-gradient(rgba(255,255,255,.2) 1.4px, transparent 2px) 0 0/10px 10px;border:2.5px solid var(--ink);border-radius:8px;box-shadow:3px 3px 0 var(--shadow);padding:5px 5px 0;transform:rotate(-3deg);animation:arrpop .35s cubic-bezier(.2,.9,.3,1.35);}
.fb-avatar svg{display:block;}
.fb-avatar.bounce svg{animation:fbbounce .7s ease-in-out infinite alternate;}
@keyframes fbbounce{to{transform:translateY(-5px);}}
.fb-connecting{gap:14px;}
.fb-bigcode.small span{font-size:22px;box-shadow:2px 2px 0 var(--accent);}
.fb-join .fb-start:disabled{font-family:Archivo,sans-serif;font-weight:800;font-size:16px;letter-spacing:0;text-transform:none;}
/* Murray, wherever he shows up */
.fb-murraypic{background:var(--accent) radial-gradient(rgba(255,255,255,.2) 1.4px, transparent 2px) 0 0/10px 10px;padding:6px 6px 0;transform:rotate(-3deg);}
.fb-arrchip svg{margin-bottom:-2px;}
@media (prefers-reduced-motion:reduce){.fb-avatar.bounce svg,.fb-codetiles span.cur::after{animation:none;}}

/* ---- final scoreboard: a winners' poster, then the reveal ---- */
.fb-endwrap{position:relative;gap:16px;}
.fb-endwrap>*:not(.fb-confetti){position:relative;z-index:1;}
.fb-endwrap>.fb-card{box-shadow:8px 8px 0 var(--stageshadow);overflow:visible;}
.fb-endwrap>.fb-btn{box-shadow:6px 6px 0 var(--stageshadow);}
.fb-winposter{display:flex;flex-direction:column;align-items:center;gap:11px;text-align:center;color:#fff;padding:4px 0 6px;}
.fb-winposter .fb-trophy{width:78px;height:78px;background:#fff;color:#14181D;border-color:#14181D;box-shadow:6px 6px 0 #14181D;border-radius:10px;}
.fb-winposter .fb-trophy .fb-pixicon{width:50px;height:50px;}
.fb-winname{margin:4px 0 0;font-family:Anton,'Arial Narrow',sans-serif;font-weight:400;text-transform:uppercase;line-height:.95;letter-spacing:.01em;color:#fff;text-shadow:5px 5px 0 #14181D;max-width:100%;}
.fb-winsub{margin:0;font-family:'Space Mono',monospace;font-weight:700;font-size:12.5px;letter-spacing:.08em;text-transform:uppercase;background:#14181D;color:#fff;padding:5px 12px;border-radius:4px;transform:rotate(-1.5deg);}
.fb-cast{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 12px;margin-top:8px;}
.fb-cast>span{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;}
.fb-cast svg{display:block;animation:fbbounce .55s ease-in-out infinite alternate;}
.fb-cast>span:nth-child(even) svg{animation-delay:.27s;}
.fb-cast i{font-style:normal;font-weight:800;font-size:12px;background:#fff;color:#14181D;border:2px solid #14181D;border-radius:999px;padding:1px 9px;max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.fb-endwrap .fb-rankrow{animation:fbrise .5s cubic-bezier(.2,.9,.3,1.2) both;}
@keyframes fbrise{from{opacity:0;transform:translateY(16px) scale(.96);}to{opacity:1;transform:none;}}
.fb-endwrap .fb-rankrow.top{background:var(--tc);color:#fff;padding:15px 14px;box-shadow:5px 5px 0 var(--shadow);}
.fb-endwrap .fb-rankrow.top::before{display:none;}
.fb-endwrap .fb-rankrow.top .fb-rank{color:#fff;width:26px;}
.fb-endwrap .fb-rankrow.top .fb-rank .fb-pixicon{width:24px;height:24px;vertical-align:-5px;}
.fb-endwrap .fb-rankrow.top .fb-rankname{font-size:18px;}
.fb-endwrap .fb-rankrow.top .fb-ranktotal,[data-theme=dark] .fb-endwrap .fb-rankrow.top .fb-ranktotal{color:#fff;font-size:34px;text-shadow:2px 2px 0 #14181D;}
.fb-endwrap .fb-rankrow.top .fb-youtag{background:#fff!important;color:#14181D;}
.fb-award.wide{grid-column:1 / -1;}
.fb-award .fb-recapwords{justify-content:flex-start;margin-top:2px;}
.fb-award .fb-recapwords i{font-style:normal;font-family:'Space Mono',monospace;font-weight:400;font-size:11px;color:var(--muted);margin-left:3px;}
.fb-award.wide .fb-awardico{color:var(--panel);}
.fb-thico{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:5px;border:2px solid var(--ink);color:#fff;}
.fb-thico .fb-pixicon{width:15px;height:15px;vertical-align:0;}
@media (max-width:370px){.fb-thico{width:19px;height:19px;border-width:1.5px;}.fb-thico .fb-pixicon{width:13px;height:13px;}.fb-endwrap .fb-table th,.fb-endwrap .fb-table td{padding:8px 2px;}}
.fb-table td{color:var(--muted);}.fb-table td.fb-tct{color:var(--tc);}
.fb-table td.best{color:var(--ink);font-weight:700;background:color-mix(in srgb, var(--amber) 28%, transparent);}
.fb-table td:last-child{color:var(--ink);}
.fb-endwait{margin:0;text-align:center;color:#fff;font-family:'Space Mono',monospace;font-weight:700;font-size:12.5px;}
@media (prefers-reduced-motion:reduce){.fb-cast svg,.fb-endwrap .fb-rankrow{animation:none;}}

/* ---- play: a cockpit for the clue-giver, a big clock for everyone else ---- */
.fb-cocktop{display:flex;align-items:center;justify-content:space-between;gap:10px;color:#fff;}
.fb-cockround{display:inline-flex;align-items:center;gap:7px;font-family:'Space Mono',monospace;font-weight:700;font-size:12.5px;letter-spacing:.1em;text-transform:uppercase;background:#14181D;color:#fff;border-radius:5px;padding:6px 11px 6px 8px;}
.fb-cockround .fb-pixicon{width:17px;height:17px;vertical-align:0;}
.fb-cocktop .fb-turncount,.fb-cocktop .fb-turncount.hot{color:#fff;font-size:11.5px;}
.fb-cocktop .fb-turncount b,[data-theme=dark] .fb-cocktop .fb-turncount b{color:#fff;font-size:34px;text-shadow:3px 3px 0 #14181D;vertical-align:-5px;}
.fb-cocktop .fb-turncount.hot .fb-pixicon{color:#FFD23F;width:22px;height:22px;}
.fb-shell:has(.fb-cockpit) .fb-topbar{display:none;}
.fb-cockpit{display:flex;flex-direction:column;gap:12px;min-height:calc(100vh - 36px);min-height:calc(100dvh - 36px);}
.fb-cockmid{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:10px 0;min-height:170px;}
.fb-cockpit .fb-slip{--ink:#14181D;--slip:#fff;--shadow:#14181D;padding:30px 22px 26px;box-shadow:9px 9px 0 #14181D;max-width:calc(100% - 14px);box-sizing:border-box;}
.fb-cockpit .fb-slip::before{display:none;}
.fb-cockrule{margin:0;text-align:center;color:#fff;font-size:13.5px;font-weight:600;line-height:1.35;max-width:34ch;text-wrap:balance;}
.fb-cockrule b{font-family:'Space Mono',monospace;font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;background:#14181D;color:#fff;border-radius:4px;padding:2px 7px;margin-right:6px;}
/* the time bar */
.fb-tbar{display:flex;align-items:center;gap:12px;--zone:var(--green);}
.fb-tbar.yellow{--zone:var(--amber);}.fb-tbar.red{--zone:var(--red);}
.fb-tbarsecs{flex:none;min-width:1.5em;text-align:center;font-family:Anton,'Arial Narrow',sans-serif;font-size:clamp(46px,14vw,64px);line-height:.9;color:#fff;text-shadow:4px 4px 0 #14181D;font-variant-numeric:tabular-nums;}
.fb-tbar.pulse .fb-tbarsecs{animation:fbpop .35s cubic-bezier(.2,.9,.3,1.5);}
.fb-tbartrack{flex:1;height:26px;background:#fff;border:3px solid #14181D;border-radius:999px;box-shadow:4px 4px 0 #14181D;overflow:hidden;}
.fb-tbartrack i{display:block;height:100%;background:var(--zone) repeating-linear-gradient(-45deg, rgba(255,255,255,.25) 0 8px, transparent 8px 16px);border-right:3px solid #14181D;box-sizing:border-box;transition:width 1s linear, background-color .3s;}
.fb-tbar.paused{filter:grayscale(1);opacity:.7;}
/* the dock: everything the thumb needs, pinned to the bottom */
.fb-dock{position:-webkit-sticky;position:sticky;bottom:0;display:flex;flex-direction:column;gap:10px;padding:6px 0 calc(8px + env(safe-area-inset-bottom, 0px));}
.fb-dock .fb-small{background:#14181D;color:#fff;border-color:#14181D;box-shadow:3px 3px 0 rgba(20,24,29,.45);}
.fb-dock .fb-small:disabled{background:transparent;color:rgba(255,255,255,.75);border:2.5px dashed rgba(255,255,255,.7);opacity:1;box-shadow:none;}
.fb-dock .fb-correct,[data-theme=dark] .fb-dock .fb-correct{flex-direction:row;justify-content:center;background:#fff;color:#14181D;border:4px solid #14181D;box-shadow:8px 8px 0 #14181D;font-size:clamp(38px,12vw,52px);padding:22px 16px;min-height:104px;}
.fb-dock .fb-correct:active:not(:disabled){transform:translate(6px,6px);box-shadow:2px 2px 0 #14181D;}
.fb-dock .fb-correct:hover:not(:disabled){box-shadow:9px 9px 0 #14181D;}
.fb-dock .fb-correct:disabled{background:transparent;color:rgba(255,255,255,.8);border:4px dashed rgba(255,255,255,.75);box-shadow:none;opacity:1;}
.fb-dock .fb-correct .fb-pixicon{width:38px!important;height:38px!important;vertical-align:0;margin-right:8px;opacity:1;}
.fb-cockleft{margin:0;text-align:center;color:#fff;font-family:'Space Mono',monospace;font-weight:700;font-size:11px;letter-spacing:.06em;text-transform:uppercase;opacity:.92;}
/* a green wink across the screen each time one lands */
.fb-hit{position:fixed;inset:0;z-index:40;pointer-events:none;background:var(--green);animation:fbhit .4s ease-out both;}
@keyframes fbhit{0%{opacity:.5;}100%{opacity:0;}}
/* watchers */
.fb-watchstage{display:flex;flex-direction:column;gap:14px;}
.fb-watchstage .fb-vtimer{width:min(230px,58vw);margin:2px auto 6px;}
.fb-watchstage .fb-vt-disc{border-color:#14181D;box-shadow:7px 7px 0 #14181D;}
.fb-watchstage>.fb-card{box-shadow:8px 8px 0 var(--stageshadow);}
@media (prefers-reduced-motion:reduce){.fb-hit{display:none;}.fb-tbartrack i{transition:none;}}

/* ---- round transition: last round's result, the new rules, one big resume ---- */
.fb-rt{--rtbg:var(--accent);gap:16px;padding-bottom:0;}
[data-theme=dark] .fb-rt{--rtbg:color-mix(in srgb, var(--accent) 56%, #0B0D10);}
.fb-rt>*{max-width:500px;width:100%;box-sizing:border-box;flex:none;animation:rtin .45s cubic-bezier(.2,.8,.3,1) both;}
.fb-rt>:nth-child(2){animation-delay:.12s;}.fb-rt>:nth-child(3){animation-delay:.24s;}.fb-rt>:nth-child(4){animation-delay:.34s;}.fb-rt>:nth-child(5){animation-delay:.42s;}
@keyframes rtin{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:none;}}
.fb-rt.fb-poster>:last-child{margin-top:auto;margin-bottom:0;}
.fb-rtprev{display:flex;flex-direction:column;align-items:center;gap:8px;color:#fff;border-bottom:2px dashed rgba(255,255,255,.45);padding-bottom:14px;}
.fb-rtprevhead{font-family:'Space Mono',monospace;font-weight:700;font-size:11.5px;letter-spacing:.14em;text-transform:uppercase;opacity:.92;}
.fb-rtprevhead .fb-pixicon{width:14px;height:14px;vertical-align:-2px;}
.fb-rtchips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;}
.fb-rtchip{display:inline-flex;align-items:center;gap:7px;min-width:0;max-width:100%;background:#fff;color:#14181D;border:2.5px solid #14181D;border-left:8px solid var(--tc);border-radius:6px;padding:4px 10px 4px 8px;font-weight:700;font-size:13.5px;}
.fb-rtchip i{font-style:normal;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}
.fb-rtchip b{font-family:Anton,sans-serif;font-weight:400;font-size:19px;line-height:1;}
.fb-rtchip.win{box-shadow:3px 3px 0 #14181D;transform:rotate(-1.5deg);}
.fb-rtchip .fb-pixicon{width:16px;height:16px;flex:none;color:#B77A00;}
.fb-rthead{position:relative;isolation:isolate;}
.fb-rtnum{position:absolute;z-index:-1;top:50%;left:50%;transform:translate(-50%,-54%);font-family:Anton,sans-serif;font-size:min(78vw,340px);line-height:.8;color:rgba(255,255,255,.16);text-shadow:none;white-space:nowrap;pointer-events:none;user-select:none;}
.fb-rtgloss{font-family:'Space Mono',monospace;font-weight:700;font-size:13px;letter-spacing:.06em;text-transform:uppercase;}
.fb-rtrules{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.fb-rtrule{background:var(--panel);color:var(--ink);border:3px solid #14181D;border-radius:8px;box-shadow:5px 5px 0 var(--stageshadow);padding:26px 12px 12px;position:relative;}
.fb-rtrule p{margin:0;font-weight:700;font-size:15px;line-height:1.3;text-wrap:balance;}
.fb-rttag{position:absolute;top:-11px;left:10px;display:inline-flex;align-items:center;gap:5px;font-family:'Space Mono',monospace;font-weight:700;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#fff;border:2.5px solid #14181D;border-radius:4px;padding:3px 8px;}
.fb-rttag .fb-pixicon{width:13px;height:13px;vertical-align:0;}
.fb-rtrule.do .fb-rttag{background:#17805A;}.fb-rtrule.dont .fb-rttag{background:#C92A24;}
.fb-rtrule.dont{transform:rotate(.8deg);}.fb-rtrule.do{transform:rotate(-.8deg);}
.fb-rtsetup,.fb-rtbowl{grid-column:1/-1;margin:0;text-align:center;color:#fff;font-weight:700;font-size:14px;line-height:1.35;text-wrap:balance;}
.fb-rtsetup{background:#14181D;border-radius:6px;padding:9px 12px;margin-bottom:8px;}
.fb-rtsetup .fb-pixicon,.fb-rtbowl .fb-pixicon{width:16px;height:16px;vertical-align:-3px;margin-right:4px;}
.fb-rtbowl{font-family:'Space Mono',monospace;font-size:12px;margin-top:2px;}
.fb-rttrack{list-style:none;margin:0;padding:0;display:flex;justify-content:center;gap:6px;}
.fb-rttrack li{flex:1 1 0;min-width:0;max-width:84px;display:flex;flex-direction:column;align-items:center;gap:5px;color:var(--muted);}
.fb-rttile{display:flex;align-items:center;justify-content:center;width:100%;max-width:46px;aspect-ratio:1;border:2.5px solid var(--line);border-radius:8px;background:var(--slip);}
.fb-rttile .fb-pixicon{width:58%;height:58%;vertical-align:0;}
.fb-rtname{font-family:'Space Mono',monospace;font-weight:700;font-size:9px;letter-spacing:.04em;text-transform:uppercase;text-align:center;line-height:1.15;overflow-wrap:anywhere;}
.fb-rttrack li.done .fb-rttile{background:var(--dc);border-color:var(--ink);color:#fff;}
.fb-rttrack li.now{color:var(--ink);}
.fb-rttrack li.now .fb-rttile{background:var(--dc);border-color:var(--ink);color:#fff;box-shadow:3px 3px 0 var(--shadow);transform:scale(1.12) rotate(-4deg);animation:arrpop .5s .6s cubic-bezier(.2,.9,.3,1.35) both;}
.fb-rtdock{position:sticky;bottom:0;z-index:2;display:flex;flex-direction:column;gap:8px;width:calc(100% + 24px);max-width:524px;margin-inline:-12px;padding:24px 12px max(18px, env(safe-area-inset-bottom));background:linear-gradient(to bottom, transparent, var(--rtbg) 26px);}
.fb-rtleft{margin:0;text-align:center;color:#fff;font-family:'Space Mono',monospace;font-size:12.5px;text-wrap:balance;}
.fb-rtleft b{font-family:Anton,sans-serif;font-weight:400;font-size:20px;letter-spacing:.03em;}
.fb-rtgo{width:100%;min-height:76px;background:#fff;color:#14181D;border:4px solid #14181D;border-radius:10px;box-shadow:7px 7px 0 var(--stageshadow);font-family:Anton,sans-serif;font-weight:400;font-size:30px;letter-spacing:.04em;text-transform:uppercase;}
.fb-rtgo:hover{background:#fff;}
.fb-rtgo .fb-pixicon{width:26px!important;height:26px!important;vertical-align:-2px;}
.fb-rtwait{margin:0;display:flex;align-items:center;justify-content:center;gap:10px;background:#14181D;color:#fff;border-radius:8px;padding:12px 14px;font-weight:700;font-size:15px;}
.fb-rtwait span{min-width:0;}
@media (max-width:370px){.fb-rtleft{font-size:11px;letter-spacing:-.02em;}.fb-rtleft b{font-size:17px;}.fb-rtrule p{font-size:13.5px;}.fb-rtrule{padding:24px 10px 10px;}.fb-rtgo{font-size:26px;min-height:68px;}}
@media (prefers-reduced-motion:reduce){.fb-rt>*,.fb-rttrack li.now .fb-rttile{animation:none;}}

/* ---- ready: the team that is up owns the stage, start sits under the thumb ---- */
.fb-readystage{--rtbg:var(--accent);display:flex;flex-direction:column;gap:16px;}
[data-theme=dark] .fb-readystage{--rtbg:color-mix(in srgb, var(--accent) 56%, #0B0D10);}
.fb-rdleft{font-family:'Space Mono',monospace;font-weight:700;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#fff;text-align:right;}
.fb-readystage .fb-bowlleft{display:none;}
.fb-readystage .fb-recap{box-shadow:6px 6px 0 var(--stageshadow);}
.fb-rdhero{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;color:#fff;padding:8px 0 2px;animation:rtin .45s cubic-bezier(.2,.8,.3,1) both;}
.fb-rdname{margin:0;font-family:Anton,'Arial Narrow',sans-serif;font-weight:400;line-height:.95;text-transform:uppercase;letter-spacing:.01em;color:#fff;text-shadow:5px 5px 0 #14181D;white-space:nowrap;max-width:100%;}
.fb-rdline{list-style:none;margin:2px 0 0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:8px 8px;}
.fb-rdline li{position:relative;display:inline-flex;align-items:center;gap:7px;max-width:100%;background:#fff;color:#14181D;border:2.5px solid #14181D;border-radius:999px;padding:3px 12px 3px 5px;font-weight:700;font-size:13.5px;}
.fb-rdline li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}
.fb-rdline li em{font-style:normal;font-weight:600;opacity:.65;}
.fb-rdline li.next{box-shadow:3px 3px 0 #14181D;transform:rotate(-2deg);margin-top:8px;}
.fb-rdline li b{position:absolute;top:-11px;right:8px;font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.1em;text-transform:uppercase;background:#FFD23F;color:#14181D;border:2px solid #14181D;border-radius:4px;padding:1px 5px;}
.fb-rdnote{margin:0;font-weight:600;font-size:14.5px;line-height:1.35;max-width:34ch;text-wrap:balance;}
.fb-readystage .fb-rtrules{margin-top:8px;}
.fb-readystage>.fb-rdcard{box-shadow:8px 8px 0 var(--stageshadow);}
.fb-rddock{position:-webkit-sticky;position:sticky;bottom:0;z-index:5;display:flex;flex-direction:column;gap:8px;margin:0 -12px;padding:22px 12px calc(12px + env(safe-area-inset-bottom, 0px));background:linear-gradient(to bottom, transparent, var(--rtbg) 24px);}
.fb-rdinherit{margin:0;text-align:center;color:#fff;font-family:'Space Mono',monospace;font-size:12px;text-wrap:balance;}
.fb-readystage .fb-rtgo,[data-theme=dark] .fb-readystage .fb-rtgo{background:#fff;color:#14181D;border:4px solid #14181D;box-shadow:7px 7px 0 #14181D;min-height:84px;font-size:clamp(30px,9.5vw,40px);}
.fb-readystage .fb-rtgo:hover:not(:disabled){box-shadow:8px 8px 0 #14181D;}
.fb-readystage .fb-rtgo:active:not(:disabled){transform:translate(5px,5px);box-shadow:2px 2px 0 #14181D;}
.fb-readystage .fb-rtgo .fb-pixicon{width:30px!important;height:30px!important;margin-right:8px;}
@media (prefers-reduced-motion:reduce){.fb-rdhero{animation:none;}}

/* ---- host controls: a pill on the stage that opens a bottom sheet ---- */
.fb-hostpill{position:relative;flex:none;display:inline-flex;align-items:center;gap:6px;min-height:36px;background:#FFD23F;color:#14181D;border:2.5px solid #14181D;border-radius:999px;box-shadow:3px 3px 0 #14181D;padding:4px 12px 4px 9px;font-family:'Space Mono',monospace;font-weight:700;font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;}
.fb-hostpill::after{content:"";position:absolute;inset:-7px;}
.fb-hostpill:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #14181D;}
.fb-hostpill:focus-visible,.fb-sheetx:focus-visible,.fb-hostact:focus-visible{outline:3px solid #fff;outline-offset:3px;}
.fb-hostpill .fb-pixicon{width:15px;height:15px;vertical-align:0;}
.fb-hostpill.paused{background:#fff;animation:fbblink 1.1s steps(2) infinite;}
@keyframes fbblink{50%{background:#FFD23F;}}
.fb-hostpill i{position:absolute;top:-9px;right:-7px;min-width:20px;height:20px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:11px;letter-spacing:0;background:#E0322B;color:#fff;border:2px solid #14181D;border-radius:999px;padding:0 4px;}
.fb-rtdock .fb-hostpill{align-self:center;}
.fb-sheetwrap{position:fixed;inset:0;z-index:80;display:flex;align-items:flex-end;justify-content:center;background:rgba(11,13,16,.62);animation:fbfade .18s ease-out both;}
@keyframes fbfade{from{opacity:0;}}
.fb-sheet{width:100%;max-width:540px;max-height:92dvh;overflow-y:auto;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;background:var(--panel);color:var(--ink);border:3px solid var(--ink);border-bottom:none;border-radius:16px 16px 0 0;padding:14px max(16px, env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left));animation:fbsheet .26s cubic-bezier(.2,.8,.3,1) both;outline:none;}
@keyframes fbsheet{from{transform:translateY(40%);opacity:.4;}}
.fb-sheethead{display:flex;align-items:center;justify-content:space-between;gap:10px;}
.fb-sheethead h2{margin:0;font-family:Anton,sans-serif;font-weight:400;font-size:24px;letter-spacing:.03em;text-transform:uppercase;}
.fb-sheethead h2 .fb-pixicon{width:22px;height:22px;vertical-align:-3px;color:#B77A00;}
.fb-sheetx{flex:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center;background:var(--slip);color:var(--ink);border:2.5px solid var(--ink);border-radius:8px;cursor:pointer;}
.fb-sheetx .fb-pixicon{width:20px;height:20px;}
.fb-hostact{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:3px;width:100%;min-height:64px;text-align:left;background:var(--slip);color:var(--ink);border:2.5px solid var(--ink);border-radius:8px;box-shadow:4px 4px 0 var(--shadow);padding:10px 14px;font-family:inherit;cursor:pointer;transition:transform .07s,box-shadow .07s;}
.fb-hostact:active{transform:translate(3px,3px);box-shadow:1px 1px 0 var(--shadow);}
.fb-hostact b{font-family:Anton,sans-serif;font-weight:400;font-size:20px;letter-spacing:.03em;text-transform:uppercase;}
.fb-hostact b .fb-pixicon{width:19px;height:19px;vertical-align:-2px;margin-right:4px;}
.fb-hostact span{font-size:13px;font-weight:600;line-height:1.3;color:var(--muted);}
.fb-hostact.main{background:var(--amber);min-height:78px;--muted:#3a3320;color:#14181D;}
.fb-hostact.main b{font-size:26px;}
.fb-hostact.main.on{background:var(--green);color:#fff;--muted:#eafff5;}
.fb-hostact.danger b{color:var(--red);}
.fb-hostact.armed{background:var(--red);color:#fff;align-items:center;}
.fb-hostact.armed b,.fb-hostact.danger.armed b{color:#fff;}
.fb-sheetroom{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:2px dashed var(--line);padding-top:12px;margin-top:4px;}
.fb-sheetroom>div{display:flex;align-items:baseline;gap:9px;min-width:0;}
.fb-sheetroom span{font-family:'Space Mono',monospace;font-weight:700;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);}
.fb-sheetroom b{font-family:Anton,sans-serif;font-weight:400;font-size:26px;letter-spacing:.12em;text-transform:uppercase;}
.fb-sheetroom .fb-btn{flex:none;width:auto;}
.fb-sheetteams{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px;}
.fb-sheetteams li{border-left:6px solid var(--tc);padding:2px 0 2px 10px;display:flex;flex-direction:column;gap:5px;}
.fb-sheetteam{font-weight:800;font-size:13.5px;}
.fb-sheetplayers{display:flex;flex-wrap:wrap;gap:5px 6px;}
.fb-sheetplayers>span{display:inline-flex;align-items:center;gap:5px;background:var(--slip);border:2px solid var(--line);border-radius:999px;padding:1px 9px 1px 3px;font-size:12.5px;font-weight:700;}
.fb-sheetplayers>span.away{border-color:var(--red);border-style:dashed;}
.fb-sheetplayers>span.away canvas,.fb-sheetplayers>span.away svg{filter:grayscale(1);opacity:.55;}
.fb-sheetplayers em{font-style:normal;font-family:'Space Mono',monospace;font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:var(--red);}
.fb-sheetnote{margin:2px 0 0;font-size:12px;color:var(--muted);text-align:center;}
.fb-sheetnote .fb-pixicon{width:13px;height:13px;vertical-align:-2px;}
@media (max-width:370px){.fb-hostpill{font-size:10.5px;padding:4px 9px 4px 7px;letter-spacing:.06em;}.fb-cocktop{gap:6px;}}
@media (prefers-reduced-motion:reduce){.fb-sheet,.fb-sheetwrap,.fb-hostpill.paused{animation:none;}}

/* ---- watching a turn: a job, a big clock, and a tally that grows ---- */
.fb-watchstage{gap:12px;}
.fb-wrole{display:flex;justify-content:center;margin-top:2px;}
.fb-watchstage.guess .fb-wrole .fb-posterkick{background:#fff;color:#14181D;border:2.5px solid #14181D;box-shadow:3px 3px 0 #14181D;font-size:13px;transform:rotate(-1.5deg);}
.fb-watchstage .fb-vtimer{width:min(250px,62vw,38dvh);margin:4px auto 2px;}
.fb-watchstage .fb-vt-secs{font-size:clamp(44px,17vw,68px);}
.fb-wgiver{display:flex;align-items:center;justify-content:center;gap:12px;color:#fff;min-width:0;}
.fb-wgiver .fb-avatar{background:#fff;border-color:#14181D;box-shadow:4px 4px 0 #14181D;transform:rotate(-4deg);}
.fb-wgiver p{margin:0;min-width:0;display:flex;flex-direction:column;gap:1px;text-align:left;}
.fb-wgiver b{font-family:Anton,'Arial Narrow',sans-serif;font-weight:400;font-size:clamp(26px,8.5vw,36px);line-height:1;text-transform:uppercase;letter-spacing:.02em;text-shadow:3px 3px 0 #14181D;overflow-wrap:anywhere;}
.fb-wgiver span{font-family:'Space Mono',monospace;font-weight:700;font-size:11.5px;letter-spacing:.04em;text-transform:uppercase;opacity:.95;}
.fb-wtally{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:7px;min-height:44px;border:2.5px dashed rgba(255,255,255,.6);border-radius:10px;padding:8px 10px;}
.fb-wtally i{display:flex;align-items:center;justify-content:center;width:30px;height:36px;background:#fff;color:#17805A;border:2.5px solid #14181D;border-radius:4px;box-shadow:2px 2px 0 #14181D;transform:rotate(var(--r,0deg));}
.fb-wtally i:last-child{animation:arrpop .4s cubic-bezier(.2,.9,.3,1.5) both;}
.fb-wtally i .fb-pixicon{width:18px;height:18px;}
.fb-wnone{color:#fff;font-weight:600;font-size:13.5px;text-align:center;text-wrap:balance;}
.fb-watchstage .fb-cockrule{align-self:center;}
@media (prefers-reduced-motion:reduce){.fb-wtally i:last-child{animation:none;}}

/* ---- dark theme: same hard edges, inverted - light ink on a night desk ---- */
[data-theme=dark] .fb-root{
  --paper:#0F1215; --panel:#191E24; --slip:#232A32; --ink:#EDF0F3; --muted:#9BA4AE; --line:#343D47;
  --green:#1FB98C; --amber:#F2A93B; --red:#F0524B; --paper0:rgba(15,18,21,0); --shadow:#687380;
  --track:rgba(237,240,243,.16);
  --glow1:rgba(120,140,165,.16); --glow2:rgba(120,140,165,.08); --shade:rgba(0,0,0,.35);
  color-scheme:dark;
}
/* the hero poster keeps its daylight colours */
[data-theme=dark] .fb-hero{--ink:#14181D;--paper:#E7EAED;--panel:#FBFCFD;--slip:#FFFFFF;--muted:#5C636C;border-color:#EDF0F3;}
/* team and round colours are tuned for white paper; as text on dark they get lifted */
.fb-tct{color:var(--tc);}
[data-theme=dark] .fb-tct,[data-theme=dark] .fb-joinbtn:hover,[data-theme=dark] .fb-ranktotal,[data-theme=dark] .fb-stand b{color:color-mix(in srgb, var(--tc) 52%, #fff);}
[data-theme=dark] .fb-recaphead{color:color-mix(in srgb, var(--tc,var(--ink)) 52%, #fff);}
[data-theme=dark] .fb-turncount b{color:color-mix(in srgb, var(--tc,var(--accent)) 52%, #fff);}
[data-theme=dark] .fb-wordtotal b,[data-theme=dark] .fb-yourwordsnum,[data-theme=dark] .fb-connstep.now .fb-connmark,[data-theme=dark] .fb-sliprow span,
[data-theme=dark] .fb-code,[data-theme=dark] .fb-roundtag,[data-theme=dark] .fb-nextsetup,[data-theme=dark] .fb-nextsetup .fb-nextsetuphead{color:color-mix(in srgb, var(--accent) 52%, #fff);}
[data-theme=dark] .fb-modal:not(.fb-poster){background:rgba(0,0,0,.66);}
/* the QR code stays black-on-white so every camera can read it */
`;
