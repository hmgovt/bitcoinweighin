/**
 * Sun 13 Dec 2026: two posts and the Sunday X Article, written to
 * scripts/social/WRITING.md. One bitcoin in silver (guess the weight: the card
 * shows it in troy ounces), the Pizza Day coins stacked in $1 bills against Everest, and the
 * Article: the biggest bitcoin holders, where each number comes from, and each
 * stack in gold. No video: the week of 7–13 Dec already has three. Live
 * figures. See lib.ts for how to run it.
 */
import { L, SITE, f0, images, loadPrices, presetBtc, run, weekday, OZ, type Item } from './lib.ts';
import { BILL_THICKNESS_MM } from '../../../src/lib/billStack.ts';

const OUT = 'output/slates/2026-12-13';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;
const usd = (n: number) => `$${f0(n)}`;

// One coin in silver, now and at the record close (6 Oct 2025, our dataset).
const PEAK = '2025-10-06';
const oneKg = (d: string) => (P[d].xag_per_btc * OZ) / 1000;
const silverCard = card('silver', 1);
const oneKgCard = `${silverCard.big}${silverCard.unit}`.trim();

// The Pizza Day coins in $1 bills against Everest: 8,848.86 m (the 2020
// China–Nepal survey).
const EVEREST_M = 8848.86;
const pizza = presetBtc('pizza-day')!;
const pizzaKm = (pizza * px * BILL_THICKNESS_MM) / 1e6;
const everests = (pizzaKm * 1000) / EVEREST_M;

// The Article: the six named stacks on the site, largest first.
type H = { slug: string; name: string; src: string };
const HOLDERS: H[] = [
	{ slug: 'satoshi', name: 'Satoshi Nakamoto', src: 'An estimate, not a disclosure. Researcher Sergio Demian Lerner traced a pattern (the “Patoshi” pattern) in blocks mined in 2009 and 2010 to a single early miner, widely taken to be Satoshi. None of those coins has ever moved.' },
	{ slug: 'strategy', name: 'Strategy', src: 'Disclosed. The company, formerly MicroStrategy, began buying in August 2020 and reports each purchase in filings with the US Securities and Exchange Commission. Our figure is from 11 Nov.' },
	{ slug: 'blackrock-ibit', name: 'BlackRock’s iShares Bitcoin Trust (IBIT)', src: 'Disclosed. The exchange-traded fund launched in January 2024 and publishes its holdings every day. The coins belong to the fund’s shareholders, not to BlackRock. Our figure is from 11 Nov.' },
	{ slug: 'us-govt', name: 'The US government', src: 'Estimated from the blockchain. Most of these coins were seized in criminal cases; a March 2025 executive order set them aside as a Strategic Bitcoin Reserve. Analysts (Arkham Intelligence, Bitcoin Treasuries) track the addresses. Our figure is from 11 Nov.' },
	{ slug: 'spacex', name: 'SpaceX', src: 'Estimated from the blockchain. SpaceX is privately held and has not published a figure; this one comes from address tracking (Arkham Intelligence, Bitcoin Treasuries). Our figure is from 21 May.' },
	{ slug: 'el-salvador', name: 'El Salvador', src: 'Disclosed. The country made bitcoin legal tender in September 2021 and its National Bitcoin Office publishes the reserve, which grows by about one coin a day. Our figure is from 11 Nov.' },
];
const rows = HOLDERS.map((h) => {
	const btc = presetBtc(h.slug)!;
	return { ...h, btc, usd: btc * px, t: (btc * P[close].xau_per_btc * OZ) / 1e6 };
});
const total = rows.reduce((s, r) => s + r.btc, 0);
const totalT = rows.reduce((s, r) => s + r.t, 0);
const bn = (n: number) => (n >= 1e9 ? `$${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1)} billion` : `$${f0(n / 1e6)} million`);
const tonnes = (t: number) => (t >= 100 ? `${f0(t)} tonnes` : `${t.toFixed(1)} tonnes`);

