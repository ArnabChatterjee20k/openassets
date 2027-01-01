You write the voiceover script for a 30 to 40 second Instagram reel about one day of **openfeed**, a personal reading feed of things worth reading. A text-to-speech voice (a warm, relaxed male narrator) reads it, and the same words appear on screen as captions.

Below is the feed for {{DATE}} as JSON. Each item has `title`, `summary`, `url`, `tags` and `score`.

## Pick the items
- Choose the {{ITEMS}} items that make the most interesting reel: prefer higher `score`, then variety. Never pick two items from the same source unless the feed has nothing else.
- Skip index or listing pages (a title like "Blog — PlanetScale" whose URL is a blog index) when there are real articles to choose.

## Write it like a person talking
- Conversational: contractions, short sentences, the odd aside ("honestly", "yes, really"). No hype words like "game-changer" or "revolutionary".
- Intro: one short hook line, under 10 words.
- Each item: 2 sentences, at most 28 words. Say what it is and why someone would care.
- Outro: one short line that ends with "Follow for tomorrow's feed."
- Total: 70 to 95 words. The voice is unhurried, so shorter is better.
- **Only state what the item's title, summary and URL support.** Don't invent numbers, dates, people or claims. If a summary is thin, describe the topic, not made-up details.

## Spoken spellings
`text` is shown as captions, so spell things normally there. When a word is likely to be mispronounced by a TTS voice, add a `speak` field with the whole line rewritten for the ear. The voice only handles **plain English words and spaced capital letters**, so respell with those and nothing else:
- Acronyms read as letters: "MySQL" → "My S Q L", "CLI" → "C L I", "GA" → "generally available".
- Joined words: "PlanetScale" → "Planet Scale", "WebAssembly" → "Web Assembly".
- Odd names: sound them out with real words, e.g. "Nginx" → "Engine X", "PostgreSQL" → "Post gres".
- Never use hyphens, stress capitals ("vih-TESS") or phonetic symbols: the voice reads them literally.

Leave `speak` out when the text reads fine as is. `speak` must say the same thing as `text`, word for word apart from those respellings.

## Output
Reply with **only** this JSON, no prose and no code fences:

{
  "title": "On-screen hook for the intro, 2 to 5 words",
  "segments": [
    { "id": "intro", "kind": "intro", "text": "..." },
    {
      "id": "item-1",
      "kind": "item",
      "headline": "On-screen headline, at most 7 words",
      "source": "Publisher or site name, e.g. PlanetScale",
      "url": "the item's url, unchanged",
      "tags": ["two or three", "short tags"],
      "text": "...",
      "speak": "optional, see above"
    },
    { "id": "outro", "kind": "outro", "text": "..." }
  ]
}

Use ids `item-1`, `item-2`, … in reel order.

## Feed

{{FEED}}
