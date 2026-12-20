// Server status: asks your server's address on port 443 from THIS iPhone. Set HOST below, and the same host in widget.json.
// No reply can mean the server is down, or that this iPhone is off Tailscale: the widget cannot tell them apart.
const HOST = "your-server.example.ts.net", URL = "https://" + HOST + "/", NAME = "Server", N = 24, STALE = 30 * 60000;

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const share = (part, whole) => (!(whole > 0) || !(part > 0) ? 0 : part >= whole ? 100 : Math.min(Math.max(Math.round(part / whole * 100), 1), 99));
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const BASE = { ground: { light: "#F2F4F7", dark: "#111418" }, well: { light: "#E1E6EC", dark: "#1C2128" }, ink: { light: "#14171C", dark: "#F2F4F7" }, gray: { light: "#14171CB3", dark: "#F2F4F7B3" } };
const LOOKS = {
  up: { ...BASE, accent: { light: "#1E7B34", dark: "#3DDC84" }, word: "Up", icon: "check" },
  down: { ...BASE, accent: { light: "#C62828", dark: "#FF5A52" }, word: "Down", icon: "x" },
  wait: { ...BASE, accent: { light: "#5B6470", dark: "#98A2B0" }, word: "Checking", icon: "dots-three" } };
const lookOf = s => LOOKS[s.up === null ? "wait" : s.up ? "up" : "down"];

