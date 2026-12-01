# LIGHTERS & LOTTERY

**A tabletop-style RPG of bad odds and worse decisions.**

Your chips are your health bar. Your hero has one flick left. The House has all night.

Play: **https://nick7612.github.io/lighters-and-lottery/**

[![Lighters & Lottery title screen](assets/screenshot.png)](https://nick7612.github.io/lighters-and-lottery/)

---

## What is this?

A zero-build browser game that plays like a cursed tabletop one-shot. Roll d20 + stat on a spinning canvas dodecahedron, wager your own bankroll, scratch lottery cards, fight a cathedral-sized slot machine, and cash out before your chips — and therefore you — hit zero.

Everything is fictional. No real money, no real lighters, no real raccoon. Probably.

## The cast

| Hero | Why they are like this | Power |
| --- | --- | --- |
| **The Torch Lighter** | A small blue scream in a plastic body. Not subtle on purpose. | **Max Flame** — +4 to a roll, twice |
| **Bottle of Corona** | No hands. A lime familiar. An alarming win streak. | **Lime Wedge** — +3 chips, twice |
| **NY Lottery Powerball** | Five numbers and three years folded in a wallet. | **Power Play** — triple a winning payout, once |
| **NJ Lottery Scratch-off** | Printed fresh every run with random stats, random top prize, and a random power. | Random: boosts, cash, auto-wins, shields, rerolls, or payout multipliers |

The NJ scratch-off is genuinely generated at runtime: new game name, ticket price, top prize, stat spread, and hero power every time you start a run (or hit **Print a different card**).

## How to play

1. **Scratch your birth card.** Your four stats — `LUCK`, `NERVE`, `SCAM`, `FLAME` — are hidden under foil. Scratch with a finger or mouse, or use the coward button.
2. **Pick a hero and an Origin.** Your hero gives stat bonuses and one weird power. Your Origin gives a fate bonus: a reroll, extra lucky-number cash, scene stipends, or starting Double Vision.
3. **Survive seven scenes.** Every scene offers three bad ideas. Pick one, set a wager, and roll.
4. **Spend, scratch, spin.** Each pit stop gives a free scratch card, a shop, and a slot machine with a 100-chip clover dream.
5. **Beat The House.** Best of three hands. Win twice for the Eternal Jackpot. Or cash out early like someone with a functioning survival instinct.

### The actual rules

- **The check:** roll `d20 + stat` against the House Number. Meet or beat it to win. The die is a real spinning dodecahedron rendered on canvas — twelve faces, twenty outcomes, zero respect for geometry.
- **Wager:** choose how many chips to risk (minimum 1). Your chips are also your hit points. At zero chips the run ends.
- **Win:** gain your wager back as profit, plus a scene stipend.
- **Lose:** lose your wager. A natural 1 costs one extra chip.
- **Natural 20:** double payout. **Natural 1:** extra burn.
- **Margin bonus:** beat the House Number by 5 or more for +1 chip.
- **Lucky number:** pick 1–20 at creation. Rolling it pays out even if the check fails.
- **Rerolls:** reroll a failed check if you have a reroll token. The second result stands.
- **Powers:** each hero power has limited charges. Arm one before a roll; it fires automatically.
- **Boss:** The House uses fixed checks (14/15/16). Win two of three hands to take the Eternal Jackpot.
- **Death:** zero chips. The House keeps the lighter and your shoes.

### Tabletop mode

If you want to run this at a table with actual dice: give each player 12 chips, have them scratch or roll 1d3 per stat, let them pick a hero and an Origin, then play seven scenes from the list. Use the same DCs and payouts. The slot machine is optional. The raccoon is mandatory.

## Run it locally

No build step, no dependencies, no server required:

```bash
git clone https://github.com/Nick7612/lighters-and-lottery.git
cd lighters-and-lottery
xdg-open index.html   # or open index.html
```

It also works fine from `file://` because the scripts are plain globals, not ES modules.

## Project layout

```
index.html        page shell
css/style.css     neon-casino zine styling + responsive/reduced-motion support
js/data.js        all content: heroes, origins, cards, shop, scenes, boss, copy
js/die3d.js       dependency-free canvas dodecahedron (idle tumble, spin, settle)
js/game.js        state machine, checks, wagering, scratch canvas, slot machine
assets/           favicon + screenshot
```

## The important disclaimer

This is a satire of gambling, not a gambling product. There is no real money, no purchases, no accounts, and no chance to win anything of value. The slot machine has a house edge because that is the joke. If you are in a real casino, put the phone down.

## License

MIT. See [LICENSE](LICENSE).
