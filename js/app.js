// app.js — 全局工具函数、导航、搜索、编辑模式

// ── Markdown 渲染（轻量内置实现）──
const MarkdownRenderer = {
  render(md) {
    if (!md) return '';
    let html = md
      // 代码块
      .replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) =>
        `<pre><code class="language-${lang}">${this.escape(code.trim())}</code></pre>`)
      // 行内代码
      .replace(/`([^`\n]+)`/g, (_, c) => `<code>${this.escape(c)}</code>`)
      // 标题
      .replace(/^#### (.+)$/gm, '<h4>$1</h4>')
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^# (.+)$/gm, '<h1>$1</h1>')
      // 分割线
      .replace(/^---+$/gm, '<hr>')
      // 引用
      .replace(/^> (.+)$/gm, '<blockquote><p>$1</p></blockquote>')
      // 无序列表（处理嵌套）
      .replace(/^(\s*[-*+]) (.+)$/gm, (_, indent, content) =>
        `<li style="margin-left:${indent.length * 8}px">${content}</li>`)
      // 有序列表
      .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
      // 粗体
      .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
      // 斜体
      .replace(/_([^_\n]+)_/g, '<em>$1</em>')
      // 链接
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      // 表格
      .replace(/((?:^[|].*[|]\n)+)/gm, (table) => this.renderTable(table));

    // 将连续 li 包裹在 ul/ol 中
    html = html.replace(/(<li>[\s\S]+?<\/li>)(\n<li>[\s\S]+?<\/li>)*/g, match =>
      `<ul>${match}</ul>`);

    // 段落：非特殊元素的行
    const lines = html.split('\n');
    const result = [];
    let inBlock = false;
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.match(/^<(h[1-6]|ul|ol|li|pre|blockquote|table|hr|div)/)) {
        inBlock = true;
        result.push(trimmed);
      } else if (trimmed.match(/^<\/(ul|ol|pre|blockquote|table)/)) {
        inBlock = false;
        result.push(trimmed);
      } else if (trimmed === '') {
        inBlock = false;
        result.push('');
      } else if (!inBlock && trimmed) {
        result.push(`<p>${trimmed}</p>`);
      } else {
        result.push(trimmed);
      }
    }
    return result.join('\n');
  },

  renderTable(tableStr) {
    const rows = tableStr.trim().split('\n').filter(r => r.trim());
    if (rows.length < 2) return tableStr;
    let html = '<table>';
    rows.forEach((row, i) => {
      if (i === 1 && row.replace(/[|\s-]/g, '') === '') return; // 跳过分割行
      const cells = row.split('|').filter((_, ci) => ci > 0 && ci < row.split('|').length - 1);
      const tag = i === 0 ? 'th' : 'td';
      html += '<tr>' + cells.map(c => `<${tag}>${c.trim()}</${tag}>`).join('') + '</tr>';
    });
    html += '</table>';
    return html;
  },

  escape(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
};

// ── Toast 通知 ──
function showToast(msg, type = 'info') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => t.classList.add('show'));
  });
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 300);
  }, 2600);
}

// ── 导航高亮 ──
function initNavHighlight() {
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    link.classList.toggle('active', href === path);
  });
}

// ── 导航滚动效果 ──
function initNavScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ── 汉堡菜单 ──
function initHamburger() {
  const btn = document.getElementById('hamburger');
  const links = document.getElementById('navLinks');
  if (!btn || !links) return;
  btn.addEventListener('click', () => {
    links.classList.toggle('open');
  });
  document.addEventListener('click', e => {
    if (!btn.contains(e.target) && !links.contains(e.target)) {
      links.classList.remove('open');
    }
  });
}

// ── 搜索 ──
function initSearch() {
  const btn = document.getElementById('searchBtn');
  const overlay = document.getElementById('searchOverlay');
  const closeBtn = document.getElementById('searchClose');
  const input = document.getElementById('searchInput');
  const results = document.getElementById('searchResults');
  if (!btn || !overlay) return;

  const open = () => {
    overlay.classList.add('active');
    setTimeout(() => input && input.focus(), 100);
  };
  const close = () => { overlay.classList.remove('active'); if(input) input.value = ''; if(results) results.innerHTML = ''; };

  btn.addEventListener('click', open);
  closeBtn && closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'k' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); open(); }
    if (e.key === 'Escape') close();
  });

  if (input && results) {
    let debounce;
    input.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        const q = input.value.trim();
        if (!q) { results.innerHTML = ''; return; }
        const found = DataManager.search(q);
        if (!found.length) {
          results.innerHTML = '<div class="search-empty">未找到相关文章</div>';
          return;
        }
        results.innerHTML = found.slice(0, 8).map(a => `
          <div class="search-result-item" data-id="${a.id}">
            <div class="sri-title">${a.title}</div>
            <div class="sri-tags">${(a.tags||[]).join(' · ')}</div>
          </div>
        `).join('');
        results.querySelectorAll('.search-result-item').forEach(el => {
          el.addEventListener('click', () => {
            location.href = `article.html?id=${el.dataset.id}`;
            close();
          });
        });
      }, 200);
    });
  }
}

// ── 编辑模式 ──
let editMode = false;
function initEditMode() {
  const btn = document.getElementById('editModeBtn');
  const fabGroup = document.getElementById('fabGroup');
  if (!btn) return;

  const toggle = () => {
    editMode = !editMode;
    btn.classList.toggle('active', editMode);
    document.body.classList.toggle('edit-mode', editMode);
    if (fabGroup) fabGroup.style.display = editMode ? 'flex' : 'none';
    showToast(editMode ? '✏️ 编辑模式已开启' : '编辑模式已关闭', editMode ? 'info' : 'info');
    // 触发各页面的编辑模式回调
    if (typeof onEditModeChange === 'function') onEditModeChange(editMode);
  };
  btn.addEventListener('click', toggle);
}

// ── Intersection Observer 渐入 ──
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        // 卡片网格 stagger
        const isCard = el.closest('.articles-grid');
        if (isCard) {
          const cards = Array.from(el.closest('.articles-grid').querySelectorAll('.article-card'));
          const idx = cards.indexOf(el);
          setTimeout(() => el.classList.add('visible'), idx * 60);
        } else {
          el.classList.add('visible');
        }
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.fade-up, .fade-in, .slide-left, .articles-grid .article-card').forEach(el => {
    observer.observe(el);
  });
}

// ── 阅读进度条 ──
function initReadProgress() {
  const bar = document.querySelector('.toc-progress-bar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? (window.scrollY / docH * 100) : 0;
    bar.style.height = pct + '%';
  }, { passive: true });
}

// ── 数字计数动画 ──
function animateCount(el, target, duration = 1000) {
  const start = performance.now();
  const update = (time) => {
    const elapsed = time - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased);
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

// ── 模态框工具 ──
function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('active');
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('active');
}

// ── 格式化日期 ──
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
}

// ── 初始化 ──
document.addEventListener('DOMContentLoaded', () => {
  initNavHighlight();
  initNavScroll();
  initHamburger();
  initSearch();
  initEditMode();
  // 认证系统（auth.js 依赖，auth.js 后加载时会自动调用）
  if (typeof initAuth === 'function') initAuth();
  // 延迟一帧后初始化动画，确保 DOM 已渲染
  requestAnimationFrame(() => requestAnimationFrame(() => initScrollAnimations()));
  initReadProgress();
});
