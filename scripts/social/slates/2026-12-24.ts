/**
 * Thu 24 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * El Salvador's coins in $1 bills against Felix Baumgartner's 2012 jump
 * altitude, a NEW video: the US government's whole stack in gold, silver
 * and plutonium-238 (rendered at Tuesday 22 Dec's close), and Strategy's
 * coins on the real Manhattan against Saylor's "cyber Manhattan". Video day
 * three for the week of 21–27 Dec (Mon, Tue, Thu). Live figures. See lib.ts
 * for how to run it.
 */
import { L, OZ, f0, images, loadPrices, presetBtc, run, sig3, weekday, type Item } from './lib.ts';
import { landM2 } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2026-12-24';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// El Salvador's coins in $1 bills (0.10922 mm each) against Felix
// Baumgartner's exit altitude on 14 Oct 2012: 38,969.4 m (Red Bull Stratos
// mission data, FAI-ratified). Not "the record": Alan Eustace beat it in 2014.
const STRATOS_KM = 38.9694;
const sv = presetBtc('el-salvador')!;
const svKm = (sv * px * 0.10922) / 1e6;
const sc = card('cash', sv, 'el-salvador');
if (!sc.subs[0].includes(`${svKm.toFixed(1)} km`)) throw new Error(`cash card says ${sc.subs[0]}, text ${svKm} km`);
const stratosLine = svKm >= STRATOS_KM
	? `The stack tops out ${(svKm - STRATOS_KM).toFixed(1)} km above his jump.`
	: `That’s ${f0((svKm / STRATOS_KM) * 100)}% of the way to his jump.`;

// The video: the US government's coins in three metals, rendered at the
// 22 Dec close; the text is pinned to that day and written as the end card.
const VID = '2026-12-22';
const gov = presetBtc('us-govt')!;
const massWords = (g: number) => (g < 1000 ? `${sig3(g)} g` : g < 1e6 ? `${sig3(g / 1000)} kg` : `${sig3(g / 1e6)} tonnes`);
const gold = massWords(gov * P[VID].xau_per_btc * OZ);
const silver = massWords(gov * P[VID].xag_per_btc * OZ);
const pk = card('pu238', gov, 'us-govt', VID);
if (pk.unit.trim() !== 't') throw new Error(`pu238 card unit ${pk.unit}`);
const pu = `${pk.big} tonnes`;

// Strategy's coins on Manhattan land: the share of the island and the street
// the frontier reaches, from the card itself.
const ACRE = 4046.8564;
const strat = presetBtc('strategy')!;
const sm = card('manhattan', strat, 'strategy');
if (sm.unit.trim() !== '%') throw new Error(`manhattan card unit ${sm.unit}`);
const street = sm.subs[0].match(/→ (.+)\.$/)?.[1];
if (!street) throw new Error(`manhattan card sub ${sm.subs[0]}`);
const stAcres = landM2(strat, px) / ACRE;

const SLATE: Item[] = [
	{ id: 'el-salvador-cash-stratos', at: '2026-12-24T13:30:00Z', media: () => jpg(get('cash_p-el-salvador'), 'el-salvador-cash'),
		text: `In 2012 Felix Baumgartner stepped off a balloon capsule 39 km up and fell back to Earth.\n\nEl Salvador’s ${f0(sv)} bitcoin, paid out in $1 bills at ${closeWord}’s close and stacked: ${svKm.toFixed(1)} km tall.\n\n${stratosLine} Would you jump off it?`,
		reply: `Baumgartner’s exit altitude: 38,969 m (Red Bull Stratos mission data, FAI). One $1 bill: 0.109 mm. Bitcoin $${f0(px)}. Coin count from 11 Nov. Stack any amount:\n` + L('preset=el-salvador&commodity=cash') },
	{ id: 'govt-metals-video', at: '2026-12-24T17:00:00Z', media: () => 'scripts/social/media/metals-us-govt.mp4',
		text: `The US government held ${f0(gov)} bitcoin at our last count, mostly from seizures.\n\nAt ${weekday(VID)}’s close, the whole stack buys ${gold} of gold, ${silver} of silver, or ${pu} of plutonium-238.\n\nIf you ran the Treasury, which would you keep?`,
		reply: `Gold $${f0(P[VID].xau_usd)}, silver $${P[VID].xag_usd.toFixed(2)} an ounce on 22 Dec. The plutonium price is illustrative (DOE and NASA estimates). Coin count: Arkham, 11 Nov. Weigh it:\n` + L('preset=us-govt&commodity=gold') },
	{ id: 'strategy-manhattan-cyber', at: '2026-12-24T21:30:00Z', media: () => jpg(get('manhattan_p-strategy'), 'strategy-manhattan'),
		text: `Saylor calls bitcoin “cyber Manhattan”. So what does his company’s stack buy of the real one?\n\n${f0(strat)} coins at ${closeWord}’s close: ${f0(stAcres)} acres, ${sm.big}% of the island, from the Battery up to ${street}.\n\nBargain island, or pricey coin?`,
		reply: `Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. Strategy holdings from 11 Nov. Bitcoin $${f0(px)}. Fill the island with any stack:\n` + L('preset=strategy&commodity=manhattan') },
];

await run(SLATE, OUT, `Thu 24 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
