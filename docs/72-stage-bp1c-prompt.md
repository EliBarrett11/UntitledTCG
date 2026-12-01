# Stage BP1c: Balance Patch 1 follow-ups (prompt)

Stage BP1c. **Run after stage BP1b.** It applies four small follow-ups from the design chat's review of BP1b. **Section 4 needs Elliott's approval of `docs/71` first** (marked approved at the top of docs/71 once he gives it). If it isn't marked approved, build sections 1–3 only.

## 1. Four stat fixes (settles reading 120)
Update `docs/cards.json` and `docs/balance/bp1-numbers.json`. Costs don't change.

| Card | Level | Stats today | New stats | Why |
|---|---|---|---|---|
| The Mere-Queen | 8 | 9/8 | **7/7** | Her −1 Attack to each enemy now counts at its size (+1.5) |
| Pell, Cogwright Inventor | 4 (Prime) | 3/2 | **2/2** | The audit prices his Prime Gold at its full value |
| Brakka, Rimeguard Warchief | 7 (Prime) | 3/3 | **3/4** | Her Health to the creatures beside her, at the plain price |
| Brakka, Rimeguard Warchief | 8 | 4/3 | **4/4** | Same |
| Rime Colossus | 7 (Prime) | 5/7 | **5/8** | |

**Then run the audit:** every line should be within ±0.5 VP. Update the data test.

## 2. The Action cost badge
In a tight hand, an Action's cost (top centre) is 19–21% covered by the next card (layout `h-hand-8/9/10`).
- **Move the Action's cost badge to the top-left corner,** where a creature's cost sits, so every card type shows its cost in the same place.
- Keep its range form ("1–2") and make sure it fits the corner.
- Check every Action at the three sizes, on the full card, in hand and in the Library. The `h-hand` layout scenes must pass.

## 3. How the AI plays four series
Across both statistics runs these series lose the most when played, and their numbers are now on budget: **Vix (−15.7 points), Posy (−14.5), Snikkit (−10.5) and Mott (−9.9).** Find out whether the AI plays them badly.

**For each one, check how the AI:**
- **Values it in the deck builder and in hand:** does it under- or over-rate it?
- **Times its summon and places it:**
  - Vix wants to be attacked: Frenzy, and On Wounded hits the creature across from it.
  - Posy wants to come down early: Foresee, then draw.
  - Snikkit wants to strike: Veiled, and Triumph pays.
  - Mott's On Defeat draw and his returns from the Released Pile.
- **Answers its choices:** the Foresee choice (does it keep good cards on top?), and Mott's return target.

Fix what you find in `src/ai/` only. The AI still plays only through `applyAction`, with no hidden information. **Change no card.**

## 4. Quest difficulty (only if docs/71 is approved)
- **Calibrate:** follow `docs/71` sections 2 and 3. Change only each Quest's number in `docs/cards.json`. Start from the proposed numbers, then calibrate with the 1,000-match statistics to the bands: Side-Quest 60–70%, Mid-length 40–50%, Long 25–35%.
- **Rulebook:** update any rule or reading that names a Quest's number.

## 5. Statistics and checks
**Run once, after everything above:** the 1,000-match statistics, and a before → after comparison with BP1b (`bp1-stats-compare.md` style). It should show:
- the four series' edges;
- Quest completion by Campaign;
- the spread by type;
- match length.

**Checks:**
- **Tests:**
  - the data test against the updated `bp1-numbers.json`;
  - a test for each AI fix (a scene where the old choice was wrong);
  - the full suite.
- **Layout and real-input:** run them at 1920×1080, 1366×768 and 1280×720. The failures that already fail on main (`v5-dom-tie`, `b3-sanctuary-moment`, urealinput "dragged where it fits") may stay, but report them.

## 6. Finishing
Follow CLAUDE.md's "Finishing a stage", with a build-log entry. The report should cover:
- the audit result;
- what was wrong with the AI for each of the four series, and what changed;
- the final Quest numbers and completion rates (if section 4 ran);
- the statistics before → after;
- the readings needing approval;
- screenshots of an Action in a tight hand and on the full card;
- the play link.
