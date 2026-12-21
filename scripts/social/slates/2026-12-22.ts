/**
 * Tue 22 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * The US government's coins on Manhattan land against the Pentagon's
 * footprint, a NEW video: Strategy's whole stack in gold, silver and
 * plutonium-238 (rendered at Sunday 20 Dec's close), and the 10,000 pizza
 * coins in $1 bills against Concorde's ceiling. Video day two for the week
 * of 21–27 Dec (Mon, Tue). Live figures. See lib.ts for how to run it.
 */
import { L, OZ, f0, images, loadPrices, presetBtc, run, sig3, weekday, type Item } from './lib.ts';

const OUT = 'output/slates/2026-12-22';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// The US government's coins on Manhattan land against the Pentagon, the
// office building with the largest footprint in the world: 29 acres (NPS).
const PENTAGON_ACRES = 29;
const gov = presetBtc('us-govt')!;
const gm = card('manhattan', gov, 'us-govt');
if (gm.unit.trim() !== 'acres') throw new Error(`manhattan card unit ${gm.unit}`);
const govAcres = Number(gm.big.replace(/,/g, ''));

// The video: Strategy's coins in three metals, rendered at the 20 Dec close;
// the text is pinned to that day and written as the clip's end card writes it.
const VID = '2026-12-20';
const strat = presetBtc('strategy')!;
const massWords = (g: number) => (g < 1000 ? `${sig3(g)} g` : g < 1e6 ? `${sig3(g / 1000)} kg` : `${sig3(g / 1e6)} tonnes`);
const gold = massWords(strat * P[VID].xau_per_btc * OZ);
const silver = massWords(strat * P[VID].xag_per_btc * OZ);
const pk = card('pu238', strat, 'strategy', VID);
if (pk.unit.trim() !== 't') throw new Error(`pu238 card unit ${pk.unit}`);
const pu = `${pk.big} tonnes`;

// The pizza coins in $1 bills (0.10922 mm each) against Concorde's maximum
// cruising altitude, 60,000 ft (18.3 km).
const CONCORDE_KM = 18.288;
const pizza = presetBtc('pizza-day')!;
const pzKm = (pizza * px * 0.10922) / 1e6;
const pc = card('cash', pizza, 'pizza-day');
if (!pc.subs[0].includes(`${f0(pzKm)} km`) && !pc.subs[0].includes(`${pzKm.toFixed(1)} km`)) throw new Error(`cash card says ${pc.subs[0]}, text ${pzKm} km`);

const SLATE: Item[] = [
	{ id: 'govt-manhattan-pentagons', at: '2026-12-22T13:30:00Z', media: () => jpg(get('manhattan_p-us-govt'), 'govt-manhattan'),
		text: `The Pentagon sits on 29 acres, the biggest footprint of any office building on Earth.\n\nThe US government’s ${f0(gov)} bitcoin, spent on Manhattan land at ${closeWord}’s close: ${gm.big} acres at the island’s southern tip.\n\nRoom for ${(govAcres / PENTAGON_ACRES).toFixed(1)} Pentagons. Is that a lot?`,
		reply: `Pentagon: 29 acres (National Park Service). Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. Coin count: Arkham, 11 Nov. Fill the island:\n` + L('preset=us-govt&commodity=manhattan') },
	{ id: 'strategy-metals-video', at: '2026-12-22T17:00:00Z', media: () => 'scripts/social/media/metals-strategy.mp4',
		text: `Strategy held ${f0(strat)} bitcoin at our last count, the biggest company stack.\n\nAt ${weekday(VID)}’s close, the whole stack buys ${gold} of gold, ${silver} of silver, or ${pu} of plutonium-238.\n\nWhich pile would you want in the vault?`,
		reply: `Gold $${f0(P[VID].xau_usd)}, silver $${P[VID].xag_usd.toFixed(2)} an ounce on 20 Dec. The plutonium price is illustrative (DOE and NASA estimates). Holdings from 11 Nov. Weigh it:\n` + L('preset=strategy&commodity=gold') },
	{ id: 'pizza-cash-concorde', at: '2026-12-22T21:30:00Z', media: () => jpg(get('cash_p-pizza-day'), 'pizza-cash'),
		text: `In 2010, 10,000 bitcoin bought two pizzas.\n\nPaid out at ${closeWord}’s close in $1 bills and stacked, those coins reach ${pzKm.toFixed(1)} km up.\n\nConcorde topped out at about 18 km. The pizza money stands ${(pzKm / CONCORDE_KM).toFixed(1)} times higher. Still worth the pizzas?`,
		reply: `Concorde’s top cruising altitude: 60,000 ft, about 18.3 km. One $1 bill: 0.109 mm thick. Bitcoin $${f0(px)}. Stack any amount:\n` + L('preset=pizza-day&commodity=cash') },
];

await run(SLATE, OUT, `Tue 22 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
