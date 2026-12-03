const C=require('./lib.js'),a=require('assert');
a.strictEqual(C.explain('30 2 * * *'),'At 02:30');
a.strictEqual(C.explain('0 9 * * 1-5'),'At 09:00 on Monday, Tuesday, Wednesday, Thursday, Friday');
a.strictEqual(C.explain('* * * * *'),'Every minute');
a.strictEqual(C.explain('*/15 * * * *'),'At minute 0, 15, 30, 45 of every hour');
a.strictEqual(C.explain('0 0 1 jan *'),'At 00:00 on day 1 of the month in January');
a.strictEqual(C.explain('0 12 * * sun,sat'),'At 12:00 on Sunday, Saturday');
a.strictEqual(C.explain('0 12 * * 7'),'At 12:00 on Sunday');
a.throws(()=>C.parse('* * * *'),/5 fields/);a.throws(()=>C.parse('60 * * * *'),/Out of range/);a.throws(()=>C.parse('* 24 * * *'),/Out of range/);a.throws(()=>C.parse('a * * * *'),/Bad value/);a.throws(()=>C.parse('*/0 * * * *'),/Bad step/);
const from=new Date(2026,11,3,14,40,30); // Thu 3 Dec 2026 14:40:30 local
let n=C.next('*/15 * * * *',from,4).map(d=>d.getHours()+':'+String(d.getMinutes()).padStart(2,'0'));a.deepStrictEqual(n,['14:45','15:00','15:15','15:30']);
n=C.next('0 9 * * 1-5',from,3).map(d=>d.getDate()+'/'+d.getDay());a.deepStrictEqual(n,['4/5','7/1','8/2']); // Fri 4, Mon 7, Tue 8
n=C.next('0 0 29 2 *',from,1)[0];a.strictEqual(n.getFullYear(),2028);
// day-of-month OR day-of-week rule: "0 0 13 * 5" fires on the 13th and on Fridays
const x=C.next('0 0 13 * 5',from,3).map(d=>d.getDate());a.deepStrictEqual(x,[4,11,13]);
console.log('cron-explainer: all tests passed');
