// article.js — 文章详情页逻辑

let currentArticle = null;
let currentArticleId = null;

function onEditModeChange(isEdit) {
  const bar = document.getElementById('editFloatBar');
  if (bar) bar.classList.toggle('hidden', !isEdit);
}

function getArticleIdFromUrl() {
  return new URLSearchParams(location.search).get('id');
}

function renderArticlePage(article) {
  currentArticle = article;
  const container = document.getElementById('articleDetail');
  if (!container) return;

  document.title = `${article.title} · KnowledgeBase`;

  // 优先使用自动排版 HTML，否则用 Markdown 渲染
  let renderedContent;
  if (article.useAutoFormat && article.autoFormatHtml) {
    renderedContent = article.autoFormatHtml;
  } else {
    renderedContent = MarkdownRenderer.render(article.content || '');
  }

  container.innerHTML = `
    <a class="detail-back" href="javascript:history.back()">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="15 18 9 12 15 6"/></svg>
      返回
    </a>
    <header class="detail-header fade-up">
      <div class="detail-tags">
        ${(article.tags||[]).map(t => `<a class="detail-tag" href="tags.html?tag=${encodeURIComponent(t)}">${t}</a>`).join('')}
      </div>
      <h1 class="detail-title">${article.title}</h1>
      <div class="detail-meta">
        <span>${formatDate(article.date)}</span>
        <span class="detail-meta-dot"></span>
        <span>${article.readTime || ''} 阅读</span>
        <span class="detail-meta-dot"></span>
        <span>${article.summary}</span>
      </div>
      ${article.useAutoFormat ? '<div class="auto-format-badge">✨ 智能排版</div>' : ''}
    </header>
    <div class="detail-divider"></div>
    <div class="${article.useAutoFormat ? '' : 'md-body'} fade-up delay-1" id="mdBody">${renderedContent}</div>
    <div class="detail-divider" style="margin-top:48px"></div>
    <div class="detail-nav fade-up delay-2" style="display:flex;gap:16px;justify-content:center;padding:8px 0">
      <a href="articles.html" style="font-size:13px;color:var(--c-text3);padding:8px 16px;border-radius:20px;border:1px solid var(--c-border);transition:all .2s" 
         onmouseover="this.style.borderColor='var(--c-blue)';this.style.color='var(--c-blue)'"
         onmouseout="this.style.borderColor='var(--c-border)';this.style.color='var(--c-text3)'">
        ← 返回文章列表
      </a>
    </div>
  `;

  // 触发动画
  requestAnimationFrame(() => requestAnimationFrame(() => {
    container.querySelectorAll('.fade-up').forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), i * 100);
    });
  }));
}

function renderNotFound() {
  const container = document.getElementById('articleDetail');
  if (!container) return;
  container.innerHTML = `
    <div style="text-align:center;padding:80px 0">
      <div style="font-size:48px;margin-bottom:16px;opacity:.3">📄</div>
      <h2 style="font-size:22px;font-weight:600;margin-bottom:8px">文章不存在</h2>
      <p style="color:var(--c-text3);margin-bottom:32px">该文章可能已被删除或链接有误</p>
      <a href="index.html" class="btn-primary">返回首页</a>
    </div>
  `;
}

// ── 编辑功能 ──
function initEditFunctions() {
  // 编辑按钮
  const efbEdit = document.getElementById('efbEdit');
  const editModal = document.getElementById('editArticleModal');
  const closeEditBtn = document.getElementById('closeEditModal');
  const cancelEditBtn = document.getElementById('cancelEditModal');
  const confirmEditBtn = document.getElementById('confirmEdit');

  if (efbEdit) {
    efbEdit.addEventListener('click', () => {
      if (!currentArticle) return;
      document.getElementById('editTitle').value = currentArticle.title;
      document.getElementById('editSummary').value = currentArticle.summary || '';
      document.getElementById('editTags').value = (currentArticle.tags||[]).join(', ');
      document.getElementById('editContent').value = currentArticle.content || '';
      openModal('editArticleModal');
    });
  }

  if (closeEditBtn) closeEditBtn.addEventListener('click', () => closeModal('editArticleModal'));
  if (cancelEditBtn) cancelEditBtn.addEventListener('click', () => closeModal('editArticleModal'));
  if (editModal) editModal.addEventListener('click', e => { if(e.target===editModal) closeModal('editArticleModal'); });

  if (confirmEditBtn) {
    confirmEditBtn.addEventListener('click', () => {
      const title = document.getElementById('editTitle').value.trim();
      const summary = document.getElementById('editSummary').value.trim();
      const tagsStr = document.getElementById('editTags').value.trim();
      const content = document.getElementById('editContent').value.trim();
      if (!title) { showToast('请填写文章标题', 'error'); return; }
      const tags = tagsStr ? tagsStr.split(/[,，\s]+/).filter(Boolean) : [];
      DataManager.update(currentArticleId, { title, summary, tags, content });
      closeModal('editArticleModal');
      showToast('已保存 ✓', 'success');
      // 重新渲染
      const updated = DataManager.getById(currentArticleId);
      if (updated) renderArticlePage(updated);
    });
  }

  // 添加段落
  const efbAddBlock = document.getElementById('efbAddBlock');
  const addBlockModal = document.getElementById('addBlockModal');
  const closeAddBlockBtn = document.getElementById('closeAddBlock');
  const cancelAddBlockBtn = document.getElementById('cancelAddBlock');
  const confirmAddBlockBtn = document.getElementById('confirmAddBlock');

  if (efbAddBlock) {
    efbAddBlock.addEventListener('click', () => {
      document.getElementById('blockContent').value = '';
      openModal('addBlockModal');
    });
  }
  if (closeAddBlockBtn) closeAddBlockBtn.addEventListener('click', () => closeModal('addBlockModal'));
  if (cancelAddBlockBtn) cancelAddBlockBtn.addEventListener('click', () => closeModal('addBlockModal'));
  if (addBlockModal) addBlockModal.addEventListener('click', e => { if(e.target===addBlockModal) closeModal('addBlockModal'); });

  if (confirmAddBlockBtn) {
    confirmAddBlockBtn.addEventListener('click', () => {
      const blockMd = document.getElementById('blockContent').value.trim();
      if (!blockMd) { showToast('请填写段落内容', 'error'); return; }
      const newContent = (currentArticle.content || '') + '\n\n' + blockMd;
      DataManager.update(currentArticleId, { content: newContent });
      closeModal('addBlockModal');
      showToast('段落已添加 ✓', 'success');
      const updated = DataManager.getById(currentArticleId);
      if (updated) renderArticlePage(updated);
    });
  }

  // 删除文章
  const efbDelete = document.getElementById('efbDelete');
  if (efbDelete) {
    efbDelete.addEventListener('click', () => {
      if (confirm('确定删除这篇文章？此操作无法撤销。')) {
        DataManager.delete(currentArticleId);
        showToast('文章已删除', 'info');
        setTimeout(() => location.href = 'index.html', 800);
      }
    });
  }
}

// ── 初始化 ──
document.addEventListener('DOMContentLoaded', () => {
  currentArticleId = getArticleIdFromUrl();
  if (!currentArticleId) {
    renderNotFound();
    return;
  }
  const article = DataManager.getById(currentArticleId);
  if (article) {
    renderArticlePage(article);
  } else {
    renderNotFound();
  }
  initEditFunctions();
});
