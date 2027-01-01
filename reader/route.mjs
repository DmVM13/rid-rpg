// A story route contains only the scenes reached so far. A skipped quest leaves no mark.
export function route(lore, story, echoes, choices = {}) {
  const pages = [];
  const flags = {};
  const add = (act, kind, title, text, extra) => pages.push({ act, kind, title, text, ...extra });
  const echo = keys => keys.filter(k => flags[k]).map(k => echoes[k]);
  add(0, 'RID  /  Ukraine', story.title, story.opening, { label: 'Take the watch' });
  for (const [i,a] of story.acts.entries()) {
    const act = i + 1;
    add(act, a.trade, a.title, [a.want, lore.op[i][1]], {
      keeper: story.names[i], names: story.names.slice(0,act), pull: 1
    });
    if (a.memory) {
      const m = a.memory.act;
      add(act, 'Family memory', story.acts[m-1].title, [a.memory.prompt, lore.op[m-1][1]], {
        margin: lore.tn[m-1][1], ancestor: story.names[m-1]
      });
    }
    add(act, 'On the church steps', story.witness, [
      lore.wt[i][1], a.meeting, ...(act === 1 ? [story.law] : [])
    ]);
    for (const id of a.events) {
      const e = lore.ev.find(v => v.i === id);
      if (act < e.mg || (e.q && !e.q(flags))) continue;
      const source = lore.ev.find(v => e.q && v.c.some(c => e.q({[c[2].fl]:true})));
      const from = source ? echo(source.c.map(c => c[2].fl)) : [];
      add(act, 'By the wayside', e.n[1], [...from, e.x[1]], { id, options: e.c.map(c => c[0][1]) });
      if (!Object.hasOwn(choices,id)) return { pages, flags };
      if (choices[id] === -1) continue;
      const [action, result, fx] = e.c[choices[id]];
      flags[fx.fl]=true;
      add(act, e.n[1], action[1], [result[1]], { effect: fx });
    }
    if (act === 5) {
      const returns = echo(lore.ev.slice(4,7).flatMap(e=>e.c.map(c=>c[2].fl)));
      if (returns.length) add(act, 'The last crossing', 'What comes with you', returns);
    }
    const boss = lore.boss[a.boss];
    add(act, 'At the ford', story.creatures[a.boss], [a.stake, boss.before[1]], {
      label: 'Read the outcome', pull: 1
    });
    const win = [a.win, a.question, boss.after[1]].filter(Boolean);
    add(act, 'After the fight', story.creatures[a.boss], win, { pull: win.length-1 });
    add(act, 'The inheritance', story.names[i], [a.end, a.legacy, ...(act===5 ? echo(['sla_leave','sla_duty']) : [])], {
      label: act===5 ? 'Turn the page' : 'Pass the sabre to '+story.names[act]
    });
  }
  add(6, 'The next generation', story.names[5], story.next, { final: true });
  return { pages, flags };
}
