(() => {
  const data = window.SPORTS_DATA;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
  const link = (path, label) => '<a href="#/' + path.map(encodeURIComponent).join('/') + '">' + esc(label) + '</a>';
  const section = (title, body) => '<section class="xsection"><h2>' + esc(title) + '</h2>' + body + '</section>';
  const tiles = pairs => '<div class="xtiles">' + pairs.map(([label, value]) => '<div><b>' + esc(value ?? '未收录') + '</b><span>' + esc(label) + '</span></div>').join('') + '</div>';
  function cards(matches) {
    return '<div class="xmatches">' + matches.map(m => {
      const score = m.homeScore == null ? 'VS' : m.homeScore + ' ∶ ' + m.awayScore;
      return '<a href="#/matches/' + encodeURIComponent(m.id) + '"><small>' + esc([m.round,m.date || '日期待定',m.start].filter(Boolean).join(' · ')) + '</small><strong><span>' + esc(m.home) + '</span><b>' + score + '</b><span>' + esc(m.away) + '</span></strong><small>' + esc(m.venueName || '场地待定') + '</small></a>';
    }).join('') + '</div>';
  }
  function bracket(c) {
    const rounds = new Map();
    for (const m of c.matches.filter(m => ['knockout','final'].includes(m.stage))) {
      const title=m.round.replace(/^第二阶段-/,'');
      if (!rounds.has(title)) rounds.set(title,[]);
      rounds.get(title).push(m);
    }
    return [...rounds].map(([round,games]) => section(round,cards(games))).join('');
  }
  function stats(c) {
    const done = c.matches.filter(m => m.homeScore != null && m.awayScore != null);
    const played = done.filter(m => m.state !== 'forfeit');
    const countGoals = games => games.reduce((n,m) => n + m.homeScore + m.awayScore, 0);
    const avg = games => games.length ? (countGoals(games)/games.length).toFixed(2) : '—';
    return section('已收录比赛', tiles([['球队',c.teamCount],['总场次',c.matches.length],['已完赛',done.length],['赛果进球',countGoals(done)],['场均进球',avg(done)]]))
      + (done.length !== played.length ? section('实踢场次',tiles([['实踢比赛',played.length],['场上进球',countGoals(played)],['场均进球',avg(played)]]) + '<p>第 22 场由弃权裁定为 0∶3。赛果统计计入这三球，实踢统计剔除这场比赛。</p>') : '<p>进球统计按常规比分计算，点球大战另计。</p>');
  }
  function publicPlayers(c) {
    const people=new Map();
    for (const table of ['scorers','cards','suspensions']) {
      for (const row of c.tables[table].items) {
        if (row.playerId) people.set(row.playerId, {...people.get(row.playerId), ...row});
      }
    }
    return people;
  }
  function team(id,cid,c) {
    const games = c.matches.filter(m=>m.homeId===id || m.awayId===id);
    if (!games.length) return null;
    const name = games[0].homeId===id ? games[0].home : games[0].away;
    const people=[...publicPlayers(c).values()].filter(x=>x.teamId===id);
    const rest=games.filter(m=>m.homeScore==null);
    return {title:name,body:(window.TEAM_CAMPUSES[id] ? '<p>校区 · '+esc(window.TEAM_CAMPUSES[id])+'</p>':'')
      + section('球队赛程',rest.length ? cards(rest) : '<p>当前收录范围内暂无已确定的下一场。</p>')
      + section('历史赛果',cards(games.filter(m=>m.homeScore!=null)))
      + section('榜单已收录球员',people.length ? '<div class="xchips">'+people.map(p=>link(['players',p.playerId,cid],p.playerName)).join('')+'</div>' : '<p>暂无已核实的榜单记录。</p>')};
  }
  function player(id,cid,c) {
    const p=publicPlayers(c).get(id);
    if (!p) return null;
    return {title:p.playerName,body:section('赛事记录','<p>'+link(['teams',p.teamId,cid],p.teamName)+'</p>'+tiles([['进球',p.goals],['黄牌',p.yellow],['红牌',p.red]]))};
  }
  function render(main, parts) {
    const [type,id,sub] = parts;
    const cid = type==='competitions' ? id : sub;
    const c = data[cid];
    if (!c) return false;
    let page;
    if (type==='competitions' && sub==='bracket') page={title:'淘汰与排位',body:bracket(c)};
    if (type==='competitions' && sub==='statistics') page={title:'赛事统计',body:stats(c)};
    if (type==='teams') page=team(id,cid,c);
    if (type==='players') page=player(id,cid,c);
    if (!page) return false;
    main.innerHTML='<article class="xpage"><header>'+link(['competitions',cid],c.name)+'<h1>'+esc(page.title)+'</h1></header>'+page.body+'</article>';
    document.title=page.title+' · 北航校园足球';
    return true;
  }
  window.ExtraViews={render};
})();
