/*!
 * giving-slider
 * A dependency-free web component: a donor drags to choose a gift and sees
 * what it does, as impact stats, a grid of units that fills up (food boxes,
 * Bibles, medical kits...) and a small animated scene.
 *
 * Usage:
 *   <script src="giving-slider.js" defer></script>
 *   <giving-slider min="10" max="1000" value="520" presets="10,50,100,300,500"
 *                  unit="box" scene="truck"
 *                  donate-url="https://example.org/donate?amount={amount}">
 *     <giving-stat per-dollar="2" format="currency" highlight>for our community, with the match</giving-stat>
 *     <giving-stat per-dollar="100">pounds of food delivered</giving-stat>
 *   </giving-slider>
 *
 * The component never collects or stores donor information. It only passes
 * the chosen amount on to your own donation page.
 */
(function () {
  'use strict';

  if (typeof window === 'undefined' || !window.customElements) return;
  if (customElements.get('giving-slider')) return;

  /* ------------------------------------------------------------------ */
  /* Styles                                                              */
  /* ------------------------------------------------------------------ */

  var STYLES = `
:host {
  --gs-navy: #232a5e;
  --gs-cream: #fdf6e4;
  --gs-paper: #ffffff;
  --gs-yellow: #f8c300;
  --gs-sky: #a8dbf6;
  --gs-box: #c9935a;
  --gs-box-tape: #e7c08e;
  --gs-unit: #c9935a;
  --gs-grass: #9fd47a;
  --gs-muted: #4b5279;
  --gs-line: #e6e0cf;
  --gs-font: "Rubik", "Nunito", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --gs-mono: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  display: block;
  container-type: inline-size;
  font-family: var(--gs-font);
  color: var(--gs-navy);
  padding: 0 12px 12px 0;
}
:host([hidden]) { display: none; }
* { box-sizing: border-box; }

.card {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  border: 3px solid var(--gs-navy);
  border-radius: 36px;
  overflow: hidden;
  background: var(--gs-paper);
  box-shadow: 12px 12px 0 var(--gs-sky);
}

/* ---------- left: controls ---------- */
.controls { background: var(--gs-cream); padding: 40px 40px 44px; }
.headline { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; margin: 0; }
.amount {
  font-size: calc(clamp(52px, 8cqi, 88px) * var(--gs-shrink, 1)); font-weight: 900; line-height: 1;
  letter-spacing: -0.02em; font-variant-numeric: tabular-nums;
}
.hint { margin: -14px 0 24px; font-size: 15px; font-weight: 600; color: var(--gs-muted); }
.hint:empty { display: none; }
.amount-caption { font-size: 26px; font-weight: 600; color: var(--gs-muted); }

.slider { margin: 30px 0 28px; }
input[type=range] {
  -webkit-appearance: none; appearance: none;
  width: 100%; height: 24px; margin: 0; background: transparent; cursor: pointer;
}
input[type=range]:focus { outline: none; }
input[type=range]::-webkit-slider-runnable-track {
  height: 10px; border-radius: 999px;
  background:
    linear-gradient(to right, var(--gs-navy) var(--gs-fill, 0%), transparent var(--gs-fill, 0%)),
    #e9e9e9;
  box-shadow: inset 0 0 0 1.5px #cfcfcf;
}
input[type=range]::-moz-range-track { height: 10px; border-radius: 999px; background: #e9e9e9; box-shadow: inset 0 0 0 1.5px #cfcfcf; }
input[type=range]::-moz-range-progress { height: 10px; border-radius: 999px; background: var(--gs-navy); }
input[type=range]::-webkit-slider-thumb {
  -webkit-appearance: none; appearance: none;
  width: 24px; height: 24px; margin-top: -7px; border-radius: 50%;
  background: var(--gs-navy); border: 0;
  transition: transform .15s ease;
}
input[type=range]::-moz-range-thumb { width: 24px; height: 24px; border: 0; border-radius: 50%; background: var(--gs-navy); }
input[type=range]:active::-webkit-slider-thumb { transform: scale(1.15); }
input[type=range]:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 4px var(--gs-cream), 0 0 0 7px var(--gs-navy); }
input[type=range]:focus-visible::-moz-range-thumb { box-shadow: 0 0 0 4px var(--gs-cream), 0 0 0 7px var(--gs-navy); }

/* The amount buttons share one row that spans exactly the slider's width. */
.presets { display: grid; grid-template-columns: repeat(var(--gs-n, 4), minmax(0, 1fr)); gap: 12px; margin-bottom: 28px; }
.presets:empty { display: none; }
.preset {
  font: inherit; font-size: 17px; font-weight: 800; color: var(--gs-navy);
  background: var(--gs-paper); border: 2.5px solid var(--gs-navy); border-radius: 999px;
  padding: 12px 6px; cursor: pointer; font-variant-numeric: tabular-nums; text-align: center;
  width: 100%; min-width: 0; white-space: nowrap;
  transition: background .15s ease, color .15s ease, transform .1s ease;
}
.preset.other { display: flex; align-items: center; justify-content: center; padding: 0 12px; cursor: text; }
.other .currency { display: none; }
.other:focus-within .currency, .other.filled .currency { display: inline; }
.other input {
  font: inherit; color: inherit; background: transparent; border: 0; outline: none;
  width: 100%; min-width: 0; padding: 12px 0; text-align: center; font-variant-numeric: tabular-nums;
}
.other:focus-within input, .other.filled input { text-align: left; }
.other input::placeholder { color: var(--gs-muted); opacity: .85; }
.other:focus-within { outline: 3px solid var(--gs-navy); outline-offset: 3px; }
.other.active { background: var(--gs-navy); color: var(--gs-paper); }
.other.active input::placeholder { color: var(--gs-paper); }
.preset:hover { background: color-mix(in srgb, var(--gs-yellow) 18%, var(--gs-paper)); }
.preset:active { transform: translateY(1px); }
.preset[aria-pressed=true] { background: var(--gs-navy); color: var(--gs-paper); }
.preset.other:hover { background: var(--gs-paper); }
.preset.other.active:hover { background: var(--gs-navy); }
.preset:focus-visible, .cta:focus-visible, .action:focus-visible { outline: 3px solid var(--gs-navy); outline-offset: 3px; }

.stats { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 0; padding: 0; list-style: none; }
.stat {
  background: var(--gs-paper); border: 2px solid var(--gs-line); border-radius: 20px;
  padding: 18px 22px; min-width: 0;
}
.stat:last-child:nth-child(odd) { grid-column: 1 / -1; }
.stats { container-type: inline-size; }
.stat-value {
  display: block; overflow: hidden; font-size: clamp(24px, 8.4cqi, 44px); font-weight: 900; line-height: 1.1;
  font-variant-numeric: tabular-nums; white-space: nowrap;
}
.stat:last-child:nth-child(odd) .stat-value { font-size: clamp(24px, 9.5cqi, 44px); }
.stat-label { display: block; margin-top: 4px; font-size: 17px; color: var(--gs-muted); line-height: 1.3; }
.stat.highlight { background: var(--gs-navy); border-color: var(--gs-navy); }
.stat.highlight .stat-value { color: var(--gs-yellow); }
.stat.highlight .stat-label { color: var(--gs-paper); }

.cta {
  display: block; width: 100%; margin-top: 28px; padding: 18px 24px;
  font: inherit; font-size: 24px; font-weight: 800; text-align: center; text-decoration: none;
  color: var(--gs-navy); background: var(--gs-yellow);
  border: 3px solid var(--gs-navy); border-radius: 999px; cursor: pointer;
  box-shadow: 0 7px 0 var(--gs-navy);
  transition: transform .1s ease, box-shadow .1s ease, filter .15s ease;
}
.cta:hover { filter: brightness(1.04); }
.cta:active { transform: translateY(5px); box-shadow: 0 2px 0 var(--gs-navy); }

/* ---------- right: visual ---------- */
.visual { position: relative; display: flex; flex-direction: column; padding: 40px 40px 0; min-width: 0; overflow: hidden; }
.source {
  align-self: flex-start; margin: 0 0 22px;
  font-family: var(--gs-mono); font-size: 16px; font-weight: 700;
  letter-spacing: 0.08em; text-transform: uppercase;
  border: 2px dashed var(--gs-navy); border-radius: 999px; padding: 8px 16px;
}
.source:empty { display: none; }
.box-caption { margin: 0 0 14px; font-size: 19px; color: var(--gs-muted); }
.box-caption:empty { display: none; }

.boxes { display: grid; grid-template-columns: repeat(var(--gs-cols, 12), minmax(0, 1fr)); gap: 8px; }
.box { position: relative; aspect-ratio: 1; border-radius: 4px; border: 2px dashed #e3e3e3; transition: border-color .2s ease; }
.box.filled { border-color: transparent; }
.box { cursor: pointer; }
.box.preview:not(.filled) {
  border-color: color-mix(in srgb, var(--gs-navy) 55%, transparent);
  background: color-mix(in srgb, var(--gs-yellow) 22%, transparent);
}
.box.preview.filled svg { filter: brightness(1.08); }
.box-tip {
  position: absolute; z-index: 5; margin: 0; pointer-events: none;
  transform: translate(-50%, calc(-100% - 10px));
  font-size: 15px; font-weight: 800; white-space: nowrap; font-variant-numeric: tabular-nums;
  color: var(--gs-paper); background: var(--gs-navy); border-radius: 8px; padding: 6px 10px;
  opacity: 0; transition: opacity .12s ease;
}
.box-tip::after {
  content: ""; position: absolute; left: 50%; top: 100%; transform: translateX(-50%);
  border: 6px solid transparent; border-top-color: var(--gs-navy);
}
.box-tip.show { opacity: 1; }
.box svg {
  position: absolute; inset: -2px; width: calc(100% + 4px); height: calc(100% + 4px); overflow: visible;
  clip-path: inset(calc(100% - var(--gs-p, 0) * 100%) 0 0 0);
  opacity: 0; transform: translateY(-14px) scale(.85); transform-origin: 50% 100%;
  transition: opacity .25s ease, transform .3s cubic-bezier(.34,1.56,.64,1), clip-path .25s ease;
}
.box.filled svg { opacity: 1; transform: none; }

.road-scene { position: relative; flex: 1; min-height: 250px; margin: 24px -40px 0; }
.action {
  position: absolute; left: 40px; bottom: 72px; z-index: 2;
  font: inherit; font-size: 20px; font-weight: 800; color: var(--gs-navy);
  background: var(--gs-paper); border: 3px solid var(--gs-navy); border-radius: 999px;
  padding: 14px 28px; cursor: pointer; box-shadow: 0 5px 0 var(--gs-navy);
  transition: transform .1s ease, box-shadow .1s ease;
}
.action:active { transform: translateY(4px); box-shadow: 0 1px 0 var(--gs-navy); }
.scene {
  position: absolute; right: 24px; bottom: 26px; width: min(64%, 420px);
  transform-origin: 70% 100%;
}
.scene ::slotted(*), .scene svg { display: block; width: 100%; height: auto; overflow: visible; }
.road { position: absolute; left: 0; right: 0; bottom: 0; height: 34px; background: var(--gs-navy); }
.scene-truck .road {
  background:
    repeating-linear-gradient(to right, var(--gs-yellow) 0 48px, transparent 48px 96px) 0 50% / 100% 5px no-repeat,
    var(--gs-navy);
}
.scene svg * { transform-box: fill-box; transform-origin: center; }

/* Scene motion: .driving while the slider moves, .acting after the action button. */
.driving .scene ::slotted(*) { animation: gs-rumble .18s linear infinite; }
.acting .scene ::slotted(*) { animation: gs-bob .5s ease-in-out 2; }

.scene-truck.driving .scene { animation: gs-rumble .18s linear infinite; }
.scene-truck.driving .road { animation: gs-road .45s linear infinite; }
.puff { opacity: 0; }
.scene-truck.driving .puff { animation: gs-puff .9s ease-out infinite; }
.scene-truck.driving .puff:nth-of-type(2) { animation-delay: .2s; }
.scene-truck.driving .puff:nth-of-type(3) { animation-delay: .4s; }
.scene-truck.acting .scene { animation: gs-honk .5s ease-in-out 2; }
.lines { opacity: 0; }
.acting .lines { opacity: 1; animation: gs-blink .25s steps(2) 4; }

.scene-talk.driving .dot { animation: gs-hop .6s ease-in-out infinite; }
.scene-talk.driving .dot:nth-of-type(2) { animation-delay: .1s; }
.scene-talk.driving .dot:nth-of-type(3) { animation-delay: .2s; }
.scene-talk.acting .b1 { animation: gs-pop .45s ease-out; }
.scene-talk.acting .b2 { animation: gs-pop .45s ease-out .2s both; }

.beat { stroke-dasharray: 420; stroke-dashoffset: 0; }
.scene-ultrasound.driving .beat, .scene-ultrasound.acting .beat { animation: gs-trace 1s linear infinite; }
.scene-ultrasound.acting .heart { animation: gs-pulse .8s ease-in-out 3; }

.scene-plane.driving .cloud { animation: gs-drift 1.2s linear infinite; }
.scene-plane.driving .plane, .scene-plane.driving .speed { animation: gs-rumble .25s linear infinite; }
.scene-plane.acting .plane { animation: gs-takeoff 1.1s ease-in-out; }

.scene-farm.driving .chick { animation: gs-hop .4s ease-in-out infinite; }
.scene-farm.driving .chick:nth-of-type(2) { animation-delay: .13s; }
.scene-farm.driving .chick:nth-of-type(3) { animation-delay: .26s; }
.scene-farm.acting .hen { animation: gs-peck .3s ease-in-out 4; transform-origin: 30% 100%; }

/* ---------- celebration (gift typed beyond the slider) ---------- */
.celebrate { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 3; }
.confetti {
  position: absolute; left: 50%; top: 38%; width: 10px; height: 14px; border-radius: 2px;
  background: var(--c); opacity: 0;
  animation: gs-confetti 1.6s cubic-bezier(.2,.7,.4,1) var(--d) forwards;
}
.confetti.round { border-radius: 50%; width: 11px; height: 11px; }
.toast {
  position: absolute; left: 50%; top: 42%; z-index: 4; margin: 0; pointer-events: none;
  font-size: 22px; font-weight: 800; white-space: nowrap; color: var(--gs-navy);
  background: var(--gs-yellow); border: 3px solid var(--gs-navy); border-radius: 999px;
  padding: 10px 22px; box-shadow: 0 5px 0 var(--gs-navy);
  opacity: 0; transform: translateX(-50%) scale(.6);
}
.toast.show { animation: gs-toast 2.6s ease forwards; }
.box-caption.flash { animation: gs-flash 1.4s ease; border-radius: 8px; }
.boxes.stagger .box svg { transition-delay: calc(var(--gs-i, 0) * 9ms); }

.sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}

@keyframes gs-rumble { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2px); } }
@keyframes gs-road { from { background-position: 0 50%, 0 0; } to { background-position: -96px 50%, 0 0; } }
@keyframes gs-puff { from { opacity: .9; transform: translateX(0) scale(.6); } to { opacity: 0; transform: translateX(-30px) scale(1.4); } }
@keyframes gs-honk { 0%, 100% { transform: none; } 30% { transform: rotate(-2deg) translateY(-6px); } 60% { transform: rotate(1deg); } }
@keyframes gs-bob { 0%, 100% { transform: none; } 40% { transform: translateY(-8px); } }
@keyframes gs-blink { 0% { opacity: 1; } 100% { opacity: 0; } }
@keyframes gs-hop { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes gs-pop { 0% { transform: scale(1); } 40% { transform: scale(1.12) rotate(-2deg); } 100% { transform: scale(1); } }
@keyframes gs-trace { from { stroke-dashoffset: 420; } to { stroke-dashoffset: 0; } }
@keyframes gs-pulse { 0%, 100% { transform: scale(1); } 15% { transform: scale(1.35); } 30% { transform: scale(1); } 45% { transform: scale(1.25); } }
@keyframes gs-drift { from { transform: translateX(0); } to { transform: translateX(-40px); } }
@keyframes gs-takeoff { 0%, 100% { transform: none; } 45% { transform: translate(14px, -26px) rotate(-8deg); } }
@keyframes gs-confetti {
  0% { opacity: 1; transform: translate(-50%, 0) rotate(0) scale(.5); }
  35% { opacity: 1; transform: translate(calc(-50% + var(--x)), var(--y)) rotate(var(--r)) scale(1); }
  100% { opacity: 0; transform: translate(calc(-50% + var(--x) * 1.35), calc(var(--y) + 300px)) rotate(calc(var(--r) * 3)) scale(.9); }
}
@keyframes gs-toast {
  0% { opacity: 0; transform: translateX(-50%) scale(.6); }
  12% { opacity: 1; transform: translateX(-50%) scale(1.08); }
  20%, 82% { opacity: 1; transform: translateX(-50%) scale(1); }
  100% { opacity: 0; transform: translateX(-50%) scale(.95); }
}
@keyframes gs-flash { 0%, 60% { background: color-mix(in srgb, var(--gs-yellow) 55%, transparent); } 100% { background: transparent; } }
@keyframes gs-peck { 0%, 100% { transform: rotate(0); } 50% { transform: rotate(12deg); } }

@container (max-width: 860px) {
  .card { grid-template-columns: 1fr; }
  .controls { padding: 28px 24px 32px; }
  .visual { padding: 28px 24px 0; }
  .road-scene { margin: 20px -24px 0; min-height: 210px; }
  .action { left: 24px; }
}
@container (max-width: 460px) {
  .stats { grid-template-columns: 1fr; }
  .presets { gap: 8px; }
  .preset { font-size: 15px; }
  .preset.other { padding: 0 8px; }
  .cta { font-size: 20px; }
  .boxes { gap: 4px; }
  .scene { width: 72%; right: 8px; }
  .action { bottom: 150px; }
}
@media (prefers-reduced-motion: reduce) {
  .box svg { transition: opacity .2s ease; transform: none; }
  .card *, .scene ::slotted(*) { animation: none !important; }
  .confetti { display: none; }
  .toast.show { opacity: 1; transform: translateX(-50%); }
}
`;

  /* ------------------------------------------------------------------ */
  /* Artwork                                                             */
  /* ------------------------------------------------------------------ */

  // Tokens in the artwork are swapped for theme colours, so each piece
  // follows the --gs-* custom properties.
  function art(svg) {
    return svg
      .replace(/INK/g, 'var(--gs-navy)').replace(/ACC/g, 'var(--gs-yellow)')
      .replace(/SKY/g, 'var(--gs-sky)').replace(/PAPER/g, 'var(--gs-paper)')
      .replace(/UNIT/g, 'var(--gs-unit)').replace(/GRASS/g, 'var(--gs-grass)')
      .replace(/TAPE/g, 'var(--gs-box-tape)').replace(/BOX/g, 'var(--gs-box)');
  }

  /* Grid units, drawn in a 40 x 40 box. */
  var UNITS = {
    box: '<rect x="1.5" y="1.5" width="37" height="37" rx="4" style="fill:BOX;stroke:INK" stroke-width="2.5"/>' +
      '<rect x="18" y="2.8" width="5" height="34.4" style="fill:TAPE"/>',
    book: '<rect x="6" y="3" width="28" height="34" rx="3" style="fill:UNIT;stroke:INK" stroke-width="2.5"/>' +
      '<path d="M11 3v34" style="stroke:INK" stroke-width="2.5"/>' +
      '<path d="M22.5 11v15M17.5 16h10" style="stroke:PAPER" stroke-width="3" stroke-linecap="round"/>',
    heart: '<path d="M20 35 C 6 25, 2 17, 5 11 C 8 4, 17 4, 20 11 C 23 4, 32 4, 35 11 C 38 17, 34 25, 20 35 Z" style="fill:UNIT;stroke:INK" stroke-width="2.5" stroke-linejoin="round"/>',
    kit: '<path d="M14 10V6.5h12V10" style="fill:none;stroke:INK" stroke-width="2.5"/>' +
      '<rect x="3" y="10" width="34" height="26" rx="4" style="fill:PAPER;stroke:INK" stroke-width="2.5"/>' +
      '<path d="M17 16h6v4.5h4.5v6H23V31h-6v-4.5h-4.5v-6H17z" style="fill:UNIT"/>',
    chick: '<path d="M15 35v3.5M25 35v3.5" style="stroke:INK" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="19.5" cy="22" r="14" style="fill:ACC;stroke:INK" stroke-width="2.5"/>' +
      '<path d="M32.5 19.5l6 2.5-6 2.5z" style="fill:UNIT;stroke:INK" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<circle cx="26" cy="17" r="1.9" style="fill:INK"/>' +
      '<path d="M10 23c3-3.5 8-3.5 10 1" style="fill:none;stroke:INK" stroke-width="2.2" stroke-linecap="round"/>',
    hen: '<path d="M8 22c0-7 5-11 11-10 1-5 6-8 10-6 4 2 4 7 2 10 4 3 4 9 0 13-4 4-13 5-18 2-3-2-5-5-5-9z" style="fill:PAPER;stroke:INK" stroke-width="2.3" stroke-linejoin="round"/>' +
      '<path d="M26 6c0-3 3-4 4-1 2-2 4 0 3 2" style="fill:UNIT;stroke:INK" stroke-width="1.8"/>' +
      '<path d="M33 11l4 2-4 2z" style="fill:ACC;stroke:INK" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<circle cx="29.5" cy="11" r="1.4" style="fill:INK"/>' +
      '<path d="M13 22c3-3 8-2 9 2" style="fill:none;stroke:INK" stroke-width="2" stroke-linecap="round"/>'
  };

  /* Scenes, drawn in a 380 x 210 box. */
  var SCENES = {
    truck: {
      action: 'Honk honk!', sound: 'horn', label: 'Delivery truck',
      svg: '<ellipse cx="190" cy="110" rx="185" ry="90" style="fill:SKY;opacity:.45"/>' +
        '<g style="stroke:SKY" stroke-width="5" stroke-linecap="round"><path d="M40 70 L120 20 M30 120 L170 30 M45 160 L230 40 M110 175 L290 50 M200 175 L350 75"/></g>' +
        '<g style="fill:PAPER;stroke:INK" stroke-width="3"><circle class="puff" cx="34" cy="168" r="10"/><circle class="puff" cx="16" cy="160" r="13"/><circle class="puff" cx="-4" cy="166" r="9"/></g>' +
        '<g style="stroke:INK" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">' +
        '<rect x="48" y="36" width="200" height="128" rx="8" style="fill:PAPER"/>' +
        '<path d="M248 70 H300 Q312 70 318 82 L338 118 Q352 122 354 136 V164 H248 Z" style="fill:PAPER"/>' +
        '<path d="M262 82 H298 L316 116 H262 Z" style="fill:SKY"/>' +
        '<rect x="270" y="128" width="16" height="5" rx="2" style="fill:INK"/>' +
        '<rect x="44" y="164" width="314" height="12" rx="4" style="fill:INK"/>' +
        '<rect x="346" y="150" width="14" height="10" rx="2" style="fill:ACC"/></g>' +
        '<line x1="62" y1="140" x2="236" y2="140" stroke="#e0453a" stroke-width="5" stroke-dasharray="14 8" stroke-linecap="round"/>' +
        '<text class="truck-label" x="148" y="104" text-anchor="middle" font-size="28" font-weight="800" style="fill:INK;font-family:inherit"></text>' +
        '<g style="stroke:INK" stroke-width="4"><circle cx="104" cy="178" r="24" style="fill:INK"/><circle cx="104" cy="178" r="11" fill="#e5e7eb"/>' +
        '<circle cx="300" cy="178" r="24" style="fill:INK"/><circle cx="300" cy="178" r="11" fill="#e5e7eb"/></g>' +
        '<g class="lines" style="stroke:INK" stroke-width="4" stroke-linecap="round"><path d="M362 112 L376 104 M364 126 L380 126 M362 140 L376 148"/></g>'
    },
    talk: {
      action: 'Say hello', sound: 'chime', label: 'Two people in conversation',
      svg: '<ellipse cx="190" cy="110" rx="185" ry="90" style="fill:SKY;opacity:.45"/>' +
        '<g class="b1"><path d="M40 30 h150 a16 16 0 0 1 16 16 v56 a16 16 0 0 1 -16 16 h-110 l-28 24 6 -24 h-18 a16 16 0 0 1 -16 -16 v-56 a16 16 0 0 1 16 -16z" style="fill:PAPER;stroke:INK" stroke-width="4" stroke-linejoin="round"/>' +
        '<circle class="dot" cx="85" cy="74" r="9" style="fill:INK"/><circle class="dot" cx="115" cy="74" r="9" style="fill:INK"/><circle class="dot" cx="145" cy="74" r="9" style="fill:INK"/></g>' +
        '<g class="b2"><path d="M196 84 h140 a16 16 0 0 1 16 16 v52 a16 16 0 0 1 -16 16 h-18 l6 24 -28 -24 h-100 a16 16 0 0 1 -16 -16 v-52 a16 16 0 0 1 16 -16z" style="fill:ACC;stroke:INK" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M226 112 q20 -10 40 0 q20 -10 40 0 v34 q-20 -10 -40 0 q-20 -10 -40 0z" style="fill:PAPER;stroke:INK" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M266 112 v34" style="stroke:INK" stroke-width="3.5"/></g>' +
        '<g class="lines" style="stroke:INK" stroke-width="4" stroke-linecap="round"><path d="M18 40 L4 30 M14 70 L0 70 M18 100 L4 110"/></g>'
    },
    ultrasound: {
      action: 'Hear a heartbeat', sound: 'heartbeat', label: 'Ultrasound monitor showing a heartbeat',
      svg: '<ellipse cx="190" cy="110" rx="185" ry="90" style="fill:SKY;opacity:.45"/>' +
        '<path d="M190 176 v16 M150 196 h80" style="stroke:INK" stroke-width="7" stroke-linecap="round"/>' +
        '<rect x="70" y="20" width="240" height="156" rx="18" style="fill:PAPER;stroke:INK" stroke-width="4"/>' +
        '<rect x="88" y="38" width="204" height="120" rx="10" style="fill:INK"/>' +
        '<polyline class="beat" points="100,108 150,108 164,84 180,134 196,70 212,122 224,108 280,108" style="fill:none;stroke:ACC" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<path class="heart" d="M258 74 C 248 67, 245 61, 247 57 C 249 52, 255 52, 258 57 C 261 52, 267 52, 269 57 C 271 61, 268 67, 258 74 Z" style="fill:UNIT"/>' +
        '<g class="lines" style="stroke:INK" stroke-width="4" stroke-linecap="round"><path d="M322 60 L338 50 M324 90 L342 90 M322 120 L338 130"/></g>'
    },
    plane: {
      action: 'Take off!', sound: 'whoosh', label: 'Cargo plane carrying medicine',
      svg: '<ellipse cx="190" cy="110" rx="185" ry="90" style="fill:SKY;opacity:.45"/>' +
        '<g style="fill:PAPER;stroke:INK" stroke-width="3"><path class="cloud" d="M30 168 a14 14 0 0 1 22 -14 a18 18 0 0 1 34 4 a12 12 0 0 1 4 22 h-56 a12 12 0 0 1 -4 -12z"/>' +
        '<path class="cloud" d="M260 40 a12 12 0 0 1 18 -10 a15 15 0 0 1 28 4 a10 10 0 0 1 2 18 h-44 a10 10 0 0 1 -4 -12z"/></g>' +
        '<g class="speed" style="stroke:INK" stroke-width="4" stroke-linecap="round"><path d="M10 96 H44 M0 116 H38 M14 136 H50"/></g>' +
        '<g class="plane" style="stroke:INK" stroke-width="4" stroke-linejoin="round">' +
        '<path d="M80 88 L60 46 H86 L118 86 Z" style="fill:ACC"/>' +
        '<path d="M66 112 Q66 88 96 86 H288 Q338 86 356 110 Q338 132 288 132 H96 Q66 132 66 112 Z" style="fill:PAPER"/>' +
        '<path d="M328 94 Q346 100 352 110 H326 Z" style="fill:SKY" stroke-width="3"/>' +
        '<path d="M176 112 L214 166 H238 L224 112 Z" style="fill:ACC"/>' +
        '<path d="M132 104 h10 v-10 h10 v10 h10 v10 h-10 v10 h-10 v-10 h-10z" style="fill:UNIT" stroke-width="2.5"/>' +
        '<circle cx="250" cy="104" r="6" style="fill:SKY" stroke-width="3"/><circle cx="274" cy="104" r="6" style="fill:SKY" stroke-width="3"/><circle cx="298" cy="104" r="6" style="fill:SKY" stroke-width="3"/></g>' +
        '<g class="lines" style="stroke:INK" stroke-width="4" stroke-linecap="round"><path d="M362 92 L376 84 M366 110 L380 110 M362 128 L376 136"/></g>'
    },
    farm: {
      action: 'Cluck cluck!', sound: 'cluck', label: 'A hen and her chicks',
      svg: '<circle cx="318" cy="46" r="28" style="fill:ACC;stroke:INK" stroke-width="4"/>' +
        '<path d="M-420 176 Q -210 150 -10 172 Q 90 150 190 168 T 390 164 Q 420 162 440 164 V 230 H -420 Z" style="fill:GRASS"/>' +
        '<path d="M-420 176 Q -210 150 -10 172 Q 90 150 190 168 T 390 164 Q 420 162 440 164" style="fill:none;stroke:INK" stroke-width="4"/>' +
        '<g class="hen" style="stroke:INK" stroke-linejoin="round" stroke-linecap="round">' +
        '<path d="M140 150 v20 M162 150 v20" style="stroke:ACC" stroke-width="5"/>' +
        '<path d="M150 154 Q96 156 92 116 Q90 84 128 80 Q140 48 170 56 Q196 64 190 96 Q218 110 210 136 Q200 158 150 154 Z" style="fill:PAPER" stroke-width="4"/>' +
        '<path d="M124 116 Q148 98 172 120 Q148 138 124 116 Z" style="fill:none" stroke-width="3.5"/>' +
        '<path d="M160 56 q2 -16 12 -8 q6 -12 12 0 q8 -4 6 8" style="fill:UNIT" stroke-width="3"/>' +
        '<path d="M192 74 L210 82 L192 90 Z" style="fill:ACC" stroke-width="3"/>' +
        '<circle cx="178" cy="74" r="3.5" style="fill:INK;stroke:none"/></g>' +
        '<g style="stroke:INK" stroke-width="3" stroke-linejoin="round">' +
        '<g class="chick"><circle cx="246" cy="156" r="13" style="fill:ACC"/><path d="M258 154 l8 3 -8 3z" style="fill:UNIT" stroke-width="2"/><circle cx="251" cy="152" r="2" style="fill:INK;stroke:none"/></g>' +
        '<g class="chick"><circle cx="284" cy="162" r="12" style="fill:ACC"/><path d="M295 160 l8 3 -8 3z" style="fill:UNIT" stroke-width="2"/><circle cx="289" cy="158" r="2" style="fill:INK;stroke:none"/></g>' +
        '<g class="chick"><circle cx="320" cy="156" r="13" style="fill:ACC"/><path d="M332 154 l8 3 -8 3z" style="fill:UNIT" stroke-width="2"/><circle cx="325" cy="152" r="2" style="fill:INK;stroke:none"/></g></g>' +
        '<g class="lines" style="stroke:INK" stroke-width="4" stroke-linecap="round"><path d="M214 56 L228 46 M218 74 L234 72 M214 92 L228 98"/></g>'
    }
  };

  var TEMPLATE = `
<div class="card" part="card">
  <section class="controls" part="controls">
    <p class="headline">
      <output class="amount" part="amount" for="range"></output>
      <span class="amount-caption" part="amount-caption"></span>
    </p>
    <div class="slider"><input type="range" id="range" part="range"></div>
    <div class="presets" part="presets" role="group" aria-label="Gift amounts"></div>
    <p class="hint" part="hint" aria-live="polite"></p>
    <ul class="stats" part="stats"></ul>
    <a class="cta" part="cta"></a>
    <span class="sr-only live" aria-live="polite"></span>
  </section>
  <section class="visual" part="visual">
    <div class="celebrate" aria-hidden="true"></div>
    <p class="toast" part="toast" role="status"></p>
    <p class="source" part="source"></p>
    <p class="box-caption" part="box-caption"></p>
    <div class="boxes" part="boxes" aria-hidden="true"></div>
    <p class="box-tip" aria-hidden="true"></p>
    <p class="sr-only box-summary"></p>
    <div class="road-scene">
      <button type="button" class="action" part="action"></button>
      <div class="scene" part="scene"><slot name="scene"><svg viewBox="0 0 380 210" role="img"></svg></slot></div>
      <div class="road" part="road" aria-hidden="true"></div>
    </div>
  </section>
</div>`;

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */

  function num(value, fallback) {
    var n = parseFloat(value);
    return isFinite(n) ? n : fallback;
  }

  /* A rate per dollar: a number, or a fraction such as "1/60" ($60 per unit). */
  function rate(value, fallback) {
    var m = /^\s*([\d.]+)\s*\/\s*([\d.]+)\s*$/.exec(value || '');
    if (m) {
      var n = parseFloat(m[1]) / parseFloat(m[2]);
      return isFinite(n) ? n : fallback;
    }
    return num(value, fallback);
  }

  /* Money shorthand: multipliers for "5k", "1.5m", "2bn" and friends. */
  var SUFFIXES = {
    k: 1e3, thousand: 1e3, grand: 1e3,
    m: 1e6, mm: 1e6, mil: 1e6, mill: 1e6, million: 1e6,
    b: 1e9, bn: 1e9, bil: 1e9, billion: 1e9,
    t: 1e12, tn: 1e12, trillion: 1e12
  };

  /** Read a typed amount such as "250", "$2,500", "5k", "1.5 m" or "2bn". Returns null when there's no number. */
  function parseAmount(text) {
    var t = String(text || '').toLowerCase().replace(/[\s,$€£_]/g, '');
    var m = /^(\d*\.?\d*)([a-z]*)/.exec(t);
    if (!m || !/\d/.test(m[1])) return null;
    var n = parseFloat(m[1]);
    var mult = SUFFIXES[m[2]];
    if (!mult) {
      // Accept a word still being typed ("1.5 mil" on its way to "million").
      for (var key in SUFFIXES) {
        if (m[2] && key.indexOf(m[2]) === 0) { mult = SUFFIXES[key]; break; }
      }
    }
    return Math.round(n * (mult || 1) * 100) / 100;
  }

  function fill(template, vars) {
    return String(template).replace(/\{(\w+)\}/g, function (match, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : match;
    });
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* <giving-stat>: a hidden marker element describing one impact stat. */
  if (!customElements.get('giving-stat')) {
    customElements.define('giving-stat', class extends HTMLElement {
      connectedCallback() { this.hidden = true; }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Sounds (synthesised, so there are no audio files to host)           */
  /* ------------------------------------------------------------------ */

  var SOUNDS = {
    horn: function (ctx, out, t) {
      [0, 0.32].forEach(function (offset) {
        var start = t + offset, end = start + 0.24;
        var g = envelope(ctx, out, start, end, 0.18);
        var f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 1400;
        f.connect(g);
        [349, 440].forEach(function (freq) { tone(ctx, f, 'sawtooth', freq, start, end); });
      });
    },
    heartbeat: function (ctx, out, t) {
      [0, 0.2, 0.85, 1.05].forEach(function (offset, i) {
        var start = t + offset, end = start + 0.14;
        var g = envelope(ctx, out, start, end, i % 2 ? 0.35 : 0.5);
        var o = tone(ctx, g, 'sine', 70, start, end);
        o.frequency.exponentialRampToValueAtTime(45, end);
      });
    },
    chime: function (ctx, out, t) {
      [659, 880, 1319].forEach(function (freq, i) {
        var start = t + i * 0.12, end = start + 0.7;
        tone(ctx, envelope(ctx, out, start, end, 0.12, true), 'sine', freq, start, end);
      });
    },
    cluck: function (ctx, out, t) {
      [0, 0.14, 0.26, 0.5].forEach(function (offset) {
        var start = t + offset, end = start + 0.07;
        var o = tone(ctx, envelope(ctx, out, start, end, 0.12), 'square', 760, start, end);
        o.frequency.exponentialRampToValueAtTime(380, end);
      });
    },
    whoosh: function (ctx, out, t) {
      var len = 1.1, buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 1.2;
      f.frequency.setValueAtTime(300, t);
      f.frequency.exponentialRampToValueAtTime(2400, t + len);
      src.connect(f);
      f.connect(envelope(ctx, out, t, t + len, 0.3, true));
      src.start(t);
      src.stop(t + len);
    }
  };

  function envelope(ctx, out, start, end, peak, decay) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + 0.02);
    if (!decay) g.gain.setValueAtTime(peak, Math.max(start + 0.02, end - 0.04));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    g.connect(out);
    return g;
  }

  function tone(ctx, dest, type, freq, start, end) {
    var o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    o.connect(dest);
    o.start(start);
    o.stop(end + 0.02);
    return o;
  }

  /* ------------------------------------------------------------------ */
  /* Component                                                           */
  /* ------------------------------------------------------------------ */

  class GivingSlider extends HTMLElement {
    static get observedAttributes() {
      return ['min', 'max', 'step', 'value', 'presets', 'currency', 'locale',
        'amount-caption', 'button-text', 'donate-url', 'target', 'source-label',
        'box-caption', 'boxes-per-dollar', 'columns', 'min-rows', 'unit', 'scene',
        'scene-label', 'truck-label', 'action-text', 'honk-text', 'sound', 'muted', 'label',
        'box-caption-scaled', 'min-gift', 'max-gift', 'celebrate-text', 'other-label'];
    }

    constructor() {
      super();
      var root = this.attachShadow({ mode: 'open' });
      root.innerHTML = '<style>' + STYLES + '</style>' + TEMPLATE;
      var $ = function (sel) { return root.querySelector(sel); };
      this._el = {
        card: $('.card'), range: $('input[type=range]'), amount: $('.amount'),
        hint: $('.hint'), caption: $('.amount-caption'),
        celebrate: $('.celebrate'), toast: $('.toast'), tip: $('.box-tip'),
        presets: $('.presets'), stats: $('.stats'), cta: $('.cta'), live: $('.live'),
        source: $('.source'), boxCaption: $('.box-caption'), boxes: $('.boxes'),
        boxSummary: $('.box-summary'), action: $('.action'), sceneSvg: $('.scene svg')
      };
      this._stats = [];

      var self = this, el = this._el;
      el.range.addEventListener('input', function () {
        self._stopCount();
        self._custom = false;
        self._value = num(el.range.value, self.min);
        self._update();
        self._drive();
        self._emit('giving-change', { committed: false });
      });
      el.range.addEventListener('change', function () { self._commit(); });
      el.presets.addEventListener('click', function (e) {
        var b = e.target.closest('button.preset');
        if (!b) return;
        self._animateTo(num(b.dataset.amount, self.value));
        self._drive();
        self._commit();
      });
      // The last button is a blank field for any other amount, with no upper limit.
      el.presets.addEventListener('input', function (e) {
        if (!e.target.matches('.other input')) return;
        self._stopCount();
        var typed = parseAmount(e.target.value);
        self._custom = typed !== null;
        typed = typed || 0;
        self._capped = typed > self.maxGift;
        self._value = self._custom ? Math.min(typed, self.maxGift) : self._value;
        self._update();
        self._drive();
        self._emit('giving-change', { committed: false });
        clearTimeout(self._typeTimer);
        self._typeTimer = setTimeout(function () { self._commit(); self._checkCelebrate(); }, 450);
      });
      el.presets.addEventListener('keydown', function (e) {
        if (!e.target.matches('.other input')) return;
        if (e.key === 'Enter') e.target.blur();
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          var v = Math.max(0, self._value + (e.key === 'ArrowUp' ? self.step : -self.step));
          self._value = Math.min(v, self.maxGift);
          self._custom = true;
          self._update();
          self._syncOther(true);
          self._commit();
          self._checkCelebrate();
        }
      });
      el.presets.addEventListener('focusout', function (e) {
        if (!e.target.matches('.other input')) return;
        self._capped = false;
        self._update();
        self._syncOther(true);
      });
      // Click a box to give what fills the grid up to it; hover to preview the amount.
      el.boxes.addEventListener('click', function (e) {
        var cell = e.target.closest('.box');
        if (cell) self._pickBox(+cell.dataset.order);
      });
      el.boxes.addEventListener('pointerover', function (e) {
        var cell = e.target.closest('.box');
        if (cell && e.pointerType !== 'touch') self._previewBox(cell);
      });
      el.boxes.addEventListener('pointerleave', function () { self._previewBox(null); });
      el.cta.addEventListener('click', function (e) {
        var href = self.donateHref;
        if (self._value < self.minGift) {
          e.preventDefault();
          if (el.other) el.other.focus();
          return;
        }
        var ok = self._emit('giving-donate', { url: href }, true);
        if (!ok || !href) e.preventDefault();
      });
      el.cta.addEventListener('keydown', function (e) {
        // Without an href the link acts as a button, so Space must work too.
        if (!el.cta.hasAttribute('href') && (e.key === ' ' || e.key === 'Enter')) {
          e.preventDefault();
          el.cta.click();
        }
      });
      el.action.addEventListener('click', function () { self.act(); });

      this._observer = new MutationObserver(function () {
        self._readStats();
        self._render();
      });
    }

    connectedCallback() {
      var self = this;
      this._observer.observe(this, { childList: true, subtree: true, characterData: true, attributes: true });
      // The first time the slider comes into view (a hidden tab counts once it's shown),
      // the starting amount counts up from zero.
      this._willCount = !this._counted && !reducedMotion() && 'IntersectionObserver' in window;
      if (this._willCount && !this._seen) {
        this._seen = new IntersectionObserver(function (entries) {
          if (entries.some(function (e) { return e.isIntersecting; })) {
            self._seen.disconnect();
            self._countUp();
          }
        }, { threshold: 0.35 });
        this._seen.observe(this);
      }
      this._readStats();
      this._render();
    }

    disconnectedCallback() {
      this._observer.disconnect();
      if (this._seen) this._seen.disconnect();
    }

    attributeChangedCallback() { if (this.isConnected) this._render(); }

    /* ---------- public API ---------- */

    get min() { return num(this.getAttribute('min'), 10); }
    get max() { return Math.max(num(this.getAttribute('max'), 1000), this.min); }
    get step() { return Math.max(num(this.getAttribute('step'), 5), 0.01); }

    /** Smallest gift the give button accepts. */
    get minGift() { return Math.max(0, num(this.getAttribute('min-gift'), 1)); }
    /** Largest amount that can be typed. The slider stops at `max`; typing can go beyond it. */
    get maxGift() { return Math.max(num(this.getAttribute('max-gift'), 10000000), this.max); }

    get value() { return this._value === undefined ? this.min : this._value; }
    set value(v) {
      this._stopCount();
      this._value = Math.min(Math.max(0, num(v, this.min)), this.maxGift);
      this._custom = false;
      this._update();
    }

    /** Impact stats. Can be set directly instead of using <giving-stat> children. */
    get stats() { return this._stats.slice(); }
    set stats(list) {
      this._explicitStats = (list || []).map(function (s) {
        return {
          perDollar: rate(s.perDollar, 0), label: String(s.label || ''), decimals: Math.max(0, num(s.decimals, 0)),
          format: s.format === 'currency' ? 'currency' : 'number', highlight: !!s.highlight
        };
      });
      this._readStats();
      this._render();
    }

    /** The URL the give button points to for the current amount, or '' if none is set. */
    get donateHref() {
      var url = this.getAttribute('donate-url');
      if (!url) return '';
      var amount = String(this.value);
      if (url.indexOf('{amount}') !== -1) return url.split('{amount}').join(encodeURIComponent(amount));
      try {
        var u = new URL(url, document.baseURI);
        u.searchParams.set('amount', amount);
        return u.href;
      } catch (err) {
        return url;
      }
    }

    /** Play the scene's action: an animation, plus a sound unless `muted` is set. */
    act() {
      var card = this._el.card;
      card.classList.remove('acting');
      void card.offsetWidth; // restart the animation
      card.classList.add('acting');
      clearTimeout(this._actTimer);
      this._actTimer = setTimeout(function () { card.classList.remove('acting'); }, 1400);
      if (!this.hasAttribute('muted')) this._playSound();
      this._emit('giving-action', { scene: this._sceneName() });
    }

    /** Older name for act(). */
    honk() { this.act(); }

    /* ---------- internals ---------- */

    _sceneName() {
      var s = this.getAttribute('scene') || 'truck';
      return SCENES[s] ? s : (s === 'none' ? 'none' : 'truck');
    }

    _readStats() {
      var list = this._explicitStats;
      if (!list) {
        list = Array.prototype.map.call(this.querySelectorAll('giving-stat'), function (el) {
          return {
            perDollar: rate(el.getAttribute('per-dollar'), 0),
            label: el.textContent.trim(),
            decimals: Math.max(0, num(el.getAttribute('decimals'), 0)),
            format: el.getAttribute('format') === 'currency' ? 'currency' : 'number',
            highlight: el.hasAttribute('highlight')
          };
        });
      }
      this._stats = list;
    }

    _money(amount, compact) {
      var currency = this.getAttribute('currency') || 'USD';
      var whole = Math.round(amount) === amount;
      try {
        if (compact && Math.abs(amount) >= 1e6) {
          return new Intl.NumberFormat(this.getAttribute('locale') || undefined, {
            style: 'currency', currency: currency, notation: 'compact', maximumFractionDigits: 1
          }).format(amount);
        }
        return new Intl.NumberFormat(this.getAttribute('locale') || undefined, {
          style: 'currency', currency: currency,
          minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2
        }).format(amount);
      } catch (err) {
        return currency + ' ' + amount;
      }
    }

    _number(n, decimals) {
      // Stats of a million or more switch to short forms such as 1.3M so the cards don't overflow.
      var big = Math.abs(n) >= 1e6;
      return new Intl.NumberFormat(this.getAttribute('locale') || undefined, {
        minimumFractionDigits: 0, maximumFractionDigits: big ? 1 : decimals,
        notation: big ? 'compact' : 'standard'
      }).format(n);
    }

    _currencySymbol() {
      try {
        var parts = new Intl.NumberFormat(this.getAttribute('locale') || undefined, {
          style: 'currency', currency: this.getAttribute('currency') || 'USD'
        }).formatToParts(0);
        for (var i = 0; i < parts.length; i++) if (parts[i].type === 'currency') return parts[i].value;
      } catch (err) { /* fall through */ }
      return '$';
    }

    /** The blank "other" field shows a typed amount, and is empty when a button or the slider set it. */
    _syncOther(force) {
      var input = this._el.other;
      if (!input) return;
      var typing = this.shadowRoot.activeElement === input;
      if (!typing || force) {
        var v = this.value;
        var whole = Math.round(v) === v;
        // Millions and up stay short ("1.5M") so they fit in the button.
        input.value = this._custom && v ? new Intl.NumberFormat(this.getAttribute('locale') || undefined, v >= 1e6
          ? { notation: 'compact', maximumFractionDigits: 2 }
          : { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 }).format(v) : '';
      }
      var wrap = input.parentNode;
      wrap.classList.toggle('filled', input.value !== '');
      wrap.classList.toggle('active', !!this._custom && this.value > 0 && !typing);
    }

    _countUp() {
      this._counted = true;
      this._willCount = false;
      this._tween(0, this.value, 1400);
    }

    /** Glide to a new amount, so the stats count and the icons fill in (or empty) one after another. */
    _animateTo(target, custom) {
      var from = this._shown === undefined ? this.value : this._shown;
      this._stopCount();
      this._value = Math.min(Math.max(0, num(target, this.min)), this.maxGift);
      this._custom = !!custom;
      this._syncOther(true);
      // Longer moves take a little longer, between 0.6 and 1.2 seconds.
      var cells = Math.abs(this._value - from) * rate(this.getAttribute('boxes-per-dollar'), 0.1) / (this._boxScale || 1);
      this._tween(from, this._value, Math.min(1200, 600 + cells * 15));
    }

    /** Draw the amounts between `from` and `to`, then settle on the real value. */
    _tween(from, to, duration) {
      var self = this, startAt = null;
      if (this._countFrame) cancelAnimationFrame(this._countFrame);
      if (!window.requestAnimationFrame || reducedMotion() || from === to) {
        this._countFrame = null;
        this._update();
        return;
      }
      var frame = function (now) {
        if (startAt === null) startAt = now;
        var t = Math.min(1, (now - startAt) / duration);
        var eased = 1 - Math.pow(1 - t, 3);
        if (t < 1) {
          self._update(Math.round(from + (to - from) * eased));
          self._countFrame = requestAnimationFrame(frame);
        } else {
          self._countFrame = null;
          self._update();
        }
      };
      this._countFrame = requestAnimationFrame(frame);
    }

    _stopCount() {
      this._counted = true;
      this._willCount = false;
      if (this._seen) this._seen.disconnect();
      if (this._countFrame) {
        cancelAnimationFrame(this._countFrame);
        this._countFrame = null;
      }
    }

    _statValue(stat, amount, compact) {
      var raw = amount * stat.perDollar;
      // Round away floating point noise such as 520 * 0.02 = 10.400000000000002.
      var factor = Math.pow(10, stat.decimals);
      raw = Math.round(raw * factor + 1e-9) / factor;
      return stat.format === 'currency' ? this._money(raw, compact !== false) : this._number(raw, stat.decimals);
    }

    _presets() {
      var self = this;
      var attr = this.getAttribute('presets');
      if (attr === null) attr = '10,50,100,300,500';
      return attr.split(/[\s,]+/).map(function (s) { return num(s, NaN); })
        .filter(function (a) { return isFinite(a) && a >= self.min && a <= self.max; });
    }

    _render() {
      var el = this._el, r = el.range;
      r.min = String(this.min);
      r.max = String(this.max);
      r.step = String(this.step);
      var valueAttr = this.getAttribute('value');
      if (!this._initialised || this._lastValueAttr !== valueAttr) {
        // With no value set, start on the second amount button.
        var presets = this._presets();
        var start = presets[1] !== undefined ? presets[1] : (presets[0] !== undefined ? presets[0] : Math.min(this.max, Math.max(this.min, 100)));
        this._value = num(valueAttr, start);
        this._custom = false;
        this._lastValueAttr = valueAttr;
        this._initialised = true;
      }
      r.setAttribute('aria-label', (this.getAttribute('label') || 'Gift amount') + ' slider');

      el.caption.textContent = this.getAttribute('amount-caption') || 'your gift';
      el.source.textContent = this.getAttribute('source-label') || '';

      this._renderScene();

      var target = this.getAttribute('target');
      if (target) el.cta.setAttribute('target', target); else el.cta.removeAttribute('target');
      if (target === '_blank') el.cta.setAttribute('rel', 'noopener'); else el.cta.removeAttribute('rel');

      var self = this;
      var hadFocus = el.other && this.shadowRoot.activeElement === el.other;
      el.presets.textContent = '';
      var amounts = this._presets();
      amounts.forEach(function (amount) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'preset';
        b.setAttribute('part', 'preset');
        b.dataset.amount = String(amount);
        b.textContent = self._money(amount);
        el.presets.appendChild(b);
      });
      var other = document.createElement('label');
      other.className = 'preset other';
      other.setAttribute('part', 'preset other');
      var symbol = document.createElement('span');
      symbol.className = 'currency';
      symbol.setAttribute('aria-hidden', 'true');
      symbol.textContent = this._currencySymbol();
      var input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'decimal';
      input.autocomplete = 'off';
      input.placeholder = this.getAttribute('other-label') || 'Other';
      input.setAttribute('aria-label', 'Other amount, in ' + (this.getAttribute('currency') || 'USD'));
      other.appendChild(symbol);
      other.appendChild(input);
      el.presets.appendChild(other);
      el.other = input;
      el.presets.style.setProperty('--gs-n', String(amounts.length + 1));
      if (hadFocus) input.focus();

      el.stats.textContent = '';
      this._statEls = this._stats.map(function (stat) {
        var li = document.createElement('li');
        li.className = 'stat' + (stat.highlight ? ' highlight' : '');
        li.setAttribute('part', stat.highlight ? 'stat stat-highlight' : 'stat');
        var v = document.createElement('span');
        v.className = 'stat-value';
        var l = document.createElement('span');
        l.className = 'stat-label';
        l.textContent = stat.label;
        li.appendChild(v);
        li.appendChild(l);
        el.stats.appendChild(li);
        return v;
      });

      el.boxes.style.setProperty('--gs-cols', String(this._columns()));
      this._boxKey = ''; // force the grid to rebuild
      if (this._countFrame) return; // the count-up is drawing
      this._update(this._willCount ? 0 : undefined);
      this._syncOther(true);
    }

    _renderScene() {
      var el = this._el;
      var name = this._sceneName();
      var scene = SCENES[name];
      Object.keys(SCENES).concat('none').forEach(function (n) {
        el.card.classList.toggle('scene-' + n, n === name);
      });
      if (this._sceneShown !== name) {
        this._sceneShown = name;
        el.sceneSvg.innerHTML = scene ? art(scene.svg) : '';
      }
      el.sceneSvg.setAttribute('aria-label', this.getAttribute('scene-label') || (scene ? scene.label : ''));
      el.sceneSvg.style.display = scene ? '' : 'none';
      var label = el.sceneSvg.querySelector('.truck-label');
      if (label) label.textContent = this.getAttribute('truck-label') || '';

      var text = this.getAttribute('action-text') || this.getAttribute('honk-text') || (scene ? scene.action : '');
      el.action.textContent = text;
      el.action.hidden = !text || this.getAttribute('action-text') === '';
    }

    _columns() { return Math.max(1, Math.floor(num(this.getAttribute('columns'), 12))); }

    /** Redraw for the current amount, or for `display` while the starting amount counts up. */
    _update(display) {
      var el = this._el, self = this;
      var counting = display !== undefined;
      var amount = counting ? display : this.value;
      this._shown = amount;
      var money = this._money(amount);
      var span = this.max - this.min;
      var onSlider = Math.min(this.max, Math.max(this.min, amount));

      // Past the slider's end the thumb stays pinned there; the typed amount still counts.
      el.range.value = String(onSlider);
      el.range.style.setProperty('--gs-fill', (span > 0 ? (num(el.range.value, onSlider) - this.min) / span * 100 : 0) + '%');
      el.amount.textContent = this._money(amount, true);
      // Shrink long amounts so they stay on one line.
      el.amount.style.setProperty('--gs-shrink', String(Math.min(1, 7 / Math.max(el.amount.textContent.length, 1))));
      this._syncOther(false);

      var short = !counting && amount < this.minGift;
      el.hint.textContent = counting ? '' : this._capped
        ? 'For gifts over ' + this._money(this.maxGift, true) + ', please get in touch.'
        : short && amount > 0
          ? 'The smallest gift is ' + this._money(this.minGift) + '.'
          : (amount > this.max ? 'Beyond the slider: every dollar still counts.' : '');
      el.cta.setAttribute('aria-disabled', String(short));

      var values = this._stats.map(function (stat, i) {
        var text = self._statValue(stat, amount, true);
        var v = self._statEls[i];
        if (v && v.textContent !== text) {
          v.textContent = text;
          // Shrink a number that is wider than its card.
          v.style.fontSize = '';
          if (v.clientWidth && v.scrollWidth > v.clientWidth) {
            v.style.fontSize = (parseFloat(getComputedStyle(v).fontSize) * v.clientWidth / v.scrollWidth * 0.98) + 'px';
          }
        }
        return text + ' ' + stat.label;
      });
      el.range.setAttribute('aria-valuetext', money + (values.length ? ': ' + values.join(', ') : ''));

      var target = this.value, custom = this._custom;
      Array.prototype.forEach.call(el.presets.querySelectorAll('button.preset'), function (b) {
        b.setAttribute('aria-pressed', String(!custom && num(b.dataset.amount, NaN) === target));
      });

      el.cta.textContent = fill(this.getAttribute('button-text') || 'Give {amount} now', { amount: this._money(amount, true) });
      var href = this.donateHref;
      if (href) {
        el.cta.setAttribute('href', href);
        el.cta.removeAttribute('role');
        el.cta.removeAttribute('tabindex');
      } else {
        // Without a URL the button only fires the giving-donate event.
        el.cta.removeAttribute('href');
        el.cta.setAttribute('role', 'button');
        el.cta.setAttribute('tabindex', '0');
      }

      this._updateBoxes(amount);
    }

    _updateBoxes(amount) {
      var el = this._el;
      var perDollar = rate(this.getAttribute('boxes-per-dollar'), 0.1);
      var exact = Math.max(0, amount * perDollar);
      var cols = this._columns();
      var minRows = Math.floor(num(this.getAttribute('min-rows'), 5));
      // The grid can grow to the size it has at the slider's top end. Past that,
      // each icon stands for more (x2, x5, x10, x20...) so the grid stays that size.
      var capacity = Math.max(minRows, Math.ceil(this.max * perDollar / cols - 1e-9)) * cols;
      var scale = 1, steps = [2, 2.5, 2];
      for (var s = 0; exact / scale > capacity + 1e-9; s++) scale = Math.round(scale * steps[s % 3]);
      var boxes = Math.round(exact / scale * 1e6) / 1e6;
      // Once icons have scaled up, keep the grid at its full size.
      var rows = scale > 1 ? capacity / cols : Math.max(minRows, Math.ceil(boxes / cols - 1e-9));
      var total = rows * cols;
      var unit = UNITS[this.getAttribute('unit')] ? this.getAttribute('unit') : 'box';
      var key = unit + '|' + total + '|' + scale;
      var rebuilt = false;

      if (key !== this._boxKey) {
        var rescaled = this._boxScale !== undefined && scale !== this._boxScale;
        this._boxKey = key;
        this._boxScale = scale;
        var svg = '<svg viewBox="0 0 40 40">' + art(UNITS[unit]) + '</svg>';
        var html = '';
        for (var i = 0; i < total; i++) {
          // Fill from the bottom row up, each row left to right.
          var row = Math.floor(i / cols), col = i % cols;
          var order = (rows - 1 - row) * cols + col;
          html += '<div class="box" data-order="' + order + '" style="--gs-i:' + order + '">' + svg + '</div>';
        }
        el.boxes.innerHTML = html;
        rebuilt = true;
        if (rescaled && !reducedMotion()) {
          // Let the new icons drop in one after another.
          el.boxes.classList.add('stagger');
          void el.boxes.offsetWidth;
          clearTimeout(this._staggerTimer);
          this._staggerTimer = setTimeout(function () { el.boxes.classList.remove('stagger'); }, 1400);
        }
      }

      var caption = this._boxCaption(scale);
      if (el.boxCaption.textContent !== caption) {
        el.boxCaption.textContent = caption;
        if (rebuilt && this._captionShown) {
          el.boxCaption.classList.remove('flash');
          void el.boxCaption.offsetWidth;
          el.boxCaption.classList.add('flash');
        }
        this._captionShown = true;
      }

      var full = Math.floor(boxes + 1e-9);
      var part = boxes - full;
      Array.prototype.forEach.call(el.boxes.children, function (cell) {
        var order = +cell.dataset.order;
        var p = order < full ? 1 : (order === full && part > 0.08 ? part : 0);
        cell.style.setProperty('--gs-p', String(p));
        cell.classList.toggle('filled', p > 0);
      });

      var shown = Math.round(boxes * 10) / 10;
      el.boxSummary.textContent = this._number(shown, 1) + ' shown' + (caption ? '. ' + caption : '');
    }

    /** The whole-dollar gift that fills the grid up to and including the box at `order`. */
    _boxAmount(order) {
      var perDollar = rate(this.getAttribute('boxes-per-dollar'), 0.1);
      if (!(perDollar > 0)) return this.value;
      return Math.ceil((order + 1) * (this._boxScale || 1) / perDollar - 1e-9);
    }

    _pickBox(order) {
      var self = this;
      var amount = this._boxAmount(order);
      this._previewBox(null);
      // A box that matches an amount button selects that button; any other shows in "Other".
      var preset = this._presets().indexOf(amount) !== -1;
      this._animateTo(amount, !preset);
      this._drive();
      this._commit();
      clearTimeout(this._pickTimer);
      this._pickTimer = setTimeout(function () { self._checkCelebrate(); }, 1250);
    }

    _previewBox(cell) {
      var el = this._el;
      var order = cell ? +cell.dataset.order : -1;
      Array.prototype.forEach.call(el.boxes.children, function (c) {
        c.classList.toggle('preview', +c.dataset.order <= order);
      });
      if (!cell) {
        el.tip.classList.remove('show');
        return;
      }
      el.tip.textContent = this._money(this._boxAmount(order), true);
      var box = cell.getBoundingClientRect(), area = el.tip.parentNode.getBoundingClientRect();
      el.tip.style.left = (box.left - area.left + box.width / 2) + 'px';
      el.tip.style.top = (box.top - area.top) + 'px';
      el.tip.classList.add('show');
    }

    /** The grid caption. {n:1000} and {money:1000} are multiplied by the icon scale; {scale} is the scale. */
    _boxCaption(scale) {
      var self = this;
      var template = (scale > 1 && this.getAttribute('box-caption-scaled')) || this.getAttribute('box-caption') || '';
      return template
        .replace(/\{n:([\d.,]+)\}/g, function (m, n) { return self._number(num(n.replace(/,/g, ''), 0) * scale, 2); })
        .replace(/\{money:([\d.,]+)\}/g, function (m, n) { return self._money(num(n.replace(/,/g, ''), 0) * scale, true); })
        .replace(/\{scale\}/g, this._number(scale, 0));
    }

    /** Celebrate when a typed gift goes past the slider's end, and again each time the icons scale up. */
    _checkCelebrate() {
      var over = this.value > this.max;
      if (!over) {
        this._celebratedScale = 0;
        return;
      }
      var scale = this._boxScale || 1;
      if (scale > (this._celebratedScale || 0)) {
        this._celebratedScale = scale;
        this.celebrate();
      }
    }

    /** Confetti and a thank-you over the right-hand side. */
    celebrate() {
      var el = this._el;
      el.toast.textContent = this.getAttribute('celebrate-text') || 'Wow, thank you!';
      el.toast.classList.remove('show');
      void el.toast.offsetWidth;
      el.toast.classList.add('show');
      if (!reducedMotion()) {
        var colours = ['var(--gs-yellow)', 'var(--gs-navy)', 'var(--gs-sky)', 'var(--gs-unit)'];
        var html = '';
        for (var i = 0; i < 48; i++) {
          var angle = Math.random() * Math.PI * 2;
          var dist = 90 + Math.random() * 190;
          html += '<span class="confetti' + (i % 3 ? '' : ' round') + '" style="--c:' + colours[i % 4] +
            ';--x:' + Math.round(Math.cos(angle) * dist) + 'px;--y:' + Math.round(Math.sin(angle) * dist * 0.7 - 60) +
            'px;--r:' + Math.round(Math.random() * 360 - 180) + 'deg;--d:' + Math.round(Math.random() * 180) + 'ms"></span>';
        }
        el.celebrate.innerHTML = html;
        clearTimeout(this._confettiTimer);
        this._confettiTimer = setTimeout(function () { el.celebrate.innerHTML = ''; }, 2200);
        var card = el.card;
        card.classList.remove('acting');
        void card.offsetWidth;
        card.classList.add('acting');
        clearTimeout(this._actTimer);
        this._actTimer = setTimeout(function () { card.classList.remove('acting'); }, 1400);
      }
      this._emit('giving-celebrate', { scale: this._boxScale || 1 });
    }

    _drive() {
      if (reducedMotion()) return;
      var card = this._el.card;
      card.classList.add('driving');
      clearTimeout(this._driveTimer);
      this._driveTimer = setTimeout(function () { card.classList.remove('driving'); }, 700);
    }

    _commit() {
      var amount = this.value;
      var parts = [this._money(amount)];
      var self = this;
      this._stats.forEach(function (stat) { parts.push(self._statValue(stat, amount) + ' ' + stat.label); });
      this._el.live.textContent = parts.join('. ');
      this._emit('giving-change', { committed: true });
    }

    _playSound() {
      var scene = SCENES[this._sceneName()];
      var name = this.getAttribute('sound') || (scene ? scene.sound : 'chime');
      var play = SOUNDS[name];
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!play || !Ctx) return;
      try {
        if (!this._audio) this._audio = new Ctx();
        var ctx = this._audio;
        if (ctx.state === 'suspended') ctx.resume();
        play(ctx, ctx.destination, ctx.currentTime + 0.02);
      } catch (err) { /* sound is a nice-to-have */ }
    }

    _emit(name, extra, cancelable) {
      var self = this;
      var detail = {
        amount: this.value,
        formatted: this._money(this.value),
        stats: this._stats.map(function (s) { return { label: s.label, value: self._statValue(s, self.value) }; })
      };
      for (var k in extra) detail[k] = extra[k];
      return this.dispatchEvent(new CustomEvent(name, { detail: detail, bubbles: true, composed: true, cancelable: !!cancelable }));
    }
  }

  customElements.define('giving-slider', GivingSlider);
})();
