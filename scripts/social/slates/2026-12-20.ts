/**
 * Sun 20 Dec 2026: two posts and the Sunday X Article, written to
 * scripts/social/WRITING.md. The US government's coins in $1 bills laid from
 * the Capitol towards Miami, Satoshi's coins on Manhattan land against
 * Central Park, and the Article: bitcoin's 2026 so far, weighed in dollars,
 * gold, silver and oil, all from our own daily closes. No video: this week
 * (14–20 Dec) already has three (Mon, Wed, Thu). Live figures. See lib.ts for
 * how to run it.
 */
import { L, f0, images, loadPrices, nice, presetBtc, run, weekday, SITE, type Item } from './lib.ts';
import { landM2 } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2026-12-20';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// The US government's coins in $1 bills (0.10922 mm each), laid flat from the
// US Capitol towards Miami: about 1,490 km in a straight line (great circle,
// Capitol to downtown Miami).
const DC_MIA_KM = 1490;
const gov = presetBtc('us-govt')!;
const govKm = (gov * px * 0.10922) / 1e6;
const gc = card('cash', gov, 'us-govt');
if (!gc.subs[0].includes(`${f0(govKm)} km`)) throw new Error(`cash card says ${gc.subs[0]}, text ${f0(govKm)} km`);
const south = govKm >= DC_MIA_KM
	? `Laid flat from the Capitol, it runs all the way to Miami, with ${f0(govKm - DC_MIA_KM)} km to spare.`
	: `Laid flat from the Capitol, it runs ${f0((govKm / DC_MIA_KM) * 100)}% of the way to Miami.`;

// Satoshi's coins on Manhattan land against Central Park, 843 acres
// (3.41 km², NYC Parks; LAND_YARDSTICKS).
const ACRE = 4046.8564;
const PARK_ACRES = 843;
const sat = presetBtc('satoshi')!;
const satAcres = landM2(sat, px) / ACRE;
const sm = card('manhattan', sat, 'satoshi');
const satShare = satAcres / PARK_ACRES;
const parkLine = satShare >= 1
	? `That’s more than all of Central Park (843 acres).`
	: `Central Park alone is 843 acres. Satoshi’s coins buy land about ${f0(satShare * 100)}% the size of it.`;

// The Article: the year so far, from the last close of 2025 to now.
type R = { btc_usd: number; xau_usd: number; xag_usd: number; brent_usd: number; xau_per_btc: number; xag_per_btc: number; brent_per_btc: number };
const row = (d: string) => P[d] as unknown as R;
const START = '2025-12-31';
const year = Object.keys(P).filter((d) => d >= '2026-01-01' && P[d].btc_usd).sort();
if (!row(START)?.btc_usd || !year.includes(close)) throw new Error('year range missing');
const hi = (k: keyof R) => year.filter((d) => row(d)[k]).reduce((a, b) => (row(b)[k] > row(a)[k] ? b : a));
const lo = (k: keyof R) => year.filter((d) => row(d)[k]).reduce((a, b) => (row(b)[k] < row(a)[k] ? b : a));
const chg = (k: keyof R) => (row(close)[k] / row(START)[k] - 1) * 100;
const pct = (n: number) => `${n >= 0 ? 'up' : 'down'} ${f0(Math.abs(n))}%`;
const usd = (d: string) => `$${f0(row(d).btc_usd)}`;
const day = (d: string) => (d === close ? `${closeWord}’s close` : nice(d));
const allDates = Object.keys(P).filter((d) => P[d].btc_usd).sort();
const record = allDates.reduce((a, b) => (P[b].btc_usd > P[a].btc_usd ? b : a));
if (record >= '2026-01-01') throw new Error('a new record close this year; rewrite the Article');
const [uHi, uLo] = [hi('btc_usd'), lo('btc_usd')];
const [gHi, gLo, goldHi] = [hi('xau_per_btc'), lo('xau_per_btc'), hi('xau_usd')];
const [sHi, sLo, silverHi] = [hi('xag_per_btc'), lo('xag_per_btc'), hi('xag_usd')];
const [oLo, brentHi] = [lo('brent_per_btc'), hi('brent_usd')];
const oz = (n: number) => n.toFixed(2);
// The Article's claims about silver must stay true: silver per coin below its
// start at the low, and above its start at the high.
if (!(row(sLo).xag_per_btc < row(START).xag_per_btc && row(sHi).xag_per_btc > row(START).xag_per_btc)) throw new Error('silver story changed; rewrite');

