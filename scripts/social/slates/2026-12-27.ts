/**
 * Sun 27 Dec 2026: two posts and an X Article, written to
 * scripts/social/WRITING.md. SpaceX's coins in gold against a Falcon 9's
 * payload, BlackRock's bitcoin ETF in silver against a year of world mine
 * supply, and the Article: why we weigh bitcoin in plutonium-238, from the
 * methodology page and live data. No video: the week of 21–27 Dec already
 * has three (Mon, Tue, Thu). See lib.ts for how to run it.
 */
import { L, OZ, SITE, f0, images, loadPrices, presetBtc, run, weekday, type Item } from './lib.ts';

const OUT = 'output/slates/2026-12-27';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// SpaceX's coins in gold against a Falcon 9: up to 22,800 kg to low Earth
// orbit with no booster recovery (SpaceX vehicle page).
const F9_T = 22.8;
const sx = presetBtc('spacex')!;
const sxT = (sx * P[close].xau_per_btc * OZ) / 1e6;
const gc = card('gold', sx, 'spacex');
if (gc.unit.trim() !== 't' || Math.abs(Number(gc.big) - sxT) > 0.05) throw new Error(`gold card ${gc.big}${gc.unit}, text ${sxT}`);
if (sxT >= F9_T) throw new Error('SpaceX gold now outweighs a Falcon 9 payload; rewrite');

// IBIT's coins in silver against world mine supply: 846.6 million oz in
// 2025 (Silver Institute, World Silver Survey 2026).
const MINE_T = (846.6e6 * OZ) / 1e6;
const ibit = presetBtc('blackrock-ibit')!;
const ibT = (ibit * P[close].xag_per_btc * OZ) / 1e6;
const sc = card('silver', ibit, 'blackrock-ibit');
if (sc.unit.trim() !== 't' || Math.abs(Number(sc.big.replace(/,/g, '')) - ibT) > 5) throw new Error(`silver card ${sc.big}${sc.unit}, text ${ibT}`);
const mineLine = ibT >= MINE_T
	? `The world’s silver mines dug up about ${f0(Math.round(MINE_T / 100) * 100)} tonnes in 2025. One fund’s coins buy all of it, with ${f0(Math.round((ibT - MINE_T) / 100) * 100)} tonnes to spare.`
	: `The world’s silver mines dug up about ${f0(Math.round(MINE_T / 100) * 100)} tonnes in 2025. One fund’s coins buy ${f0((ibT / MINE_T) * 100)}% of it.`;

// The Article. Prices and production figures are the methodology page's
// (DOE Office of Nuclear Energy, NASA Planetary Science Division, the 1997
// Cassini OIG report); holder weights come from the cards, at the close.
const PU_USD_G = 5000;
const pu = (btc: number, preset?: string) => {
	const c = card('pu238', btc, preset);
	return `${c.big} ${c.unit.trim() === 't' ? 'tonnes' : c.unit.trim() === 'kg' ? 'kg' : 'grams'}`;
};
const oneG = (px / PU_USD_G);
const one = card('pu238', 1);
if (Math.abs(Number(one.big) - oneG) > 0.05) throw new Error(`pu238 card ${one.big}, text ${oneG}`);
const allT = Number(card('pu238', 21e6, 'market-cap').big);
const allYears = (allT * 1000) / 1.5;
const strat = presetBtc('strategy')!, sat = presetBtc('satoshi')!;

