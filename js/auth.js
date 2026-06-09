// auth.js — 管理员认证系统
// 默认账号: admin / kb2026 （可在设置中修改）

const AuthManager = {
  STORAGE_KEY: 'kb_admin_session',
  CREDS_KEY: 'kb_admin_creds',
  SESSION_DURATION: 8 * 60 * 60 * 1000, // 8小时

  // 获取凭据（支持修改密码）
  getCredentials() {
    try {
      const raw = localStorage.getItem(this.CREDS_KEY);
      if (raw) return JSON.parse(raw);
    } catch(e) {}
    return { username: 'admin', password: 'kb2026' };
  },

  saveCredentials(username, password) {
    localStorage.setItem(this.CREDS_KEY, JSON.stringify({ username, password }));
  },

  // 登录
  login(username, password) {
    const creds = this.getCredentials();
    if (username === creds.username && password === creds.password) {
      const session = {
        loggedIn: true,
        username,
        loginTime: Date.now(),
        expiry: Date.now() + this.SESSION_DURATION
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(session));
      return { success: true };
    }
    return { success: false, error: '用户名或密码错误' };
  },

  // 登出
  logout() {
    localStorage.removeItem(this.STORAGE_KEY);
    // 关闭编辑模式
    if (typeof disableEditMode === 'function') disableEditMode();
  },

  // 检查是否已登录（含过期检查）
  isLoggedIn() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return false;
      const session = JSON.parse(raw);
      if (!session.loggedIn) return false;
      if (Date.now() > session.expiry) {
        this.logout();
        return false;
      }
      return true;
    } catch(e) {
      return false;
    }
  },

  // 获取当前用户名
  getCurrentUser() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw).username;
    } catch(e) { return null; }
  }
};

// ── 登录弹窗 HTML（动态注入）──
function injectLoginModal() {
  if (document.getElementById('loginModal')) return;
  const html = `
  <div class="modal-overlay" id="loginModal">
    <div class="modal-box login-modal-box">
      <div class="login-header">
        <div class="login-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>
        <h2 class="login-title">管理员登录</h2>
        <p class="login-sub">登录后可编辑所有内容</p>
      </div>
      <div class="login-body">
        <div class="form-group">
          <label class="form-label">用户名</label>
          <input type="text" id="loginUsername" class="form-input" placeholder="admin" autocomplete="username">
        </div>
        <div class="form-group">
          <label class="form-label">密码</label>
          <div class="input-with-eye">
            <input type="password" id="loginPassword" class="form-input" placeholder="••••••••" autocomplete="current-password">
            <button class="eye-btn" id="loginEyeBtn" tabindex="-1">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </div>
        </div>
        <div class="login-error" id="loginError"></div>
        <button class="btn-primary login-submit" id="loginSubmit">登 录</button>
        <p class="login-hint">默认账号 admin / kb2026</p>
      </div>
      <button class="modal-close" id="loginClose">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);

  // 事件绑定
  const modal = document.getElementById('loginModal');
  const closeBtn = document.getElementById('loginClose');
  const submitBtn = document.getElementById('loginSubmit');
  const errEl = document.getElementById('loginError');
  const eyeBtn = document.getElementById('loginEyeBtn');
  const pwdInput = document.getElementById('loginPassword');
  const userInput = document.getElementById('loginUsername');

  const closeModal = () => {
    modal.classList.remove('active');
    if (errEl) errEl.textContent = '';
  };

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  eyeBtn.addEventListener('click', () => {
    const isText = pwdInput.type === 'text';
    pwdInput.type = isText ? 'password' : 'text';
    eyeBtn.style.opacity = isText ? '0.5' : '1';
  });

  const doLogin = () => {
    const u = userInput.value.trim();
    const p = pwdInput.value;
    if (!u || !p) { errEl.textContent = '请填写用户名和密码'; return; }
    submitBtn.disabled = true;
    submitBtn.textContent = '验证中...';
    setTimeout(() => {
      const result = AuthManager.login(u, p);
      submitBtn.disabled = false;
      submitBtn.textContent = '登 录';
      if (result.success) {
        closeModal();
        updateAuthUI();
        showToast('✅ 已登录，编辑模式已解锁', 'success');
        if (typeof onAuthChange === 'function') onAuthChange(true);
      } else {
        errEl.textContent = result.error;
        pwdInput.value = '';
        pwdInput.focus();
      }
    }, 300);
  };

  submitBtn.addEventListener('click', doLogin);
  [userInput, pwdInput].forEach(el => {
    el.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  });
}

// ── 更新导航栏认证UI ──
function updateAuthUI() {
  const loggedIn = AuthManager.isLoggedIn();
  const adminBtn = document.getElementById('adminBtn');
  const editModeBtn = document.getElementById('editModeBtn');

  if (adminBtn) {
    if (loggedIn) {
      adminBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        <span class="admin-name">${AuthManager.getCurrentUser()}</span>
        <svg class="admin-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>`;
      adminBtn.classList.add('logged-in');
      adminBtn.title = '已登录 · 点击管理账号';
    } else {
      adminBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        <span>管理员</span>`;
      adminBtn.classList.remove('logged-in');
      adminBtn.title = '管理员登录';
    }
  }

  // 编辑按钮：未登录则禁用
  if (editModeBtn) {
    editModeBtn.disabled = !loggedIn;
    editModeBtn.title = loggedIn ? '编辑模式' : '请先登录才能编辑';
    editModeBtn.style.opacity = loggedIn ? '1' : '0.4';
    if (!loggedIn) {
      // 关闭编辑模式
      document.body.classList.remove('edit-mode');
      const fabGroup = document.getElementById('fabGroup');
      if (fabGroup) fabGroup.style.display = 'none';
    }
  }
}

// ── 管理员下拉菜单（已登录状态） ──
function injectAdminDropdown() {
  if (document.getElementById('adminDropdown')) return;
  const html = `
  <div class="admin-dropdown" id="adminDropdown">
    <a class="admin-dd-item" id="ddEditMode">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
      开启编辑模式
    </a>
    <a class="admin-dd-item" id="ddChangePassword">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
      修改密码
    </a>
    <div class="admin-dd-divider"></div>
    <a class="admin-dd-item admin-dd-danger" id="ddLogout">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
      退出登录
    </a>
  </div>`;
  const adminBtn = document.getElementById('adminBtn');
  if (adminBtn) {
    adminBtn.parentElement.style.position = 'relative';
    adminBtn.insertAdjacentHTML('afterend', html);
  }

  const dropdown = document.getElementById('adminDropdown');

  document.getElementById('ddEditMode') && document.getElementById('ddEditMode').addEventListener('click', () => {
    dropdown.classList.remove('active');
    const editBtn = document.getElementById('editModeBtn');
    if (editBtn) editBtn.click();
  });

  document.getElementById('ddChangePassword') && document.getElementById('ddChangePassword').addEventListener('click', () => {
    dropdown.classList.remove('active');
    openChangePwdModal();
  });

  document.getElementById('ddLogout') && document.getElementById('ddLogout').addEventListener('click', () => {
    dropdown.classList.remove('active');
    AuthManager.logout();
    updateAuthUI();
    showToast('已退出登录', 'info');
    // 关闭编辑模式
    const editBtn = document.getElementById('editModeBtn');
    if (editBtn && editBtn.classList.contains('active')) editBtn.click();
  });

  document.addEventListener('click', e => {
    const adminBtn = document.getElementById('adminBtn');
    if (!adminBtn || !adminBtn.contains(e.target)) {
      dropdown.classList.remove('active');
    }
  });
}

// ── 修改密码弹窗 ──
function openChangePwdModal() {
  const existId = 'changePwdModal';
  let modal = document.getElementById(existId);
  if (!modal) {
    document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay" id="${existId}">
      <div class="modal-box" style="max-width:400px">
        <div class="modal-header"><h3>修改密码</h3></div>
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">新用户名</label>
            <input type="text" id="newUsername" class="form-input" placeholder="留空则不修改">
          </div>
          <div class="form-group">
            <label class="form-label">新密码</label>
            <input type="password" id="newPassword" class="form-input" placeholder="至少6位">
          </div>
          <div class="form-group">
            <label class="form-label">确认新密码</label>
            <input type="password" id="confirmPassword" class="form-input" placeholder="再次输入新密码">
          </div>
          <div class="login-error" id="pwdError"></div>
        </div>
        <div class="modal-footer">
          <button class="btn-ghost" onclick="closeModal('${existId}')">取消</button>
          <button class="btn-primary" id="savePwdBtn">保存修改</button>
        </div>
        <button class="modal-close" onclick="closeModal('${existId}')">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    </div>`);
    modal = document.getElementById(existId);
    document.getElementById('savePwdBtn').addEventListener('click', () => {
      const newU = document.getElementById('newUsername').value.trim();
      const newP = document.getElementById('newPassword').value;
      const confP = document.getElementById('confirmPassword').value;
      const errEl = document.getElementById('pwdError');
      if (newP && newP.length < 6) { errEl.textContent = '密码至少6位'; return; }
      if (newP !== confP) { errEl.textContent = '两次密码不一致'; return; }
      const cur = AuthManager.getCredentials();
      AuthManager.saveCredentials(newU || cur.username, newP || cur.password);
      closeModal(existId);
      showToast('✅ 密码已更新', 'success');
    });
  }
  modal.classList.add('active');
}

