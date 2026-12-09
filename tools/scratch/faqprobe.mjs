import { serve, launch, newMobileContext } from '/home/user/bmn/tools/lib.mjs';
const words = ['rain','weather','storm','wind','wet','cancel','refund','deposit','noise','neighbours','late','finish','curfew','pick up','overnight','sleepover','netflix','disney','wifi','internet','pay','card','afterpay','invoice','insurance','liability','risk','screen size','how big','how long','hours','age','toddlers','dog','pets','mozzies','food','alcohol','chairs','generator','daylight','gaming','xbox','hdmi','microphone','rating','licence','movie','film','blue card','guests','how many','gst','abn','privacy','photos','cold','winter','summer','hot','grass','slope','stairs','unit','apartment','park','christmas','tonight','last minute','gift','voucher','discount'];
const { srv, url } = await serve();
const b = await launch(); const ctx = await newMobileContext(b, 390); const p = await ctx.newPage();
await p.goto(url + '/faq.html', { waitUntil: 'load' });
const out = [];
for (const w of words) {
  await p.fill('#faq-q', w);
  await p.waitForTimeout(40);
  const c = await p.textContent('#faq-count');
  const titles = await p.$$eval('.bmn-faq__item:not([hidden]) summary', els => els.map(e => e.textContent.trim().replace(/\s+/g,' ')).slice(0,3));
  out.push({ w, c: c.trim(), titles });
}
for (const o of out) console.log(o.w.padEnd(14), o.c.padEnd(26), o.titles.join(' | ').slice(0,150));
await b.close(); srv.close();
