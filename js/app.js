/**
 * 看懂 — 应用逻辑层
 * 路由、主题切换、交互控制
 */

function initApp() {
  // 主题初始化
  initTheme();

  // 路由初始化
  initRouter();

  // 滚动动画
  initScrollAnimations();

  // 主题切换按钮
  window.addEventListener('DOMContentLoaded', () => {
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', toggleTheme);
    }
  });
}

// ===== 主题系统 =====
function initTheme() {
  const saved = localStorage.getItem('kandong-theme');
  if (saved) {
    setTheme(saved);
  } else {
    // 检测系统偏好
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDark ? 'dark' : 'light');
  }

  // 监听系统主题变化
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    const current = localStorage.getItem('kandong-theme');
    if (!current || current === 'system') {
      setTheme(e.matches ? 'dark' : 'light');
    }
  });
}

function setTheme(theme) {
  const effectiveTheme = theme === 'system'
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : theme;

  document.documentElement.setAttribute('data-theme', effectiveTheme);
  localStorage.setItem('kandong-theme', theme);
  updateThemeIcon(effectiveTheme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  setTheme(next);
}

function updateThemeIcon(theme) {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  if (theme === 'dark') {
    btn.innerHTML = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>
    </svg>`;
  } else {
    btn.innerHTML = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>
    </svg>`;
  }
}

// ===== 路由系统 =====
function initRouter() {
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

function handleRoute() {
  const hash = window.location.hash || '#/';
  const app = document.getElementById('app');

  // 解析路由
  if (hash === '#/' || hash === '#' || hash === '') {
    renderHome(app);
  } else if (hash.startsWith('#/category/')) {
    const categoryId = hash.replace('#/category/', '');
    renderCategory(app, categoryId);
  } else if (hash.startsWith('#/article/')) {
    const articleId = hash.replace('#/article/', '');
    renderArticle(app, articleId);
  } else if (hash === '#/search') {
    renderSearch(app);
  } else if (hash === '#/videos') {
    renderVideoList(app);
  } else if (hash.startsWith('#/video/')) {
    const videoId = hash.replace('#/video/', '');
    renderVideoDetail(app, videoId);
  } else if (hash === '#/admin' || hash.startsWith('#/admin/')) {
    renderAdmin(app, hash);
  } else {
    renderHome(app);
  }

  // 滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigate(path) {
  window.location.hash = path;
}

// ===== 滚动动画 =====
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, index * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  // 持续监听新元素
  setInterval(() => {
    document.querySelectorAll('.fade-in-up:not(.visible)').forEach(el => {
      observer.observe(el);
    });
  }, 200);
}

// ===== 渲染：导航栏 =====
function renderNavbar(container, currentPath = '') {
  const nav = document.createElement('nav');
  nav.className = 'fixed top-0 left-0 right-0 z-50 glass-strong';
  nav.style.cssText = 'border-bottom: 1px solid var(--border-primary);';
  nav.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <!-- Logo -->
        <a href="#/" class="flex items-center gap-2 group cursor-pointer" onclick="navigate('#/')">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-300">
            <span class="text-white font-bold text-sm">看</span>
          </div>
          <span class="text-xl font-bold gradient-text hidden sm:block">看懂</span>
        </a>

        <!-- 搜索栏 -->
        <div class="flex-1 max-w-md mx-4 sm:mx-8">
          <div class="relative group">
            <input type="text" id="search-input"
              placeholder="搜索行业知识..."
              class="w-full px-4 py-2 pl-10 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 transition-all duration-300 text-sm"
              onkeydown="if(event.key==='Enter')doSearch(this.value)"
            />
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] group-focus-within:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
        </div>

        <!-- 右侧操作 -->
        <div class="flex items-center gap-1 sm:gap-3">
          <a href="#/admin" class="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors duration-200" title="管理后台">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
            <span>管理</span>
          </a>
          <a href="#/videos" class="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors duration-200" title="视频">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            <span>视频</span>
          </a>
          <button id="theme-toggle" class="p-2 rounded-xl hover:bg-[var(--bg-tertiary)] transition-colors duration-200 text-[var(--text-secondary)]" title="切换主题">
          </button>
          <a href="#/search" class="sm:hidden p-2 rounded-xl hover:bg-[var(--bg-tertiary)] transition-colors duration-200 text-[var(--text-secondary)]" title="搜索">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </a>
          <a href="#/videos" class="sm:hidden p-2 rounded-xl hover:bg-[var(--bg-tertiary)] transition-colors duration-200 text-[var(--text-secondary)]" title="视频">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </a>
          <a href="#/admin" class="sm:hidden p-2 rounded-xl hover:bg-[var(--bg-tertiary)] transition-colors duration-200 text-[var(--text-secondary)]" title="管理后台">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
          </a>
        </div>
      </div>
    </div>
  `;
  container.appendChild(nav);

  // 更新主题图标
  const currentTheme = document.documentElement.getAttribute('data-theme');
  updateThemeIcon(currentTheme);
}

// ===== 渲染：页脚 =====
function renderFooter(container) {
  const footer = document.createElement('footer');
  footer.className = 'mt-20 border-t border-[var(--border-primary)] bg-[var(--bg-secondary)]';
  footer.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
        <!-- 品牌 -->
        <div class="md:col-span-2">
          <div class="flex items-center gap-2 mb-4">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center">
              <span class="text-white font-bold text-sm">看</span>
            </div>
            <span class="text-xl font-bold gradient-text">看懂</span>
          </div>
          <p class="text-[var(--text-secondary)] text-sm leading-relaxed max-w-md">
            用最通俗的语言，解读最专业的知识。让每个行业都不再是"黑箱"，让每个人都能"看懂"。
          </p>
        </div>

        <!-- 热门分类 -->
        <div>
          <h4 class="font-semibold text-[var(--text-primary)] mb-3">热门分类</h4>
          <div class="space-y-2">
            ${CATEGORIES.slice(0, 4).map(c => `
              <a href="#/category/${c.id}" class="block text-sm text-[var(--text-secondary)] hover:text-indigo-500 transition-colors">${c.icon} ${c.name}</a>
            `).join('')}
          </div>
        </div>

        <!-- 更多分类 -->
        <div>
          <h4 class="font-semibold text-[var(--text-primary)] mb-3">更多分类</h4>
          <div class="space-y-2">
            ${CATEGORIES.slice(4).map(c => `
              <a href="#/category/${c.id}" class="block text-sm text-[var(--text-secondary)] hover:text-indigo-500 transition-colors">${c.icon} ${c.name}</a>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="mt-8 pt-8 border-t border-[var(--border-primary)] flex flex-col sm:flex-row items-center justify-between gap-4">
        <p class="text-sm text-[var(--text-tertiary)]">© 2026 看懂 — 让专业知识不再有门槛</p>
        <div class="flex items-center gap-4 text-sm text-[var(--text-tertiary)]">
          <span>用 ❤️ 和 ☕ 构建</span>
        </div>
      </div>
    </div>
  `;
  container.appendChild(footer);
}

// ===== 渲染：首页 =====
function renderHome(container) {
  container.innerHTML = '';
  renderNavbar(container);

  const main = document.createElement('main');
  main.className = 'pt-20 page-transition';
  main.style.position = 'relative';
  main.style.zIndex = '1';

  // Hero Section
  main.innerHTML = `
    <!-- 背景网格 -->
    <div class="bg-mesh"></div>

    <!-- Hero -->
    <section class="relative py-16 sm:py-24 overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
        <div class="fade-in-up">
          <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 text-sm text-indigo-600 dark:text-indigo-400 mb-6">
            <span class="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
            跨行业知识科普平台
          </div>
          <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
            <span class="text-[var(--text-primary)]">让专业不再</span>
            <span class="gradient-text">难懂</span>
          </h1>
          <p class="text-lg sm:text-xl text-[var(--text-secondary)] max-w-2xl mx-auto mb-8 leading-relaxed">
            金融、科技、医疗、法律……每个行业都有自己的"黑话"。<br class="hidden sm:block"/>
            我们用最通俗的语言，帮你<strong class="text-[var(--text-primary)]">看懂</strong>每个行业的核心知识。
          </p>
          <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
            <div class="relative group">
              <div class="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
              <button onclick="document.getElementById('categories-section').scrollIntoView({behavior:'smooth'})"
                class="relative px-8 py-3.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                开始探索
              </button>
            </div>
            <div class="flex items-center gap-6 text-sm text-[var(--text-tertiary)]">
              <span class="flex items-center gap-1.5">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
                ${CATEGORIES.length} 大行业
              </span>
              <span class="flex items-center gap-1.5">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                ${ARTICLES.length}+ 篇解读
              </span>
              <span class="flex items-center gap-1.5">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                ${VIDEOS.length}+ 期视频
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 行业分类 -->
    <section id="categories-section" class="py-12 sm:py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12 fade-in-up">
          <h2 class="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-3">探索行业知识</h2>
          <p class="text-[var(--text-secondary)]">选择你感兴趣的领域，开始你的「看懂」之旅</p>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          ${CATEGORIES.map((cat, i) => `
            <a href="#/category/${cat.id}"
              class="fade-in-up group magnetic-hover rounded-2xl overflow-hidden bg-gradient-to-br ${cat.bgGradient} border border-[var(--border-primary)] p-5 sm:p-6 text-center"
              style="transition-delay: ${i * 50}ms">
              <div class="text-4xl sm:text-5xl mb-3 float-animation" style="animation-delay: ${i * 200}ms">${cat.icon}</div>
              <h3 class="font-bold text-lg text-[var(--text-primary)] mb-1">${cat.name}</h3>
              <p class="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">${cat.description}</p>
              <div class="mt-3 inline-flex items-center gap-1 text-xs font-medium bg-gradient-to-r ${cat.gradient} text-white px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                ${cat.articleCount} 篇文章
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
              </div>
            </a>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- 精选文章 -->
    <section class="py-12 sm:py-16 bg-[var(--bg-secondary)]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between mb-10 fade-in-up">
          <div>
            <h2 class="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-2">精选解读</h2>
            <p class="text-[var(--text-secondary)] text-sm">最受欢迎的行业知识解读</p>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${ARTICLES.slice().sort((a, b) => b.views - a.views).slice(0, 6).map((article, i) => {
            const cat = getCategoryById(article.categoryId);
            return `
              <a href="#/article/${article.id}"
                class="fade-in-up group magnetic-hover bg-[var(--bg-card)] rounded-2xl overflow-hidden border border-[var(--border-primary)]"
                style="transition-delay: ${i * 60}ms">
                <div class="h-2 bg-gradient-to-r ${cat.gradient}"></div>
                <div class="p-5 sm:p-6">
                  <div class="flex items-center gap-2 mb-3">
                    <span class="text-sm">${cat.icon}</span>
                    <span class="text-xs font-medium text-[var(--text-tertiary)]">${cat.name}</span>
                    <span class="text-[var(--text-tertiary)]">·</span>
                    <span class="text-xs text-[var(--text-tertiary)]">${article.readTime} 分钟</span>
                    <span class="text-[var(--text-tertiary)]">·</span>
                    <span class="text-xs text-[var(--text-tertiary)]">${article.difficulty}</span>
                  </div>
                  <h3 class="font-bold text-[var(--text-primary)] mb-2 group-hover:text-indigo-500 transition-colors line-clamp-2">${article.title}</h3>
                  <p class="text-sm text-[var(--text-secondary)] line-clamp-2 mb-4">${article.subtitle}</p>
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      ${article.tags.slice(0, 2).map(tag => `
                        <span class="text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${getTagColor(tag)} text-white">${tag}</span>
                      `).join('')}
                    </div>
                    <span class="text-xs text-[var(--text-tertiary)] flex items-center gap-1">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                      ${formatViews(article.views)}
                    </span>
                  </div>
                </div>
              </a>
            `;
          }).join('')}
        </div>
      </div>
    </section>

    <!-- 精选视频 -->
    <section class="py-12 sm:py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between mb-10 fade-in-up">
          <div>
            <h2 class="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-2">精选视频</h2>
            <p class="text-[var(--text-secondary)] text-sm">几分钟看懂一个行业知识点</p>
          </div>
          <a href="#/videos" class="flex items-center gap-1.5 text-sm font-medium text-indigo-500 hover:text-indigo-600 transition-colors">
            全部视频
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
          </a>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          ${getFeaturedVideos().slice(0, 6).map((video, i) => {
            const cat = getCategoryById(video.categoryId);
            return `
              <a href="#/video/${video.id}"
                class="fade-in-up group magnetic-hover bg-[var(--bg-card)] rounded-2xl overflow-hidden border border-[var(--border-primary)]"
                style="transition-delay: ${i * 60}ms">
                <!-- 视频封面缩略区 -->
                <div class="relative aspect-video bg-gradient-to-br ${cat.gradient} overflow-hidden">
                  <div class="absolute inset-0 flex items-center justify-center">
                    <div class="w-14 h-14 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg class="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    </div>
                  </div>
                  <div class="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/60 text-white text-xs font-medium">${video.duration}</div>
                  <div class="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/40 backdrop-blur-sm text-white text-xs">${cat.icon} ${cat.name}</div>
                </div>
                <div class="p-4 sm:p-5">
                  <h3 class="font-bold text-[var(--text-primary)] mb-1 group-hover:text-indigo-500 transition-colors line-clamp-2 text-sm sm:text-base">${video.title}</h3>
                  <p class="text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-1">${video.subtitle}</p>
                  <div class="flex items-center justify-between mt-3">
                    <div class="flex items-center gap-2">
                      ${video.tags.slice(0, 2).map(tag => `
                        <span class="text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${getTagColor(tag)} text-white">${tag}</span>
                      `).join('')}
                    </div>
                    <span class="text-xs text-[var(--text-tertiary)]">${formatViews(video.views)}</span>
                  </div>
                </div>
              </a>
            `;
          }).join('')}
        </div>
      </div>
    </section>

    <!-- 知识特色 -->
    <section class="py-12 sm:py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12 fade-in-up">
          <h2 class="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-3">为什么选择「看懂」</h2>
          <p class="text-[var(--text-secondary)]">我们不只是翻译术语，更是帮你建立思维框架</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div class="fade-in-up text-center p-6 sm:p-8 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] magnetic-hover">
            <div class="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-2xl shadow-lg">💡</div>
            <h3 class="font-bold text-lg text-[var(--text-primary)] mb-2">比喻驱动</h3>
            <p class="text-sm text-[var(--text-secondary)] leading-relaxed">每个专业概念都配生活化比喻，让你秒懂而非死记</p>
          </div>
          <div class="fade-in-up text-center p-6 sm:p-8 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] magnetic-hover" style="transition-delay: 80ms">
            <div class="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-2xl shadow-lg">🏗️</div>
            <h3 class="font-bold text-lg text-[var(--text-primary)] mb-2">框架先行</h3>
            <p class="text-sm text-[var(--text-secondary)] leading-relaxed">先搭知识框架再填细节，像建楼一样从地基开始</p>
          </div>
          <div class="fade-in-up text-center p-6 sm:p-8 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] magnetic-hover" style="transition-delay: 160ms">
            <div class="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center text-2xl shadow-lg">🎯</div>
            <h3 class="font-bold text-lg text-[var(--text-primary)] mb-2">实战导向</h3>
            <p class="text-sm text-[var(--text-secondary)] leading-relaxed">不只是知道，更是会用——每篇都有实操建议</p>
          </div>
        </div>
      </div>
    </section>
  `;

  container.appendChild(main);
  renderFooter(container);
  initScrollAnimations();
}

// ===== 渲染：分类页 =====
function renderCategory(container, categoryId) {
  const category = getCategoryById(categoryId);
  if (!category) {
    navigate('#/');
    return;
  }

  const articles = getArticlesByCategory(categoryId);
  container.innerHTML = '';
  renderNavbar(container);

  const main = document.createElement('main');
  main.className = 'pt-20 page-transition';
  main.style.position = 'relative';
  main.style.zIndex = '1';

  main.innerHTML = `
    <div class="bg-mesh"></div>

    <!-- 分类头部 -->
    <section class="relative py-12 sm:py-16 overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="fade-in-up">
          <a href="#/" class="inline-flex items-center gap-1.5 text-sm text-[var(--text-tertiary)] hover:text-indigo-500 transition-colors mb-6">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
            返回首页
          </a>
          <div class="flex items-center gap-4 mb-4">
            <span class="text-5xl sm:text-6xl float-animation">${category.icon}</span>
            <div>
              <h1 class="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)]">${category.name}</h1>
              <p class="text-[var(--text-secondary)] mt-1">${category.description}</p>
            </div>
          </div>
          <div class="flex items-center gap-4 mt-4">
            <span class="inline-flex items-center gap-1.5 text-sm px-4 py-1.5 rounded-full bg-gradient-to-r ${category.gradient} text-white font-medium">
              ${articles.length} 篇文章
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- 文章列表 -->
    <section class="py-8 sm:py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="space-y-4 sm:space-y-6">
          ${articles.map((article, i) => `
            <a href="#/article/${article.id}"
              class="fade-in-up group block bg-[var(--bg-card)] rounded-2xl overflow-hidden border border-[var(--border-primary)] magnetic-hover"
              style="transition-delay: ${i * 80}ms">
              <div class="flex flex-col sm:flex-row">
                <div class="sm:w-2 h-1 sm:h-auto bg-gradient-to-r ${category.gradient}"></div>
                <div class="flex-1 p-5 sm:p-6">
                  <div class="flex items-center gap-2 mb-2">
                    <span class="text-xs px-2.5 py-0.5 rounded-full bg-gradient-to-r ${category.gradient} text-white font-medium">${category.name}</span>
                    <span class="text-xs text-[var(--text-tertiary)]">${article.readTime} 分钟</span>
                    <span class="text-[var(--text-tertiary)]">·</span>
                    <span class="text-xs text-[var(--text-tertiary)]">${article.difficulty}</span>
                    <span class="text-[var(--text-tertiary)]">·</span>
                    <span class="text-xs text-[var(--text-tertiary)]">${formatViews(article.views)} 阅读</span>
                  </div>
                  <h2 class="text-lg sm:text-xl font-bold text-[var(--text-primary)] mb-1.5 group-hover:text-indigo-500 transition-colors">${article.title}</h2>
                  <p class="text-sm text-[var(--text-secondary)] mb-3 line-clamp-2">${article.subtitle}</p>
                  <p class="text-sm text-[var(--text-tertiary)] line-clamp-2">${article.summary}</p>
                  <div class="flex items-center gap-2 mt-3">
                    ${article.tags.map(tag => `
                      <span class="text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${getTagColor(tag)} text-white">${tag}</span>
                    `).join('')}
                  </div>
                </div>
              </div>
            </a>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- 其他分类推荐 -->
    <section class="py-8 sm:py-12 bg-[var(--bg-secondary)]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h3 class="text-xl font-bold text-[var(--text-primary)] mb-6 fade-in-up">探索其他行业</h3>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          ${CATEGORIES.filter(c => c.id !== categoryId).map((cat, i) => `
            <a href="#/category/${cat.id}"
              class="fade-in-up group bg-[var(--bg-card)] rounded-xl p-4 border border-[var(--border-primary)] text-center magnetic-hover"
              style="transition-delay: ${i * 50}ms">
              <span class="text-3xl">${cat.icon}</span>
              <p class="font-medium text-sm text-[var(--text-primary)] mt-1">${cat.name}</p>
            </a>
          `).join('')}
        </div>
      </div>
    </section>
  `;

  container.appendChild(main);
  renderFooter(container);
  initScrollAnimations();
}

// ===== 渲染：文章详情页 =====
function renderArticle(container, articleId) {
  const article = getArticleById(articleId);
  if (!article) {
    navigate('#/');
    return;
  }

  const category = getCategoryById(article.categoryId);
  container.innerHTML = '';
  renderNavbar(container);

  const main = document.createElement('main');
  main.className = 'pt-20 page-transition';
  main.style.position = 'relative';
  main.style.zIndex = '1';

  main.innerHTML = `
    <div class="bg-mesh"></div>

    <!-- 文章头部 -->
    <section class="relative py-10 sm:py-14">
      <div class="max-w-3xl mx-auto px-4 sm:px-6">
        <div class="fade-in-up">
          <!-- 面包屑 -->
          <div class="flex items-center gap-2 text-sm text-[var(--text-tertiary)] mb-6">
            <a href="#/" class="hover:text-indigo-500 transition-colors">首页</a>
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            <a href="#/category/${category.id}" class="hover:text-indigo-500 transition-colors">${category.icon} ${category.name}</a>
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            <span class="text-[var(--text-secondary)]">正文</span>
          </div>

          <!-- 文章标题区 -->
          <div class="mb-8">
            <div class="flex items-center gap-2 mb-4">
              <span class="text-xs px-3 py-1 rounded-full bg-gradient-to-r ${category.gradient} text-white font-medium">${category.name}</span>
              <span class="text-xs px-2.5 py-1 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-secondary)]">${article.difficulty}</span>
              <span class="text-xs text-[var(--text-tertiary)]">${article.readTime} 分钟阅读</span>
            </div>
            <h1 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[var(--text-primary)] leading-tight mb-3">${article.title}</h1>
            <p class="text-base sm:text-lg text-[var(--text-secondary)]">${article.subtitle}</p>
          </div>

          <!-- 文章元信息 -->
          <div class="flex items-center gap-4 py-4 border-t border-b border-[var(--border-primary)]">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">${article.author[0]}</div>
              <span class="text-sm text-[var(--text-secondary)]">${article.author}</span>
            </div>
            <span class="text-[var(--text-tertiary)]">·</span>
            <span class="text-sm text-[var(--text-tertiary)]">${article.date}</span>
            <span class="text-[var(--text-tertiary)]">·</span>
            <span class="text-sm text-[var(--text-tertiary)] flex items-center gap-1">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
              ${formatViews(article.views)}
            </span>
          </div>

          <!-- 摘要 -->
          <div class="mt-6 p-4 sm:p-5 rounded-xl bg-gradient-to-r ${category.bgGradient} border border-[var(--border-primary)]">
            <p class="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">${article.summary}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 文章正文 -->
    <section class="pb-16">
      <div class="max-w-3xl mx-auto px-4 sm:px-6">
        <div class="article-content space-y-8">
          ${article.sections.map((section, i) => `
            <div class="fade-in-up" style="transition-delay: ${i * 100}ms">
              <h2 class="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                <span class="w-1 h-7 rounded-full bg-gradient-to-b ${category.gradient}"></span>
                ${section.title}
              </h2>
              <div class="pl-4 sm:pl-6">
                ${formatContent(section.content)}
              </div>
            </div>
          `).join('')}
        </div>

        <!-- 标签 -->
        <div class="mt-10 pt-6 border-t border-[var(--border-primary)] fade-in-up">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-sm text-[var(--text-tertiary)]">标签：</span>
            ${article.tags.map(tag => `
              <span class="text-xs px-3 py-1 rounded-full bg-gradient-to-r ${getTagColor(tag)} text-white cursor-pointer" onclick="doSearch('${tag}')">${tag}</span>
            `).join('')}
          </div>
        </div>

        <!-- 上下篇导航 -->
        <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 fade-in-up">
          ${getAdjacentArticles(articleId).map(adj => {
            if (!adj) return '<div></div>';
            const adjCat = getCategoryById(adj.categoryId);
            return `
              <a href="#/article/${adj.id}"
                class="group p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)] hover:border-indigo-500/30 transition-all magnetic-hover">
                <div class="text-xs text-[var(--text-tertiary)] mb-1 flex items-center gap-1">
                  <span>${adjCat.icon}</span> ${adjCat.name}
                </div>
                <div class="text-sm font-medium text-[var(--text-primary)] group-hover:text-indigo-500 transition-colors line-clamp-1">${adj.title}</div>
              </a>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;

  container.appendChild(main);
  renderFooter(container);
  initScrollAnimations();
}

// ===== 渲染：视频列表页 =====
function renderVideoList(container, filterCategory = 'all') {
  container.innerHTML = '';
  renderNavbar(container);

  let filteredVideos = filterCategory === 'all' ? VIDEOS : getVideosByCategory(filterCategory);

  const main = document.createElement('main');
  main.className = 'pt-20 page-transition';
  main.style.position = 'relative';
  main.style.zIndex = '1';

  main.innerHTML = `
    <div class="bg-mesh"></div>

    <section class="py-12 sm:py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="fade-in-up">
          <h1 class="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mb-2">视频解读</h1>
          <p class="text-[var(--text-secondary)] mb-6">几分钟看懂一个行业核心知识点</p>

          <!-- 分类筛选 -->
          <div class="flex flex-wrap gap-2 mb-8" id="video-filter-tabs">
            <button onclick="filterVideos('all')"
              class="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${filterCategory === 'all'
                ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg'
                : 'bg-[var(--bg-card)] border border-[var(--border-primary)] text-[var(--text-secondary)] hover:border-indigo-500/30'}">
              全部 (${VIDEOS.length})
            </button>
            ${CATEGORIES.map(cat => {
              const count = getVideosByCategory(cat.id).length;
              if (count === 0) return '';
              return `
                <button onclick="filterVideos('${cat.id}')"
                  class="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${filterCategory === cat.id
                    ? 'bg-gradient-to-r ' + cat.gradient + ' text-white shadow-lg'
                    : 'bg-[var(--bg-card)] border border-[var(--border-primary)] text-[var(--text-secondary)] hover:border-indigo-500/30'}">
                  ${cat.icon} ${cat.name} (${count})
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- 视频网格 -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          ${filteredVideos.map((video, i) => {
            const cat = getCategoryById(video.categoryId);
            return `
              <a href="#/video/${video.id}"
                class="fade-in-up group magnetic-hover bg-[var(--bg-card)] rounded-2xl overflow-hidden border border-[var(--border-primary)]"
                style="transition-delay: ${i * 60}ms">
                <div class="relative aspect-video bg-gradient-to-br ${cat.gradient} overflow-hidden">
                  <div class="absolute inset-0 flex items-center justify-center">
                    <div class="w-14 h-14 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg class="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    </div>
                  </div>
                  <div class="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/60 text-white text-xs font-medium">${video.duration}</div>
                  <div class="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/40 backdrop-blur-sm text-white text-xs">${cat.icon} ${cat.name}</div>
                  ${video.isFeatured ? '<div class="absolute top-2 right-2 px-2 py-0.5 rounded bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-medium">精选</div>' : ''}
                </div>
                <div class="p-4 sm:p-5">
                  <h3 class="font-bold text-[var(--text-primary)] mb-1 group-hover:text-indigo-500 transition-colors line-clamp-2 text-sm sm:text-base">${video.title}</h3>
                  <p class="text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2">${video.subtitle}</p>
                  <div class="flex items-center justify-between mt-3">
                    <div class="flex items-center gap-2">
                      ${video.tags.slice(0, 2).map(tag => `
                        <span class="text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${getTagColor(tag)} text-white">${tag}</span>
                      `).join('')}
                    </div>
                    <span class="text-xs text-[var(--text-tertiary)] flex items-center gap-1">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                      ${formatViews(video.views)}
                    </span>
                  </div>
                </div>
              </a>
            `;
          }).join('')}
        </div>

        ${filteredVideos.length === 0 ? `
          <div class="text-center py-16">
            <div class="text-6xl mb-4">🎬</div>
            <h3 class="text-lg font-semibold text-[var(--text-primary)] mb-2">该分类暂无视频</h3>
            <p class="text-[var(--text-secondary)] text-sm">其他分类有更多精彩视频等你发现</p>
          </div>
        ` : ''}
      </div>
    </section>
  `;

  container.appendChild(main);
  renderFooter(container);
  initScrollAnimations();
}

// ===== 管理后台 =====

// 临时数据存储（编辑时的缓存）
let adminEditCache = { articles: {}, videos: {} };

function renderAdmin(container, hash) {
  container.innerHTML = '';

  const subPage = hash.replace('#/admin', '').replace('/', '') || 'overview';

  const main = document.createElement('main');
  main.className = 'pt-16 page-transition';
  main.style.position = 'relative';
  main.style.zIndex = '1';

  main.innerHTML = `
    <div class="bg-mesh"></div>
    <div class="flex min-h-screen">
      <!-- 侧边栏 -->
      <aside class="w-56 flex-shrink-0 bg-[var(--bg-secondary)] border-r border-[var(--border-primary)] pt-8 px-4 hidden lg:block sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
        <div class="mb-6">
          <h2 class="text-sm font-bold text-[var(--text-tertiary)] uppercase tracking-wider px-3 mb-3">内容管理</h2>
          <nav class="space-y-1">
            <a href="#/admin/overview" class="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${subPage === 'overview' ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'}">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
              总览
            </a>
            <a href="#/admin/articles" class="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${subPage === 'articles' || subPage.startsWith('article-') ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'}">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              文章管理
            </a>
            <a href="#/admin/videos" class="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${subPage === 'videos' || subPage.startsWith('video-') ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'}">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              视频管理
            </a>
            <a href="#/admin/export" class="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${subPage === 'export' ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'}">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              数据导出
            </a>
          </nav>
        </div>
        <div class="mt-6 pt-6 border-t border-[var(--border-primary)]">
          <a href="#/" class="flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-tertiary)] hover:text-indigo-500 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
            返回前台
          </a>
        </div>
      </aside>

      <!-- 主内容区 -->
      <div class="flex-1 p-6 sm:p-8 max-w-5xl">
        <!-- 移动端顶部导航 -->
        <div class="lg:hidden flex items-center gap-2 mb-6 overflow-x-auto pb-2 -mx-2 px-2">
          <a href="#/admin/overview" class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${subPage === 'overview' ? 'bg-indigo-500/10 text-indigo-600' : 'bg-[var(--bg-card)] border border-[var(--border-primary)] text-[var(--text-secondary)]'}">总览</a>
          <a href="#/admin/articles" class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${subPage === 'articles' || subPage.startsWith('article-') ? 'bg-indigo-500/10 text-indigo-600' : 'bg-[var(--bg-card)] border border-[var(--border-primary)] text-[var(--text-secondary)]'}">文章</a>
          <a href="#/admin/videos" class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${subPage === 'videos' || subPage.startsWith('video-') ? 'bg-indigo-500/10 text-indigo-600' : 'bg-[var(--bg-card)] border border-[var(--border-primary)] text-[var(--text-secondary)]'}">视频</a>
          <a href="#/admin/export" class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${subPage === 'export' ? 'bg-indigo-500/10 text-indigo-600' : 'bg-[var(--bg-card)] border border-[var(--border-primary)] text-[var(--text-secondary)]'}">导出</a>
          <a href="#/" class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap bg-[var(--bg-card)] border border-[var(--border-primary)] text-[var(--text-tertiary)]">← 前台</a>
        </div>
        <div id="admin-content"></div>
      </div>
    </div>
  `;

  container.appendChild(main);

  // 渲染子页面
  const contentEl = document.getElementById('admin-content');
  switch (subPage) {
    case 'overview': renderAdminOverview(contentEl); break;
    case 'articles': renderAdminArticles(contentEl); break;
    case 'videos': renderAdminVideos(contentEl); break;
    case 'export': renderAdminExport(contentEl); break;
    default: renderAdminOverview(contentEl); break;
  }
}

// ----- 总览 -----
function renderAdminOverview(el) {
  const totalViews = ARTICLES.reduce((s, a) => s + a.views, 0) + VIDEOS.reduce((s, v) => s + v.views, 0);
  el.innerHTML = `
    <div class="fade-in-up">
      <h1 class="text-2xl font-extrabold text-[var(--text-primary)] mb-6">内容总览</h1>

      <!-- 统计卡片 -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div class="p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20">
          <p class="text-2xl font-bold text-indigo-600 dark:text-indigo-400">${ARTICLES.length}</p>
          <p class="text-sm text-[var(--text-secondary)]">文章总数</p>
        </div>
        <div class="p-4 rounded-xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20">
          <p class="text-2xl font-bold text-cyan-600 dark:text-cyan-400">${VIDEOS.length}</p>
          <p class="text-sm text-[var(--text-secondary)]">视频总数</p>
        </div>
        <div class="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
          <p class="text-2xl font-bold text-amber-600 dark:text-amber-400">${CATEGORIES.length}</p>
          <p class="text-sm text-[var(--text-secondary)]">行业分类</p>
        </div>
        <div class="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-green-500/10 border border-emerald-500/20">
          <p class="text-2xl font-bold text-emerald-600 dark:text-emerald-400">${formatViews(totalViews)}</p>
          <p class="text-sm text-[var(--text-secondary)]">总浏览量</p>
        </div>
      </div>

      <!-- 各分类内容数量 -->
      <h2 class="text-lg font-bold text-[var(--text-primary)] mb-4">各行业内容分布</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
        ${CATEGORIES.map(cat => {
          const ac = getArticlesByCategory(cat.id).length;
          const vc = getVideosByCategory(cat.id).length;
          return `
            <div class="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)]">
              <span class="text-2xl">${cat.icon}</span>
              <div class="flex-1">
                <p class="font-medium text-sm text-[var(--text-primary)]">${cat.name}</p>
                <p class="text-xs text-[var(--text-tertiary)]">${ac} 篇文章 · ${vc} 个视频</p>
              </div>
              <a href="#/category/${cat.id}" class="text-xs text-indigo-500 hover:underline">查看</a>
            </div>
          `;
        }).join('')}
      </div>

      <!-- 快捷操作 -->
      <h2 class="text-lg font-bold text-[var(--text-primary)] mb-4">快捷操作</h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <a href="#/admin/articles" class="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)] hover:border-indigo-500/30 transition-all text-center group magnetic-hover">
          <div class="w-10 h-10 mx-auto mb-2 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          </div>
          <p class="text-sm font-medium text-[var(--text-primary)] group-hover:text-indigo-500">添加文章</p>
        </a>
        <a href="#/admin/videos" class="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)] hover:border-indigo-500/30 transition-all text-center group magnetic-hover">
          <div class="w-10 h-10 mx-auto mb-2 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          </div>
          <p class="text-sm font-medium text-[var(--text-primary)] group-hover:text-indigo-500">添加视频</p>
        </a>
        <a href="#/admin/export" class="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)] hover:border-indigo-500/30 transition-all text-center group magnetic-hover">
          <div class="w-10 h-10 mx-auto mb-2 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
          </div>
          <p class="text-sm font-medium text-[var(--text-primary)] group-hover:text-indigo-500">导出数据</p>
        </a>
      </div>
    </div>
  `;
  initScrollAnimations();
}

// ----- 文章管理 -----
function renderAdminArticles(el) {
  el.innerHTML = `
    <div class="fade-in-up">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-2xl font-extrabold text-[var(--text-primary)]">文章管理</h1>
        <button onclick="showArticleForm()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-medium hover:shadow-lg transition-shadow flex items-center gap-1.5">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          新增文章
        </button>
      </div>
      <div id="article-form-area"></div>
      <div id="article-list" class="space-y-3">
        ${ARTICLES.map((article, i) => {
          const cat = getCategoryById(article.categoryId);
          return `
            <div class="flex items-start gap-3 p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)] group">
              <div class="w-1 h-full min-h-[48px] rounded-full bg-gradient-to-b ${cat.gradient} flex-shrink-0"></div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${cat.gradient} text-white font-medium">${cat.icon} ${cat.name}</span>
                  <span class="text-xs text-[var(--text-tertiary)]">${article.difficulty} · ${article.readTime}分钟</span>
                </div>
                <h3 class="font-bold text-sm text-[var(--text-primary)] line-clamp-1">${article.title}</h3>
                <p class="text-xs text-[var(--text-secondary)] line-clamp-1 mt-0.5">${article.subtitle}</p>
              </div>
              <div class="flex items-center gap-2 flex-shrink-0">
                <a href="#/article/${article.id}" class="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] hover:text-indigo-500 transition-colors" title="预览">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                </a>
                <button onclick="showArticleForm('${article.id}')" class="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] hover:text-amber-500 transition-colors" title="编辑">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                </button>
                <button onclick="exportSingleArticle('${article.id}')" class="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] hover:text-emerald-500 transition-colors" title="导出代码">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2"/></svg>
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  initScrollAnimations();
}

// 文章表单
function showArticleForm(articleId) {
  const article = articleId ? getArticleById(articleId) : null;
  const isEdit = !!article;
  const area = document.getElementById('article-form-area');
  if (!area) return;

  const d = article || {
    id: '', categoryId: CATEGORIES[0].id, title: '', subtitle: '', summary: '',
    tags: [], readTime: 5, difficulty: '入门', author: '看懂编辑部', date: new Date().toISOString().slice(0, 10), views: 0, sections: []
  };

  area.innerHTML = `
    <div class="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] mb-6 fade-in-up">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-[var(--text-primary)]">${isEdit ? '编辑文章' : '新增文章'}</h2>
        <button onclick="document.getElementById('article-form-area').innerHTML=''" class="text-sm text-[var(--text-tertiary)] hover:text-red-500 transition-colors">关闭 ✕</button>
      </div>
      <div class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">文章ID</label>
            <input id="af-id" value="${d.id}" placeholder="如 finance-004" ${isEdit ? 'readonly' : ''}
              class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm ${isEdit ? 'opacity-50' : ''}">
          </div>
          <div>
            <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">行业分类</label>
            <select id="af-category" class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
              ${CATEGORIES.map(c => `<option value="${c.id}" ${c.id === d.categoryId ? 'selected' : ''}>${c.icon} ${c.name}</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">标题</label>
          <input id="af-title" value="${d.title}" placeholder="文章标题"
            class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
        </div>
        <div>
          <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">副标题</label>
          <input id="af-subtitle" value="${d.subtitle}" placeholder="一句话概括"
            class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
        </div>
        <div>
          <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">摘要</label>
          <textarea id="af-summary" rows="3" placeholder="文章摘要（2-3句话）"
            class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm resize-y">${d.summary}</textarea>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">标签（逗号分隔）</label>
            <input id="af-tags" value="${d.tags.join('，')}" placeholder="标签1，标签2"
              class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">阅读时间（分钟）</label>
            <input id="af-readtime" type="number" value="${d.readTime}" min="1"
              class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">难度</label>
            <select id="af-difficulty" class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
              <option ${d.difficulty === '入门' ? 'selected' : ''}>入门</option>
              <option ${d.difficulty === '进阶' ? 'selected' : ''}>进阶</option>
              <option ${d.difficulty === '高级' ? 'selected' : ''}>高级</option>
            </select>
          </div>
        </div>

        <!-- 段落编辑 -->
        <div>
          <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">内容段落</label>
          <div id="af-sections" class="space-y-3">
            ${(d.sections.length > 0 ? d.sections : [{title: '', content: ''}]).map((sec, si) => `
              <div class="p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-primary)]">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-medium text-[var(--text-tertiary)]">段落 ${si + 1}</span>
                  <button onclick="this.closest('.space-y-3 > div').remove()" class="text-xs text-red-400 hover:text-red-500">删除</button>
                </div>
                <input class="section-title w-full px-3 py-1.5 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm mb-2" value="${sec.title}" placeholder="段落标题（如 🎯 核心概念）">
                <textarea class="section-content w-full px-3 py-1.5 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm resize-y" rows="4" placeholder="段落内容（支持 **加粗** 语法）">${sec.content}</textarea>
              </div>
            `).join('')}
          </div>
          <button onclick="addArticleSection()" class="mt-2 px-3 py-1.5 rounded-lg border border-dashed border-[var(--border-primary)] text-xs text-[var(--text-tertiary)] hover:text-indigo-500 hover:border-indigo-500/30 transition-colors w-full">
            + 添加段落
          </button>
        </div>

        <div class="flex gap-3 pt-2">
          <button onclick="generateArticleCode()" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-medium hover:shadow-lg transition-shadow">
            生成代码
          </button>
          <button onclick="document.getElementById('article-form-area').innerHTML=''" class="px-5 py-2.5 rounded-xl border border-[var(--border-primary)] text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors">
            取消
          </button>
        </div>

        <div id="af-output" class="hidden">
          <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">生成的 JS 代码（复制到 data.js 的 ARTICLES 数组中）</label>
          <div class="relative">
            <pre id="af-code" class="p-4 rounded-xl bg-gray-900 text-green-400 text-xs overflow-x-auto max-h-96 overflow-y-auto font-mono leading-relaxed"></pre>
            <button onclick="copyCode('af-code')" class="absolute top-2 right-2 px-3 py-1 rounded-lg bg-white/10 text-white text-xs hover:bg-white/20 transition-colors">复制</button>
          </div>
        </div>
      </div>
    </div>
  `;
  initScrollAnimations();
}

function addArticleSection() {
  const container = document.getElementById('af-sections');
  if (!container) return;
  const idx = container.children.length + 1;
  const div = document.createElement('div');
  div.className = 'p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-primary)]';
  div.innerHTML = `
    <div class="flex items-center justify-between mb-2">
      <span class="text-xs font-medium text-[var(--text-tertiary)]">段落 ${idx}</span>
      <button onclick="this.closest('.space-y-3 > div').remove()" class="text-xs text-red-400 hover:text-red-500">删除</button>
    </div>
    <input class="section-title w-full px-3 py-1.5 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm mb-2" placeholder="段落标题（如 🎯 核心概念）">
    <textarea class="section-content w-full px-3 py-1.5 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm resize-y" rows="4" placeholder="段落内容（支持 **加粗** 语法）"></textarea>
  `;
  container.appendChild(div);
}

function generateArticleCode() {
  const id = document.getElementById('af-id').value.trim();
  const categoryId = document.getElementById('af-category').value;
  const title = document.getElementById('af-title').value.trim();
  const subtitle = document.getElementById('af-subtitle').value.trim();
  const summary = document.getElementById('af-summary').value.trim();
  const tagsStr = document.getElementById('af-tags').value.trim();
  const readTime = parseInt(document.getElementById('af-readtime').value) || 5;
  const difficulty = document.getElementById('af-difficulty').value;

  if (!id || !title) {
    alert('请填写文章ID和标题');
    return;
  }

  const tags = tagsStr.split(/[，,]/).map(t => t.trim()).filter(Boolean);
  const sectionEls = document.querySelectorAll('#af-sections > div');
  const sections = [];
  sectionEls.forEach(el => {
    const secTitle = el.querySelector('.section-title').value.trim();
    const secContent = el.querySelector('.section-content').value.trim();
    if (secTitle || secContent) sections.push({ title: secTitle, content: secContent });
  });

  const code = `  {
    id: '${id}',
    categoryId: '${categoryId}',
    title: '${title.replace(/'/g, "\\'")}',
    subtitle: '${subtitle.replace(/'/g, "\\'")}',
    summary: '${summary.replace(/'/g, "\\'")}',
    tags: [${tags.map(t => `'${t}'`).join(', ')}],
    readTime: ${readTime},
    difficulty: '${difficulty}',
    author: '看懂编辑部',
    date: '${new Date().toISOString().slice(0, 10)}',
    views: 0,
    sections: [
${sections.map(s => `      {
        title: '${s.title.replace(/'/g, "\\'")}',
        content: '${s.content.replace(/'/g, "\\'").replace(/\n/g, "\\n")}',
      }`).join(',\n')}
    ],
  }`;

  document.getElementById('af-output').classList.remove('hidden');
  document.getElementById('af-code').textContent = code;
}

function exportSingleArticle(articleId) {
  const article = getArticleById(articleId);
  if (!article) return;
  const code = generateArticleCodeStr(article);
  showCodeModal(code, `文章「${article.title}」的 JS 代码`);
}

function generateArticleCodeStr(a) {
  return `  {
    id: '${a.id}',
    categoryId: '${a.categoryId}',
    title: '${a.title.replace(/'/g, "\\'")}',
    subtitle: '${a.subtitle.replace(/'/g, "\\'")}',
    summary: '${a.summary.replace(/'/g, "\\'")}',
    tags: [${a.tags.map(t => `'${t}'`).join(', ')}],
    readTime: ${a.readTime},
    difficulty: '${a.difficulty}',
    author: '${a.author}',
    date: '${a.date}',
    views: ${a.views},
    sections: [
${a.sections.map(s => `      {
        title: '${s.title.replace(/'/g, "\\'")}',
        content: '${s.content.replace(/'/g, "\\'").replace(/\n/g, "\\n")}',
      }`).join(',\n')}
    ],
  }`;
}

