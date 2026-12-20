/**
 * Mon 21 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * El Salvador's bitcoin in gold against its own central bank's gold, a NEW
 * video: the 10,000 pizza coins spent on Manhattan land (rendered at
 * Saturday 19 Dec's close), and all 21 million bitcoin in $1 bills against
 * geostationary orbit. Video day one for the week of 21–27 Dec. Live
 * figures. See lib.ts for how to run it.
 */
import { L, OZ, f0, images, loadPrices, presetBtc, run, weekday, type Item } from './lib.ts';
import { landM2 } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2026-12-21';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// El Salvador's coins in gold against the gold its central bank holds:
// 67,403 troy oz after the January 2026 purchase (BCR, as reported).
const BCR_OZ = 67403;
const sv = presetBtc('el-salvador')!;
const svOz = sv * P[close].xau_per_btc;
const gc = card('gold', sv, 'el-salvador');
if (gc.unit.trim() !== 't' || Math.abs(Number(gc.big) - (svOz * OZ) / 1e6) > 0.01) throw new Error(`gold card ${gc.big}${gc.unit}, text ${(svOz * OZ) / 1e6}`);

// The video: the pizza coins on Manhattan land, rendered at the 19 Dec close;
// its text is pinned to that day. An American football field with its end
// zones is 360 × 160 ft, 1.32 acres.
const VID = '2026-12-19';
const ACRE = 4046.8564;
const FIELD_ACRES = (360 * 160) / 43560;
const pizza = presetBtc('pizza-day')!;
const pzAcres = landM2(pizza, P[VID].btc_usd) / ACRE;

// All 21 million coins in $1 bills (0.10922 mm each) against geostationary
// orbit, 35,786 km above the equator, where weather and TV satellites sit.
const GEO_KM = 35786;
const all = presetBtc('market-cap')!;
const allKm = (all * px * 0.10922) / 1e6;
const cc = card('cash', all, 'market-cap');
if (!cc.subs[0].includes(`${f0(allKm)} km`)) throw new Error(`cash card says ${cc.subs[0]}, text ${f0(allKm)} km`);

const SLATE: Item[] = [
	{ id: 'el-salvador-gold-vs-own-gold', at: '2026-12-21T13:30:00Z', media: () => jpg(get('gold_p-el-salvador'), 'el-salvador-gold'),
		text: `El Salvador keeps both: bitcoin and gold. Its central bank reported ${f0(BCR_OZ)} ounces of gold in January.\n\nIts bitcoin, ${f0(sv)} coins at our last count, swapped for gold at ${closeWord}’s close: ${f0(svOz)} ounces.\n\nThat’s ${(svOz / BCR_OZ).toFixed(1)} times the gold in its own vault. Which reserve would you keep?`,
		reply: `Central bank gold: 67,403 oz after a January 2026 purchase (Banco Central de Reserva, as reported). Coin count from 11 Nov. Gold $${f0(P[close].xau_usd)} an ounce. Weigh it:\n` + L('preset=el-salvador&commodity=gold') },
	{ id: 'pizza-manhattan-video', at: '2026-12-21T17:00:00Z', media: () => 'scripts/social/media/manhattan-pizza-day.mp4',
		text: `In 2010, 10,000 bitcoin bought two pizzas.\n\nWe spent those same coins on Manhattan land at ${weekday(VID)}’s close, starting at the island’s southern tip: ${pzAcres.toFixed(2)} acres.\n\nAbout ${f0(pzAcres / FIELD_ACRES)} American football fields of Manhattan. Worth the pizzas?`,
		reply: `Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. A football field with end zones: 1.32 acres. Bitcoin $${f0(P[VID].btc_usd)} on 19 Dec. Fill the island:\n` + L('preset=pizza-day&commodity=manhattan') },
	{ id: 'all-bitcoin-cash-geostationary', at: '2026-12-21T21:30:00Z', media: () => jpg(get('cash_p-market-cap'), 'all-cash'),
		text: `Weather and TV satellites hang ${f0(GEO_KM)} km up, in geostationary orbit.\n\nAll 21 million bitcoin, paid out at ${closeWord}’s close in $1 bills and stacked: ${f0(allKm)} km tall.\n\nThat’s ${(allKm / GEO_KM).toFixed(1)} times as high as the satellites. Does that seem like a lot?`,
		reply: `Geostationary orbit: 35,786 km above the equator (NASA). One $1 bill: 0.109 mm thick. Bitcoin $${f0(px)}. Stack every coin yourself:\n` + L('preset=market-cap&commodity=cash') },
];

await run(SLATE, OUT, `Mon 21 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
