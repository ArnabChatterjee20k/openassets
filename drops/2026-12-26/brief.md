# Understory Fundraiser Kit: brief

**Use case.** Understory is a small nonprofit replanting Harrow Ridge, a hillside that burned in 2024. This is its year-end drive. One set of facts everywhere: **$4 plants one native tree**, goal **12,000 trees / $48,000**, **$31,240 raised = 7,810 trees (65%)** on 26 December, every gift matched until midnight on 31 December 2026, planting day Sunday 14 March 2027, understory.example/give.

**Idea: "One pixel, one tree."** A donation is small and a forest is big, so the kit draws the forest at the resolution of the gift. Every tree somebody paid for is a lit pixel; every tree still missing is an empty cell. The picture is only finished when the drive is.

**Reference.** Susan Kare's 1-bit icons and late-80s phosphor terminals, crossed with field-guide woodland plates. The computer stays quiet: no glitch effects, no code jokes.

**Palette "Forest Moss" (dark).** `#0E1A14` night forest (bg) · `#18291F` undergrowth (surface) · `#EAF2DC` lichen (ink) · `#B5E550` new growth (accent, only for what donors paid for) · `#4E8A5B` old leaves (accent2) · `#FF9F43` lantern (pop: the match, one coin). Variants borrow Matcha, Desert Dusk, Deep Sea, Citrus Pop, Risograph.

**Type "Terminal".** VT323 very large for figures and headlines; JetBrains Mono for sentences and buttons; Silkscreen for short labels only.

**Shared motif.** The **heart tree**: a stepped-pixel tree whose crown is a heart, on a flared trunk. It is the 3D jar's sapling, the banner's progress picture, the thing that grows in both videos, and the widget's marker.

**Assets.**
- Icons (donation page and supporter account): Donate, Save Cause, Where It Goes (globe), Monthly Gift, Gift Match, Plant a Tree, Volunteer Day, Tax Receipt.
- Stickers: Give Arrow, Heart Underline, Match Burst (marks); Coin Jar, Hand & Sprout (objects); Nib, an original acorn volunteer (mascot).
- 3D hero "Donation Jar": a glass jar of coins with a heart tree growing out of it. A coin flips in, the heart beats when it lands. Hover speeds the heart and lifts the coins; click makes it jump.
- 3D cards: "Seed Bank" (acorn, glowing band), "Planting Day" (spade, glowing grip), "Evergreen Monthly" (three-tier pine, glowing rings).
- Banner "Year-End Match": the heart tree as a progress picture, lit from the ground up to 65%, on a ridge of pixel trees. Headline, match deadline, button. The strip keeps headline and button.
- Video "Speaker Lower Third" (lower-third, 1920×1080, 6 s, 120 BPM), for the live telethon. Beat 0: a ground line runs out. Beat 1: a heart tree grows at its end and the plate opens. Beats 2-3: name types on, role follows. Beat 5: the raised chip counts up. Hold: leaves flicker, cursor blinks. Last 0.8 s: folds back into the ground. Optional headshot and footage.
- Video "Campaign Launch" (launch, 1080×1920, 10 s, 120 BPM). Bar 1: burned ridge of stumps, "In 2024 Harrow Ridge burned." Bar 2: one coin falls; on the downbeat of bar 3 it lands and the heart tree bursts up. Bar 3: the forest spreads outward from it, the tree count runs to 12,000. Bar 4: campaign name. Bar 5: price, date, button, exit. An optional photo fills the heart crown.
- Scene "The Giving Jar". Archetype **object still life**: the product pools small gifts in one place, so the giving jar itself is the subject, big enough to hold the forest it pays for. Coins drop through the lid; inside, trees stand on a bed of coins. Around it a night clearing: lanterns, ladder, saplings, sign. Moment: a coin lands, a flash, and a new tree pops up. The last kit used a process machine.
- Widget "Drive Tracker".
  1. *Scene:* the slope where the money goes. A volunteer digs by headlamp, a nursery hut, rows of planted trees.
  2. *Number:* **percent of goal**, the one thing supporters and staff check.
  3. *Strip:* the 31 days of December; bars are gifts per day (Giving Tuesday on the 1st, the year-end rush at the end).
  4. *Scrub:* the slope fills row by row from stumps to forest. Marker: the heart tree. "Just the slope" drops number and strip.
