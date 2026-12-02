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
  const bracketRounds = [
    ['1/4决赛', '1/4 决赛', [[0, 0, 'QF1'], [0, 1, 'QF2'], [0, 2, 'QF3'], [0, 3, 'QF4']]],
    ['1至4名排位', '半决赛', [[1, .5, 'SF1'], [1, 2.5, 'SF2']]],
    ['决赛', '决赛', [[2, 1, '']]],
    ['三四名', '三四名', [[2, 2.5, '']]],
    ['5至8名排位', '5–8 名排位', [[0, 0, 'P1'], [0, 1, 'P2']]],
    ['五六名', '五六名', [[1, 0, '']]],
    ['七八名', '七八名', [[1, 1, '']]],
    ['九十名', '九十名', [[2, .5, '']]]
  ];
  const bracketLineStyles = {
    winner: 'xb-winner',
    loser: 'xb-loser'
  };
  const bracketLinks = [
    ['winner', 'M286 44 C325 44 343 96 382 96 M286 148 C325 148 343 96 382 96'],
    ['winner', 'M286 252 C325 252 343 304 382 304 M286 356 C325 356 343 304 382 304'],
    ['winner', 'M668 96 C712 96 720 148 764 148 M668 304 C712 304 720 148 764 148'],
    ['loser', 'M668 113 C712 113 720 290 764 290 M668 321 C712 321 720 318 764 318'],
  ];
  const placementLinks = [
    ['winner', 'M286 34 C327 34 343 34 382 34 M286 128 C325 128 343 54 382 54'],
    ['loser', 'M286 54 C325 54 343 128 382 128 M286 148 C325 148 343 148 382 148'],
  ];
  const bracketStatus = { finished: '已完赛', scheduled: '未开始', postponed: '延期', live: '进行中' };

  function bracketCard(match, label, code = '') {
    const status = bracketStatus[match.status] ?? '时间待定';
    const hasScore = match.homeScore != null && match.awayScore != null;
    const score = hasScore ? '<b>' + esc(match.homeScore + ' ∶ ' + match.awayScore) + '</b>' : '';
    return `<a class="xb-card" href="#/matches/${encodeURIComponent(match.id)}">
      <span class="xb-meta"><span>${esc(label)}${code ? ' · ' + esc(code) : ''}</span><span>${esc(status)}</span></span>
      <span class="xb-teams"><span>${esc(match.home)}<br>${esc(match.away)}</span>${score}</span>
    </a>`;
  }

  function bracketBoard(rounds, definitions, links, height, rowHeight) {
    const cards = definitions.flatMap(([round, label, positions]) => rounds.get(round).map((match, index) => {
      const [column, row, code] = positions[index];
      return `<div class="xb-position" style="--column:${column};--y:${row * rowHeight}px">${bracketCard(match, label, code)}</div>`;
    })).join('');
    return `<div class="xb-board" style="--height:${height}px">
      <svg class="xb-lines" viewBox="0 0 1050 ${height}" preserveAspectRatio="none" aria-hidden="true">
        ${links.map(([kind, path]) => `<path class="${bracketLineStyles[kind]}" d="${path}"/>`).join('')}
      </svg>${cards}</div>`;
  }

  function bracket(c) {
    const rounds = new Map();
    for (const m of c.matches.filter(m => ['knockout','final'].includes(m.stage))) {
      const title=m.round.replace(/^第二阶段-/,'');
      if (!rounds.has(title)) rounds.set(title,[]);
      rounds.get(title).push(m);
    }
    if (!rounds.size) return '<p>暂无已收录的淘汰赛。</p>';
    const standard = bracketRounds.length === rounds.size
      && bracketRounds.every(([round, , positions]) => rounds.get(round)?.length === positions.length);
    if (!standard) {
      return [...rounds].map(([round, matches]) => section(round, cards(matches))).join('');
    }
    const list = bracketRounds.map(([round, label, positions]) => section(label, `<div class="xb-list-cards">${
      rounds.get(round).map((match, index) => bracketCard(match, label, positions[index][2])).join('')
    }</div>`)).join('');
    return `<div class="xb-pitch">
      <p class="xb-intro">四分之一决赛胜者进入半决赛，负者进入 5–8 名排位。第九、十名按联赛名次直接对位。</p>
      <div class="xb-tree">
        <div class="xb-legend"><span>胜者晋级</span><span>负者转入排位</span></div>
        <h2>争冠与三四名</h2>
        ${bracketBoard(rounds, bracketRounds.slice(0, 4), bracketLinks, 400, 104)}
        <h2>第 5 至第 10 名排位</h2>
        ${bracketBoard(rounds, bracketRounds.slice(4), placementLinks, 182, 94)}
      </div>
      <div class="xb-list">${list}</div>
      <p class="xb-source">来源为《2026 新生杯赛事赛程数据》中的赛程赛果表。</p>
    </div>`;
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
