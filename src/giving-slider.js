/*!
 * giving-slider
 * A dependency-free web component: a donor drags to choose a gift and sees
 * what it does, as impact stats, a grid of food boxes and a delivery truck.
 *
 * Usage:
 *   <script src="giving-slider.js" defer></script>
 *   <giving-slider min="10" max="1000" value="520" presets="10,50,100,300,500"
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
  font-size: clamp(52px, 8cqi, 88px); font-weight: 900; line-height: 1;
  letter-spacing: -0.02em; font-variant-numeric: tabular-nums;
}
.amount-caption { font-size: 26px; font-weight: 600; color: var(--gs-muted); }

.slider { margin: 36px 0 28px; }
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

.presets { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 28px; }
.preset {
  font: inherit; font-size: 17px; font-weight: 800; color: var(--gs-navy);
  background: var(--gs-paper); border: 2.5px solid var(--gs-navy); border-radius: 999px;
  padding: 12px 18px; cursor: pointer; font-variant-numeric: tabular-nums;
  transition: background .15s ease, color .15s ease, transform .1s ease;
}
.preset:hover { background: #fff7d6; }
.preset:active { transform: translateY(1px); }
.preset[aria-pressed=true] { background: var(--gs-navy); color: var(--gs-paper); }
.preset:focus-visible, .cta:focus-visible, .honk:focus-visible { outline: 3px solid var(--gs-navy); outline-offset: 3px; }

.stats { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 0; padding: 0; list-style: none; }
.stat {
  background: var(--gs-paper); border: 2px solid var(--gs-line); border-radius: 20px;
  padding: 18px 22px; min-width: 0;
}
.stat-value {
  display: block; font-size: clamp(30px, 4.4cqi, 44px); font-weight: 900; line-height: 1.1;
  font-variant-numeric: tabular-nums; overflow-wrap: anywhere;
}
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
.visual { position: relative; display: flex; flex-direction: column; padding: 40px 40px 0; min-width: 0; }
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
.box {
  position: relative; aspect-ratio: 1; border-radius: 4px;
  border: 2px dashed #e3e3e3;
}
.box::after {
  content: ""; position: absolute; inset: -2px; border-radius: 4px;
  border: 2.5px solid var(--gs-navy);
  background:
    linear-gradient(to right, transparent 46%, var(--gs-box-tape) 46%, var(--gs-box-tape) 58%, transparent 58%),
    var(--gs-box);
  transform-origin: 50% 100%;
  clip-path: inset(calc(100% - var(--gs-p, 0) * 100%) 0 0 0 round 4px);
  opacity: 0; transform: translateY(-14px) scale(.85);
  transition: opacity .25s ease, transform .3s cubic-bezier(.34,1.56,.64,1), clip-path .25s ease;
}
.box.filled::after { opacity: 1; transform: none; }

.road-scene { position: relative; flex: 1; min-height: 250px; margin: 24px -40px 0; }
.honk {
  position: absolute; left: 40px; bottom: 72px; z-index: 2;
  font: inherit; font-size: 20px; font-weight: 800; color: var(--gs-navy);
  background: var(--gs-paper); border: 3px solid var(--gs-navy); border-radius: 999px;
  padding: 14px 28px; cursor: pointer; box-shadow: 0 5px 0 var(--gs-navy);
  transition: transform .1s ease, box-shadow .1s ease;
}
.honk:active { transform: translateY(4px); box-shadow: 0 1px 0 var(--gs-navy); }
.truck {
  position: absolute; right: 24px; bottom: 26px; width: min(64%, 420px);
  transform-origin: 70% 100%;
}
.truck ::slotted(*), .truck svg { display: block; width: 100%; height: auto; }
.road {
  position: absolute; left: 0; right: 0; bottom: 0; height: 34px;
  background:
    repeating-linear-gradient(to right, var(--gs-yellow) 0 48px, transparent 48px 96px) 0 50% / 100% 5px no-repeat,
    var(--gs-navy);
}
.puff { opacity: 0; transform-box: fill-box; transform-origin: center; }

.driving .truck { animation: gs-rumble .18s linear infinite; }
.driving .road { animation: gs-road .45s linear infinite; }
.driving .puff { animation: gs-puff .9s ease-out infinite; }
.driving .puff:nth-of-type(2) { animation-delay: .2s; }
.driving .puff:nth-of-type(3) { animation-delay: .4s; }
.honking .truck { animation: gs-honk .5s ease-in-out 2; }
.honking .horn-lines { opacity: 1; animation: gs-blink .25s steps(2) 4; }
.horn-lines { opacity: 0; }

.sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}

@keyframes gs-rumble { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2px); } }
@keyframes gs-road { from { background-position: 0 50%, 0 0; } to { background-position: -96px 50%, 0 0; } }
@keyframes gs-puff { from { opacity: .9; transform: translateX(0) scale(.6); } to { opacity: 0; transform: translateX(-30px) scale(1.4); } }
@keyframes gs-honk { 0%, 100% { transform: none; } 30% { transform: rotate(-2deg) translateY(-6px); } 60% { transform: rotate(1deg); } }
@keyframes gs-blink { 0% { opacity: 1; } 100% { opacity: 0; } }

@container (max-width: 860px) {
  .card { grid-template-columns: 1fr; }
  .controls { padding: 28px 24px 32px; }
  .visual { padding: 28px 24px 0; }
  .road-scene { margin: 20px -24px 0; min-height: 210px; }
  .honk { left: 24px; }
}
@container (max-width: 460px) {
  .stats { grid-template-columns: 1fr; }
  .preset { padding: 10px 16px; font-size: 16px; }
  .cta { font-size: 20px; }
  .boxes { gap: 4px; }
  .truck { width: 72%; right: 8px; }
  .honk { bottom: 140px; }
}
@media (prefers-reduced-motion: reduce) {
  .box::after { transition: opacity .2s ease; transform: none; }
  .driving .truck, .driving .road, .driving .puff, .honking .truck { animation: none; }
}
`;

  /* A simple hand-drawn-style box truck. Replace it with your own artwork by
     putting an element with slot="truck" inside <giving-slider>. */
  var TRUCK_SVG = `
<svg viewBox="0 0 380 210" role="img" aria-label="Delivery truck">
  <ellipse cx="190" cy="110" rx="185" ry="90" fill="#d9f0fc"/>
  <g stroke="#8fd0f5" stroke-width="5" stroke-linecap="round" opacity=".8">
    <path d="M40 70 L120 20 M30 120 L170 30 M45 160 L230 40 M110 175 L290 50 M200 175 L350 75"/>
  </g>
  <g class="puffs" fill="#fff" stroke="#232a5e" stroke-width="3">
    <circle class="puff" cx="34" cy="168" r="10"/>
    <circle class="puff" cx="16" cy="160" r="13"/>
    <circle class="puff" cx="-4" cy="166" r="9"/>
  </g>
  <g stroke="#232a5e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <rect x="48" y="36" width="200" height="128" rx="8" fill="#fff"/>
    <path d="M248 70 H300 Q312 70 318 82 L338 118 Q352 122 354 136 V164 H248 Z" fill="#fff"/>
    <path d="M262 82 H298 L316 116 H262 Z" fill="#cfe9fb"/>
    <path d="M300 80 L306 92" stroke-width="3"/>
    <rect x="270" y="128" width="16" height="5" rx="2" fill="#232a5e"/>
    <rect x="44" y="164" width="314" height="12" rx="4" fill="#232a5e"/>
    <rect x="346" y="150" width="14" height="10" rx="2" fill="#f8c300"/>
  </g>
  <line x1="62" y1="140" x2="236" y2="140" stroke="#e0453a" stroke-width="5" stroke-dasharray="14 8" stroke-linecap="round"/>
  <text class="truck-label" x="148" y="104" text-anchor="middle" font-size="28" font-weight="800"
        fill="#232a5e" font-family="Rubik, Nunito, system-ui, sans-serif"></text>
  <g class="wheel" stroke="#232a5e" stroke-width="4">
    <circle cx="104" cy="178" r="24" fill="#232a5e"/><circle cx="104" cy="178" r="11" fill="#e5e7eb"/>
    <circle cx="300" cy="178" r="24" fill="#232a5e"/><circle cx="300" cy="178" r="11" fill="#e5e7eb"/>
  </g>
  <g class="horn-lines" stroke="#232a5e" stroke-width="4" stroke-linecap="round">
    <path d="M362 112 L376 104 M364 126 L380 126 M362 140 L376 148"/>
  </g>
</svg>`;

  var TEMPLATE = `
<div class="card" part="card">
  <section class="controls" part="controls">
    <p class="headline">
      <output class="amount" part="amount" for="range"></output>
      <span class="amount-caption" part="amount-caption"></span>
    </p>
    <div class="slider"><input type="range" id="range" part="range"></div>
    <div class="presets" part="presets" role="group" aria-label="Suggested amounts"></div>
    <ul class="stats" part="stats"></ul>
    <a class="cta" part="cta"></a>
    <span class="sr-only live" aria-live="polite"></span>
  </section>
  <section class="visual" part="visual">
    <p class="source" part="source"></p>
    <p class="box-caption" part="box-caption"></p>
    <div class="boxes" part="boxes" aria-hidden="true"></div>
    <p class="sr-only box-summary"></p>
    <div class="road-scene">
      <button type="button" class="honk" part="honk"></button>
      <div class="truck" part="truck"><slot name="truck">${TRUCK_SVG}</slot></div>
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
  /* Component                                                           */
  /* ------------------------------------------------------------------ */

  class GivingSlider extends HTMLElement {
    static get observedAttributes() {
      return ['min', 'max', 'step', 'value', 'presets', 'currency', 'locale',
        'amount-caption', 'button-text', 'donate-url', 'target', 'source-label',
        'box-caption', 'boxes-per-dollar', 'columns', 'min-rows', 'truck-label',
        'honk-text', 'muted', 'label'];
    }

    constructor() {
      super();
      var root = this.attachShadow({ mode: 'open' });
      root.innerHTML = '<style>' + STYLES + '</style>' + TEMPLATE;
      var $ = function (sel) { return root.querySelector(sel); };
      this._el = {
        card: $('.card'), range: $('input'), amount: $('.amount'), caption: $('.amount-caption'),
        presets: $('.presets'), stats: $('.stats'), cta: $('.cta'), live: $('.live'),
        source: $('.source'), boxCaption: $('.box-caption'), boxes: $('.boxes'),
        boxSummary: $('.box-summary'), honk: $('.honk'), truckLabel: $('.truck-label')
      };
      this._stats = [];

      var self = this, el = this._el;
      el.range.addEventListener('input', function () {
        self._update();
        self._drive();
        self._emit('giving-change', { committed: false });
      });
      el.range.addEventListener('change', function () { self._commit(); });
      el.presets.addEventListener('click', function (e) {
        var b = e.target.closest('.preset');
        if (!b) return;
        self.value = num(b.dataset.amount, self.value);
        self._drive();
        self._commit();
      });
      el.cta.addEventListener('click', function (e) {
        var href = self.donateHref;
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
      el.honk.addEventListener('click', function () { self.honk(); });

      this._observer = new MutationObserver(function () {
        self._readStats();
        self._render();
      });
    }

    connectedCallback() {
      this._observer.observe(this, { childList: true, subtree: true, characterData: true, attributes: true });
      this._readStats();
      this._render();
    }

    disconnectedCallback() { this._observer.disconnect(); }

    attributeChangedCallback() { if (this.isConnected) this._render(); }

    /* ---------- public API ---------- */

    get min() { return num(this.getAttribute('min'), 10); }
    get max() { return Math.max(num(this.getAttribute('max'), 1000), this.min); }
    get step() { return Math.max(num(this.getAttribute('step'), 5), 0.01); }

    get value() { return num(this._el.range.value, this.min); }
    set value(v) {
      this._el.range.value = String(v);
      this._update();
    }

    /** Impact stats. Can be set directly instead of using <giving-stat> children. */
    get stats() { return this._stats.slice(); }
    set stats(list) {
      this._explicitStats = (list || []).map(function (s) {
        return {
          perDollar: num(s.perDollar, 0), label: String(s.label || ''), decimals: Math.max(0, num(s.decimals, 0)),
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

    /** Make the truck honk. Plays a short horn sound unless the `muted` attribute is set. */
    honk() {
      var card = this._el.card;
      card.classList.remove('honking');
      void card.offsetWidth; // restart the animation
      card.classList.add('honking');
      clearTimeout(this._honkTimer);
      this._honkTimer = setTimeout(function () { card.classList.remove('honking'); }, 1100);
      if (!this.hasAttribute('muted')) this._playHorn();
      this._emit('giving-honk', {});
    }

    /* ---------- internals ---------- */

    _readStats() {
      var list = this._explicitStats;
      if (!list) {
        list = Array.prototype.map.call(this.querySelectorAll('giving-stat'), function (el) {
          return {
            perDollar: num(el.getAttribute('per-dollar'), 0),
            label: el.textContent.trim(),
            decimals: Math.max(0, num(el.getAttribute('decimals'), 0)),
            format: el.getAttribute('format') === 'currency' ? 'currency' : 'number',
            highlight: el.hasAttribute('highlight')
          };
        });
      }
      this._stats = list;
    }

    _money(amount) {
      var currency = this.getAttribute('currency') || 'USD';
      var whole = Math.round(amount) === amount;
      try {
        return new Intl.NumberFormat(this.getAttribute('locale') || undefined, {
          style: 'currency', currency: currency,
          minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2
        }).format(amount);
      } catch (err) {
        return currency + ' ' + amount;
      }
    }

    _number(n, decimals) {
      return new Intl.NumberFormat(this.getAttribute('locale') || undefined, {
        minimumFractionDigits: 0, maximumFractionDigits: decimals
      }).format(n);
    }

    _statValue(stat, amount) {
      var raw = amount * stat.perDollar;
      // Round away floating point noise such as 520 * 0.02 = 10.400000000000002.
      var factor = Math.pow(10, stat.decimals);
      raw = Math.round(raw * factor + 1e-9) / factor;
      return stat.format === 'currency' ? this._money(raw) : this._number(raw, stat.decimals);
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
        r.value = String(num(valueAttr, Math.min(this.max, Math.max(this.min, 100))));
        this._lastValueAttr = valueAttr;
        this._initialised = true;
      }
      r.setAttribute('aria-label', this.getAttribute('label') || 'Gift amount');

      el.caption.textContent = this.getAttribute('amount-caption') || 'your gift';
      el.source.textContent = this.getAttribute('source-label') || '';
      el.boxCaption.textContent = this.getAttribute('box-caption') || '';
      el.honk.textContent = this.getAttribute('honk-text') || 'Honk honk!';
      el.truckLabel.textContent = this.getAttribute('truck-label') || '';

      var target = this.getAttribute('target');
      if (target) el.cta.setAttribute('target', target); else el.cta.removeAttribute('target');
      if (target === '_blank') el.cta.setAttribute('rel', 'noopener'); else el.cta.removeAttribute('rel');

      var self = this;
      el.presets.textContent = '';
      this._presets().forEach(function (amount) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'preset';
        b.setAttribute('part', 'preset');
        b.dataset.amount = String(amount);
        b.textContent = self._money(amount);
        el.presets.appendChild(b);
      });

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
      this._boxCount = -1; // force the grid to rebuild
      this._update();
    }

    _columns() { return Math.max(1, Math.floor(num(this.getAttribute('columns'), 12))); }

    _update() {
      var el = this._el, self = this;
      var amount = this.value;
      var money = this._money(amount);
      var span = this.max - this.min;

      el.range.style.setProperty('--gs-fill', (span > 0 ? (amount - this.min) / span * 100 : 0) + '%');
      el.amount.textContent = money;

      var values = this._stats.map(function (stat, i) {
        var text = self._statValue(stat, amount);
        if (self._statEls[i]) self._statEls[i].textContent = text;
        return text + ' ' + stat.label;
      });
      el.range.setAttribute('aria-valuetext', money + (values.length ? ': ' + values.join(', ') : ''));

      Array.prototype.forEach.call(el.presets.children, function (b) {
        b.setAttribute('aria-pressed', String(num(b.dataset.amount, NaN) === amount));
      });

      el.cta.textContent = fill(this.getAttribute('button-text') || 'Give {amount} now', { amount: money });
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
      var perDollar = num(this.getAttribute('boxes-per-dollar'), 0.1);
      var boxes = Math.max(0, amount * perDollar);
      var cols = this._columns();
      var rows = Math.max(Math.floor(num(this.getAttribute('min-rows'), 5)), Math.ceil(boxes / cols - 1e-9));
      var total = rows * cols;

      if (total !== this._boxCount) {
        this._boxCount = total;
        el.boxes.textContent = '';
        for (var i = 0; i < total; i++) {
          var cell = document.createElement('div');
          cell.className = 'box';
          // Fill from the bottom row up, each row left to right.
          var row = Math.floor(i / cols), col = i % cols;
          cell.dataset.order = String((rows - 1 - row) * cols + col);
          el.boxes.appendChild(cell);
        }
      }

      var full = Math.floor(boxes + 1e-9);
      var part = boxes - full;
      Array.prototype.forEach.call(el.boxes.children, function (cell) {
        var order = +cell.dataset.order;
        var p = order < full ? 1 : (order === full && part > 0.01 ? part : 0);
        cell.style.setProperty('--gs-p', String(p));
        cell.classList.toggle('filled', p > 0);
      });

      var shown = Math.round(boxes * 10) / 10;
      el.boxSummary.textContent = this._number(shown, 1) + (shown === 1 ? ' box' : ' boxes') +
        (this.getAttribute('box-caption') ? '. ' + this.getAttribute('box-caption') : '');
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

    _playHorn() {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      try {
        if (!this._audio) this._audio = new Ctx();
        var ctx = this._audio;
        if (ctx.state === 'suspended') ctx.resume();
        var t0 = ctx.currentTime + 0.02;
        [0, 0.32].forEach(function (offset) {
          var start = t0 + offset, end = start + 0.24;
          var gain = ctx.createGain();
          var filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 1400;
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
          gain.gain.setValueAtTime(0.18, end - 0.05);
          gain.gain.exponentialRampToValueAtTime(0.0001, end);
          filter.connect(gain);
          gain.connect(ctx.destination);
          [349, 440].forEach(function (freq) {
            var osc = ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.value = freq;
            osc.connect(filter);
            osc.start(start);
            osc.stop(end + 0.02);
          });
        });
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
