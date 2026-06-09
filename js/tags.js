// tags.js — 标签分类页逻辑

function renderTagsPage() {
  const allTags = DataManager.getAllTags();
  const allArticles = DataManager.getArticles();

  // ── 标签云 ──
  const cloud = document.getElementById('tagsCloud');
  if (cloud) {
    cloud.innerHTML = allTags.map((t, i) => `
      <div class="tag-cloud-item fade-in delay-${Math.min(i+1,6)}" data-tag="${t.name}">
        <span class="tag-cloud-name">${t.name}</span>
        <span class="tag-cloud-count">${t.count}</span>
      </div>
    `).join('');

    cloud.querySelectorAll('.tag-cloud-item').forEach(item => {
      item.addEventListener('click', () => {
        const tag = item.dataset.tag;
        const section = document.getElementById(`section-${tag}`);
        if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // ── 按标签分组文章 ──
  const sections = document.getElementById('tagSections');
  if (!sections) return;

  sections.innerHTML = allTags.map(t => {
    const arts = allArticles.filter(a => (a.tags||[]).includes(t.name));
    return `
      <div class="tag-section fade-up" id="section-${t.name}">
        <div class="tag-section-title">
          <span style="padding:3px 12px;border-radius:14px;background:rgba(59,110,245,0.08);color:var(--c-blue);font-size:14px">${t.name}</span>
          <span style="font-size:13px;color:var(--c-text3);font-weight:400">${t.count} 篇</span>
        </div>
        <div class="articles-grid">
          ${arts.map(a => `
            <article class="article-card" onclick="location.href='article.html?id=${a.id}'">
              <div class="card-tags">${(a.tags||[]).map(tag => `<span class="card-tag">${tag}</span>`).join('')}</div>
              <h2 class="card-title">${a.title}</h2>
              <p class="card-summary">${a.summary}</p>
              <div class="card-meta">
                <span class="card-date">${formatDate(a.date)}</span>
                <span class="card-read-more">${a.readTime || ''} 阅读 →</span>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');

  // 触发动画
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll('.fade-in, .fade-up').forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), i * 40);
    });
    document.querySelectorAll('.article-card').forEach((card, i) => {
      setTimeout(() => card.classList.add('visible'), i * 50);
    });
  }));

  // URL 中有 tag 参数时自动滚动
  const urlTag = new URLSearchParams(location.search).get('tag');
  if (urlTag) {
    setTimeout(() => {
      const section = document.getElementById(`section-${urlTag}`);
      if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 400);
  }
}

document.addEventListener('DOMContentLoaded', renderTagsPage);
