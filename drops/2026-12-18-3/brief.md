# Waymark — Every App, Its Own Route Kit

**Use case.** Waymark is a macOS menu-bar app that gives each Mac app its own proxy: Slack through the office HTTP proxy, Safari through a Tokyo SOCKS5 exit, Xcode and Music direct. No domain lists to maintain, no TUN driver fighting your VPN. It's for developers testing geo builds, QA teams, remote workers behind a corporate proxy and privacy-minded power users. Pricing: $19 one-time, 7-day trial. The team needs in-app icons, landing-page doodles, a 3D hero, feature cards, a launch banner, a launch-week promo and a customer-quote video.

**Idea.** Night trail signs. Each app is a hiker and Waymark is the neon trail marker at the fork: one path splits into several glowing lanes through a dark forest, each lane blazed in its own colour and ending at a labelled exit (TYO · SOCKS5, FRA · HTTP, DIRECT). Monoton's multi-line neon strokes literally echo parallel routes, so the display type and the routing diagram share one visual language.

**Reference.** Massimo Vignelli's 1972 NYC subway diagram (lanes, 45° forks, terminus dots) crossed with 1978 disco neon tube signage, set in a US Park Service night trail.

**Palette "Forest Moss" (dark).** `#0E1A14` night forest (bg) · `#18291F` moss shadow (surface: panels, tree masses) · `#EAF2DC` lichen (ink) · `#B5E550` neon moss (accent: the main lane, CTA, glows) · `#4E8A5B` fern (accent2: secondary lanes, grid, foliage) · `#FF9F43` lantern amber (pop: one exit dot, a firefly, a price). Variants borrow Acid, Ultraviolet Club, Desert Dusk, Deep Sea and Nordic Frost.

**Type "Disco night".** Monoton for hero words only, ≥ 120 px, caps, slight positive tracking (it needs air); Syne 800 for headlines/copy where Monoton is too loud, Syne 400 for body; Space Mono uppercase, 0.24em+ tracking, for eyebrows, exit labels (`TYO · SOCKS5 · 42 ms`) and chips.

**Shared motif.** The fork: one lane enters, splits at a node into 2–3 rounded 45° lanes, each terminating in a ringed dot with a mono exit label. Appears in the banner, both videos, the scene, a sticker and the 3D hero's arrow boards.

**Assets.**
- **Icons (in-app UI):** arrows-split (per-app route), app-window (proxied app), globe-hemisphere-east (exit location), hard-drives (proxy server), plugs-connected (connected), gauge (latency), signpost (route picker), shield-check (leak guard). Solid black default; regular / bold / thin / duotone / tile / neon variants.
- **Stickers:** Route Arrow (looping), Scribble Circle, Sparkle Trio (marks); App Window (doodled Mac window with traffic lights), Trail Sign (two-board signpost), Lumen the firefly (original mascot with a glowing tail).
- **3D hero "Waymark Signpost":** a rounded post with three arrow boards pointing different ways, each with a glowing neon edge strip; a lantern at the top. Idle: boards swivel a little out of phase, neon flickers, lantern breathes. Hover: boards fan out, glow rises; click: top board spins a full turn, lantern flashes. clay / glossy / metal / glass; calm/busy mood.
- **3D cards:** "App Rules" (a toggle switch with a glowing knob), "Proxy Pool" (stacked server unit with LED strip), "Latency Check" (stopwatch with glowing ring).
- **Banner "Per-App Proxy Launch":** "EVERY APP, ITS OWN ROUTE." beside a fork diagram: three app squircles on the left feed lanes that bend into exit chips (TYO · SOCKS5 · 42 ms / FRA · HTTP · 18 ms / DIRECT), CTA "Download for macOS — $19". Stacks on square, drops body on the strip.
- **Scene "Night Switchyard" — Network / system**, because Waymark connects many apps to many exits without a shared tunnel: an isometric MacBook on a mossy forest clearing; three neon tracks leave it, split at a switch post, and run into three glowing gate arches among pine trees (TYO, FRA, DIRECT). Packets ride each track at different speeds; fireflies drift; moon behind trees. Moment: the switch lever flips and the junction flashes. 6 s loop; night / dusk / day / palette variants.
- **Video "Launch Week Promo" (promo, 1920×1080, 8 s, 120 BPM, 4 bars):**
  - Bar 1: grid parallax; three app tiles drop in on beats 1-2-3; lanes draw out of them toward the right.
  - Bar 2 downbeat: lanes hit the fork node, flash + ring; "40% OFF" in Monoton sweeps in; old price $19 struck, $11.40 pops (amber).
  - Bar 3: headline "Every app, its own route." words in; code chip TRAILHEAD rises; optional screenshot card slides in.
  - Bar 4: CTA pops on beat 1, glint on beat 3; "Ends Dec 24" chip; eased exit.
- **Video "Customer Quote" (quote, 1080×1080, 8 s, 120 BPM):**
  - Beat 1: giant Monoton quote mark sweeps in; a single lane draws across the frame.
  - Beats 2–8: quote words rise in phrase by phrase; the key phrase gets a neon underline on bar 2 downbeat.
  - Bar 3: avatar (image or initials) pops in on the lane's terminus dot; name + role slide in.
  - Bar 4: product wordmark chip + rating, glint, dust, fade.