// ── 初始化认证模块 ──
function initAuth() {
  // 在导航中注入管理员按钮
  const navActions = document.querySelector('.nav-actions');
  if (navActions && !document.getElementById('adminBtn')) {
    const btn = document.createElement('button');
    btn.id = 'adminBtn';
    btn.className = 'btn-admin';
    btn.title = '管理员登录';
    btn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
      <span>管理员</span>`;
    // 插入在搜索按钮之后、编辑按钮之前
    const editBtn = document.getElementById('editModeBtn');
    if (editBtn) navActions.insertBefore(btn, editBtn);
    else navActions.prepend(btn);
  }

  injectLoginModal();
  injectAdminDropdown();
  updateAuthUI();

  // 绑定管理员按钮点击
  const adminBtn = document.getElementById('adminBtn');
  if (adminBtn) {
    adminBtn.addEventListener('click', () => {
      if (AuthManager.isLoggedIn()) {
        const dropdown = document.getElementById('adminDropdown');
        if (dropdown) dropdown.classList.toggle('active');
      } else {
        const modal = document.getElementById('loginModal');
        if (modal) {
          modal.classList.add('active');
          setTimeout(() => {
            const uInput = document.getElementById('loginUsername');
            if (uInput) uInput.focus();
          }, 100);
        }
      }
    });
  }

  // 编辑模式按钮：未登录时拦截
  const editModeBtn = document.getElementById('editModeBtn');
  if (editModeBtn) {
    editModeBtn.addEventListener('click', e => {
      if (!AuthManager.isLoggedIn()) {
        e.stopImmediatePropagation();
        showToast('⚠️ 请先登录管理员账号', 'warning');
        const modal = document.getElementById('loginModal');
        if (modal) modal.classList.add('active');
      }
    }, true); // capture 优先级
  }
}