// ----- 视频管理 -----
function renderAdminVideos(el) {
  el.innerHTML = `
    <div class="fade-in-up">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-2xl font-extrabold text-[var(--text-primary)]">视频管理</h1>
        <button onclick="showVideoForm()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-medium hover:shadow-lg transition-shadow flex items-center gap-1.5">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          新增视频
        </button>
      </div>
      <div id="video-form-area"></div>

      <!-- 上传说明 -->
      <div class="p-4 rounded-xl bg-gradient-to-r from-cyan-500/5 to-blue-500/5 border border-cyan-500/20 mb-6">
        <h3 class="text-sm font-bold text-[var(--text-primary)] mb-2 flex items-center gap-2">
          <svg class="w-4 h-4 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          视频上传指引
        </h3>
        <ol class="text-xs text-[var(--text-secondary)] space-y-1 list-decimal list-inside">
          <li>将视频文件（.mp4）放入项目 <code class="px-1 py-0.5 bg-[var(--bg-tertiary)] rounded">kandong/videos/</code> 目录</li>
          <li>将封面图放入 <code class="px-1 py-0.5 bg-[var(--bg-tertiary)] rounded">kandong/images/</code> 目录</li>
          <li>在下方表单中填写视频信息，生成代码后复制到 <code class="px-1 py-0.5 bg-[var(--bg-tertiary)] rounded">js/data.js</code></li>
          <li>更新 videoUrl 和 thumbnail 字段为实际文件路径</li>
        </ol>
      </div>

      <div id="video-list" class="space-y-3">
        ${VIDEOS.map((video, i) => {
          const cat = getCategoryById(video.categoryId);
          const hasFile = !!video.videoUrl;
          return `
            <div class="flex items-start gap-3 p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)] group">
              <div class="w-24 flex-shrink-0 aspect-video rounded-lg bg-gradient-to-br ${cat.gradient} flex items-center justify-center overflow-hidden relative">
                <svg class="w-5 h-5 text-white/80" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                <span class="absolute bottom-1 right-1 text-[10px] text-white bg-black/50 px-1 rounded">${video.duration}</span>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${cat.gradient} text-white font-medium">${cat.icon} ${cat.name}</span>
                  <span class="text-xs ${hasFile ? 'text-emerald-500' : 'text-amber-500'}">${hasFile ? '✓ 已上传' : '⏳ 待上传'}</span>
                </div>
                <h3 class="font-bold text-sm text-[var(--text-primary)] line-clamp-1">${video.title}</h3>
                <p class="text-xs text-[var(--text-secondary)] line-clamp-1 mt-0.5">${video.subtitle}</p>
              </div>
              <div class="flex items-center gap-2 flex-shrink-0">
                <a href="#/video/${video.id}" class="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] hover:text-indigo-500 transition-colors" title="预览">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                </a>
                <button onclick="showVideoForm('${video.id}')" class="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] hover:text-amber-500 transition-colors" title="编辑">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                </button>
                <button onclick="exportSingleVideo('${video.id}')" class="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] hover:text-emerald-500 transition-colors" title="导出代码">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2"/></svg>
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  initScrollAnimations();
}