const ARTICLE = [
	`Most of what we weigh bitcoin in has a price on a screen. Gold, silver and oil trade every day. Plutonium-238 does not. There is no exchange, no spot price and almost no seller. We weigh bitcoin in it anyway, and this is how and why.`,
	`What it is`,
	`Plutonium-238 is not the plutonium in bombs. It is a different isotope that gives off steady heat as it decays, with a half-life of about 88 years. Packed as a ceramic oxide fuel inside a radioisotope generator, that heat becomes electricity for decades.`,
	`It powers the places sunlight can’t: deep-space probes like Voyager, Cassini and New Horizons, and the Curiosity and Perseverance rovers on Mars. Perseverance’s generator holds about 4.8 kg of plutonium dioxide fuel (NASA).`,
	`Why it has no price`,
	`Only governments make it, and the United States makes it for NASA. US output restarted at Oak Ridge after decades: about 50 grams in 2015, about 400 grams in 2023, with a target of 1.5 kg a year by 2026 (DOE Office of Nuclear Energy, NASA).`,
	`So any price is an estimate. We use about $5,000 a gram, the middle of a $4,000–$8,000 range built from the US production budget (about $150 million a year for about 1.5 kg), a 1997 inspector-general report on Cassini’s fuel (about $1,968 a gram in 2024 dollars), and outside analysis of generator fuel costs. Count the whole programme, the reactors, the facilities and the regulation, and the cost runs closer to $100,000 a gram. We use the material cost because it compares best with a market price. It could be off by more than half either way, and every plutonium card on the site says it is illustrative.`,
	`What a bitcoin buys`,
	`At ${closeWord}’s close, with bitcoin at $${f0(px)}, one coin buys about ${one.big} grams of plutonium-238 fuel: a cube ${one.subs[0].replace(/^A cube /, '').replace(/\.$/, '')}, smaller than a sugar lump. It would give off about ${(Number(one.big) * 0.41).toFixed(1)} watts of heat, day and night, halving only every 88 years.`,
	`The big holders, at the same close:`,
	`Strategy, ${f0(strat)} coins: ${pu(strat, 'strategy')}.\nBlackRock’s bitcoin ETF, ${f0(ibit)} coins: ${pu(ibit, 'blackrock-ibit')}.\nSatoshi’s untouched coins, ${f0(sat)} by Sergio Lerner’s count: ${pu(sat, 'satoshi')}.\nAll 21 million bitcoin: ${f0(allT)} tonnes.`,
	`At America’s target of 1.5 kg a year, all 21 million bitcoin buy about ${f0(Math.round(allYears / 1000) * 1000)} years of production. Nobody could fill that order. Plutonium-238 is scarcer than bitcoin in a way no price can show: the limit is how fast anyone can make it.`,
	`How we draw it`,
	`The cube on our site is sized from the oxide fuel, plutonium dioxide, at its theoretical density of 11.46 grams per cubic centimetre. Real fuel pellets are pressed less dense, so a real pile of the same mass would be 10–25% bigger. Beside it stands our dog, 40 cm at the shoulder, for scale.`,
	`Why include it at all`,
	`Because a price is always a price in something. Gold and silver ask what bitcoin is worth in old money. Plutonium-238 asks what it is worth in something nobody can buy more of on demand. The answer is illustrative, and we say so. The arithmetic is real.`,
	`Try it`,
	`Weigh any amount of bitcoin in plutonium-238: ${SITE}/?btc=1&commodity=pu238`,
	`Every source and assumption, including the full price workings, is on our methodology page: ${SITE}/methodology`,
].join('\n\n');

const SLATE: Item[] = [
	{ id: 'spacex-gold-falcon9', at: '2026-12-27T13:30:00Z', media: () => jpg(get('gold_p-spacex'), 'spacex-gold'),
		text: `SpaceX holds ${f0(sx)} bitcoin.\n\nSwapped for gold at ${closeWord}’s close: ${gc.big} tonnes, a cube ${gc.subs[0].replace(/^A cube /, '').replace(/\.$/, '')}.\n\nOne Falcon 9 can lift up to ${F9_T} tonnes to orbit. Could SpaceX launch its whole bitcoin stack, in gold, on a single rocket?`,
		reply: `Falcon 9: up to 22,800 kg to low Earth orbit, booster not recovered (SpaceX). Gold $${f0(P[close].xau_usd)} an ounce. Weigh any holder in gold:\n` + L('preset=spacex&commodity=gold') },
	{ id: 'ibit-silver-mine-supply', at: '2026-12-27T17:00:00Z', media: () => jpg(get('silver_p-blackrock-ibit'), 'ibit-silver'),
		text: `BlackRock’s bitcoin ETF held ${f0(ibit)} coins at our last count.\n\nSwapped for silver at ${closeWord}’s close: ${sc.big} tonnes.\n\n${mineLine} Too much silver, or not enough bitcoin?`,
		reply: `World mine supply: 846.6 million oz in 2025 (Silver Institute, World Silver Survey 2026). IBIT holdings from 11 Nov. Silver $${P[close].xag_usd.toFixed(2)} an ounce. Weigh it:\n` + L('preset=blackrock-ibit&commodity=silver') },
	{ id: 'article-pu238', at: '2026-12-27T21:30:00Z', media: () => jpg(get('pu238_b-1'), 'one-coin-pu238'),
		article: { title: 'Why we weigh bitcoin in plutonium-238' },
		text: ARTICLE,
		reply: `Plutonium-238 has no market, no spot price and almost no seller. We weigh bitcoin in it anyway. How we price it, and what the biggest stacks buy:\n` + L('btc=1&commodity=pu238') },
];

await run(SLATE, OUT, `Sun 27 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