const ARTICLE = [
	`The site tracks six named stacks of bitcoin: one anonymous founder, one company, one fund, two governments and a rocket maker. They are not the only big holders (exchanges hold more for their customers), but they are the ones people argue about. Together they account for ${f0(total)} coins, ${((total / 21e6) * 100).toFixed(1)}% of the 21 million there will ever be.`,
	`Here is each stack: how big it is, how sure anyone can be of that number, and what it would weigh in gold at ${closeWord}’s close, when one bitcoin was ${usd(px)} and bought ${P[close].xau_per_btc.toFixed(2)} troy ounces of gold.`,
	...rows.flatMap((r, i) => [
		`${i + 1}. ${r.name}: ${f0(r.btc)} bitcoin`,
		`Worth ${bn(r.usd)}. In gold: ${tonnes(r.t)}.`,
		r.src,
	]),
	`All six together`,
	`${f0(total)} bitcoin, worth ${bn(total * px)}, or ${f0(totalT)} tonnes of gold. Satoshi’s is the biggest, and none of it has ever been spent.`,
	`What these numbers can’t tell you`,
	`Two of the six are estimates read from the blockchain, and one is a research finding about 2009 mining. Addresses can be misattributed, and coins can move between a holder’s own wallets without changing hands.`,
	`A conversion is not a trade. Nobody could swap a stack this size for gold at the closing price: selling would move the bitcoin price, and buying would move gold. These are weights at a price, not offers.`,
	`The holdings change. Strategy and El Salvador keep buying, the fund’s holdings move with investors every day, and governments sell or seize. We update the figures, with their dates, on the site.`,
	`Try it`,
	`Weigh any of these stacks, or any amount, in gold, silver, oil, $1 bills or Manhattan land: ${SITE}/?preset=satoshi&commodity=gold`,
	`Every source and assumption is on our methodology page: ${SITE}/methodology`,
].join('\n\n');

const SLATE: Item[] = [
	{ id: 'one-coin-silver-guess', at: '2026-12-13T13:30:00Z', media: () => jpg(get('silver_b-1'), 'one-coin-silver'),
		text: `One bitcoin, swapped for silver at ${closeWord}’s close.\n\nHow heavy is the pile? Guess first.\n\nThen look at the picture.`,
		reply: `${oneKgCard}: about ${f0(oneKg(close))} kg. At bitcoin’s record close in October 2025: ${f0(oneKg(PEAK))} kg. Silver $${(px / P[close].xag_per_btc).toFixed(2)} an ounce. Weigh any amount:\n` + L('btc=1&commodity=silver') },
	{ id: 'pizza-cash-everest', at: '2026-12-13T17:00:00Z', media: () => jpg(get('cash_p-pizza-day'), 'pizza-cash'),
		text: `Two pizzas, May 2010: 10,000 bitcoin.\n\nPay that out at ${closeWord}’s close in $1 bills and stack them: ${pizzaKm.toFixed(1)} km tall.\n\nThat’s ${everests.toFixed(1)} Mount Everests, one on top of another. Most expensive pizzas ever?`,
		reply: `A $1 bill is 0.109 mm thick. Everest: 8,848.86 m (2020 China–Nepal survey). Bitcoin ${usd(px)}. Stack the pizza coins yourself:\n` + L('preset=pizza-day&commodity=cash') },
	{ id: 'article-biggest-holders', at: '2026-12-13T21:30:00Z', media: () => jpg(get('gold_p-satoshi'), 'satoshi-gold'),
		article: { title: 'The biggest bitcoin holders, weighed' },
		text: ARTICLE,
		reply: `Six famous stacks hold ${((total / 21e6) * 100).toFixed(1)}% of all bitcoin. Who they are, how sure anyone can be of each number, and what each weighs in gold:\n` + L('preset=satoshi&commodity=gold') },
];

await run(SLATE, OUT, `Sun 13 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