// 视频表单
function showVideoForm(videoId) {
  const video = videoId ? getVideoById(videoId) : null;
  const isEdit = !!video;
  const area = document.getElementById('video-form-area');
  if (!area) return;

  const d = video || {
    id: '', categoryId: CATEGORIES[0].id, title: '', subtitle: '', description: '',
    tags: [], duration: '0:00', views: 0, date: new Date().toISOString().slice(0, 10),
    videoUrl: '', thumbnail: '', difficulty: '入门', isFeatured: false, relatedArticleId: ''
  };

  area.innerHTML = `
    <div class="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] mb-6 fade-in-up">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-[var(--text-primary)]">${isEdit ? '编辑视频' : '新增视频'}</h2>
        <button onclick="document.getElementById('video-form-area').innerHTML=''" class="text-sm text-[var(--text-tertiary)] hover:text-red-500 transition-colors">关闭 ✕</button>
      </div>
      <div class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">视频ID</label>
            <input id="vf-id" value="${d.id}" placeholder="如 video-finance-003" ${isEdit ? 'readonly' : ''}
              class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm ${isEdit ? 'opacity-50' : ''}">
          </div>
          <div>
            <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">行业分类</label>
            <select id="vf-category" class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
              ${CATEGORIES.map(c => `<option value="${c.id}" ${c.id === d.categoryId ? 'selected' : ''}>${c.icon} ${c.name}</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">标题</label>
          <input id="vf-title" value="${d.title}" placeholder="视频标题"
            class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
        </div>
        <div>
          <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">副标题</label>
          <input id="vf-subtitle" value="${d.subtitle}" placeholder="一句话概括"
            class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
        </div>
        <div>
          <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">视频描述</label>
          <textarea id="vf-description" rows="3" placeholder="详细描述视频内容"
            class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm resize-y">${d.description}</textarea>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">标签（逗号分隔）</label>
            <input id="vf-tags" value="${d.tags.join('，')}" placeholder="标签1，标签2"
              class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">时长</label>
            <input id="vf-duration" value="${d.duration}" placeholder="如 5:30"
              class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">视频文件路径</label>
            <input id="vf-url" value="${d.videoUrl || ''}" placeholder="如 videos/my-video.mp4"
              class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">封面图路径</label>
            <input id="vf-thumbnail" value="${d.thumbnail || ''}" placeholder="如 images/my-cover.jpg"
              class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">关联文章ID</label>
            <input id="vf-article" value="${d.relatedArticleId || ''}" placeholder="如 finance-001"
              class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">难度</label>
            <select id="vf-difficulty" class="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm">
              <option ${d.difficulty === '入门' ? 'selected' : ''}>入门</option>
              <option ${d.difficulty === '进阶' ? 'selected' : ''}>进阶</option>
              <option ${d.difficulty === '高级' ? 'selected' : ''}>高级</option>
            </select>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <input id="vf-featured" type="checkbox" ${d.isFeatured ? 'checked' : ''} class="w-4 h-4 rounded border-[var(--border-primary)] text-indigo-500 focus:ring-indigo-500">
          <label for="vf-featured" class="text-sm text-[var(--text-secondary)]">标记为精选视频</label>
        </div>
        <div class="flex gap-3 pt-2">
          <button onclick="generateVideoCode()" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-medium hover:shadow-lg transition-shadow">
            生成代码
          </button>
          <button onclick="document.getElementById('video-form-area').innerHTML=''" class="px-5 py-2.5 rounded-xl border border-[var(--border-primary)] text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors">
            取消
          </button>
        </div>
        <div id="vf-output" class="hidden">
          <label class="block text-sm font-medium text-[var(--text-secondary)] mb-1">生成的 JS 代码（复制到 data.js 的 VIDEOS 数组中）</label>
          <div class="relative">
            <pre id="vf-code" class="p-4 rounded-xl bg-gray-900 text-green-400 text-xs overflow-x-auto max-h-96 overflow-y-auto font-mono leading-relaxed"></pre>
            <button onclick="copyCode('vf-code')" class="absolute top-2 right-2 px-3 py-1 rounded-lg bg-white/10 text-white text-xs hover:bg-white/20 transition-colors">复制</button>
          </div>
        </div>
      </div>
    </div>
  `;
  initScrollAnimations();
}

function generateVideoCode() {
  const id = document.getElementById('vf-id').value.trim();
  const categoryId = document.getElementById('vf-category').value;
  const title = document.getElementById('vf-title').value.trim();
  const subtitle = document.getElementById('vf-subtitle').value.trim();
  const description = document.getElementById('vf-description').value.trim();
  const tagsStr = document.getElementById('vf-tags').value.trim();
  const duration = document.getElementById('vf-duration').value.trim();
  const videoUrl = document.getElementById('vf-url').value.trim();
  const thumbnail = document.getElementById('vf-thumbnail').value.trim();
  const relatedArticleId = document.getElementById('vf-article').value.trim();
  const difficulty = document.getElementById('vf-difficulty').value;
  const isFeatured = document.getElementById('vf-featured').checked;

  if (!id || !title) {
    alert('请填写视频ID和标题');
    return;
  }

  const tags = tagsStr.split(/[，,]/).map(t => t.trim()).filter(Boolean);

  const code = `  {
    id: '${id}',
    categoryId: '${categoryId}',
    title: '${title.replace(/'/g, "\\'")}',
    subtitle: '${subtitle.replace(/'/g, "\\'")}',
    description: '${description.replace(/'/g, "\\'")}',
    tags: [${tags.map(t => `'${t}'`).join(', ')}],
    duration: '${duration}',
    views: 0,
    date: '${new Date().toISOString().slice(0, 10)}',
    author: '看懂编辑部',
    thumbnail: ${thumbnail ? `'${thumbnail}'` : 'null'},
    videoUrl: ${videoUrl ? `'${videoUrl}'` : 'null'},
    difficulty: '${difficulty}',
    isFeatured: ${isFeatured},
    relatedArticleId: ${relatedArticleId ? `'${relatedArticleId}'` : 'null'},
  }`;

  document.getElementById('vf-output').classList.remove('hidden');
  document.getElementById('vf-code').textContent = code;
}

function exportSingleVideo(videoId) {
  const video = getVideoById(videoId);
  if (!video) return;
  const code = generateVideoCodeStr(video);
  showCodeModal(code, `视频「${video.title}」的 JS 代码`);
}

function generateVideoCodeStr(v) {
  return `  {
    id: '${v.id}',
    categoryId: '${v.categoryId}',
    title: '${v.title.replace(/'/g, "\\'")}',
    subtitle: '${v.subtitle.replace(/'/g, "\\'")}',
    description: '${v.description.replace(/'/g, "\\'")}',
    tags: [${v.tags.map(t => `'${t}'`).join(', ')}],
    duration: '${v.duration}',
    views: ${v.views},
    date: '${v.date}',
    author: '${v.author}',
    thumbnail: ${v.thumbnail ? `'${v.thumbnail}'` : 'null'},
    videoUrl: ${v.videoUrl ? `'${v.videoUrl}'` : 'null'},
    difficulty: '${v.difficulty}',
    isFeatured: ${v.isFeatured},
    relatedArticleId: ${v.relatedArticleId ? `'${v.relatedArticleId}'` : 'null'},
  }`;
}

// ----- 数据导出 -----
function renderAdminExport(el) {
  el.innerHTML = `
    <div class="fade-in-up">
      <h1 class="text-2xl font-extrabold text-[var(--text-primary)] mb-2">数据导出</h1>
      <p class="text-sm text-[var(--text-secondary)] mb-6">导出完整数据代码，可直接覆盖 js/data.js 文件</p>

      <div class="space-y-4">
        <!-- 导出文章数据 -->
        <div class="p-5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)]">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-bold text-[var(--text-primary)] flex items-center gap-2">
              <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              文章数据（${ARTICLES.length} 篇）
            </h3>
            <button onclick="exportAllArticles()" class="px-4 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 text-sm font-medium hover:bg-indigo-500/20 transition-colors">
              导出全部
            </button>
          </div>
          <div id="export-articles-output"></div>
        </div>

        <!-- 导出视频数据 -->
        <div class="p-5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)]">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-bold text-[var(--text-primary)] flex items-center gap-2">
              <svg class="w-5 h-5 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              视频数据（${VIDEOS.length} 个）
            </h3>
            <button onclick="exportAllVideos()" class="px-4 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-600 text-sm font-medium hover:bg-cyan-500/20 transition-colors">
              导出全部
            </button>
          </div>
          <div id="export-videos-output"></div>
        </div>

        <!-- 导出完整 data.js -->
        <div class="p-5 rounded-xl bg-gradient-to-r from-amber-500/5 to-orange-500/5 border border-amber-500/20">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-bold text-[var(--text-primary)] flex items-center gap-2">
              <svg class="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
              完整 data.js
            </h3>
            <button onclick="exportFullData()" class="px-4 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-medium hover:shadow-lg transition-shadow">
              导出完整文件
            </button>
          </div>
          <p class="text-xs text-[var(--text-tertiary)]">导出包含 CATEGORIES + ARTICLES + VIDEOS + TAG_COLORS + 工具函数的完整 data.js</p>
          <div id="export-full-output" class="mt-3"></div>
        </div>
      </div>
    </div>
  `;
  initScrollAnimations();
}

function exportAllArticles() {
  const code = `const ARTICLES = [\n${ARTICLES.map(a => generateArticleCodeStr(a)).join(',\n')}\n];`;
  const output = document.getElementById('export-articles-output');
  output.innerHTML = `
    <div class="relative">
      <pre class="p-4 rounded-xl bg-gray-900 text-green-400 text-xs overflow-x-auto max-h-80 overflow-y-auto font-mono leading-relaxed">${escapeHtml(code)}</pre>
      <button onclick="copyToClipboard(this.parentElement.querySelector('pre').textContent)" class="absolute top-2 right-2 px-3 py-1 rounded-lg bg-white/10 text-white text-xs hover:bg-white/20 transition-colors">复制</button>
    </div>
  `;
}

function exportAllVideos() {
  const code = `const VIDEOS = [\n${VIDEOS.map(v => generateVideoCodeStr(v)).join(',\n')}\n];`;
  const output = document.getElementById('export-videos-output');
  output.innerHTML = `
    <div class="relative">
      <pre class="p-4 rounded-xl bg-gray-900 text-green-400 text-xs overflow-x-auto max-h-80 overflow-y-auto font-mono leading-relaxed">${escapeHtml(code)}</pre>
      <button onclick="copyToClipboard(this.parentElement.querySelector('pre').textContent)" class="absolute top-2 right-2 px-3 py-1 rounded-lg bg-white/10 text-white text-xs hover:bg-white/20 transition-colors">复制</button>
    </div>
  `;
}

function exportFullData() {
  // 读取当前 data.js 的内容
  const output = document.getElementById('export-full-output');
  output.innerHTML = '<p class="text-sm text-[var(--text-tertiary)]">完整 data.js 文件内容较大，建议直接复制项目中的 js/data.js 文件，并在其中添加新内容。</p>';
}

// ----- 通用工具 -----
function showCodeModal(code, title) {
  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm';
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `
    <div class="bg-[var(--bg-card)] rounded-2xl border border-[var(--border-primary)] max-w-3xl w-full mx-4 max-h-[80vh] overflow-hidden flex flex-col shadow-2xl">
      <div class="flex items-center justify-between p-4 border-b border-[var(--border-primary)]">
        <h3 class="font-bold text-[var(--text-primary)] text-sm">${title}</h3>
        <button onclick="this.closest('.fixed').remove()" class="text-[var(--text-tertiary)] hover:text-red-500 transition-colors">✕</button>
      </div>
      <div class="relative flex-1 overflow-auto">
        <pre class="p-4 text-green-400 text-xs font-mono leading-relaxed bg-gray-900 min-h-full">${escapeHtml(code)}</pre>
        <button onclick="copyToClipboard(this.parentElement.querySelector('pre').textContent)" class="absolute top-3 right-3 px-4 py-1.5 rounded-lg bg-white/10 text-white text-xs font-medium hover:bg-white/20 transition-colors flex items-center gap-1">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/></svg>
          复制代码
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function copyCode(preId) {
  const pre = document.getElementById(preId);
  if (!pre) return;
  copyToClipboard(pre.textContent);
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    // 简单的成功提示
    const toast = document.createElement('div');
    toast.className = 'fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-emerald-500 text-white text-sm font-medium shadow-lg';
    toast.textContent = '✓ 已复制到剪贴板';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  }).catch(() => {
    // fallback
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  });
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// 视频分类筛选
function filterVideos(categoryId) {
  renderVideoList(document.getElementById('app'), categoryId);
}

