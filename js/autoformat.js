// autoformat.js — 智能自动排版引擎
// 将纯文本/Markdown文章自动解析为模块化卡片布局

const AutoFormatter = {

  // ── 主入口：解析文章内容，生成结构化模块 ──
  parse(rawContent, title = '') {
    const lines = rawContent.split('\n');
    const modules = [];
    let buffer = [];
    let currentType = null;

    const flush = () => {
      if (buffer.length === 0) return;
      const text = buffer.join('\n').trim();
      if (!text) { buffer = []; return; }
      const mod = this.classifyBlock(text, currentType);
      if (mod) modules.push(mod);
      buffer = [];
      currentType = null;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      // 代码块
      if (trimmed.startsWith('```')) {
        flush();
        const codeLines = [line];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        codeLines.push(lines[i] || '```');
        modules.push({ type: 'code', raw: codeLines.join('\n') });
        continue;
      }

      // 表格
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        flush();
        const tableLines = [line];
        while (i + 1 < lines.length) {
          const next = lines[i + 1].trim();
          if (next.startsWith('|')) { i++; tableLines.push(lines[i]); }
          else break;
        }
        modules.push({ type: 'table', raw: tableLines.join('\n') });
        continue;
      }

      // 标题 h1/h2/h3/h4
      if (/^#{1,4} /.test(trimmed)) {
        flush();
        const level = trimmed.match(/^(#+)/)[1].length;
        const text = trimmed.replace(/^#+\s+/, '');
        if (level === 1) modules.push({ type: 'h1', text });
        else if (level === 2) modules.push({ type: 'h2', text });
        else modules.push({ type: 'heading', level, text });
        continue;
      }

      // 空行 → 段落分隔
      if (trimmed === '') {
        flush();
        continue;
      }

      buffer.push(line);
    }
    flush();

    return this.postProcess(modules, title);
  },

  // ── 对块进行类型分类 ──
  classifyBlock(text, hint) {
    const lines = text.split('\n').filter(l => l.trim());

    // 统计类数字（含%）→ 数据摘要卡
    const statPattern = /(\d+[\d,.]*%?)\s*([^\n]{2,20})/;
    if (this.isStatBlock(lines)) {
      return { type: 'stats', lines };
    }

    // 引用块
    if (lines.every(l => l.trim().startsWith('>'))) {
      return { type: 'quote', text: lines.map(l => l.replace(/^>\s*/, '')).join('\n') };
    }

    // 列表（大量 - 或数字）
    const listCount = lines.filter(l => /^[-*+\d]\s/.test(l.trim())).length;
    if (listCount >= 2 && listCount / lines.length > 0.6) {
      return { type: 'list', lines };
    }

    // 步骤（数字列表 1. 2. 3.）
    const stepCount = lines.filter(l => /^\d+\.\s/.test(l.trim())).length;
    if (stepCount >= 2) {
      return { type: 'steps', lines };
    }

    // 对比段（含 vs / 对比 / compare）
    if (/vs\.?|对比|比较|compare/i.test(text) && lines.length <= 8) {
      return { type: 'compare', text };
    }

    // 心得/总结段
    if (/心得|总结|结论|建议|感受|体会|经验/i.test(text.slice(0, 40))) {
      return { type: 'insight', text };
    }

    // 普通段落
    return { type: 'paragraph', text };
  },

  // ── 判断是否数据摘要块 ──
  isStatBlock(lines) {
    const hasNum = l => /\d+/.test(l);
    const short = lines.every(l => l.length < 60);
    const allNum = lines.filter(hasNum).length;
    return short && allNum >= 2 && lines.length <= 8;
  },

  // ── 后处理：合并相邻同类型、生成高亮卡片 ──
  postProcess(modules, title) {
    const result = [];
    let i = 0;

    while (i < modules.length) {
      const m = modules[i];

      // 连续小段落合并
      if (m.type === 'paragraph') {
        const group = [m];
        while (i + 1 < modules.length && modules[i + 1].type === 'paragraph') {
          i++;
          group.push(modules[i]);
        }
        if (group.length > 1) {
          result.push({ type: 'paragraphs', items: group });
        } else {
          result.push(m);
        }
        i++;
        continue;
      }

      // 连续列表项合并
      if (m.type === 'list' || m.type === 'steps') {
        result.push(m);
        i++;
        continue;
      }

      result.push(m);
      i++;
    }

    // 智能提取摘要（第一个 paragraph 如果在首部）
    let summary = '';
    const firstPara = result.find(m => m.type === 'paragraph' || m.type === 'paragraphs');
    if (firstPara && result.indexOf(firstPara) <= 2) {
      summary = firstPara.type === 'paragraph' ? firstPara.text : firstPara.items[0].text;
    }

    return { modules: result, summary: summary.slice(0, 200) };
  },

  // ── 渲染为 HTML（自动布局） ──
  render(parsed, options = {}) {
    const { modules } = parsed;
    const parts = [];
    let i = 0;

    while (i < modules.length) {
      const m = modules[i];
      const html = this.renderModule(m, modules, i);
      if (html) parts.push(html);
      i++;
    }

    return `<div class="af-content">${parts.join('\n')}</div>`;
  },

  renderModule(m, allMods, idx) {
    switch (m.type) {
      case 'h1': return `<h1 class="af-h1">${this.escape(m.text)}</h1>`;
      case 'h2': return `<div class="af-section-title"><span>${this.escape(m.text)}</span></div>`;
      case 'heading': return `<h${m.level} class="af-heading af-h${m.level}">${this.escape(m.text)}</h${m.level}>`;

      case 'paragraph':
        return `<p class="af-p">${this.inlineRender(m.text)}</p>`;

      case 'paragraphs':
        return `<div class="af-p-group">${m.items.map(p => `<p class="af-p">${this.inlineRender(p.text)}</p>`).join('')}</div>`;

      case 'quote':
        return `<blockquote class="af-quote"><div class="af-quote-icon">❝</div><p>${this.inlineRender(m.text)}</p></blockquote>`;

      case 'list':
        return `<ul class="af-list">${m.lines.map(l => {
          const content = l.trim().replace(/^[-*+]\s*/, '');
          return `<li class="af-list-item"><span class="af-list-dot"></span><span>${this.inlineRender(content)}</span></li>`;
        }).join('')}</ul>`;

      case 'steps':
        return `<div class="af-steps">${m.lines.map((l, n) => {
          const content = l.trim().replace(/^\d+\.\s*/, '');
          return `<div class="af-step"><div class="af-step-num">${n + 1}</div><div class="af-step-body">${this.inlineRender(content)}</div></div>`;
        }).join('')}</div>`;

      case 'stats':
        return this.renderStats(m.lines);

      case 'compare':
        return `<div class="af-compare-card"><div class="af-compare-content">${this.inlineRender(m.text)}</div></div>`;

      case 'insight':
        return `<div class="af-insight-card"><div class="af-insight-icon">💡</div><div class="af-insight-body">${this.inlineRender(m.text)}</div></div>`;

      case 'table':
        return `<div class="af-table-wrap">${this.renderTable(m.raw)}</div>`;

      case 'code':
        return this.renderCode(m.raw);

      default:
        return '';
    }
  },

  renderStats(lines) {
    // 从每行提取数字和说明，生成数据卡片网格
    const items = lines.map(line => {
      const m = line.match(/([0-9,.\-+%]+)\s*(.*)/);
      if (m) return { value: m[1], label: m[2].replace(/[：:]/g, '').trim() };
      return { value: '', label: line.trim() };
    }).filter(it => it.label || it.value);

    const cols = items.length <= 3 ? items.length : Math.min(4, items.length);
    return `<div class="af-stats-grid" style="--cols:${cols}">
      ${items.map(it => `
        <div class="af-stat-card">
          <div class="af-stat-value">${this.escape(it.value)}</div>
          <div class="af-stat-label">${this.escape(it.label)}</div>
        </div>`).join('')}
    </div>`;
  },

  renderTable(raw) {
    const rows = raw.trim().split('\n').filter(r => r.trim());
    if (rows.length < 2) return `<p>${raw}</p>`;
    let html = '<table class="af-table"><thead>';
    let inBody = false;
    rows.forEach((row, i) => {
      if (i === 1 && /^[|\s:-]+$/.test(row)) return; // separator
      const cells = row.split('|').filter((_, ci, arr) => ci > 0 && ci < arr.length - 1);
      if (i === 0) {
        html += '<tr>' + cells.map(c => `<th>${this.inlineRender(c.trim())}</th>`).join('') + '</tr>';
        html += '</thead><tbody>';
        inBody = true;
      } else if (inBody) {
        html += '<tr>' + cells.map(c => `<td>${this.inlineRender(c.trim())}</td>`).join('') + '</tr>';
      }
    });
    html += '</tbody></table>';
    return html;
  },

  renderCode(raw) {
    const match = raw.match(/^```(\w*)\n([\s\S]*?)```$/);
    if (!match) return `<pre class="af-code"><code>${this.escape(raw)}</code></pre>`;
    const lang = match[1] || 'code';
    const code = match[2].trim();
    return `<div class="af-code-block">
      <div class="af-code-header"><span class="af-code-lang">${lang}</span><button class="af-copy-btn" onclick="afCopyCode(this)">复制</button></div>
      <pre class="af-code"><code>${this.escape(code)}</code></pre>
    </div>`;
  },

  // 行内渲染（粗体、斜体、代码、链接）
  inlineRender(text) {
    if (!text) return '';
    return text
      .replace(/`([^`]+)`/g, '<code class="af-inline-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/_([^_]+)_/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  },

  escape(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
};

// 代码复制功能
function afCopyCode(btn) {
  const code = btn.closest('.af-code-block').querySelector('code').textContent;
  navigator.clipboard.writeText(code).then(() => {
    btn.textContent = '已复制!';
    btn.style.color = '#3b6ef5';
    setTimeout(() => { btn.textContent = '复制'; btn.style.color = ''; }, 1800);
  });
}

// ── 上传文章弹窗 ──
function injectUploadModal() {
  if (document.getElementById('uploadModal')) return;
  const html = `
  <div class="modal-overlay" id="uploadModal">
    <div class="modal-box upload-modal-box">
      <div class="modal-header">
        <h3>📄 智能上传文章</h3>
        <p class="modal-sub">粘贴文章内容，自动解析排版</p>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">文章标题</label>
          <input type="text" id="uploadTitle" class="form-input" placeholder="输入标题（留空则自动提取）">
        </div>
        <div class="form-group">
          <label class="form-label">标签 <span style="color:var(--c-text3);font-size:12px">（用逗号分隔）</span></label>
          <input type="text" id="uploadTags" class="form-input" placeholder="如：技术, AI, 调研">
        </div>
        <div class="form-group">
          <label class="form-label">文章内容 <span style="color:var(--c-text3);font-size:12px">（支持 Markdown / 纯文本）</span></label>
          <textarea id="uploadContent" class="form-textarea upload-textarea" placeholder="在此粘贴文章全文内容..."></textarea>
        </div>
        <div class="upload-preview-area" id="uploadPreviewArea" style="display:none">
          <div class="upload-preview-header">
            <span>📋 自动排版预览</span>
            <button class="btn-ghost btn-sm" id="togglePreview">收起预览</button>
          </div>
          <div class="upload-preview-content" id="uploadPreviewContent"></div>
        </div>
        <div class="upload-actions">
          <button class="btn-ghost" id="previewBtn">👁 预览排版效果</button>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn-ghost" onclick="closeModal('uploadModal')">取消</button>
        <button class="btn-primary" id="uploadSubmit">✨ 智能发布</button>
      </div>
      <button class="modal-close" onclick="closeModal('uploadModal')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);

  const previewBtn = document.getElementById('previewBtn');
  const toggleBtn = document.getElementById('togglePreview');
  const uploadSubmit = document.getElementById('uploadSubmit');
  const previewArea = document.getElementById('uploadPreviewArea');
  const previewContent = document.getElementById('uploadPreviewContent');
  const contentInput = document.getElementById('uploadContent');

  const doPreview = () => {
    const raw = contentInput.value.trim();
    if (!raw) { showToast('请先输入文章内容', 'warning'); return; }
    const title = document.getElementById('uploadTitle').value.trim();
    const parsed = AutoFormatter.parse(raw, title);
    const html = AutoFormatter.render(parsed);
    previewContent.innerHTML = html;
    previewArea.style.display = 'block';
    previewArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast('📋 排版预览已生成', 'success');
  };

  previewBtn.addEventListener('click', doPreview);

  toggleBtn && toggleBtn.addEventListener('click', () => {
    const isHidden = previewContent.style.display === 'none';
    previewContent.style.display = isHidden ? '' : 'none';
    toggleBtn.textContent = isHidden ? '收起预览' : '展开预览';
  });

  uploadSubmit.addEventListener('click', () => {
    const raw = contentInput.value.trim();
    const titleInput = document.getElementById('uploadTitle').value.trim();
    const tagsInput = document.getElementById('uploadTags').value.trim();
    if (!raw) { showToast('请输入文章内容', 'warning'); return; }

    const parsed = AutoFormatter.parse(raw, titleInput);
    // 自动提取标题（从 h1 或首行）
    let title = titleInput;
    if (!title) {
      const h1 = parsed.modules.find(m => m.type === 'h1');
      if (h1) title = h1.text;
      else title = raw.split('\n')[0].replace(/^#+\s*/, '').slice(0, 40) || '未命名文章';
    }

    const tags = tagsInput ? tagsInput.split(/[,，]+/).map(t => t.trim()).filter(Boolean) : ['未分类'];
    const summary = parsed.summary || raw.slice(0, 120) + (raw.length > 120 ? '...' : '');

    // 生成自动排版内容（同时保留原始 Markdown）
    const renderedHtml = AutoFormatter.render(parsed);

    const newArticle = DataManager.add({
      title,
      summary,
      tags,
      content: raw,              // 保留原始 markdown
      autoFormatHtml: renderedHtml, // 存储自动排版结果
      useAutoFormat: true
    });

    closeModal('uploadModal');
    contentInput.value = '';
    document.getElementById('uploadTitle').value = '';
    document.getElementById('uploadTags').value = '';
    previewArea.style.display = 'none';

    showToast(`✅ 《${title}》已发布`, 'success');
    if (typeof onArticleAdded === 'function') onArticleAdded(newArticle);
    else setTimeout(() => location.reload(), 800);
  });
}

// ── 对外：打开上传弹窗 ──
function openUploadModal() {
  if (!AuthManager.isLoggedIn()) {
    showToast('⚠️ 请先登录管理员账号', 'warning');
    document.getElementById('loginModal') && document.getElementById('loginModal').classList.add('active');
    return;
  }
  injectUploadModal();
  document.getElementById('uploadModal').classList.add('active');
}
