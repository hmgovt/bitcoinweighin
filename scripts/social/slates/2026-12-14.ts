/**
 * Mon 14 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * One bitcoin in gold now against its record two years ago this week, a NEW
 * video: the US government's seized bitcoin spent on Manhattan land (against
 * Central Park), and Strategy's coins in plutonium-238 against the US
 * production target. Video day one for the week of 14–20 Dec. Live figures.
 * See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, type Item } from './lib.ts';
import { landM2, LAND_YARDSTICKS } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2026-12-14';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// One bitcoin in gold: the record ratio in our dataset is 17 Dec 2024.
const REC = '2024-12-17';
const dates = Object.keys(P).filter((d) => P[d].xau_per_btc).sort();
const top = dates.reduce((a, d) => (P[d].xau_per_btc > P[a].xau_per_btc ? d : a));
if (top !== REC) throw new Error(`gold-ratio record moved to ${top}`);
const recOz = P[REC].xau_per_btc;
const nowOz = P[close].xau_per_btc;
const goldUp = (P[close].xau_usd / P[REC].xau_usd - 1) * 100;
const btcDown = (1 - px / P[REC].btc_usd) * 100;
if (f0(nowOz) !== card('gold', 1).big) throw new Error('gold text and card disagree');

// The video: the US government's coins on Manhattan land, rendered at the
// 12 Dec close; its text is pinned to that day so it matches the screen.
// Central Park: 3.41 km², 843 acres (NYC Parks), as the site's yardstick.
const VID = '2026-12-12';
const ACRE = 4046.8564;
const govt = presetBtc('us-govt')!;
const govtAcres = landM2(govt, P[VID].btc_usd) / ACRE;
const PARK_M2 = LAND_YARDSTICKS.find((y) => y.label === 'Central Park')!.m2;
const parkShare = (govtAcres * ACRE) / PARK_M2;

// Strategy's coins in plutonium-238 against the US target of 1.5 kg of
// plutonium-238 oxide fuel a year (DOE, Feb 2025). Price illustrative.
const TARGET_KG = 1.5;
const strategy = presetBtc('strategy')!;
const pu = card('pu238', strategy, 'strategy');
if (pu.unit.trim() !== 't') throw new Error(`pu238 card unit is ${pu.unit}`);
const years = (Number(pu.big) * 1000) / TARGET_KG;

const SLATE: Item[] = [
	{ id: 'one-coin-gold-record', at: '2026-12-14T13:30:00Z', media: () => jpg(get('gold_b-1'), 'one-coin-gold'),
		text: `Two years ago this week, one bitcoin bought ${f0(recOz)} ounces of gold. The most it ever has.\n\nAt ${closeWord}’s close: ${f0(nowOz)}.\n\nSince then gold is up ${f0(goldUp)}% and bitcoin is down ${f0(btcDown)}%. Which would you rather have held?`,
		reply: `Record: ${recOz.toFixed(2)} oz on 17 Dec 2024 (bitcoin $${f0(P[REC].btc_usd)}, gold $${f0(P[REC].xau_usd)}). ${closeWord}: ${nowOz.toFixed(2)} oz. Daily closes, our dataset. Weigh one coin:\n` + L('btc=1&commodity=gold') },
	{ id: 'govt-manhattan-video', at: '2026-12-14T17:00:00Z', media: () => 'scripts/social/media/manhattan-us-govt.mp4',
		text: `The US government holds ${f0(govt)} bitcoin, most of it seized in criminal cases.\n\nWe spent the lot on Manhattan land at ${weekday(VID)}’s close, starting at the Battery: ${govtAcres.toFixed(1)} acres.\n\nThat’s about ${f0(parkShare * 100)}% of Central Park. Bigger or smaller than you thought?`,
		reply: `Central Park: 843 acres (NYC Parks). Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. Coin count: on-chain tracking (Arkham). Fill the island:\n` + L('preset=us-govt&commodity=manhattan') },
	{ id: 'strategy-pu238-years', at: '2026-12-14T21:30:00Z', media: () => jpg(get('pu238_p-strategy'), 'strategy-pu238'),
		text: `NASA’s deep-space probes run on plutonium-238. America aims to make just ${TARGET_KG} kg of the fuel a year.\n\nStrategy’s ${f0(strategy)} bitcoin, in plutonium-238 at ${closeWord}’s close: ${pu.big} tonnes.\n\nAt that pace, about ${f0(Math.round(years / 100) * 100)} years of production. Which is scarcer?`,
		reply: `US target: 1.5 kg a year of plutonium-238 oxide fuel (DOE). No open market, so the price is illustrative (DOE and NASA estimates). Weigh any stack:\n` + L('preset=strategy&commodity=pu238') },
];

await run(SLATE, OUT, `Mon 14 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
