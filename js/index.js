// index.js — 首页逻辑

let currentTag = 'all';

function onEditModeChange(isEdit) {
  // 刷新卡片，显示/隐藏编辑按钮
  renderArticles(currentTag);
}

// 上传完成后回调
function onArticleAdded(newArticle) {
  renderTagFilter();
  renderArticles(currentTag);
  updateStats();
}

function getSettings() {
  if (window.SiteSettings) return window.SiteSettings.load();
  try {
    const raw = localStorage.getItem('kb_site_settings');
    if (raw) return JSON.parse(raw);
  } catch(e) {}
  return { homeTagLimit: 12, homeArticleLimit: 6 };
}

function renderTagFilter(articles) {
  const container = document.getElementById('tagsFilter');
  if (!container) return;

  const settings = getSettings();
  const allTags = DataManager.getAllTags().slice(0, settings.homeTagLimit || 12);
  const allBtn = `<button class="tag-btn fade-up ${currentTag==='all'?'active':''}" data-tag="all">全部</button>`;
  const tagBtns = allTags.map((t, i) =>
    `<button class="tag-btn fade-up delay-${Math.min(i+1,6)}" data-tag="${t.name}" ${currentTag===t.name?'class="tag-btn active"':''}>${t.name} <span style="opacity:.55">${t.count}</span></button>`
  ).join('');
  container.innerHTML = allBtn + tagBtns;

  container.querySelectorAll('.tag-btn').forEach(btn => {
    if (btn.dataset.tag === currentTag) btn.classList.add('active');
    btn.addEventListener('click', () => {
      currentTag = btn.dataset.tag;
      container.querySelectorAll('.tag-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderArticles(currentTag);
    });
  });

  // 重新触发动画
  requestAnimationFrame(() => requestAnimationFrame(() => {
    container.querySelectorAll('.fade-up').forEach(el => {
      el.classList.add('visible');
    });
  }));
}

function renderArticles(tagFilter = 'all') {
  const grid = document.getElementById('articlesGrid');
  if (!grid) return;

  const settings = getSettings();
  let articles = DataManager.getArticles();
  if (tagFilter !== 'all') {
    articles = articles.filter(a => (a.tags||[]).includes(tagFilter));
  }
  // 首页限制数量
  const limit = settings.homeArticleLimit || 6;
  const limited = articles.slice(0, limit);

  if (!limited.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--c-text3)">该分类下暂无文章</div>`;
    return;
  }

  const isEdit = document.body.classList.contains('edit-mode');
  grid.innerHTML = limited.map(a => `
    <article class="article-card" data-id="${a.id}">
      ${isEdit ? `<button class="card-edit-btn" data-action="edit" data-id="${a.id}" title="编辑">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
      </button>
      <button class="card-delete-btn" data-action="delete" data-id="${a.id}" title="删除">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
      </button>` : ''}
      <div class="card-tags">${(a.tags||[]).map(t => `<span class="card-tag">${t}</span>`).join('')}${a.useAutoFormat ? '<span class="card-tag" style="background:rgba(59,110,245,0.1);color:var(--c-blue)">✨自动排版</span>' : ''}</div>
      <h2 class="card-title">${a.title}</h2>
      <p class="card-summary">${a.summary}</p>
      <div class="card-meta">
        <span class="card-date">${formatDate(a.date)}</span>
        <span class="card-read-more">${a.readTime} 阅读 →</span>
      </div>
    </article>
  `).join('');

  // 点击卡片跳转
  grid.querySelectorAll('.article-card').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('[data-action]')) return;
      location.href = `article.html?id=${card.dataset.id}`;
    });

    const editBtn = card.querySelector('[data-action="edit"]');
    if (editBtn) {
      editBtn.addEventListener('click', e => {
        e.stopPropagation();
        openEditArticleModal(editBtn.dataset.id);
      });
    }

    const delBtn = card.querySelector('[data-action="delete"]');
    if (delBtn) {
      delBtn.addEventListener('click', e => {
        e.stopPropagation();
        if (confirm('确定要删除这篇文章吗？')) {
          DataManager.delete(delBtn.dataset.id);
          showToast('文章已删除', 'info');
          renderTagFilter();
          renderArticles(currentTag);
          updateStats();
        }
      });
    }
  });

  // 触发渐入动画
  requestAnimationFrame(() => requestAnimationFrame(() => {
    grid.querySelectorAll('.article-card').forEach((card, i) => {
      setTimeout(() => card.classList.add('visible'), i * 60);
    });
  }));
}

