// World population: an estimate, not a live count. It starts from the UN's mid-2025 figure (World Population Prospects 2024)
// and grows it at today's pace, about 2.19 people a second (roughly 69 million a year). No network needed.
const BASE = 8231613070, T0 = Date.UTC(2025, 6, 1), RATE = 2.19;
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const LOOK = { ground: { light: "#F4F7FB", dark: "#0E1420" }, well: { light: "#E3EAF4", dark: "#19212F" }, ink: { light: "#101828", dark: "#F1F5FB" }, gray: { light: "#101828B3", dark: "#F1F5FBB3" }, accent: { light: "#2B6CF0", dark: "#6EA8FF" } };
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };

// Everything the widget shows is worked out from the clock: ctx.now is the moment of each picture.
const model = ctx => {
  const now = ctx.now, pop = BASE + RATE * (now - T0) / 1000, next = (Math.floor(pop / 1e8) + 1) * 1e8, d = new Date(now);
  const nf = new Intl.NumberFormat(ctx.locale, { maximumFractionDigits: 0 }), bn = new Intl.NumberFormat(ctx.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const since = start => RATE * (now - start) / 1000;
  return { pop, prog: (pop - (next - 1e8)) / 1e8, nf, billions: bn.format(pop / 1e9), nextName: +(next / 1e9).toFixed(1) + " billion",
    eta: formatOf(ctx.locale, { month: "short", year: "numeric" }).format(new Date(now + (next - pop) / RATE * 1000)),
    today: since(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()), year: since(new Date(d.getFullYear(), 0, 1).getTime()) };
};
const system = ({ ground, well, ink, gray, accent }) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, design: "rounded", align: "leading", spacing: 0, ...FULL } }; };

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 360,
  timeline(ctx) { return Array.from({ length: 24 }, (_, i) => ({ at: ctx.now + (i + 1) * 1800000, state: {} })); },   // a new picture every 30 minutes for 12 hours
  actions: {},

  render(ctx) {
    const m = model(ctx), f = ctx.family, W = ctx.width, H = ctx.height, { t, second, root } = system(LOOK), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
    const filled = Math.floor(m.prog * 100), plus = n => "+" + m.nf.format(Math.round(n));
    const hero = (big, font, label = "World population") => VStack({ align: "leading", spacing: 2, ...LEFT }, second(label, 15), t(big, font, "bold", { minScale: 0.6, accentable: true, ...LEFT }));
    const bar = Progress({ value: m.prog, total: 1, tint: LOOK.accent });
    const row = (label, value) => HStack({ height: 28, maxWidth: "infinity" }, second(label, 13), Spacer(), t(value, 13, "semibold", { fixedSize: true }));
    const dots = size => Dots({ data: Array.from({ length: 100 }, (_, i) => (i < filled ? 1 : 0)), columns: 10, gap: 0.3, color: LOOK.accent, width: size, height: size, label: filled + " of 100 million people toward " + m.nextName });
    const ahead = VStack({ align: "leading", spacing: 10, ...FULL }, second("Next milestone", 15, LEFT), t(m.nextName, 20, "bold", { minScale: 0.6, ...LEFT }), second("Around " + m.eta, 15, LEFT), Spacer({ minLength: 0 }), second("Each dot is 1 million people", 15, { lineLimit: 2, ...LEFT }));

    if (f === "small") return VStack(root, hero(m.billions + "B", 34, "World people"), Spacer({ minLength: 6 }), second("+2.2 people/sec", 13, { minScale: 0.8, ...LEFT }), Spacer({ minLength: 8 }), bar, second("to " + m.nextName, 13, { padding: { top: 4 }, ...LEFT }));
    if (f === "medium") return VStack(root, hero(m.billions + " billion", 34), Spacer({ minLength: 8 }), bar,
      HStack({ maxWidth: "infinity", padding: { top: 6 } }, second("Today " + plus(m.today), 13), Spacer(), second("Next " + m.nextName + ", " + m.eta, 13)));

    const stats = (more) => VStack({ spacing: 0, ...LEFT }, row("Today so far", plus(m.today)), row("This year so far", plus(m.year)), more ? row("Every day", "+" + m.nf.format(Math.round(RATE * 86400))) : null);
    const years = h => Chart({ type: "bar", data: [["3B", 33], ["4B", 14], ["5B", 13], ["6B", 12], ["7B", 12], ["8B", 11], ["9B", 15]].map(([x, y]) => ({ x, y, color: x === "9B" ? { color: LOOK.ink, opacity: 0.3 } : LOOK.accent })), barWidth: 0.55, barRadius: "capsule", yAxis: false, height: h, maxWidth: "infinity" });
    const top = (size) => HStack({ spacing: 16, ...LEFT, height: size }, dots(size), ahead);
    const head = VStack({ align: "leading", spacing: 4, ...LEFT }, hero(m.billions + " billion", 34), second(m.nf.format(Math.round(m.pop / 1000) * 1000) + " people", 15, LEFT));

    if (f === "extraWide") { const room = (W - 72) / 2; return HStack({ ...root, spacing: 32 },
      VStack({ spacing: 0, align: "leading", width: room, maxHeight: "infinity" }, head, Spacer({ minLength: 12 }), top(150), Spacer({ minLength: 8 }), second("Estimate from UN data, grown at today's pace", 13, LEFT)),
      VStack({ spacing: 0, align: "leading", width: room, maxHeight: "infinity" }, stats(true), Spacer({ minLength: 12 }), second("Years to add each billion", 13, LEFT), Spacer({ minLength: 8 }), years(H - 40 - 84 - 12 - 16 - 8))); }
    if (f === "large") return VStack(root, head, Spacer({ minLength: 12 }), top(140), Spacer({ minLength: 12 }), stats(false));
    return VStack(root, head, Spacer({ minLength: 12 }), top(140), Spacer({ minLength: 12 }), stats(true), Spacer({ minLength: 12 }),
      second("Years to add each billion", 13, LEFT), Spacer({ minLength: 8 }), years(96), Spacer({ minLength: 8 }), second("9B is a UN projection. Estimate grown at today's pace.", 13, { lineLimit: 2, ...LEFT }));
  },

  lockScreen: {
    circular: ctx => { const m = model(ctx); return Gauge({ value: m.prog, min: 0, max: 1, valueLabel: (m.pop / 1e9).toFixed(1), label: "World", style: "circularCapacity" }); },
    rectangular: ctx => { const m = model(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("World population", { font: 15, weight: "semibold", lineLimit: 1 }), Text(m.billions + " billion", { font: 15, lineLimit: 1 }), Progress({ value: m.prog, total: 1 })); },
    inline: ctx => Text("World " + model(ctx).billions + " billion", { lineLimit: 1 }),
  },
  extraWide: ctx => widget.render(ctx),
}
