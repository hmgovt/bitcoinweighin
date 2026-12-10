/**
 * Fri 11 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * Strategy's coins spent on Manhattan land (the card's share of the island),
 * SpaceX's coins stacked in $1 bills against the edge of space, and all 21M
 * bitcoin in gold crossing back over America's official gold this week. No
 * video: the week of 7–13 Dec already has three. Live figures. See lib.ts.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, OZ, type Item } from './lib.ts';
import { BILL_THICKNESS_MM } from '../../../src/lib/billStack.ts';

const OUT = 'output/slates/2026-12-11';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// Strategy on Manhattan: the share and the street reach come from the card.
const strategy = presetBtc('strategy')!;
const stratCard = card('manhattan', strategy, 'strategy');
const stratShare = `${stratCard.big}${stratCard.unit}`;

// SpaceX's coins (on-chain attribution: Arkham / Bitcoin Treasuries) in $1
// bills against the Kármán line, 100 km, where space is usually said to begin.
const spacex = presetBtc('spacex')!;
const stackKm = (spacex * px * BILL_THICKNESS_MM) / 1e6;
const spacePrice = (100e6 / BILL_THICKNESS_MM) / spacex;
const spaceLine = stackKm >= 100
	? `That’s ${f0(stackKm)} km: past the 100 km line where space begins.`
	: `That’s ${f0(stackKm)} km, just short of the 100 km line where space begins. It gets there at $${f0(spacePrice)} a coin.`;

// All 21M in gold against US official gold, 8,133.5 t (World Gold Council).
// Our dataset: below it on 4–6 Dec, the first time since 23 Feb; back above
// from 7 Dec. The post checks the dip is still in the data.
const US_T = 8133.5;
const allT = (d: string) => (21e6 * P[d].xau_per_btc * OZ) / 1e6;
const dipDays = ['2026-12-04', '2026-12-05', '2026-12-06'];
if (!dipDays.every((d) => allT(d) < US_T) || allT('2026-12-03') < US_T || allT('2026-12-07') < US_T) throw new Error('gold-reserve dip no longer matches the data');
const nowT = allT(close);
const goldLine = nowT >= US_T
	? `At ${closeWord}’s close they’re back over: ${f0(nowT)} tonnes.`
	: `At ${closeWord}’s close they’re under again: ${f0(nowT)} tonnes.`;

const SLATE: Item[] = [
	{ id: 'strategy-manhattan-share', at: '2026-12-11T13:30:00Z', media: () => jpg(get('manhattan_p-strategy'), 'strategy-manhattan'),
		text: `How much of Manhattan could one company’s bitcoin buy?\n\nStrategy holds ${f0(strategy)} coins. Spent on land at ${closeWord}’s close: ${stratShare} of the island, from the Battery north.\n\nToo much for one company, or not nearly enough?`,
		reply: `Land at its 2014 value (Barr, Smith & Kulkarni), filled north from the southern tip, illustrative. Bitcoin $${f0(px)}. Weigh Strategy’s coins in Manhattan:\n` + L('preset=strategy&commodity=manhattan') },
	{ id: 'spacex-cash-space', at: '2026-12-11T17:00:00Z', media: () => jpg(get('cash_p-spacex'), 'spacex-cash'),
		text: `SpaceX’s ${f0(spacex)} bitcoin, at ${closeWord}’s close, paid out in $1 bills and stacked.\n\n${spaceLine}${stackKm >= 100 ? '\n\nThe rocket company’s bitcoin gets to space without a rocket.' : ''}`,
		reply: `Holding from on-chain attribution (Arkham, Bitcoin Treasuries), not a SpaceX disclosure. A $1 bill is 0.109 mm thick. Space: the 100 km Kármán line. Stack any holder:\n` + L('preset=spacex&commodity=cash') },
	{ id: 'all-btc-gold-us-reserve-back', at: '2026-12-11T21:30:00Z', media: () => jpg(get('gold_p-market-cap'), 'all-btc-gold'),
		text: `America holds 8,133 tonnes of gold, the most of any country.\n\nLast Friday, all 21 million bitcoin, swapped for gold, weighed less than that for the first time since February.\n\n${goldLine}\n\nWhich reserve would you rather hold?`,
		reply: `US official gold: 8,133.5 t (World Gold Council). Daily closes, our dataset: under on 4–6 Dec. Gold $${f0(P[close].xau_usd)} an ounce. Weigh every bitcoin in gold:\n` + L('preset=market-cap&commodity=gold') },
];

await run(SLATE, OUT, `Fri 11 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
