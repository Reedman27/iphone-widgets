// This day in computing history: a hand-picked list of landmark dates, shown for today's date.
// Days with no landmark show the next one coming up. Add your own rows: [month, day, year, title (28 letters at most), detail].
const EVENTS = [
  [1, 1, 1970, "Unix time begins", "Unix timestamps count the seconds since midnight UTC on this day."],
  [1, 1, 1983, "ARPANET switches to TCP/IP", "Flag day: the ARPANET moved to TCP/IP, the protocols the Internet still runs on."],
  [1, 9, 2007, "Apple announces the iPhone", "Unveiled at Macworld in San Francisco. It went on sale in June."],
  [1, 15, 2001, "Wikipedia goes live", "The free encyclopedia launched, and anyone could edit it."],
  [1, 24, 1984, "Apple introduces the Mac", "The original Macintosh brought a mouse and a graphical interface to a mass audience."],
  [2, 4, 2004, "Facebook launches", "It started as thefacebook.com, built in a Harvard dorm room."],
  [2, 14, 1946, "ENIAC unveiled to the public", "The room-sized electronic computer was shown at the University of Pennsylvania."],
  [3, 12, 1989, "Berners-Lee proposes the Web", "At CERN, Tim Berners-Lee wrote the proposal that became the World Wide Web."],
  [3, 14, 2023, "GPT-4 released", "OpenAI released GPT-4, a large multimodal language model."],
  [3, 15, 1985, "First .com domain registered", "symbolics.com became the first registered .com domain name."],
  [4, 1, 1976, "Apple Computer is founded", "Founded by Steve Jobs, Steve Wozniak and Ronald Wayne."],
  [4, 4, 1975, "Microsoft is founded", "Bill Gates and Paul Allen started it to write BASIC for the Altair 8800."],
  [4, 7, 1964, "IBM announces System/360", "A family of compatible computers: one architecture across a whole product line."],
  [4, 30, 1993, "CERN releases the Web", "CERN put the World Wide Web software in the public domain, free for anyone."],
  [5, 1, 1964, "First BASIC program runs", "At Dartmouth, Kemeny and Kurtz ran BASIC, a language made for students."],
  [5, 11, 1997, "Deep Blue beats Kasparov", "IBM's chess computer won a six-game match against the world champion."],
  [5, 22, 1973, "Ethernet memo is written", "Bob Metcalfe's memo at Xerox PARC described the network that became Ethernet."],
  [6, 21, 1948, "Manchester Baby runs", "The first stored-program computer ran its first program in Manchester, England."],
  [6, 23, 1912, "Alan Turing is born", "The mathematician who formalized computation and helped break Enigma."],
  [6, 29, 2007, "iPhone goes on sale", "The first iPhone reached stores in the United States."],
  [7, 4, 1971, "Project Gutenberg begins", "Michael Hart typed in a text to start the first digital library."],
  [8, 6, 1991, "First website goes public", "Tim Berners-Lee announced the first website, hosted at info.cern.ch."],
  [8, 12, 1981, "IBM introduces the PC", "The IBM Personal Computer set the standard that PCs still follow."],
  [8, 19, 2004, "Google goes public", "Google held its initial public offering on Nasdaq."],
  [8, 24, 1995, "Windows 95 is released", "It brought the Start menu and taskbar to hundreds of millions of PCs."],
  [8, 25, 1991, "Linus announces Linux", "A student in Helsinki posted that he was building a free operating system."],
  [9, 4, 1998, "Google is incorporated", "Larry Page and Sergey Brin incorporated Google in Menlo Park, California."],
  [9, 9, 1947, "The first computer bug", "Grace Hopper's team found a moth stuck in a relay of the Harvard Mark II."],
  [9, 12, 1958, "First integrated circuit", "Jack Kilby demonstrated a working integrated circuit at Texas Instruments."],
  [10, 25, 2001, "Windows XP is released", "Microsoft released the version of Windows that millions kept using for years."],
  [10, 29, 1969, "ARPANET sends first message", "UCLA tried to log in to a machine at SRI. The system crashed after two letters."],
  [11, 2, 1988, "The Morris worm spreads", "One of the first Internet worms slowed a large share of the connected machines."],
  [11, 3, 1971, "First Unix manual released", "Ken Thompson and Dennis Ritchie's Unix Programmer's Manual came out at Bell Labs."],
  [11, 15, 1971, "Intel announces the 4004", "The first commercial microprocessor: a whole CPU on a single chip."],
  [11, 20, 1985, "Windows 1.0 is released", "Microsoft's first graphical shell, running on top of MS-DOS."],
  [11, 30, 2022, "ChatGPT is released", "OpenAI released a chat interface that put language models in front of the public."],
  [12, 9, 1906, "Grace Hopper is born", "She built an early compiler and pushed for English-like programming languages."],
  [12, 9, 1968, "The Mother of All Demos", "Doug Engelbart showed the mouse, hypertext and video conferencing in one session."],
  [12, 10, 1815, "Ada Lovelace is born", "She wrote what is often called the first computer program, for Babbage's Analytical Engine."],
  [12, 12, 1980, "Apple goes public", "Apple held its initial public offering on Nasdaq."],
  [12, 23, 1947, "Transistor demonstrated", "Bell Labs showed the first working transistor to its executives."],
];
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const LOOK = { ground: { light: "#F7F7F5", dark: "#14120E" }, well: { light: "#EBEBE6", dark: "#221F18" }, ink: { light: "#1B1A17", dark: "#F5F1E8" }, gray: { light: "#1B1A17B3", dark: "#F5F1E8B3" }, accent: { light: "#A85A00", dark: "#FFB347" } };
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// Every landmark with the days until its next date. Today's come first, then the soonest ones.
const upcoming = ctx => {
  const d = new Date(ctx.now), start = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), fmt = formatOf(ctx.locale, { month: "short", day: "numeric" });
  return EVENTS.map(([m, day, y, title, detail]) => { let at = new Date(d.getFullYear(), m - 1, day).getTime(); if (at < start) at = new Date(d.getFullYear() + 1, m - 1, day).getTime();
    return { y, title, detail, days: Math.round((at - start) / 86400000), ago: new Date(at).getFullYear() - y, date: fmt.format(new Date(at)) }; }).sort((a, b) => a.days - b.days || a.y - b.y);
};
const system = ({ ground, ink, gray, accent }) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, design: "rounded", align: "leading", spacing: 0, ...FULL } }; };

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },   // a new picture at the start of each of the next days
  actions: {},

  render(ctx) {
    const list = upcoming(ctx), e = list[0], rest = list.slice(1), f = ctx.family, W = ctx.width, H = ctx.height, { t, second, root } = system(LOOK), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
    const today = e.days === 0, ago = e.ago + (e.ago === 1 ? " year ago" : " years ago"), kicker = today ? "On this day" : "Coming up, " + e.date;
    const year = font => t(e.y, font, "bold", { color: LOOK.accent, accentable: true, ...LEFT });
    const row = x => HStack({ height: 28, spacing: 8, maxWidth: "infinity" }, second(x.days === 0 ? "Today" : x.date, 13, { width: 52, frameAlign: "leading" }), t(x.title, 13, "semibold", { minScale: 0.8, ...LEFT }));
    const rows = n => VStack({ spacing: 0, ...LEFT }, rest.slice(0, n).map(row));
    const counts = [1800, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map((d, i, a) => ({ x: d < 1940 ? "<'40" : "'" + String(d).slice(2), y: EVENTS.filter(v => v[2] >= d && v[2] < (a[i + 1] || 3000)).length }));
    const decades = h => Chart({ type: "bar", data: counts, color: LOOK.accent, barWidth: 0.55, barRadius: "capsule", yAxis: false, height: h, maxWidth: "infinity" });

    if (f === "small") return VStack(root, second(today ? "On this day" : e.date, 15, LEFT), year(34), Spacer({ minLength: 4 }), t(e.title, 15, "semibold", { lineLimit: 3, minScale: 0.8, ...LEFT }));
    if (f === "medium") return VStack(root, HStack({ spacing: 16, ...FULL },
      VStack({ align: "leading", spacing: 2, width: 96, maxHeight: "infinity" }, second(today ? "On this day" : e.date, 15, LEFT), year(34), Spacer({ minLength: 6 }), Progress({ value: Math.min(1, Math.max(0.02, (e.y - 1800) / (new Date(ctx.now).getFullYear() - 1800))), total: 1, tint: LOOK.accent }), second(ago, 13, { padding: { top: 4 }, ...LEFT })),
      VStack({ align: "leading", spacing: 6, ...FULL }, t(e.title, 15, "semibold", { lineLimit: 2, ...LEFT }), second(e.detail, 13, { lineLimit: 4, ...LEFT }), Spacer({ minLength: 0 }))));

    const head = VStack({ align: "leading", spacing: 2, ...LEFT }, second(kicker, 15, LEFT), HStack({ spacing: 12, align: "baseline", ...LEFT }, year(48), second(ago, 15, { fixedSize: true })));
    const story = VStack({ align: "leading", spacing: 6, ...LEFT }, t(e.title, 20, "bold", { lineLimit: 2, ...LEFT }), second(e.detail, 15, { lineLimit: 4, ...LEFT }));
    const coming = n => VStack({ align: "leading", spacing: 4, ...LEFT }, second("Coming up", 13, LEFT), rows(n));
    if (f === "extraWide") { const room = (W - 72) / 2; return HStack({ ...root, spacing: 32 },
      VStack({ spacing: 0, align: "leading", width: room, maxHeight: "infinity" }, head, Spacer({ minLength: 12 }), story, Spacer({ minLength: 0 })),
      VStack({ spacing: 0, align: "leading", width: room, maxHeight: "infinity" }, coming(4), Spacer({ minLength: 12 }), second("Landmarks in this list by decade", 13, LEFT), Spacer({ minLength: 8 }), decades(H - 40 - 16 - 4 - 112 - 12 - 16 - 8))); }
    if (f === "large") return VStack(root, head, Spacer({ minLength: 12 }), story, Spacer({ minLength: 12 }), coming(3));
    return VStack(root, head, Spacer({ minLength: 12 }), story, Spacer({ minLength: 12 }), coming(5), Spacer({ minLength: 12 }), second("Landmarks in this list by decade", 13, LEFT), Spacer({ minLength: 8 }), decades(110));
  },

  lockScreen: {
    circular: ctx => { const e = upcoming(ctx)[0]; return VStack({ spacing: 0 }, Text(String(e.y), { font: 17, weight: "semibold", lineLimit: 1, minScale: 0.6 }), Text(e.date, { font: 13, lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const e = upcoming(ctx)[0]; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text((e.days === 0 ? "On this day, " : e.date + ", ") + e.y, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.7 }), Text(e.title, { font: 15, lineLimit: 2, minScale: 0.8 })); },
    inline: ctx => Text("In computing: " + upcoming(ctx)[0].y, { lineLimit: 1 }),
  },
  extraWide: ctx => widget.render(ctx),
}
