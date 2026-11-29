(() => {
  'use strict';
  const data = window.SPORTS_DATA;
  const tabs = { schedule: '赛程', standings: '积分榜', scorers: '射手榜', cards: '红黄牌', suspensions: '停赛' };
  const stages = { league: '联赛阶段', knockout: '淘汰及排位', final: '决赛' };
  const safety = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = value => String(value ?? '—').replace(/[&<>"']/g, ch => safety[ch]);
  const link = (url, label) => '<a href="' + esc(url) + '">' + esc(label) + '</a>';
  const compUrl = (cid, tab = 'schedule') => '#/competitions/' + cid + '/' + tab;
  const teamLink = (name, id, cid) => id ? link('#/teams/' + id + '/' + cid, name) : esc(name);
  const states = {finished: '已完赛', scheduled: '未开始', live: '进行中', postponed: '延期'};
  const stateText = m => m.state === 'forfeit' ? '弃权判定' : (states[m.status] ?? '时间待定');
  const score = m => m.homeScore == null || m.awayScore == null ? 'VS' : m.homeScore + ' : ' + m.awayScore;
  const options = (values, label) => '<option value="">'+esc(label)+'</option>' + values.map(([v,n]) => '<option value="'+esc(v)+'">'+esc(n)+'</option>').join('');
  function competitionHeader(cid, selected) {
    const c = data[cid];
    const kinds = Object.keys(tabs).filter(t => t === 'schedule' || c.tables[t]);
    const navigation = kinds.map(t => '<a href="'+compUrl(cid,t)+'"'+(t===selected?' aria-current="page"':'')+'>'+tabs[t]+'</a>').join('');
    return '<header class="sp-banner"><p>'+c.campuses.map(esc).join(' · ')+'</p><h1>'+esc(c.name)+'</h1><div>'+esc(c.status)+'　·　已收录 '+c.matches.length+' 场</div></header><div class="sp-nav"><nav aria-label="赛事栏目">'+navigation+'</nav><div>'+link(compUrl(cid,'statistics'),'赛事统计')+(cid==='fresh-2026'?link(compUrl(cid,'bracket'),'淘汰与排位'):'')+'</div></div>';
  }
  function fixtureRow(m) {
    return '<a class="sp-fixture" href="#/matches/'+esc(m.id)+'"><small>'+esc(m.round)+'<b>'+esc(m.start || '时间待定')+'</b></small><span class="sp-home">'+esc(m.home)+'</span><strong>'+esc(score(m))+'</strong><span>'+esc(m.away)+'</span><small class="sp-venue">'+esc(stateText(m))+'<b>'+esc(m.venueName || '场地待定')+'</b></small></a>';
  }
  function schedule(area, c) {
    const teamMap = new Map(), statuses = new Set(), stageIds = new Set(), dates = new Set();
    for (const m of c.matches) {
      if (m.homeId) teamMap.set(m.homeId,m.home);
      if (m.awayId) teamMap.set(m.awayId,m.away);
      statuses.add(m.status); stageIds.add(m.stage); dates.add(m.date || 'tbd');
    }
    area.innerHTML = '<div class="sp-filter"><label>球队<select name="team">'+options([...teamMap], '全部球队')+'</select></label><label>阶段<select name="stage">'+options([...stageIds].map(s=>[s,stages[s]||s]), '全部阶段')+'</select></label><label>状态<select name="status">'+options([...statuses].map(s=>[s,states[s] || '待定']), '全部状态')+'</select></label><label>日期<select name="date">'+options([...dates].sort().map(d=>[d,d==='tbd'?'日期待定':d]),'全部日期')+'</select></label></div><div class="sp-list"></div>';
    const list = area.querySelector('.sp-list');
    const refresh = () => {
      const filter = Object.fromEntries([...area.querySelectorAll('select')].map(s=>[s.name,s.value]));
      const groups = new Map();
      for (const m of c.matches) {
        if (filter.team && ![m.homeId,m.awayId].includes(filter.team)) continue;
        if (filter.stage && filter.stage!==m.stage) continue;
        if (filter.status && filter.status!==m.status) continue;
        if (filter.date && filter.date!==(m.date||'tbd')) continue;
        const day = m.date || '日期待定';
        if (!groups.has(day)) groups.set(day,[]);
        groups.get(day).push(m);
      }
      list.innerHTML = [...groups].map(([d,matches])=>'<section class="sp-day"><h2>'+esc(d)+'</h2>'+matches.map(fixtureRow).join('')+'</section>').join('') || '<p class="sp-empty">没有符合筛选条件的场次。</p>';
    };
    area.addEventListener('change', refresh);
    refresh();
  }
  const columns = {
    standings: [['rank','名次'],['teamName','球队'],['played','场次'],['gd','净胜球'],['points','积分'],['won','胜'],['drawn','平'],['lost','负'],['gf','进球'],['ga','失球'],['opponentPoints','对手分']],
    scorers: [['rank','名次'],['playerName','球员'],['teamName','球队'],['goals','进球']],
    cards: [['playerName','球员'],['teamName','球队'],['number','号码'],['yellow','黄牌'],['red','红牌']],
    suspensions: [['playerName','球员'],['teamName','球队'],['required','应停'],['served','已执行'],['remaining','剩余'],['status','状态']]
  };
  function renderTable(c, cid, kind) {
    const table = c.tables[kind];
    function cell(row, field) {
      if (field==='teamName') return teamLink(row.teamName,row.teamId,cid);
      if (field==='playerName') {
        const avatar = kind==='scorers'?'<span aria-hidden="true" class="sp-avatar">'+esc(row.playerName?.[0]||'球')+'</span>':'';
        return avatar+(row.playerId ? link('#/players/'+row.playerId+'/'+cid,row.playerName) : esc(row.playerName));
      }
      return esc(row[field]);
    }
    const cols = columns[kind], rows = table.items;
    let content = '<p class="sp-empty">本期榜单暂无'+tabs[kind]+'记录。</p>';
    if (rows.length) {
      content = '<div class="sp-scroll" tabindex="0" aria-label="'+tabs[kind]+'"><table class="sp-table"><thead><tr>'+cols.map(([,title])=>'<th scope="col">'+esc(title)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+cols.map(([field])=>'<td class="sp-cell-'+field+'">'+cell(row,field)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    }
    return content+'<p class="sp-fine">来源　'+esc(table.source)+(table.needsReview?'　·　赛果已更新，榜单待复核。':'')+'</p>';
  }
  function competition(main, cid, tab) {
    const c=data[cid];
    if (!c || (tab!=='schedule' && !Object.hasOwn(c.tables,tab))) return false;
    main.innerHTML='<article class="sp-page">'+competitionHeader(cid,tab)+'<div class="sp-content"></div></article>';
    const area=main.querySelector('.sp-content');
    if (tab==='schedule') schedule(area,c);
    else area.innerHTML=renderTable(c,cid,tab);
    document.title=c.name+' · '+tabs[tab]+' · 北航校园足球';
    return true;
  }
  function eventCard(event) {
    const actions = {goal: '进球',yellow:'黄牌',red:'红牌',substitution:'换人'};
    const action = event.goalType==='penalty'?'点球破门':(actions[event.kind] || '赛况');
    let detail='';
    if (event.kind==='goal') {
      detail=event.playerName || (event.shirtNumber ? event.shirtNumber+' 号' : '进球者未具名');
    } else if (event.publicText) detail=event.publicText;
    const result=event.score?'<b class="sp-rscore">'+event.score.join(' : ')+'</b>':'';
    const card='<div class="sp-event sp-'+esc(event.kind)+'"><b>'+esc(action)+'</b>'+(detail?'<span>'+esc(detail)+'</span>':'')+result+'</div>';
    return '<li class="sp-row">'+(event.side==='home'?card:'<div></div>')+'<time>'+esc(event.minute)+'′</time>'+(event.side==='away'?card:'<div></div>')+'</li>';
  }
  function matchDetail(main,cid,m) {
    const c=data[cid], total=(m.homeScore??0)+(m.awayScore??0);
    const notes={complete:'逐球记录完整 · '+m.events.length+' / '+total+' 球',partial:'已收录 '+m.events.length+' / '+total+' 球',review:'进球归属待复核',forfeit:'士嘉书院弃权，裁定 0∶3',missing:'已有终场比分，暂无逐球记录',upcoming:'尚未开赛，时间待定',report:'依据本场裁判报告转录'};
    const team=(id,name,side)=>'<div class="sp-team"><small>'+side+'</small><h2>'+teamLink(name,id,cid)+'</h2></div>';
    const when=[m.date || '日期待定',m.start ? m.start+(m.end?'–'+m.end:'') : '时间待定',m.venueName || '场地待定'];
    const src=cid==='fresh-2026' ? (m.state==='upcoming'?'《2026 新生杯赛事赛程数据》':'《新生杯赛果》') : '学院路杯决赛裁判报告';
    main.innerHTML='<article class="sp-page"><p class="sp-crumb">'+link(compUrl(cid),c.name)+'　/　'+esc(m.round)+'</p><header class="sp-scoreboard"><p>'+esc(stateText(m))+'</p><div class="sp-vs">'+team(m.homeId,m.home,'主队')+'<div class="sp-score"><h1>'+esc(score(m))+'</h1>'+(m.homePenalties!=null&&m.awayPenalties!=null?'<b>点球大战 '+esc(m.homePenalties)+' : '+esc(m.awayPenalties)+'</b>':'')+'</div>'+team(m.awayId,m.away,'客队')+'</div><p class="sp-when">'+when.map(esc).join('　·　')+'</p></header><div class="sp-content"><h2 class="sp-sectiontitle">比赛进程</h2><p class="sp-note">'+esc(notes[m.state] || '本场暂无逐分钟记录')+'</p>'+(m.events.length?'<ol class="sp-timeline">'+m.events.map(eventCard).join('')+'</ol>':'')+'<p class="sp-fine">来源　'+src+'</p></div></article>';
    document.title=m.home+' vs '+m.away+' · 北航校园足球';
    return true;
  }
  function render(main, parts) {
    if (parts[0]==='competitions') return competition(main,parts[1],parts[2] || 'schedule');
    if (parts[0]==='matches') {
      for (const [cid,c] of Object.entries(data)) {
        const match=c.matches.find(m=>m.id===parts[1]);
        if (match) return matchDetail(main,cid,match);
      }
    }
    return false;
  }
  window.SportsViews={render};
})();
