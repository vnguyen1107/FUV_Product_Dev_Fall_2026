// Writes audio/cues.json: every sound cue and the music grid, taken from src/timeline.mjs,
// so the sound script (audio/make_audio.py) always follows the picture.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildCues, MUSIC } from '../src/timeline.mjs';

const out = fileURLToPath(new URL('../audio/cues.json', import.meta.url));
const cues = buildCues();
writeFileSync(out, JSON.stringify({ music: MUSIC, cues }));
const kinds = [...new Set(cues.map((c) => c.s))].sort();
console.log(`wrote audio/cues.json: ${cues.length} cues, ${kinds.length} sounds (${kinds.join(', ')})`);