const ARTICLE = [
	`On the last day of 2025, one bitcoin closed at ${usd(START)}. At ${closeWord}’s close it was ${usd(close)}, ${pct(chg('btc_usd'))}.`,
	`That is the dollar view. We also weigh the same coin every day in gold, silver and oil, from one dataset of daily closes. The same year looks quite different on each scale.`,
	`In dollars`,
	`The year’s best close was ${usd(uHi)} on ${nice(uHi)}. The lowest was ${usd(uLo)} on ${day(uLo)}. The record close in our data is still ${usd(record)}, from ${nice(record)}.`,
	`In gold`,
	`One bitcoin bought ${oz(row(START).xau_per_btc)} ounces of gold on the last day of 2025. At ${closeWord}’s close: ${oz(row(close).xau_per_btc)} ounces, ${pct(chg('xau_per_btc'))}. The high was ${oz(row(gHi).xau_per_btc)} ounces on ${nice(gHi)}; the low, ${oz(row(gLo).xau_per_btc)} ounces on ${day(gLo)}.`,
	`The fall in gold is ${Math.abs(chg('xau_per_btc')) < Math.abs(chg('btc_usd')) ? 'smaller' : 'larger'} than the fall in dollars because gold itself moved: $${f0(row(START).xau_usd)} an ounce at the start of the year, a high of $${f0(row(goldHi).xau_usd)} on ${nice(goldHi)}, and $${f0(row(close).xau_usd)} now.`,
	`In silver`,
	`Silver had a wild year. It started at $${row(START).xag_usd.toFixed(2)} an ounce and closed as high as $${row(silverHi).xag_usd.toFixed(2)} on ${nice(silverHi)}.`,
	`In silver, the coin’s year went down, up and down again. One bitcoin bought ${f0(row(START).xag_per_btc)} ounces at the start of the year, only ${f0(row(sLo).xag_per_btc)} on ${nice(sLo)}, then ${f0(row(sHi).xag_per_btc)} on ${nice(sHi)}, more than it started with. At ${closeWord}’s close: ${f0(row(close).xag_per_btc)} ounces, ${pct(chg('xag_per_btc'))} on the year.`,
	`In oil`,
	`Oil moved the other way. Brent started the year at $${row(START).brent_usd.toFixed(2)} a barrel, closed as high as $${row(brentHi).brent_usd.toFixed(2)} on ${nice(brentHi)}, and is at $${row(close).brent_usd.toFixed(2)} in our latest data.`,
	`One bitcoin bought ${f0(row(START).brent_per_btc)} barrels on the last day of 2025, and ${f0(row(close).brent_per_btc)} at ${closeWord}’s close: ${pct(chg('brent_per_btc'))}. The low was ${f0(row(oLo).brent_per_btc)} barrels on ${day(oLo)}. Measured in oil, it has been bitcoin’s hardest year of the four views.`,
	`What it shows`,
	`The same coin, over the same days: ${pct(chg('btc_usd'))} in dollars, ${pct(chg('xau_per_btc'))} in gold, ${pct(chg('xag_per_btc'))} in silver, ${pct(chg('brent_per_btc'))} in oil. A price is always a price in something. Change the yardstick and the year changes with it. None of this is a forecast.`,
	`How we measure`,
	`One closing price a day for each series, the same data the site uses: bitcoin in US dollars, gold and silver spot, Brent spot (FRED, EIA). When a market is shut, we carry its last price forward and mark it in the data.`,
	`Try it`,
	`Pick any day since 2013 and weigh one bitcoin in gold, silver, oil or $1 bills: ${SITE}/?btc=1&commodity=gold`,
	`Every source and assumption is on our methodology page: ${SITE}/methodology`,
].join('\n\n');
// Guard the "hardest year" line: oil must be the biggest fall of the four.
if (!(chg('brent_per_btc') < Math.min(chg('btc_usd'), chg('xau_per_btc'), chg('xag_per_btc')))) throw new Error('oil no longer the biggest fall; rewrite');

const SLATE: Item[] = [
	{ id: 'govt-cash-dc-miami', at: '2026-12-20T13:30:00Z', media: () => jpg(get('cash_p-us-govt'), 'govt-cash'),
		text: `The US government holds ${f0(gov)} bitcoin, by our last count, most of it seized.\n\nPaid out at ${closeWord}’s close in $1 bills and stacked: ${f0(govKm)} km tall.\n\n${south} Would you rather the government held bills or coins?`,
		reply: `Capitol to Miami: about 1,490 km in a straight line. A $1 bill: 0.109 mm. Coin count: Arkham, 11 Nov. Bitcoin $${f0(px)}. Stack any holder:\n` + L('preset=us-govt&commodity=cash') },
	{ id: 'satoshi-manhattan-central-park', at: '2026-12-20T17:00:00Z', media: () => jpg(get('manhattan_p-satoshi'), 'satoshi-manhattan'),
		text: `Satoshi’s ${f0(sat)} bitcoin, spent on Manhattan land at ${closeWord}’s close: ${f0(satAcres)} acres, ${sm.big}% of the island.\n\n${parkLine}\n\nThe richest wallet in bitcoin, and it can’t buy the park. Did you expect more?`,
		reply: `Central Park: 843 acres (NYC Parks). Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. Coin count: Lerner’s Patoshi research. Fill the island:\n` + L('preset=satoshi&commodity=manhattan') },
	{ id: 'article-2026-weighed', at: '2026-12-20T21:30:00Z', media: () => jpg(get('gold_b-1'), 'one-coin-gold'),
		article: { title: 'Bitcoin’s 2026, weighed in gold, silver and oil' },
		text: ARTICLE,
		reply: `Bitcoin is ${pct(chg('btc_usd'))} in dollars this year. In gold, silver and oil the year looks different. The same coin on four scales, from our daily closes:\n` + L('btc=1&commodity=gold') },
];
if (satShare >= 1) throw new Error('Satoshi now buys the park; rewrite the closing line');

await run(SLATE, OUT, `Sun 20 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