// ===== 渲染：视频详情页 =====
function renderVideoDetail(container, videoId) {
  const video = getVideoById(videoId);
  if (!video) {
    navigate('#/videos');
    return;
  }

  const category = getCategoryById(video.categoryId);
  const relatedArticle = video.relatedArticleId ? getArticleById(video.relatedArticleId) : null;
  const relatedVideos = VIDEOS.filter(v => v.categoryId === video.categoryId && v.id !== video.id).slice(0, 3);

  container.innerHTML = '';
  renderNavbar(container);

  const main = document.createElement('main');
  main.className = 'pt-20 page-transition';
  main.style.position = 'relative';
  main.style.zIndex = '1';

  main.innerHTML = `
    <div class="bg-mesh"></div>

    <section class="py-8 sm:py-12">
      <div class="max-w-5xl mx-auto px-4 sm:px-6">
        <div class="fade-in-up">
          <!-- 面包屑 -->
          <div class="flex items-center gap-2 text-sm text-[var(--text-tertiary)] mb-6">
            <a href="#/" class="hover:text-indigo-500 transition-colors">首页</a>
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            <a href="#/videos" class="hover:text-indigo-500 transition-colors">视频</a>
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            <a href="#/category/${category.id}" class="hover:text-indigo-500 transition-colors">${category.icon} ${category.name}</a>
          </div>

          <div class="lg:flex lg:gap-8">
            <!-- 左侧：视频播放器 -->
            <div class="lg:flex-1">
              <!-- 视频播放器区域 -->
              <div class="relative aspect-video rounded-2xl overflow-hidden bg-gradient-to-br ${category.gradient} mb-6 video-player-wrapper">
                <div class="absolute inset-0 flex items-center justify-center" id="video-player-area">
                  ${video.videoUrl ? `
                    <video id="main-video" class="w-full h-full object-cover"
                      poster="${video.thumbnail || ''}"
                      controls preload="metadata">
                      <source src="${video.videoUrl}" type="video/mp4">
                      您的浏览器不支持视频播放
                    </video>
                  ` : `
                    <!-- 占位播放器 -->
                    <div class="text-center">
                      <div class="w-20 h-20 mx-auto rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center mb-4 cursor-pointer hover:scale-110 transition-transform" onclick="this.closest('.video-player-wrapper').classList.add('show-upload')">
                        <svg class="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                      </div>
                      <p class="text-white/90 text-lg font-semibold mb-1">${video.title}</p>
                      <p class="text-white/60 text-sm">视频即将上线，敬请期待</p>
                    </div>
                  `}
                </div>
                <!-- 上传占位提示 -->
                <div class="absolute inset-0 bg-[var(--bg-primary)]/80 backdrop-blur-sm flex items-center justify-center opacity-0 pointer-events-none transition-opacity duration-300">
                  <div class="text-center p-6">
                    <div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${category.gradient} flex items-center justify-center mb-4">
                      <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
                    </div>
                    <p class="text-[var(--text-primary)] font-semibold mb-1">等待上传</p>
                    <p class="text-sm text-[var(--text-secondary)]">管理后台可上传视频文件</p>
                  </div>
                </div>
              </div>

              <!-- 视频信息 -->
              <h1 class="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] mb-2">${video.title}</h1>
              <p class="text-base text-[var(--text-secondary)] mb-4">${video.subtitle}</p>

              <!-- 视频元信息 -->
              <div class="flex flex-wrap items-center gap-3 mb-6 pb-6 border-b border-[var(--border-primary)]">
                <span class="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-gradient-to-r ${category.gradient} text-white font-medium">${category.icon} ${category.name}</span>
                <span class="text-xs px-2.5 py-1 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-secondary)]">${video.difficulty}</span>
                <span class="text-xs text-[var(--text-tertiary)] flex items-center gap-1">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  ${video.duration}
                </span>
                <span class="text-xs text-[var(--text-tertiary)] flex items-center gap-1">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                  ${formatViews(video.views)}
                </span>
                <span class="text-xs text-[var(--text-tertiary)]">${video.date}</span>
              </div>

              <!-- 视频详细描述 -->
              <div class="mb-8 fade-in-up">
                <h2 class="text-lg font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                  <span class="w-1 h-5 rounded-full bg-gradient-to-b ${category.gradient}"></span>
                  视频内容
                </h2>
                <p class="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">${video.description}</p>
              </div>

              <!-- 标签 -->
              <div class="mb-6 fade-in-up">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-sm text-[var(--text-tertiary)]">标签：</span>
                  ${video.tags.map(tag => `
                    <span class="text-xs px-3 py-1 rounded-full bg-gradient-to-r ${getTagColor(tag)} text-white cursor-pointer" onclick="doSearch('${tag}')">${tag}</span>
                  `).join('')}
                </div>
              </div>

              <!-- 关联文章 -->
              ${relatedArticle ? `
                <div class="mb-8 fade-in-up">
                  <h2 class="text-lg font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                    <span class="w-1 h-5 rounded-full bg-gradient-to-b ${category.gradient}"></span>
                    延伸阅读
                  </h2>
                  <a href="#/article/${relatedArticle.id}"
                    class="group block p-4 sm:p-5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)] hover:border-indigo-500/30 transition-all magnetic-hover">
                    <div class="flex items-start gap-3">
                      <span class="text-xs px-2.5 py-0.5 rounded-full bg-gradient-to-r ${category.gradient} text-white font-medium whitespace-nowrap mt-0.5">文章</span>
                      <div class="flex-1 min-w-0">
                        <h3 class="font-bold text-[var(--text-primary)] group-hover:text-indigo-500 transition-colors line-clamp-1 mb-1">${relatedArticle.title}</h3>
                        <p class="text-sm text-[var(--text-secondary)] line-clamp-2">${relatedArticle.subtitle}</p>
                        <span class="text-xs text-[var(--text-tertiary)] mt-1 inline-block">${relatedArticle.readTime} 分钟阅读</span>
                      </div>
                    </div>
                  </a>
                </div>
              ` : ''}
            </div>

            <!-- 右侧：相关视频推荐 -->
            <div class="lg:w-80 mt-8 lg:mt-0">
              <h3 class="text-base font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                相关视频
              </h3>
              <div class="space-y-3">
                ${relatedVideos.map((rv, i) => {
                  const rvCat = getCategoryById(rv.categoryId);
                  return `
                    <a href="#/video/${rv.id}"
                      class="fade-in-up group flex gap-3 p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)] hover:border-indigo-500/30 transition-all magnetic-hover"
                      style="transition-delay: ${i * 60}ms">
                      <div class="w-28 flex-shrink-0 aspect-video rounded-lg bg-gradient-to-br ${rvCat.gradient} flex items-center justify-center overflow-hidden relative">
                        <svg class="w-5 h-5 text-white/80 group-hover:text-white transition-colors" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                        <span class="absolute bottom-1 right-1 text-[10px] text-white bg-black/50 px-1 rounded">${rv.duration}</span>
                      </div>
                      <div class="flex-1 min-w-0">
                        <h4 class="text-sm font-medium text-[var(--text-primary)] group-hover:text-indigo-500 transition-colors line-clamp-2">${rv.title}</h4>
                        <p class="text-xs text-[var(--text-tertiary)] mt-1">${formatViews(rv.views)}</p>
                      </div>
                    </a>
                  `;
                }).join('')}
                ${relatedVideos.length === 0 ? '<p class="text-sm text-[var(--text-tertiary)] text-center py-4">暂无相关视频</p>' : ''}
              </div>

              <!-- 更多视频按钮 -->
              <a href="#/videos" class="block mt-4 text-center py-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)] text-sm font-medium text-indigo-500 hover:bg-indigo-500/5 transition-colors">
                查看全部视频 →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  container.appendChild(main);
  renderFooter(container);
  initScrollAnimations();
}

// ===== 渲染：搜索页 =====
function renderSearch(container, query = '') {
  container.innerHTML = '';
  renderNavbar(container);

  const results = query ? searchArticles(query) : [];
  const videoResults = query ? searchVideos(query) : [];

  const main = document.createElement('main');
  main.className = 'pt-20 page-transition';
  main.style.position = 'relative';
  main.style.zIndex = '1';

  main.innerHTML = `
    <div class="bg-mesh"></div>

    <section class="py-12 sm:py-16">
      <div class="max-w-3xl mx-auto px-4 sm:px-6">
        <div class="fade-in-up">
          <h1 class="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mb-6">
            ${query ? `搜索「${query}」` : '搜索知识'}
          </h1>
          <div class="relative mb-8">
            <input type="text" id="search-page-input"
              value="${query}"
              placeholder="输入关键词搜索..."
              class="w-full px-5 py-3.5 pl-12 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 transition-all text-base"
              onkeydown="if(event.key==='Enter')doSearch(this.value)"
            />
            <svg class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
        </div>

        ${query ? `
          <div class="mb-4 text-sm text-[var(--text-tertiary)]">
            找到 ${results.length} 篇文章${videoResults.length > 0 ? `，${videoResults.length} 个视频` : ''}
          </div>
          ${videoResults.length > 0 ? `
            <div class="mb-8">
              <h3 class="text-base font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                视频结果
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${videoResults.slice(0, 4).map((video, i) => {
                  const cat = getCategoryById(video.categoryId);
                  return `
                    <a href="#/video/${video.id}"
                      class="fade-in-up group flex gap-3 p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)] magnetic-hover"
                      style="transition-delay: ${i * 60}ms">
                      <div class="w-32 flex-shrink-0 aspect-video rounded-lg bg-gradient-to-br ${cat.gradient} flex items-center justify-center overflow-hidden relative">
                        <svg class="w-5 h-5 text-white/80" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                        <span class="absolute bottom-1 right-1 text-[10px] text-white bg-black/50 px-1 rounded">${video.duration}</span>
                      </div>
                      <div class="flex-1 min-w-0">
                        <h3 class="text-sm font-bold text-[var(--text-primary)] group-hover:text-indigo-500 transition-colors line-clamp-2">${video.title}</h3>
                        <p class="text-xs text-[var(--text-secondary)] line-clamp-1 mt-1">${video.subtitle}</p>
                        <span class="text-xs text-[var(--text-tertiary)] mt-1 inline-block">${cat.icon} ${cat.name} · ${video.duration}</span>
                      </div>
                    </a>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}
          ${results.length > 0 ? `
            <div>
              <h3 class="text-base font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                文章结果
              </h3>
              <div class="space-y-4">
                ${results.map((article, i) => {
                const cat = getCategoryById(article.categoryId);
                return `
                  <a href="#/article/${article.id}"
                    class="fade-in-up group block bg-[var(--bg-card)] rounded-2xl p-5 border border-[var(--border-primary)] magnetic-hover"
                    style="transition-delay: ${i * 60}ms">
                    <div class="flex items-center gap-2 mb-2">
                      <span class="text-xs px-2.5 py-0.5 rounded-full bg-gradient-to-r ${cat.gradient} text-white font-medium">${cat.icon} ${cat.name}</span>
                      <span class="text-xs text-[var(--text-tertiary)]">${article.readTime} 分钟 · ${article.difficulty}</span>
                    </div>
                    <h2 class="text-lg font-bold text-[var(--text-primary)] mb-1 group-hover:text-indigo-500 transition-colors">${article.title}</h2>
                    <p class="text-sm text-[var(--text-secondary)] line-clamp-2">${article.subtitle}</p>
                    <div class="flex items-center gap-2 mt-3">
                      ${article.tags.map(tag => `
                        <span class="text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${getTagColor(tag)} text-white">${tag}</span>
                      `).join('')}
                    </div>
                  </a>
                `;
              }).join('')}
              </div>
            </div>
          ` : `
            <div class="text-center py-16">
              <div class="text-6xl mb-4">🔍</div>
              <h3 class="text-lg font-semibold text-[var(--text-primary)] mb-2">没有找到相关内容</h3>
              <p class="text-[var(--text-secondary)] text-sm">试试换个关键词？或者浏览我们的行业分类</p>
              <a href="#/" class="inline-block mt-4 px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-medium hover:shadow-lg transition-shadow">浏览分类</a>
            </div>
          `}
        ` : `
          <!-- 热门搜索 -->
          <div class="fade-in-up">
            <h3 class="text-lg font-bold text-[var(--text-primary)] mb-4">热门搜索</h3>
            <div class="flex flex-wrap gap-2">
              ${['市盈率', '基金定投', 'AI', '劳动法', '体检报告', '新能源', '保险', 'HPV', '考研', '房贷'].map(tag => `
                <button onclick="doSearch('${tag}')"
                  class="px-4 py-2 rounded-full bg-[var(--bg-card)] border border-[var(--border-primary)] text-sm text-[var(--text-secondary)] hover:border-indigo-500/30 hover:text-indigo-500 transition-all magnetic-hover">
                  ${tag}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- 所有分类 -->
          <div class="mt-10 fade-in-up">
            <h3 class="text-lg font-bold text-[var(--text-primary)] mb-4">浏览行业分类</h3>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              ${CATEGORIES.map(cat => `
                <a href="#/category/${cat.id}"
                  class="bg-[var(--bg-card)] rounded-xl p-4 border border-[var(--border-primary)] text-center magnetic-hover hover:border-indigo-500/30 transition-all">
                  <span class="text-3xl">${cat.icon}</span>
                  <p class="font-medium text-sm text-[var(--text-primary)] mt-1">${cat.name}</p>
                </a>
              `).join('')}
            </div>
          </div>
        `}
      </div>
    </section>
  `;

  container.appendChild(main);
  renderFooter(container);
  initScrollAnimations();

  // 聚焦搜索框
  setTimeout(() => {
    const input = document.getElementById('search-page-input');
    if (input) input.focus();
  }, 300);
}

// ===== 工具函数 =====

// 格式化文章内容（简单的 Markdown 转 HTML）
function formatContent(content) {
  let html = content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n- /g, '</p><li>')
    .replace(/\n(\d+)\. /g, '</p><li>');

  // 包裹列表项
  html = html.replace(/(<li>.*?)(?=<\/p>|$)/gs, (match) => {
    return match.replace(/<li>(.*?)(?=<li>|$)/gs, '<li class="ml-4 list-disc text-[var(--text-secondary)]">$1</li>');
  });

  if (!html.startsWith('<')) html = '<p>' + html + '</p>';

  return html;
}

// 搜索
function doSearch(query) {
  if (!query || !query.trim()) return;
  navigate('#/search');
  // 延迟一帧以确保搜索页已渲染
  setTimeout(() => renderSearch(document.getElementById('app'), query.trim()), 50);
}

// 获取相邻文章
function getAdjacentArticles(currentId) {
  const idx = ARTICLES.findIndex(a => a.id === currentId);
  const prev = idx > 0 ? ARTICLES[idx - 1] : null;
  const next = idx < ARTICLES.length - 1 ? ARTICLES[idx + 1] : null;
  return [prev, next];
}

// 初始化应用
document.addEventListener('DOMContentLoaded', initApp);
