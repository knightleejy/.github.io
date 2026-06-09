// about.js — 关于页逻辑

const PROFILE_KEY = 'kb_profile';
const SETTINGS_KEY = 'kb_site_settings';

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) return JSON.parse(raw);
  } catch(e) {}
  return {
    name: 'KnowledgeBase',
    avatar: 'K',
    bio: '这是一个用于沉淀技术方案、调研报告与使用心得的知识库。\n记录思考，持续成长。',
    aboutContent: null
  };
}

function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

// ── 网站设置（标签展示数量等） ──
function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch(e) {}
  return {
    homeTagLimit: 12,       // 首页标签栏最多显示数量
    tagsCloudLimit: 30,     // 标签云最多显示数量
    homeArticleLimit: 6,    // 首页文章最多显示数量
    articlesPerPage: 12     // 文章列表每页数量
  };
}

function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

// 导出给其他模块使用
window.SiteSettings = { load: loadSettings, save: saveSettings };

function renderProfile() {
  const profile = loadProfile();
  const nameEl = document.getElementById('aboutName');
  const avatarEl = document.getElementById('aboutAvatar');
  const bioEl = document.getElementById('aboutBio');
  if (nameEl) nameEl.textContent = profile.name;
  if (avatarEl) avatarEl.textContent = profile.avatar;
  if (bioEl) bioEl.textContent = profile.bio;

  // 关于本站内容
  if (profile.aboutContent) {
    const contentEl = document.getElementById('aboutContent');
    if (contentEl) contentEl.innerHTML = MarkdownRenderer.render(profile.aboutContent);
  }
}

function renderStats() {
  const articles = DataManager.getArticles();
  const tags = DataManager.getAllTags();
  const totalWords = articles.reduce((sum, a) => sum + (a.content || '').length, 0);

  const statArticles = document.getElementById('statArticles');
  const statTags = document.getElementById('statTags');
  const statWords = document.getElementById('statWords');

  if (statArticles) animateCount(statArticles, articles.length);
  if (statTags) animateCount(statTags, tags.length);
  if (statWords) animateCount(statWords, Math.round(totalWords / 100) * 100);
}

function renderSkillGrid() {
  const tags = DataManager.getAllTags();
  const grid = document.getElementById('skillGrid');
  if (!grid) return;
  grid.innerHTML = tags.map(t => `
    <a class="skill-item" href="tags.html?tag=${encodeURIComponent(t.name)}">
      ${t.name}
      <span style="display:block;font-size:11px;color:var(--c-text3);margin-top:3px">${t.count} 篇</span>
    </a>
  `).join('');
}

function onEditModeChange(isEdit) {
  const actions = document.getElementById('editSidebarActions');
  if (actions) actions.style.display = isEdit ? 'block' : 'none';
  // 显示/隐藏网站设置按钮
  const settingsBtn = document.getElementById('openSiteSettings');
  if (settingsBtn) settingsBtn.style.display = isEdit ? 'inline-flex' : 'none';
}