function updateStats() {
  const articles = DataManager.getArticles();
  const tags = DataManager.getAllTags();

  const totalEl = document.getElementById('totalArticles');
  const tagEl = document.getElementById('totalTags');
  if (totalEl) animateCount(totalEl, articles.length);
  if (tagEl) animateCount(tagEl, tags.length);
}

// ── 新增文章 ──
function initAddArticle() {
  const fabAdd = document.getElementById('fabAdd');
  const modal = document.getElementById('addArticleModal');
  const closeBtn = document.getElementById('closeAddModal');
  const cancelBtn = document.getElementById('cancelAddModal');
  const confirmBtn = document.getElementById('confirmAddArticle');

  if (fabAdd) fabAdd.addEventListener('click', () => openModal('addArticleModal'));
  if (closeBtn) closeBtn.addEventListener('click', () => closeModal('addArticleModal'));
  if (cancelBtn) cancelBtn.addEventListener('click', () => closeModal('addArticleModal'));
  if (modal) modal.addEventListener('click', e => { if(e.target===modal) closeModal('addArticleModal'); });

  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      const title = document.getElementById('newTitle').value.trim();
      const summary = document.getElementById('newSummary').value.trim();
      const tagsStr = document.getElementById('newTags').value.trim();
      const content = document.getElementById('newContent').value.trim();

      if (!title) { showToast('请填写文章标题', 'error'); return; }
      if (!content) { showToast('请填写文章内容', 'error'); return; }

      const tags = tagsStr ? tagsStr.split(/[,，\s]+/).filter(Boolean) : [];
      DataManager.add({ title, summary: summary || title, tags, content });
      closeModal('addArticleModal');
      showToast('文章已发布 🎉', 'success');
      ['newTitle','newSummary','newTags','newContent'].forEach(id => {
        const el = document.getElementById(id);
        if(el) el.value = '';
      });
      renderTagFilter();
      renderArticles(currentTag);
      updateStats();
    });
  }
}

// ── 编辑文章弹窗 ──
function openEditArticleModal(id) {
  const article = DataManager.getById(id);
  if (!article) return;

  document.getElementById('newTitle').value = article.title;
  document.getElementById('newSummary').value = article.summary;
  document.getElementById('newTags').value = (article.tags||[]).join(', ');
  document.getElementById('newContent').value = article.content || '';
  document.querySelector('#addArticleModal .modal-header h3').textContent = '编辑文章';

  const confirmBtn = document.getElementById('confirmAddArticle');

  const save = () => {
    const title = document.getElementById('newTitle').value.trim();
    const summary = document.getElementById('newSummary').value.trim();
    const tagsStr = document.getElementById('newTags').value.trim();
    const content = document.getElementById('newContent').value.trim();
    if (!title) { showToast('请填写文章标题', 'error'); return; }
    const tags = tagsStr ? tagsStr.split(/[,，\s]+/).filter(Boolean) : [];
    DataManager.update(id, { title, summary, tags, content });
    closeModal('addArticleModal');
    confirmBtn.onclick = null;
    document.querySelector('#addArticleModal .modal-header h3').textContent = '新增文章';
    showToast('文章已更新 ✓', 'success');
    renderTagFilter();
    renderArticles(currentTag);
  };

  confirmBtn.onclick = save;
  openModal('addArticleModal');
}

// ── 初始化 ──
document.addEventListener('DOMContentLoaded', () => {
  updateStats();
  renderTagFilter();
  renderArticles();
  initAddArticle();
});
