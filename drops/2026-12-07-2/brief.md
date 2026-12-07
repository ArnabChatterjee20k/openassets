# Magpie Multimodal Retrieval Kit — brief

**Use case.** Magpie-1.2B is a small open-weights embedding model (Apache 2.0) that puts photos, screenshots and text into one vector space, so teams can search a photo library by describing it ("red chair by a window"), or search docs with a screenshot. It's for ML engineers and product teams who want multimodal search on their own GPU. They need: UI icons for the playground and docs, a 3D hero for the landing page, project cards for the three products (Image Search, Vector Store, Open Weights), a launch banner, a launch promo, a customer-quote clip and a living hero illustration.

**Idea.** *Everything lands in the same space.* Bauhaus's three primaries become the three things Magpie matches: a **red circle** is an image, a **blue square** is text, and a **yellow triangle** is the query. Matches are drawn as thick ink connector lines with a score chip. Flat, confident geometry on warm cream paper, with juicy 70s display type to keep it friendly instead of academic.

**Reference.** Herbert Bayer's and Joost Schmidt's Bauhaus exhibition posters (1923), plus Josef Albers's colour plates, set in Shrikhand like a 70s Pasadena record sleeve.

**Palette "Bauhaus".** `#F2EBDD` cream paper (bg) · `#E4D9C4` card stock (surface) · `#111111` press ink (text, outlines, offset shadows) · `#D9381E` vermilion (accent: images, the hero shape, CTAs) · `#1D4E9E` cobalt (accent2: text, data) · `#F2B90F` chrome yellow (pop: the query, one spark per asset). Large flat fields of colour are fine here; small text is always ink. Variants borrow Swiss, Risograph, Mid-century, Blueprint and Ink & Gold.

**Type "70s sunshine".** Shrikhand for hero words ("Find it by describing it."), Fraunces for copy and the quote body, and Outfit for labels, chips, scores and code-ish data (uppercase, tracked 0.2em+).

**Shared motif.** The circle–square–triangle trio, plus a heavy ink connector line ending in a score chip (`0.92`). Every asset has exactly one yellow element: the query.

**Assets.**
- **Icons** (playground and docs UI), 8 Phosphor glyphs: Search, Image Query, Text Query, Vector Store, Cross-modal Match, Visual Scan, GPU Inference and Download Weights. Solid black by default; regular, bold, thin, duotone, Bauhaus tile and brutal variants.
- **Stickers** (landing page doodles): Loop Arrow, Scribble Circle and Spark Burst (marks), plus Pip the Magpie (an original mascot carrying a shiny photo), Search Loupe and Photo Print.
- **3D hero "Retrieval Lens"**: a chunky magnifier whose lens holds a floating red sphere, blue cube and yellow cone (image, text, query). Idle: the shapes orbit and the lens glints. Hover: the orbit speeds up and they glow. Click: everything pops and spins. Clay, glossy, metal and glass finishes; calm and busy moods.
- **3D cards**: *Image Search* (a white camera with a glowing lens), *Vector Store* (a stacked database drum with a glowing band) and *Open Weights* (a kettlebell with a glowing handle, for the open-weights pun).
- **Banner "Open Weights Launch"**: headline left. On the right, a query bar ("red chair by a window"), a 3×2 grid of Bauhaus-composed "photos" with the top match outlined in ink and a 0.92 chip, and a connector line. The layout stacks on square and drops the grid detail on the 1584×396 strip.
- **Video "Launch Promo"** (promo, 1920×1080, 8 s at 120 BPM):
  - Bar 1: the circle, square and triangle drop onto the beats with a squash and an ink shadow.
  - Bar 2 downbeat: they slide into a search bar and the query types out. On beat 3 the result grid deals in, and on beat 4 the top match is circled with its score.
  - Bar 3: wipe to the title "Magpie-1.2B" in Shrikhand, then stat chips (1.2B params · 8 GB VRAM · Apache 2.0) one per beat.
  - Bar 4: the CTA pops on the downbeat, a glint plays, and the shapes bob until the end.
  - An optional image appears as the top match.
- **Video "Customer Quote"** (quote, 1080×1080, 8 s):
  - Beat 1: a giant red Shrikhand quote mark swings in, with a blue square and a yellow triangle sliding to the frame edges.
  - Beats 2–6: the quote writes in word by word in Fraunces, and the key phrase gets a yellow highlighter swipe.
  - Bar 3: the avatar (optional image, otherwise initials in a circle) pops, followed by the name and role.
  - Bar 4: a metric chip ("Search time 4.1 s → 0.3 s") lands, the shapes drift, and the clip fades.
- **Scene "Search Stage"** (landing hero, interface as stage, because Magpie's product *is* the search box and its results). A giant isometric tablet lies flat on cream ground, with a query bar and a 3×3 grid of tile "photos". Pip the magpie hops on the tiles. A scan line sweeps the grid, tiles pulse, little shapes drift up as embeddings, a GPU fan spins on the side dock and a status LED blinks. The moment: the matching tile pops up out of the grid with an ink ring and a score flag. Day, dusk, night, Swiss and Riso variants.
