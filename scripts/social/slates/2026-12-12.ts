/**
 * Sat 12 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * One bitcoin in barrels of Brent, then and now (our dataset); every bitcoin
 * stacked in $1 bills towards the Moon (guess the price that gets it there:
 * the card shows it); El Salvador's national stack spent on Manhattan land.
 * No video: the week of 7–13 Dec already has three. Live figures. See lib.ts.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, type Item } from './lib.ts';
import { BILL_THICKNESS_MM } from '../../../src/lib/billStack.ts';

const OUT = 'output/slates/2026-12-12';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// One coin in Brent barrels: the low since 2015 (6 May 2015) and the high
// (the record close, 6 Oct 2025), checked against the dataset at run time.
const LOW = '2015-05-06', HIGH = '2025-10-06';
const bbl = (d: string) => P[d].brent_per_btc;
for (const [d, v] of Object.entries(P)) if (v.brent_per_btc && (v.brent_per_btc > bbl(HIGH) || (d >= '2015-01-01' && v.brent_per_btc < bbl(LOW)))) throw new Error(`oil high/low moved: ${d}`);
const nowBbl = bbl(close);

// All 21M in $1 bills against the Moon, 384,400 km on average (NASA).
const ALL = 21e6;
const moonKm = 384_400;
const stackKm = (ALL * px * BILL_THICKNESS_MM) / 1e6;
const moonPrice = (moonKm * 1e6) / BILL_THICKNESS_MM / ALL;
const moonCard = card('cash', ALL, 'market-cap');
if (!moonCard.fine?.includes(f0(moonPrice))) throw new Error(`Moon price ${f0(moonPrice)} not on the card: ${moonCard.fine}`);

// El Salvador's national stack on Manhattan land; the acres come from the card.
const sv = presetBtc('el-salvador')!;
const svCard = card('manhattan', sv, 'el-salvador');
const svLand = `${svCard.big}${svCard.unit}`;

const SLATE: Item[] = [
	{ id: 'one-coin-oil-then-now', at: '2026-12-12T13:30:00Z', media: () => jpg(get('oil_b-1'), 'one-coin-oil'),
		text: `One bitcoin, in barrels of Brent crude:\n\nMay 2015: ${bbl(LOW).toFixed(1)}\nOctober 2025: ${f0(bbl(HIGH))}\n${closeWord}: ${f0(nowBbl)}\n\nWhich number surprises you most?`,
		reply: `Daily closes, our dataset: May 2015 was the low since 2015, October 2025 the record. Brent $${P[close].brent_usd.toFixed(2)} a barrel, bitcoin $${f0(px)}. Weigh a coin in oil on any date:\n` + L('btc=1&commodity=oil') },
	{ id: 'all-btc-moon-price-guess', at: '2026-12-12T17:00:00Z', media: () => jpg(get('cash_p-market-cap'), 'all-btc-moon'),
		text: `Stack every bitcoin there will ever be, all 21 million, in $1 bills.\n\nAt ${closeWord}’s close the pile is ${f0(stackKm)} km tall, ${f0((stackKm / moonKm) * 100)}% of the way to the Moon.\n\nWhat price per coin gets it all the way? Guess, then look at the picture.`,
		reply: `$${f0(moonPrice)} a coin. Moon: 384,400 km on average (NASA). A $1 bill is 0.109 mm thick. Ride the stack yourself:\n` + L('preset=market-cap&commodity=cash') },
	{ id: 'el-salvador-manhattan-corner', at: '2026-12-12T21:30:00Z', media: () => jpg(get('manhattan_p-el-salvador'), 'el-salvador-manhattan'),
		text: `El Salvador has been buying bitcoin for its national reserve since 2021. Last month it held ${f0(sv)}.\n\nSpent on Manhattan land at ${closeWord}’s close: ${svLand}, at the island’s southern tip.\n\nA whole country’s stack, one corner of one island. Big or small?`,
		reply: `Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. Holding as of 11 Nov (Bitcoin Treasuries). Weigh El Salvador’s coins:\n` + L('preset=el-salvador&commodity=manhattan') },
];

await run(SLATE, OUT, `Sat 12 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