widget = {
  layout: 2,
  initialState: { up: null, at: 0, ms: 0, hist: [] },
  refreshMinutes: 15,
  async load(ctx) {
    const s = ctx.state, t0 = Date.now();
    let up = false;
    try { up = (await fetch(URL)).status < 500; } catch (e) { up = false; }   // any reply below 500 means something answered; no answer is the answer, drawn as Down
    s.up = up; s.ms = Math.max(0, Date.now() - t0); s.at = ctx.now ?? Date.now();
    s.hist = [...(s.hist || []), up ? 1 : 0].slice(-N);
  },
  timeline(ctx) { return ctx.state.at ? [{ at: ctx.state.at + STALE + 60000, state: {} }] : []; },   // flips to the "checked ... ago" line when a check gets old
  actions: { refresh: async ctx => { await widget.load(ctx); } },

  render(ctx) {
    const s = ctx.state, look = lookOf(s), f = ctx.family, W = ctx.width, H = ctx.height, hist = s.hist || [];
    const { t, second, round, root: base } = system(look), root = { ...base, design: "rounded", align: "leading", spacing: 0 };
    const LEFT = { maxWidth: "infinity", frameAlign: "leading" }, stale = s.up !== null && ctx.now - s.at > STALE, refresh = round("arrow-clockwise", "Check now", "refresh", {}, { frameAlign: "trailing" });
    const led = size => ZStack({ width: size, height: size }, Circle({ fill: look.accent, width: size, height: size }),
      Icon(look.icon, { font: size >= 88 ? 40 : 28, weight: "bold", color: look.ground, label: NAME + " " + look.word.toLowerCase() }));
    const ago = font => Text({ date: s.at, style: "relative", font, color: look.gray, lineLimit: 1, fixedSize: true });
    const line = font => (s.up === null ? second("First check soon", font, { lineLimit: 1 })
      : stale ? HStack({ spacing: 4 }, Icon("clock", { font: 13, color: look.gray, label: "Last checked" }), ago(font))
      : second(s.up ? s.ms + " ms" : "No reply", font, { monospacedDigit: true }));
    const word = font => t(look.word, font, "bold", { minScale: 0.6, accentable: true, ...LEFT });
    const hero = (label, big, bare) => VStack({ align: "leading", spacing: 2, ...LEFT }, second(label, 15), word(big), bare ? null : line(15));

    // Last N checks, newest at the right: a tall bar is up, a low dot is down, a faint dot is not checked yet.
    const bars = (room, h) => {
      const w = Math.max(4, Math.floor(room / N * 0.5)), gap = Math.floor((room - N * w) / (N - 1)), ups = hist.reduce((a, v) => a + v, 0);
      return ZStack({ label: "Last checks: " + ups + " up, " + (hist.length - ups) + " down", ...LEFT },
        HStack({ spacing: gap, align: "bottom", height: h }, Array.from({ length: N }, (_, i) => { const v = hist[i - (N - hist.length)];
          return ZStack({ align: "bottom", width: w, height: h }, Capsule({ fill: v === 1 ? LOOKS.up.accent : v === 0 ? LOOKS.down.accent : { color: look.ink, opacity: 0.25 }, width: w, height: v === 1 ? h : w })); })));
    };
    const row = (label, value) => HStack({ height: 28, maxWidth: "infinity" }, second(label, 13), Spacer(), value);
    const val = txt => t(txt, 13, "semibold", { fixedSize: true });
    const rows = (more) => VStack({ spacing: 0, ...LEFT }, row("Via", val("Tailscale")), row("Response", val(s.up ? s.ms + " ms" : "None")),
      row("Checked", s.at ? Text({ date: s.at, style: "relative", font: 13, weight: "semibold", color: look.ink, lineLimit: 1, fixedSize: true }) : val("Not yet")),
      more ? row("Uptime", val(hist.length ? share(hist.reduce((a, v) => a + v, 0), hist.length) + "%" : "None yet")) : null,
      more ? row("Checks kept", val(hist.length + " of " + N)) : null);
    const note = t("No answer can also mean this iPhone is off Tailscale. The widget cannot tell the two apart.", 13, "regular", { color: look.gray, lineLimit: 3, ...LEFT });
    const head = (extra) => HStack({ maxWidth: "infinity" }, t(NAME, 17, "semibold", LEFT), refresh);
    const label = t("Last " + N + " checks", 13, "regular", { color: look.gray, ...LEFT });

    if (f === "small") return VStack(root,
      HStack({ maxWidth: "infinity" }, t(NAME, 15, "semibold", LEFT), refresh), Spacer({ minLength: 0 }),
      HStack({ spacing: 8, ...LEFT }, led(44), t(look.word, 28, "bold", { minScale: 0.6, accentable: true, ...LEFT })), Spacer({ minLength: 6 }), line(13));
    const room = (f === "extraWide" ? (W - 72) / 2 : W - 40);
    if (f === "medium") return VStack(root, ZStack({ align: "topTrailing", ...FULL },
      VStack({ spacing: 0, align: "leading", ...FULL }, HStack({ spacing: 16, align: "center", ...LEFT }, led(56), hero(NAME, 34, true)), Spacer({ minLength: 8 }),
        HStack({ maxWidth: "infinity", padding: { bottom: 4 } }, second("Last " + N + " checks", 13), Spacer(), line(13)), bars(room, 20)), round("arrow-clockwise", "Check now", "refresh", {}, { frameAlign: "topTrailing" })));
    if (f === "extraWide") return HStack({ ...root, spacing: 32 },
      VStack({ spacing: 0, align: "leading", maxHeight: "infinity", width: room }, t(NAME, 17, "semibold", { height: 32, ...LEFT }), Spacer({ minLength: 8 }), HStack({ spacing: 16, ...LEFT }, led(120), hero("Status", 34)), Spacer({ minLength: 12 }), note),
      VStack({ spacing: 0, align: "leading", maxHeight: "infinity", width: room }, HStack({ maxWidth: "infinity" }, Spacer(), refresh), Spacer({ minLength: 8 }), rows(true), Spacer({ minLength: 12 }), label, Spacer({ minLength: 8 }), bars(room, H - 40 - 32 - 8 - 140 - 12 - 16 - 8)));
    const xl = f === "extraLarge";
    return VStack(root, head(), Spacer({ minLength: 8 }), HStack({ spacing: 16, ...LEFT }, led(88), hero("Status", 34)), Spacer({ minLength: 12 }),
      rows(xl), Spacer({ minLength: 12 }), label, Spacer({ minLength: 8 }), bars(room, xl ? H - 40 - 32 - 8 - 88 - 12 - 140 - 12 - 16 - 8 - 12 - 48 : 40), xl ? Spacer({ minLength: 12 }) : null, xl ? note : null);
  },

  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon(ctx.state.up === false ? "x-circle" : ctx.state.up ? "check-circle" : "dots-three-circle", { font: 28, style: "fill", label: NAME + " " + lookOf(ctx.state).word.toLowerCase() }),
      Text(lookOf(ctx.state).word, { font: 13, lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      HStack({ spacing: 4 }, Icon(ctx.state.up === false ? "x-circle" : ctx.state.up ? "check-circle" : "dots-three-circle", { font: 14, style: "fill" }), Text(NAME, { font: 15, weight: "semibold", lineLimit: 1 })),
      Text(lookOf(ctx.state).word, { font: 15, lineLimit: 1 }),
      Text(ctx.state.up === null ? "First check soon" : ctx.state.up ? ctx.state.ms + " ms" : "No reply", { font: 15, lineLimit: 1 })),
    inline: ctx => Text(NAME + " " + lookOf(ctx.state).word.toLowerCase(), { lineLimit: 1 }),
  },
  extraWide: ctx => widget.render(ctx),
}
