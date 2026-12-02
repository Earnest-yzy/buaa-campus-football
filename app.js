(() => {
  "use strict";
  const main = document.getElementById("main");
  const tournament = "#/competitions/fresh-2026";
  const articles = window.NEWS_ARTICLES || [];

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
  }

  function articleCredit(article) {
    const [year, month, day] = article.date.split("-");
    return `公众号「${escapeHtml(article.source)}」 · <time datetime="${escapeHtml(article.date)}">${year} 年 ${Number(month)} 月 ${Number(day)} 日</time>`;
  }

  function articleCard(article, heading) {
    return `<a class="home-article" href="#/news/${encodeURIComponent(article.id)}">
      <${heading}>${escapeHtml(article.title)}</${heading}>
      <span class="home-meta">${articleCredit(article)}</span>
    </a>`;
  }

  function articleList(items, heading) {
    if (!items.length) return '<p>暂无已收录的推文。</p>';
    return '<div class="news-list">' + items.map(article => articleCard(article, heading)).join("") + '</div>';
  }

  function stat(value, unit, href) {
    return '<a class="home-stat" href="' + href + '"><b>' + value + '</b><span>' + unit + '</span></a>';
  }

  function matchLink(match, detail) {
    const score = match.homeScore == null ? "对" : match.homeScore + " ∶ " + match.awayScore;
    return '<a class="home-match" href="#/matches/' + encodeURIComponent(match.id) + '"><strong>' +
      escapeHtml(match.home) + '　' + score + '　' + escapeHtml(match.away) +
      '</strong><small>' + escapeHtml(detail) + '</small><span class="arrow" aria-hidden="true">→</span></a>';
  }

  function tournamentCard(id) {
    const comp = window.SPORTS_DATA[id];
    const desc = id === "fresh-2026" ? '联赛、淘汰赛与排位赛' : '已收录决赛 · 常规时间与点球大战';
    return '<a class="home-card" href="#/competitions/' + id + '"><h3>' + escapeHtml(comp.name) +
      '</h3><p>' + desc + '</p><span class="home-meta">' + comp.matches.length + ' 场 · ' +
      escapeHtml(comp.campuses.join('、')) + '</span></a>';
  }

  function renderHome() {
    const fresh = window.SPORTS_DATA["fresh-2026"];
    const final = window.SPORTS_DATA["road-2026"].matches[0];
    const first = fresh.matches.find(match => match.id === "fresh-1");
    const seventh = fresh.matches.find(match => match.id === "fresh-7");
    const upcoming = fresh.matches.filter(match => match.status === "scheduled");
    main.innerHTML = `
      <section class="home-hero">
        <div><span class="home-eye">北京航空航天大学 · 校园足球</span>
          <h1>从赛程查到一场球<br>看比分，也看每一次进球</h1>
          <p>查看新生杯赛程、比分和射手榜，回看学院路杯决赛的点球结果与赛况。</p>
          <div class="home-actions"><a class="home-btn solid" href="${tournament}">进入新生杯</a><a class="home-btn" href="${tournament}/bracket">看淘汰排位</a></div>
        </div>
        <div class="home-stats"><span class="cap">2026 新生杯</span>
          ${stat(fresh.teamCount, "支球队", tournament + "/standings")}
          ${stat(fresh.matches.length, "场比赛", tournament)}
          ${stat(fresh.tables.scorers.items.length, "位射手", tournament + "/scorers")}
          ${stat(fresh.matches.filter(m => m.stage !== "league").length, "场淘汰及排位赛", tournament + "/bracket")}
        </div>
      </section>
      <div class="home-stack">
        <section><div class="home-heading"><h2>赛事</h2></div><div class="home-two">${tournamentCard("fresh-2026")}${tournamentCard("road-2026")}</div></section>
        <div class="home-two">
          <section class="home-links"><h2>比赛回看</h2>
            ${matchLink(first, "新生杯第 1 场 · 逐球比分")}
            ${matchLink(seventh, "新生杯第 7 场 · 同分钟进球")}
            ${matchLink(final, "学院路杯决赛 · 点球 " + final.homePenalties + " ∶ " + final.awayPenalties)}
          </section>
          <section class="home-links"><h2>接下来踢什么</h2>
            ${upcoming.slice(0, 3).map(m => matchLink(m, m.date || "比赛时间待定")).join("")}
          </section>
        </div>
        <section><div class="home-heading"><h2>赛事榜单</h2><a class="home-link" href="${tournament}/statistics">赛事数据统计 →</a></div>
          <div class="home-two">
            <a class="home-card" href="${tournament}/standings"><h3>新生杯积分榜</h3><p>查看球队的胜平负、净胜球与积分。</p></a>
            <a class="home-card" href="${tournament}/scorers"><h3>新生杯射手榜</h3><p>按来源名次查看球员和进球数。</p></a>
          </div>
        </section>
        <section><div class="home-heading"><h2>北航足协资讯</h2><a class="home-link" href="#/news">查看全部推文 →</a></div>${articleList(articles.slice(0, 3), "h3")}</section>
      </div>`;
  }

  function renderNews(article) {
    if (article) {
      main.innerHTML = '<div class="news-heading"><a href="#/news" class="home-link">← 北航足协资讯</a></div>' +
        '<article class="home-card news-detail"><h1>' + escapeHtml(article.title) + '</h1><span class="home-meta">' + articleCredit(article) +
        '</span><p><a class="home-link" target="_blank" rel="noopener noreferrer" href="' + escapeHtml(article.url) + '">在微信公众平台阅读原文 ↗</a></p></article>';
    } else {
      main.innerHTML = '<div class="news-heading"><h1>北航足协资讯</h1><p>已收录 ' + articles.length + ' 篇</p></div>' + articleList(articles, "h2");
    }
  }

  function route() {
    const parts = location.hash.slice(1).split("/").filter(Boolean);
    const news = parts[0] === "news";
    const article = news && parts.length === 2 ? articles.find(item => item.id === parts[1]) : undefined;
    let title = "赛事";
    if (parts.length === 0) {
      renderHome();
    } else if (news && (parts.length === 1 || article)) {
      renderNews(article);
      title = article?.title || "北航足协资讯";
    } else if (window.ExtraViews?.render(main, parts) || window.SportsViews?.render(main, parts)) {
      title = main.querySelector("h1")?.textContent || "赛事";
    } else {
      main.innerHTML = '<section class="home-card"><h1>未找到这个页面</h1><a class="home-link" href="#/">回到赛事首页 →</a></section>';
      title = "未找到页面";
    }
    document.title = title + " · 北航校园足球赛事中心";
    for (const link of document.querySelectorAll("[data-nav]")) {
      if (link.dataset.nav === (news ? "news" : "sports")) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }

  window.addEventListener("hashchange", () => {
    route();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  });
  route();
})();