// ── 网站设置弹窗 ──
function injectSiteSettingsModal() {
  if (document.getElementById('siteSettingsModal')) return;
  const settings = loadSettings();
  document.body.insertAdjacentHTML('beforeend', `
  <div class="modal-overlay" id="siteSettingsModal">
    <div class="modal-box" style="max-width:480px">
      <div class="modal-header">
        <h3>⚙️ 网站展示设置</h3>
        <p class="modal-sub">调整各页面内容展示数量</p>
      </div>
      <div class="modal-body">
        <div class="settings-grid">
          <div class="setting-item">
            <label class="form-label">首页标签栏最多显示数量</label>
            <div class="setting-control">
              <input type="number" id="set_homeTagLimit" class="form-input" min="1" max="50" value="${settings.homeTagLimit}">
              <span class="setting-unit">个</span>
            </div>
          </div>
          <div class="setting-item">
            <label class="form-label">标签云最多显示数量</label>
            <div class="setting-control">
              <input type="number" id="set_tagsCloudLimit" class="form-input" min="1" max="100" value="${settings.tagsCloudLimit}">
              <span class="setting-unit">个</span>
            </div>
          </div>
          <div class="setting-item">
            <label class="form-label">首页文章最多显示数量</label>
            <div class="setting-control">
              <input type="number" id="set_homeArticleLimit" class="form-input" min="1" max="50" value="${settings.homeArticleLimit}">
              <span class="setting-unit">篇</span>
            </div>
          </div>
          <div class="setting-item">
            <label class="form-label">文章列表每页显示数量</label>
            <div class="setting-control">
              <input type="number" id="set_articlesPerPage" class="form-input" min="1" max="100" value="${settings.articlesPerPage}">
              <span class="setting-unit">篇</span>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn-ghost" onclick="closeModal('siteSettingsModal')">取消</button>
        <button class="btn-primary" id="saveSettingsBtn">保存设置</button>
      </div>
      <button class="modal-close" onclick="closeModal('siteSettingsModal')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  </div>`);

  document.getElementById('saveSettingsBtn').addEventListener('click', () => {
    const newSettings = {
      homeTagLimit: parseInt(document.getElementById('set_homeTagLimit').value) || 12,
      tagsCloudLimit: parseInt(document.getElementById('set_tagsCloudLimit').value) || 30,
      homeArticleLimit: parseInt(document.getElementById('set_homeArticleLimit').value) || 6,
      articlesPerPage: parseInt(document.getElementById('set_articlesPerPage').value) || 12
    };
    saveSettings(newSettings);
    closeModal('siteSettingsModal');
    showToast('✅ 设置已保存，刷新页面后生效', 'success');
  });
}

function initProfileEdit() {
  const editBtn = document.getElementById('editSidebarBtn');
  const modal = document.getElementById('editProfileModal');
  const closeBtn = document.getElementById('closeProfileModal');
  const cancelBtn = document.getElementById('cancelProfileModal');
  const confirmBtn = document.getElementById('confirmProfileEdit');

  if (editBtn) {
    editBtn.addEventListener('click', () => {
      if (!AuthManager.isLoggedIn()) {
        showToast('⚠️ 请先登录管理员账号', 'warning');
        return;
      }
      const profile = loadProfile();
      document.getElementById('profileName').value = profile.name;
      document.getElementById('profileAvatar').value = profile.avatar;
      document.getElementById('profileBio').value = profile.bio;
      document.getElementById('profileAboutContent').value = profile.aboutContent || '';
      openModal('editProfileModal');
    });
  }

  if (closeBtn) closeBtn.addEventListener('click', () => closeModal('editProfileModal'));
  if (cancelBtn) cancelBtn.addEventListener('click', () => closeModal('editProfileModal'));
  if (modal) modal.addEventListener('click', e => { if(e.target===modal) closeModal('editProfileModal'); });

  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      const profile = {
        name: document.getElementById('profileName').value.trim() || 'KnowledgeBase',
        avatar: document.getElementById('profileAvatar').value.trim() || 'K',
        bio: document.getElementById('profileBio').value.trim(),
        aboutContent: document.getElementById('profileAboutContent').value.trim() || null
      };
      saveProfile(profile);
      closeModal('editProfileModal');
      showToast('个人信息已保存 ✓', 'success');
      renderProfile();
    });
  }

  // 注入网站设置按钮（编辑模式才显示）
  const editActions = document.getElementById('editSidebarActions');
  if (editActions && !document.getElementById('openSiteSettings')) {
    const settingsBtn = document.createElement('button');
    settingsBtn.id = 'openSiteSettings';
    settingsBtn.className = 'btn-ghost';
    settingsBtn.style.cssText = 'display:none;margin-top:8px;width:100%;font-size:13px;';
    settingsBtn.textContent = '⚙️ 展示数量设置';
    settingsBtn.addEventListener('click', () => {
      injectSiteSettingsModal();
      openModal('siteSettingsModal');
    });
    editActions.appendChild(settingsBtn);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderProfile();
  renderStats();
  renderSkillGrid();
  initProfileEdit();

  // 触发动画
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll('.fade-up, .fade-in').forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), i * 80);
    });
  }));
});
