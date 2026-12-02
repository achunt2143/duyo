// All specimens. Each group file exports `cases` and `notes` (its deliberate differences).
import * as frames from './cases/frames.mjs';
import * as strips from './cases/strips.mjs';
import * as enyo2 from './cases/enyo2.mjs';
import * as parts from './cases/parts.mjs';

const groups = [frames, strips, enyo2, parts];
// A case: { id, sprites: [file names it covers], html, bg?, width?, texture?, animated?, note? }
export const cases = groups.flatMap((g) => g.cases);
export const notes = groups.map((g) => g.notes).filter(Boolean).join('\n');
