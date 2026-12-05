/**
 * Sun 6 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * After Friday's 14% fall: how much gold Strategy's coins lost since Monday,
 * Satoshi's untouched coins in Brent counted in days of the world's oil, and
 * the Sunday X Article: bitcoin's big crashes side by side, from our own daily
 * closes. No video: this week (30 Nov to 6 Dec) already has three (Mon, Tue,
 * Wed). Live figures. See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, nice, presetBtc, run, weekday, OZ, SITE, type Item } from './lib.ts';

const OUT = 'output/slates/2026-12-06';
const { P, close, prev } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// Strategy's coins in gold, Monday 30 Nov against now.
const MON = '2026-11-30';
const strategy = presetBtc('strategy')!;
const tonnes = (d: string) => (strategy * P[d].xau_per_btc * OZ) / 1e6;
const monT = tonnes(MON);
const nowT = tonnes(close);
const lostT = monT - nowT;
const stratLine = lostT >= 0
	? `Since Monday: ${f0(lostT)} tonnes of gold gone. No coin was sold.`
	: `Since Monday it has gained ${f0(-lostT)} tonnes, after a rough week.`;

// Satoshi's coins in Brent against the world's oil use: about 100 million
// barrels a day (IEA Oil Market Report, 2026 demand near 102–103 mb/d after
// this year's fall; we round down).
const WORLD_BBL_DAY = 100e6;
const satoshi = presetBtc('satoshi')!;
const satBbl = satoshi * P[close].brent_per_btc;
const satDays = satBbl / WORLD_BBL_DAY;

// The Article: every fall of more than half from a record, in our daily closes.
const dates = Object.keys(P).filter((d) => P[d].btc_usd).sort();
type Crash = { peak: string; low: string; back?: string };
const crashes: Crash[] = [];
let cur: Crash = { peak: dates[0], low: dates[0] };
for (const d of dates) {
	const p = P[d].btc_usd;
	if (p > P[cur.peak].btc_usd) {
		if (1 - P[cur.low].btc_usd / P[cur.peak].btc_usd > 0.5) crashes.push({ ...cur, back: d });
		cur = { peak: d, low: d };
	} else if (p < P[cur.low].btc_usd) cur.low = d;
}
const live = cur; // the fall we're in now (no new record since its peak)
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const fall = (c: Crash) => (1 - P[c.low].btc_usd / P[c.peak].btc_usd) * 100;
const usd = (d: string) => `$${f0(P[d].btc_usd)}`;
const mon = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
// The long bear markets: a year or so from record to low. The short ones get a line.
const big = crashes.filter((c) => days(c.peak, c.low) > 300);
const quick = crashes.filter((c) => days(c.peak, c.low) <= 300);
const longestBefore = Math.max(...big.map((c) => days(c.peak, c.low)));
const liveDays = days(live.peak, live.low);
const liveIsLow = live.low === close;
// The Article's pattern line must stay true: each long fall shallower, each recovery quicker.
for (let i = 1; i < big.length; i++) if (!(fall(big[i]) < fall(big[i - 1]) && days(big[i].peak, big[i].back!) < days(big[i - 1].peak, big[i - 1].back!))) throw new Error('crash pattern no longer holds; rewrite the Article');

const ARTICLE = [
	`On ${weekday('2026-12-04')}, bitcoin closed at ${usd('2026-12-04')}, down ${f0((1 - P['2026-12-04'].btc_usd / P['2026-12-03'].btc_usd) * 100)}% in a day. It is now ${f0(fall({ ...live, low: close }))}% below its record close of ${usd(live.peak)} on ${nice(live.peak)}.`,
	`We keep every daily close since January 2013. Here is every time bitcoin has fallen by more than half from a record, side by side, from that one dataset. No forecasts: just what happened, and how long it took.`,
	`The three long ones`,
	...big.map((c) => `${mon(c.peak)} to ${mon(c.low)}: from ${usd(c.peak)} to ${usd(c.low)}, down ${f0(fall(c))}%. ${f0(days(c.peak, c.low))} days from record to low. A new record close came ${f0(days(c.peak, c.back!))} days after the old one, on ${nice(c.back!)}.`),
	`The short ones`,
	...quick.map((c) => `${mon(c.peak)}: from ${usd(c.peak)} to ${usd(c.low)}, down ${f0(fall(c))}% in ${f0(days(c.peak, c.low))} days. A new record ${f0(days(c.peak, c.back!))} days after the old one.`),
	`This one`,
	`${mon(live.peak)} to now: from ${usd(live.peak)} to ${usd(live.low)}${liveIsLow ? ` at ${closeWord}’s close` : ` on ${nice(live.low)}`}, down ${f0(fall(live))}%. That low came ${f0(liveDays)} days after the record. ${liveDays > longestBefore ? `That is already the longest wait from record to low in our data (the longest before was ${f0(longestBefore)} days), ${fall(live) < Math.min(...big.map(fall)) ? 'even though the fall is the smallest of the four.' : 'and deeper than the 2021–22 fall.'}` : `The longest before was ${f0(longestBefore)} days.`}`,
	`What the table shows`,
	`Each of the long falls was smaller than the one before: ${big.map((c) => `${f0(fall(c))}%`).join(', then ')}. Each recovery, measured to a new record close, was quicker. Whether that pattern holds is anyone’s guess, and we don’t make guesses: three examples are not a law.`,
	`How we measure`,
	`One closing price a day, in US dollars, from the same series the site uses. A record is the highest close so far, not an intraday high, so our peaks sit a little below the ones you may have seen quoted. A fall counts here when the close drops by more than half from a record before a new record is set.`,
	`Try it`,
	`Pick any day since 2013 and see what one bitcoin bought then, in dollars, gold, silver, oil or $1 bills: ${SITE}/?btc=1&commodity=cash`,
	`Every source and assumption is on our methodology page: ${SITE}/methodology`,
].join('\n\n');

const SLATE: Item[] = [
	{ id: 'strategy-gold-week', at: '2026-12-06T13:30:00Z', media: () => jpg(get('gold_p-strategy'), 'strategy-gold'),
		text: `On Monday, Strategy’s ${f0(strategy)} bitcoin would have bought ${f0(monT)} tonnes of gold.\n\nAt ${closeWord}’s close: ${f0(nowT)} tonnes.\n\n${stratLine}\n\nPaper loss, or real loss?`,
		reply: `Gold per bitcoin: ${P[MON].xau_per_btc.toFixed(2)} oz Monday, ${P[close].xau_per_btc.toFixed(2)} oz ${closeWord}. Bitcoin ${usd(MON)} then, ${usd(close)} now. Weigh any holder in gold:\n` + L('preset=strategy&commodity=gold') },
	{ id: 'satoshi-oil-world-days', at: '2026-12-06T17:00:00Z', media: () => jpg(get('oil_p-satoshi'), 'satoshi-oil'),
		text: `Satoshi’s ${f0(satoshi)} bitcoin haven’t moved in over 15 years.\n\nSwapped for Brent crude at ${closeWord}’s close: ${f0(Math.round(satBbl / 1e6))} million barrels.\n\nThe whole world burns about 100 million barrels a day. Satoshi’s coins would run it for ${satDays >= 1.95 ? `${f0(satDays)} days` : 'a day'}. Is that a lot?`,
		reply: `World oil use: about 100 million barrels a day in 2026 (IEA Oil Market Report). Brent $${P[close].brent_usd.toFixed(2)} a barrel. Weigh any holder in oil:\n` + L('preset=satoshi&commodity=oil') },
	{ id: 'article-crashes-side-by-side', at: '2026-12-06T21:30:00Z', media: () => jpg(get('cash_b-1'), 'one-coin-cash'),
		article: { title: 'Bitcoin’s big crashes, side by side' },
		text: ARTICLE,
		reply: `Bitcoin is ${f0(fall({ ...live, low: close }))}% below its record. Every fall of more than half since 2013, from our daily closes: how deep, how long, how long back. Pick any day yourself:\n` + L('btc=1&commodity=cash') },
];

await run(SLATE, OUT, `Sun 6 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
