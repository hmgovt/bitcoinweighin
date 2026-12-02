/**
 * Thu 3 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * El Salvador's bitcoin in gold against the gold its own central bank bought,
 * every bitcoin there will ever be against all of Manhattan's land, and
 * Strategy's coins in Brent counted in supertankers. No video: this week
 * already has three (Mon, Tue, Wed). Live figures. See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, OZ, type Item } from './lib.ts';
import { landM2, DEVELOPABLE_M2, frontierStreet } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2026-12-03';
const { P, close, prev } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// El Salvador's coins in gold against its central bank's gold: 67,403 troy oz
// after purchases in Sept 2025 and Jan 2026, its first since 1990 (Banco
// Central de Reserva, as reported by Kitco and others).
const SV_OZ = 67_403;
const sv = presetBtc('el-salvador')!;
const svOz = sv * P[close].xau_per_btc;

// All 21M on Manhattan land (2014 value, as the site prices it).
const ALL = presetBtc('market-cap')!;
const allM2 = landM2(ALL, px);
const allPct = (allM2 / DEVELOPABLE_M2) * 100;

// Strategy's coins in Brent against a very large crude carrier: about
// 2 million barrels (EIA).
const VLCC_BBL = 2e6;
const strategy = presetBtc('strategy')!;
const stBbl = strategy * P[close].brent_per_btc;

const allLine = allPct >= 100
	? `Enough for the whole island, with change.`
	: `That’s ${f0(allPct)}% of the island. It runs out at ${frontierStreet(allM2) ?? 'the Battery'}.`;

const SLATE: Item[] = [
	{ id: 'el-salvador-gold-vs-own-gold', at: '2026-12-03T13:30:00Z', media: () => jpg(get('gold_p-el-salvador'), 'sv-gold'),
		text: `El Salvador bet on bitcoin. Then, in 2025, its central bank started buying gold again, for the first time since 1990.\n\nIt now holds 67,403 ounces.\n\nIts ${f0(sv)} bitcoin, swapped for gold at ${closeWord}’s close: ${f0(Math.round(svOz / 100) * 100)} ounces. That’s ${(svOz / SV_OZ).toFixed(1)} times the vault. Which bet looks better?`,
		reply: `Central bank gold: 67,403 troy oz after its Sept 2025 and Jan 2026 purchases (Banco Central de Reserva). Gold $${f0(P[close].xau_usd)} an ounce. Weigh any holder in gold:\n` + L('preset=el-salvador&commodity=gold') },
	{ id: 'all-btc-manhattan', at: '2026-12-03T17:00:00Z', media: () => jpg(get('manhattan_p-market-cap'), 'all-btc-manhattan'),
		text: `Saylor calls bitcoin “cyber Manhattan”. So we tried to buy the real one.\n\nEvery bitcoin there will ever be, all 21 million, spent on Manhattan land at ${closeWord}’s close, from the Battery north.\n\n${allLine} Cheap island, or expensive coin?`,
		reply: `$${(ALL * px / 1e12).toFixed(2)} trillion against $1.74 trillion of land, its 2014 value (Barr, Smith & Kulkarni), so illustrative. Fill the island yourself:\n` + L('preset=market-cap&commodity=manhattan') },
	{ id: 'strategy-oil-supertankers', at: '2026-12-03T21:30:00Z', media: () => jpg(get('oil_p-strategy'), 'strategy-oil'),
		text: `A supertanker carries about 2 million barrels of crude.\n\nStrategy holds ${f0(strategy)} bitcoin. Swapped for Brent at ${closeWord}’s close: ${f0(stBbl / 1e6)} million barrels.\n\nThat’s a fleet of ${f0(stBbl / VLCC_BBL)} supertankers, from one company’s coins. Would you rather own the coins or the fleet?`,
		reply: `Very large crude carrier: about 2 million barrels (EIA). Brent $${P[close].brent_usd.toFixed(2)} a barrel. Weigh any holder in oil:\n` + L('preset=strategy&commodity=oil') },
];

await run(SLATE, OUT, `Thu 3 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
