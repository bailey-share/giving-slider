# giving-slider

A drop-in donation slider. A donor drags to choose a gift and immediately sees what it does: impact stats, a grid of units filling up (food boxes, Bibles, hearts, medical kits or hens), and a small animated scene with a fun action button.

It's a plain web component with no dependencies, so it works on any site or CMS (WordPress, Webflow, Squarespace, or hand-written HTML) with one script tag.

It never collects or stores donor information. The give button only passes the chosen amount to your own donation page.

## Try it

Open `index.html` in a browser. It has five tabbed variations: a food bank, plus concepts built from the public giving pages of Pioneers, Focus on the Family, MAP International and Corus International (Lutheran World Relief). Each tab lists its sources under the slider. The colours on the client tabs are placeholders.

## Use it

```html
<script src="giving-slider.js" defer></script>

<giving-slider
  min="10" max="1000" step="5" value="520"
  presets="10,50,100,300,500"
  source-label="Estimates from Robin's holiday letter"
  box-caption="Each box = 1,000 lb of food"
  boxes-per-dollar="0.1"
  truck-label="FeedHalton"
  donate-url="https://example.org/donate?amount={amount}">
  <giving-stat per-dollar="2" format="currency" highlight>for Halton, with the match</giving-stat>
  <giving-stat per-dollar="100">pounds of food delivered</giving-stat>
  <giving-stat per-dollar="0.02" decimals="1">half-days of truck driving</giving-stat>
  <giving-stat per-dollar="0.2">days of three meals for one person</giving-stat>
</giving-slider>
```

### `<giving-slider>` attributes

| Attribute | Default | What it does |
|---|---|---|
| `min`, `max`, `step` | `10`, `1000`, `5` | Slider range, in whole currency units |
| `value` | `100` | Starting amount |
| `presets` | `10,50,100,300,500` | Quick-pick amounts. Use `presets=""` to hide them |
| `currency`, `locale` | `USD`, browser locale | How amounts and numbers are formatted |
| `amount-caption` | `your gift` | Text next to the big amount |
| `button-text` | `Give {amount} now` | Give button text. `{amount}` is replaced with the formatted amount |
| `donate-url` | none | Where the give button goes. `{amount}` is replaced with the number. Without the placeholder, `?amount=` is added |
| `target` | none | For example, `_blank` to open the donation page in a new tab |
| `source-label` | none | The dashed label above the box grid |
| `box-caption` | none | The caption above the box grid |
| `boxes-per-dollar` | `0.1` | Units shown per dollar, as a number or a fraction such as `1/60` ($60 per unit). Partial units fill partway |
| `unit` | `box` | Grid unit: `box`, `book`, `heart`, `kit` or `hen` |
| `columns`, `min-rows` | `12`, `5` | Grid shape. Rows are added as the gift grows |
| `scene` | `truck` | Scene: `truck`, `talk`, `ultrasound`, `plane`, `farm` or `none` |
| `scene-label` | per scene | Accessible description of the scene |
| `truck-label` | none | Text painted on the truck (truck scene only) |
| `action-text` | per scene | Action button text, such as `Honk honk!`. Use `action-text=""` to hide the button |
| `sound` | per scene | `horn`, `heartbeat`, `chime`, `cluck` or `whoosh` |
| `muted` | off | Play the action without sound |
| `label` | `Gift amount` | Accessible name for the slider |

### `<giving-stat>` attributes

Each stat shows `amount × per-dollar` above its text.

| Attribute | What it does |
|---|---|
| `per-dollar` | Multiplier for each dollar given, as a number or a fraction such as `1/60` |
| `decimals` | Maximum decimal places (default `0`) |
| `format="currency"` | Format the result as money |
| `highlight` | Use the dark, highlighted card style |

Stats can also be set from JavaScript: `slider.stats = [{ perDollar: 100, label: 'pounds of food' }]`.

### Scenes

| `scene` | Picture | Action and sound |
|---|---|---|
| `truck` | Delivery truck on a road | Honk honk! (horn) |
| `talk` | Two speech bubbles and an open Bible | Say hello (chime) |
| `ultrasound` | Monitor with a heartbeat | Hear a heartbeat (heartbeat) |
| `plane` | Cargo plane with a medical cross | Take off! (whoosh) |
| `farm` | A hen and her chicks | Cluck cluck! (cluck) |

Sounds are generated in the browser, so there are no audio files to host. To use your own illustration, put any element with `slot="scene"` inside the slider:

```html
<giving-slider ...>
  <img slot="scene" src="truck.png" alt="Our delivery truck">
</giving-slider>
```

### Events

All event details include `amount`, `formatted` and `stats`.

- `giving-change`: fires while the donor drags (`detail.committed` is `false`) and when they let go or pick a preset (`true`).
- `giving-donate`: fires when the give button is clicked, with `detail.url`. Call `preventDefault()` to stop navigation, for example to open your own checkout instead.
- `giving-action`: fires when the action button is pressed, with `detail.scene`.

### Theming

Override these CSS custom properties on `giving-slider`: `--gs-navy`, `--gs-cream`, `--gs-paper`, `--gs-yellow`, `--gs-sky`, `--gs-box`, `--gs-box-tape`, `--gs-unit`, `--gs-grass`, `--gs-muted`, `--gs-line`, `--gs-font` and `--gs-mono`. For deeper changes, style these parts with `::part()`: `card`, `controls`, `amount`, `range`, `presets`, `preset`, `stats`, `stat`, `stat-highlight`, `cta`, `visual`, `source`, `boxes`, `action`, `scene` and `road`.

### Accessibility

- The slider is a native range input, so it works with the keyboard (arrows, Page Up/Down, Home/End).
- Screen readers announce the amount and every stat.
- Preset buttons report which amount is selected.
- Animations are turned off for people who prefer reduced motion.
- The layout stacks to one column in narrow containers.
