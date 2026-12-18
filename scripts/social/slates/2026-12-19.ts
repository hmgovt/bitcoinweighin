/**
 * Sat 19 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * BlackRock's bitcoin ETF on Manhattan land (how far up the island it gets),
 * SpaceX's coins in plutonium-238 against the Perseverance rover's power
 * source, and Strategy's coins in Brent against the world's daily oil use.
 * Video quota for 14–20 Dec already met (Mon, Wed, Thu). Live figures. See
 * lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, type Item } from './lib.ts';
import { WORLD_BARRELS_PER_DAY } from '../../../src/lib/oil.ts';

const OUT = 'output/slates/2026-12-19';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// IBIT on Manhattan land: the card's share and how far up the island it gets.
const ibit = presetBtc('blackrock-ibit')!;
const mc = card('manhattan', ibit, 'blackrock-ibit');
if (mc.unit !== '%') throw new Error(`manhattan card unit ${mc.unit}`);
const reach = /→ (.+)\.$/.exec(mc.subs[0])?.[1];
if (!reach) throw new Error(`manhattan card sub ${mc.subs[0]}`);
const wall = reach === 'Wall Street'
	? 'It gets as far as Wall Street. Just.'
	: `It gets as far as ${reach}.`;

// SpaceX's coins in plutonium-238 against Perseverance's MMRTG: 4.8 kg of
// plutonium dioxide, 71% of it Pu-238 by weight, so about 3.4 kg (NASA).
const MMRTG_PU_KG = 4.8 * 0.71;
const spacex = presetBtc('spacex')!;
const pc = card('pu238', spacex, 'spacex');
if (pc.unit.trim() !== 'kg') throw new Error(`pu238 card unit ${pc.unit}`);
const sxKg = Number(pc.big.replace(/,/g, ''));

// Strategy's coins in Brent against the world's oil use, about 104 million
// barrels a day (IEA, 2025). Oil from the dataset, not the card model.
const strat = presetBtc('strategy')!;
const row = P[close] as unknown as { brent_usd: number; brent_per_btc: number; forward_filled?: string };
if (!row.brent_per_btc) throw new Error('no Brent at the close');
const stBbl = strat * row.brent_per_btc;
const days = stBbl / WORLD_BARRELS_PER_DAY;

const SLATE: Item[] = [
	{ id: 'ibit-manhattan-wall-street', at: '2026-12-19T13:30:00Z', media: () => jpg(get('manhattan_p-blackrock-ibit'), 'ibit-manhattan'),
		text: `Could BlackRock’s bitcoin buy Wall Street?\n\nWe spent its ETF’s ${f0(ibit)} coins on Manhattan land at ${closeWord}’s close, starting at the island’s southern tip: ${mc.big}% of Manhattan.\n\n${wall} More, or less than you expected?`,
		reply: `Land at its 2014 value, $1.74 trillion for the island (Barr, Smith & Kulkarni), illustrative. IBIT holdings from 11 Nov. Bitcoin $${f0(px)}. Fill the island:\n` + L('preset=blackrock-ibit&commodity=manhattan') },
	{ id: 'spacex-pu238-perseverance', at: '2026-12-19T17:00:00Z', media: () => jpg(get('pu238_p-spacex'), 'spacex-pu238'),
		text: `NASA’s Perseverance rover runs on about 3.4 kg of plutonium-238.\n\nSpaceX’s ${f0(spacex)} bitcoin, swapped for plutonium-238 at ${closeWord}’s close: ${pc.big} kg.\n\nThat’s enough to power ${f0(sxKg / MMRTG_PU_KG)} Mars rovers. Would you rather have the coins?`,
		reply: `Perseverance’s generator: 4.8 kg of plutonium dioxide, 71% of it Pu-238 (NASA). Price illustrative (DOE and NASA estimates). Weigh any holder:\n` + L('preset=spacex&commodity=pu238') },
	{ id: 'strategy-oil-world-days', at: '2026-12-19T21:30:00Z', media: () => jpg(get('oil_p-strategy'), 'strategy-oil'),
		text: `Strategy held ${f0(strat)} bitcoin at our last count.\n\nSold at ${closeWord}’s close, that’s ${f0(stBbl / 1e6)} million barrels of Brent crude.\n\nThe whole world burns about 104 million barrels a day. One company’s bitcoin would keep it running for ${days.toFixed(1)} days. Is that a lot?`,
		reply: `World oil use: about 104 million barrels a day (IEA, 2025). Brent $${row.brent_usd.toFixed(2)} a barrel. Holdings from 11 Nov. Weigh any holder in oil:\n` + L('preset=strategy&commodity=oil') },
];

await run(SLATE, OUT, `Sat 19 Dec · close ${close} ($${f0(px)}), previous ${prev}${row.forward_filled?.includes('brent') ? ' · Brent forward-filled' : ''}`);
