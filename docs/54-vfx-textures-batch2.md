# Effects textures for Batch 2 (30 November 2026)

The design chat checked every Batch 2 effect (sets 1–4: the cues in `docs/52` section 5 and each card's moments) against the painted kit in `assets/vfx/` (67 textures; the list in `docs/39`). The kit covers almost everything:

| Need | Kit textures |
|---|---|
| Veiled | ghost veil, shadow wisps |
| Regrow, Wild Growth, Tidebrew Tonic | leaves, heal bloom, vines, petals, potion splash |
| Inspire's gold links | arcane ribbon (recoloured gold), holy motes |
| Cleave | slash crescent |
| Triumph | Prime burst, laurel wreath |
| On Wounded | impact star, rage aura |
| Exerted | lightning fork, Energy crystals |
| Frozen, The Long Winter, The Rimefields | frost crust, ice shards, fog bank |
| Spirits, Cairnlight, Hester, Mott | ghostlight flames, shadow wisps, ghost veil |
| Overrun, Siege, boulders (sets 2–4) | shockwave, dust burst, debris, earth burst |
| Shroud (sets 2–4) | ward hex (recoloured) |

**Two gaps**, both used from set 1 on. **Attach `assets/cards-v3/cinderwick-hermit.jpg`** to each prompt and name each file by its id.

### 1. `vfx-siphon-stream`

*Used for:* Drain (Hester, Cairnlight, Gloamtide, Wraithbone Charm, Blood Pact, and later Vaelith, the Mere-Queen and the Fathomless): life pulled out of the damaged creature and back into the drainer.

```
Create an original visual-effects texture for a fantasy card game, in the painting style of the attached style reference: hand-painted with visible brushstrokes, bold graphic shapes, crisp designed edges, stylised like effects in a painterly animated fantasy film.

Square 1024 × 1024. A grid of 2 × 2 separate siphoning streams of life-energy, each a long twisting ribbon of glowing deep crimson light with a hot pink-white core, braided from several thinner strands that pull apart and rejoin, small droplets of light breaking off along its length, thick at one end and tapering to a fine point at the other, every stream clearly separated with black space. On a pure black background (#000000), nothing else in the frame: the black will be removed and the shapes kept solid.

No text, letters, symbols that read as letters, borders or watermarks.
```

### 2. `vfx-war-banner`

*Used for:* Conquest (Tobin, and later Faelan): a banner raised over the Location its owner holds at Dusk. Also for Inspire's summon pulse, and later Siege Ladders and the Banner of the Crownlands.

```
Create an original visual-effects texture for a fantasy card game, in the painting style of the attached style reference: hand-painted with visible brushstrokes, bold graphic shapes, crisp designed edges, stylised like effects in a painterly animated fantasy film.

Square 1024 × 1024. A grid of 2 × 2 separate war banners on short poles, each a tall swallow-tailed pennant of rich cloth, painted plain warm white and pale gold (so the game can tint it), with a simple abstract sunburst shape on it, rippling in the wind at a different moment of its wave, with bright highlights on the folds and a soft golden glow around the edges, every banner clearly separated with black space. On a pure black background (#000000), nothing else in the frame: the black will be removed and the objects kept solid.

No text, letters, symbols that read as letters, borders or watermarks.
```

**Both delivered and processed (30 November 2026):** `vfx-siphon-stream` (light, 4 frames) and `vfx-war-banner` (solid, 4 frames) are in `assets/vfx/` and the manifest; preview `docs/mockups/vfx-batch2.jpg`.

When they arrive, the design chat processes them with `tools/vfx_process.py` into `assets/vfx/` and the manifest. Stage B1 uses them if they're in place, and otherwise falls back to the recoloured arcane ribbon (Drain) and the laurel wreath (Conquest), noting it in the report.
