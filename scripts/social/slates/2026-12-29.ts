/**
 * Tue 29 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * Strategy's coins in Brent against America's Strategic Petroleum Reserve,
 * El Salvador's whole stack in gold, silver and plutonium-238 (VIDEO, the
 * new metals clip, the first of this week's three), and Satoshi's coins on
 * Manhattan land against Central Park. Live figures, except the video post,
 * which is pinned to the close the clip was rendered at. See lib.ts.
 */
import { L, OZ, f0, images, loadPrices, presetBtc, run, sig3, weekday, type Item } from './lib.ts';
import { landM2 } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2026-12-29';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// Strategy's coins in Brent against the US Strategic Petroleum Reserve:
// 259.4 million barrels in the week to 18 Dec 2026 (EIA Weekly Petroleum
// Status Report, 23 Dec).
const SPR_M = 259.4;
const strat = presetBtc('strategy')!;
const row = P[close] as unknown as { brent_usd: number; brent_per_btc: number };
const stBbl = (strat * row.brent_per_btc) / 1e6;
const sprRatio = stBbl / SPR_M;
const sprLine = sprRatio >= 1.05
	? `One company’s coins, ${sprRatio.toFixed(1)} times America’s emergency oil.`
	: sprRatio >= 0.95
		? `One company’s coins, about as much as America’s emergency oil.`
		: `One company’s coins, ${Math.round(sprRatio * 100)}% of America’s emergency oil.`;

// El Salvador's stack in metals, pinned to the close the clip shows.
const VID = '2026-12-26';
const sv = presetBtc('el-salvador')!;
const massWords = (g: number) => (g < 1000 ? `${sig3(g)} g` : g < 1e6 ? `${sig3(g / 1000)} kg` : `${sig3(g / 1e6)} tonnes`);
const gold = massWords(sv * P[VID].xau_per_btc * OZ);
const silver = massWords(sv * P[VID].xag_per_btc * OZ);
const pk = card('pu238', sv, 'el-salvador', VID);
if (pk.unit.trim() !== 'kg') throw new Error(`pu238 card unit ${pk.unit}`);
const pu = `${pk.big} kg`;

// Satoshi's coins on Manhattan land against Central Park, 843 acres
// (NYC Parks, Central Park Conservancy).
const ACRE = 4046.8564;
const PARK = 843;
const sat = presetBtc('satoshi')!;
const sm = card('manhattan', sat, 'satoshi');
if (sm.unit.trim() !== '%') throw new Error(`manhattan card unit ${sm.unit}`);
const satAcres = landM2(sat, px) / ACRE;
const street = sm.subs[0].match(/→ (.+)\.$/)?.[1];
if (!street) throw new Error(`manhattan card sub ${sm.subs[0]}`);
const parkPct = Math.round((satAcres / PARK) * 100);
if (parkPct >= 50) throw new Error(`satoshi land now ${parkPct}% of Central Park: rewrite the closing line`);

const SLATE: Item[] = [
	{ id: 'strategy-oil-spr', at: '2026-12-29T13:30:00Z', media: () => jpg(get('oil_p-strategy'), 'strategy-oil'),
		text: `America’s emergency oil, the Strategic Petroleum Reserve, held ${SPR_M} million barrels in mid-December.\n\nStrategy’s ${f0(strat)} bitcoin, swapped for Brent at ${closeWord}’s close: ${f0(stBbl)} million barrels.\n\n${sprLine} Which is the reserve?`,
		reply: `SPR: ${SPR_M} million barrels, week to 18 Dec (EIA). Brent $${row.brent_usd.toFixed(2)} a barrel. Bitcoin $${f0(px)}. Strategy holdings from 11 Nov. Weigh any stack in oil:\n` + L('preset=strategy&commodity=oil') },
	{ id: 'el-salvador-metals-video', at: '2026-12-29T17:00:00Z', media: () => 'scripts/social/media/metals-el-salvador.mp4',
		text: `El Salvador holds ${f0(sv)} bitcoin at our last count.\n\nAt ${weekday(VID)}’s close, the whole national stack buys ${gold} of gold, ${silver} of silver, or ${pu} of plutonium-238.\n\nWhich would you put in the national vault?`,
		reply: `Gold $${f0(P[VID].xau_usd)}, silver $${P[VID].xag_usd.toFixed(2)} an ounce on 26 Dec. The plutonium price is illustrative (DOE and NASA estimates). Coin count from 11 Nov. Weigh it:\n` + L('preset=el-salvador&commodity=gold') },
	{ id: 'satoshi-manhattan-central-park', at: '2026-12-29T21:30:00Z', media: () => jpg(get('manhattan_p-satoshi'), 'satoshi-manhattan'),
		text: `Central Park covers ${PARK} acres of Manhattan.\n\nSatoshi’s ${f0(sat)} untouched bitcoin, spent on Manhattan land at ${closeWord}’s close: ${f0(satAcres)} acres, ${sm.big}% of the island, all of it below ${street}.\n\nThat’s ${parkPct}% of one park. Cheap coins, or dear land?`,
		reply: `Central Park: ${PARK} acres (Central Park Conservancy). Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. Bitcoin $${f0(px)}. Fill the island:\n` + L('preset=satoshi&commodity=manhattan') },
];

await run(SLATE, OUT, `Tue 29 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
