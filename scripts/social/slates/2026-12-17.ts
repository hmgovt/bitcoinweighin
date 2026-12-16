/**
 * Thu 17 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * All 21 million bitcoin spent on Manhattan land, a NEW video: one block
 * reward (3.125 BTC) in gold, silver and plutonium-238 (rendered at Tuesday
 * 15 Dec's close), and Strategy's coins in $1 bills laid across America.
 * Video day three for the week of 14–20 Dec (Mon, Wed, Thu). Live figures.
 * See lib.ts for how to run it.
 */
import { L, OZ, f0, images, loadPrices, presetBtc, run, sig3, weekday, type Item } from './lib.ts';

const OUT = 'output/slates/2026-12-17';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// Every bitcoin there will ever be, on Manhattan land: the card's share and
// how far up the island it reaches.
const all = presetBtc('market-cap')!;
const mc = card('manhattan', all, 'market-cap');
if (mc.unit !== '%') throw new Error(`manhattan card unit ${mc.unit}`);
const reach = /→ (.+)\.$/.exec(mc.subs[0])?.[1];
if (!reach) throw new Error(`manhattan card sub ${mc.subs[0]}`);

// The video: one block reward. 3.125 BTC a block since the April 2024
// halving; the dataset's supply should grow by about 450 a day (144 blocks).
// Rendered at the 15 Dec close; the text is pinned to that day.
const VID = '2026-12-15';
const BLOCK = 3.125;
type S = { btc_supply?: number };
const grew = ((P[close] as S).btc_supply ?? 0) - ((P[prev] as S).btc_supply ?? 0);
if (grew && (grew < 300 || grew > 650)) throw new Error(`supply grew ${grew} in a day`);
// In grams, as the clip's end card writes them ("1.19 kg").
const massWords = (g: number) => (g < 1000 ? `${sig3(g)} g` : g < 1e6 ? `${sig3(g / 1000)} kg` : `${sig3(g / 1e6)} t`);
const gold = massWords(BLOCK * P[VID].xau_per_btc * OZ);
const silver = massWords(BLOCK * P[VID].xag_per_btc * OZ);
const pk = card('pu238', BLOCK, undefined, VID);
if (pk.unit.trim() !== 'g') throw new Error(`pu238 card unit ${pk.unit}`);
const pu = massWords(Number(pk.big.replace(/,/g, '')));

// Strategy's coins in $1 bills (0.10922 mm each) against New York to Los
// Angeles, about 3,940 km between city centres (great circle).
const NY_LA_KM = 3940;
const strat = presetBtc('strategy')!;
const stKm = (strat * px * 0.10922) / 1e6;
const sc = card('cash', strat, 'strategy');
if (!sc.subs[0].includes(`${f0(stKm)} km`)) throw new Error(`cash card says ${sc.subs[0]}, text ${f0(stKm)} km`);
const across = stKm >= NY_LA_KM
	? `Lay it across America and it runs from New York to Los Angeles, with ${f0(stKm - NY_LA_KM)} km to spare.`
	: `Lay it across America and it runs ${f0((stKm / NY_LA_KM) * 100)}% of the way from New York to Los Angeles.`;

const SLATE: Item[] = [
	{ id: 'all-bitcoin-manhattan', at: '2026-12-17T13:30:00Z', media: () => jpg(get('manhattan_p-market-cap'), 'all-manhattan'),
		text: `All 21 million bitcoin there will ever be, spent on Manhattan land at ${closeWord}’s close.\n\nThey buy ${mc.big}% of the island: from the Battery up to ${reach}.\n\nEverything north of that stays out of reach. More, or less than you’d have guessed?`,
		reply: `Manhattan’s land valued at $1.74 trillion in 2014 (Barr, Smith & Kulkarni), illustrative. Bitcoin $${f0(px)}. Fill the island yourself:\n` + L('preset=market-cap&commodity=manhattan') },
	{ id: 'block-reward-metals-video', at: '2026-12-17T17:00:00Z', media: () => 'scripts/social/media/metals-block-reward.mp4',
		text: `About every ten minutes, bitcoin mints a new block and 3.125 new coins.\n\nAt ${weekday(VID)}’s close, one block reward buys ${gold} of gold, ${silver} of silver, or ${pu} of plutonium-238.\n\nRoughly 144 of those a day. Which pile would you take?`,
		reply: `Block reward: 3.125 BTC since the April 2024 halving, to the miner who finds the block. Plutonium price illustrative (DOE and NASA estimates). Weigh any amount:\n` + L('btc=1&commodity=pu238') },
	{ id: 'strategy-cash-ny-la', at: '2026-12-17T21:30:00Z', media: () => jpg(get('cash_p-strategy'), 'strategy-cash'),
		text: `Strategy held ${f0(strat)} bitcoin at our last count, the biggest company stack.\n\nPaid out at ${closeWord}’s close in $1 bills and stacked: ${f0(stKm)} km tall.\n\n${across} Keep the coins or take the bills?`,
		reply: `Each $1 bill: 0.109 mm. New York to Los Angeles: about 3,940 km between city centres. Holdings from 11 Nov. Bitcoin $${f0(px)}. Stack any holder:\n` + L('preset=strategy&commodity=cash') },
];

await run(SLATE, OUT, `Thu 17 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
