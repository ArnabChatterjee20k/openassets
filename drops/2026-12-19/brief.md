# Punt No-Container Deploy Kit: brief

**Use case.** Punt is a fictional deploy platform for native and JS apps. You run `punt deploy ./server` and your C, C++, Rust or Node build ships as a plain binary to bare-metal hosts in 6 regions. There's no Dockerfile, no Kubernetes and no YAML. It's for small backend teams and indie devs who are tired of container plumbing. The team needs UI icons, landing-page doodles, a 3D hero, feature cards, a launch banner, a meetup/livestream event video, and a thank-you video for beta users.

**Visual idea.** A risograph zine printed off a CRT. Fluoro pink and blue inks overprint on warm paper (multiply), with a slight misregistration offset. Terminal type is set huge in VT323, and green-screen logs are reinterpreted in riso blue. It reads as hand-pulled, indie and a little cheeky: "ship the binary, skip the YAML".

**Reference.** 90s hacker zines (*Phrack*, *2600* covers) crossed with contemporary riso studios (Colorama, Hato Press). That means two-colour overprints, halftone dots and off-register shadows.

**Palette "Risograph" (light).** `#F4EFE6` paper (bg) · `#EAE2D3` newsprint (surface) · `#1F2A6B` riso navy ink (text, outlines) · `#FF48B0` fluoro pink (accent, hero shapes, big type) · `#0078BF` riso blue (accent2, terminal/log colour, overprint partner) · `#FFE800` yellow (pop: the cursor block, one spark). Small text is always navy. Variants borrow Blueprint, Acid, Bauhaus and Memphis.

**Type "Terminal".** VT323 for display (huge, cropped, integer sizes). JetBrains Mono for copy and command lines. Silkscreen caps for tiny labels, chips and eyebrows.

**Motif.** The prompt line `$ punt deploy` with a yellow blinking block cursor, printed as a pink/blue misregistered overprint. Every asset carries a prompt, a cursor block or an offset ink shadow.

**Assets.**
- **Icons (deploy dashboard UI):** TerminalWindow (CLI), RocketLaunch (deploy), Cpu (native build), HardDrives (bare-metal host), GitBranch (branch deploys), Heartbeat (health checks), ClockCounterClockwise (rollback), GlobeHemisphereWest (regions). The default is solid black. Variants: regular, bold, thin, duotone, riso tile, and brutal.
- **Stickers:** Ship-It Arrow (looping arrow), Scribble Circle, Spark Burst, Prompt Window (`>_` terminal), No-Container Stamp (a shipping container crossed out), and Pip the Punt (original mascot: a smiling flat boat carrying a binary block).
- **3D hero "Deploy Terminal":** a chunky retro CRT on a small keyboard. The screen glows with a prompt, a blinking cursor and a deploy progress bar that fills. On hover it boots faster. On click the screen flashes and a green "OK" pops. `material` select (clay/glossy/metal/glass), with calm/busy moods.
- **3D cards:** "Native Builds" (a CPU chip with a glowing die), "Edge Regions" (a globe with a glowing orbit ring) and "Secrets Vault" (a padlock with a glowing keyhole).
- **Banner "Ship the Binary":** the headline "Ship the binary. Skip the YAML." On the right is a riso terminal window with deploy logs, offset in pink behind it, and a crossed-out Dockerfile tag. A halftone dot field sits behind. It stacks on square and drops the logs on the strip.
- **Scene "Binary Press" (process machine):** Punt takes source and turns it into a running server without containers. Source tiles (C, C++, RS, JS) ride a conveyor into a stamping press. A single glowing binary block drops onto a little punt boat, which glides along a canal to a rack of bare-metal servers whose LEDs flicker. The moment is the press slamming down with a flash. Variants: day, night, dusk, blueprint, and mono riso.
- **Video "Deploy Night" (event, 1920×1080, 10 s, 120 BPM):**
  - Bar 1: the paper wipes in, the prompt types `$ punt events --next`, and the cursor blinks on beats.
  - Bar 2 downbeat: the title "BARE METAL NIGHT" slams in with a pink/blue misregistration that snaps into register, plus a halftone burst.
  - Bar 3: date / time / venue chips pop on beats and the speaker photo slides in.
  - Bar 4: the RSVP CTA pops, the cursor blinks, and the logs scroll; then it exits.
- **Video "Thanks, Beta Crew" (thank-you, 1080×1080, 8 s, 120 BPM):**
  - Bar 1: deploy logs scroll in and a counter ticks to "10,482 deploys".
  - Bar 2 downbeat: "THANK YOU" stamps in with an overprint wiggle and sparks.
  - Bar 3: the message words, the signer and the avatar or logo image.
  - Bar 4: a 50%-off code chip appears with a glint, then it exits.
