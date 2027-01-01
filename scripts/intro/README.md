# Festival openings

The public player uses three watercolours and the original Malayalam narration for each festival. The paintings in `public/seasons/landscapes` are shared by the hero and films. The 16-second H.264 videos and matching posters in `public/painted-intros` are served directly. The build does not render them.

## Rebuild the painted films

Run with Node 22+, installed dependencies, FFmpeg with libx264 and the local bilingual masters in `public/intros`.

```sh
node --import tsx scripts/intro/watercolours.mjs onam christmas new-year
```

Omit the IDs to rebuild every film. The script selects three paintings, dissolves between them at the narration cues, and copies the local voice and subtitle streams. The player displays the [Malayalam script](malayalam.json) by default and can switch to English. Repeat the export after changing the original audio or replacing a painting.

## Original narration masters

The following workflow is only needed to recreate the source masters. The site plays the painted exports above.

The video selector and replay control are hidden by default. To enable them for a single local session, run `NEXT_PUBLIC_FESTIVAL_PREVIEWS=1 npm run dev`. Production builds always omit these controls. Preview playback ignores the calendar and does not write the intro cookie.

Use Node 22+, Chrome with WebGL, FFmpeg with libx264, AAC and WebP, and the project's installed development dependencies. See [the cast guide](../blender/README.md) for the Blender models. Instructions for regenerating the flight horse are at the top of [horse.py](../blender/horse.py).

Run these commands from the project root. The first command produces silent intermediates in the ignored build directory. A list of IDs forces those clips to render again. With no IDs it renders only missing intermediates.

```sh
node scripts/intro/render.mjs christmas onam new-year
node --import tsx scripts/intro/finish.mjs /path/to/recordings christmas onam new-year
```

The second command encodes all films if no IDs are supplied. Keep the original voice reels together as `santa.wav`, `wishes.wav` and `r0.wav` to `r11.wav`. Each story takes an 11-second slot. The first ten narration reels run in the order of Christmas followed by the [festival stories](../../lib/festival-stories.ts), seven slots per reel. Reels 10 and 11 contain corrections identified in finish.mjs. The renderer automatically uses hardware AVC when available. Set `SOFTWARE=1` to use the FFmpeg software encoder instead.

Santa uses the first five seconds of his take. The wishes recording contains 25 four-second slots in the order of the first 25 captions in [festival-intros.ts](../../lib/festival-intros.ts). The New Year take starts near the end of its slot, so the encoder trims its silence. Keep the source WAVs outside the public directory. The finished MP4s already contain the voice tracks.

## Picture and dialogue

After the English master, run `node --import tsx scripts/intro/grade.mjs` with the same festival IDs. Omit IDs to process the full set. The colour pass reads the original silent movie in `build/stories`, preserves the existing audio streams, and creates a matching poster. Use `SOFTWARE=1` to encode with libx264 instead of VideoToolbox on macOS.

The [Malayalam script](malayalam.json) has two lines and a wish per festival. The recording plan puts the New Year wish first and splits Santa's laugh from his greeting. It lists the speaker names and order for ten [Google AI Studio](https://aistudio.google.com/generate-speech) WAV exports. The site never needs a Google API key.

```sh
node --import tsx scripts/intro/google-voice.mjs plan all
node --import tsx scripts/intro/google-voice.mjs studio all
```

The second command writes the dialogue sheets in `scripts/intro/build/malayalam/scripts`. Use a natural Kerala Malayalam delivery, with a clear pause at each line break. Record Christmas with two speakers, changing to Santa for the last two lines. Save the corresponding audio under `scripts/intro/build/malayalam` as `01.wav` through `10.wav`.

```sh
node --import tsx scripts/intro/google-voice.mjs mix christmas
node --import tsx scripts/intro/google-voice.mjs publish christmas
```

Listen to the mix in the ignored build directory before running the publish step. This step only moves local MP4s into `public/intros`. Substitute a list of IDs or `all` for `christmas`. The mixer estimates dialogue breaks from pauses and writes a timing report per recording. To correct a split, save an array of boundary times in seconds in the corresponding `01.cuts.json` file, excluding the start and end of the recording. Remix and check the result. A long line calls for a new take if it cannot fit at a natural pace. Each mix keeps the picture stream and adds Malayalam as the default track, with English available in players that support alternate tracks.

## Verify

```sh
npm test
npm run build
npm run start -- --hostname 127.0.0.1 --port 3137
```

In another terminal run the two browser suites.

```sh
PORT=3137 CHROME_CHANNEL=chrome node scripts/check-intros.mjs
PORT=3137 CHROME_CHANNEL=chrome npm run test:ui
```

To test the optional selector, start `NEXT_PUBLIC_FESTIVAL_PREVIEWS=1 npm run dev` and run `PORT=3000 node --import tsx scripts/check-film-preview.mjs`.

The entry tests use a simulated clock outside India. They verify playback, skipping, mute, language switching, the two-hour cookie, the New Year countdown and the mobile layout.
