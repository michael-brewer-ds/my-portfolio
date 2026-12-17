(() => {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const period = () => {
    const hour = new Date().getHours();
    return hour >= 7 && hour < 19 ? 'day' : 'night';
  };
  const periodKey = () => {
    const now = new Date();
    const currentPeriod = period();
    if (currentPeriod === 'night' && now.getHours() < 7) {
      now.setDate(now.getDate() - 1);
    }
    return [now.getFullYear(), now.getMonth() + 1, now.getDate(), currentPeriod].join('-');
  };
  const automatic = () => period() === 'night' || media.matches ? 'dark' : 'light';
  const readOverride = () => {
    try {
      const override = JSON.parse(sessionStorage.getItem('portfolio-theme-override'));
      return override &&
        override.period === periodKey() &&
        override.system === media.matches &&
        ['light', 'dark'].includes(override.theme)
        ? override.theme
        : null;
    } catch {
      return null;
    }
  };
  const apply = theme => {
    document.documentElement.dataset.theme = theme;
    let themeColor = document.querySelector('meta[name="theme-color"]');
    if (!themeColor) {
      themeColor = document.createElement('meta');
      themeColor.name = 'theme-color';
      document.head.append(themeColor);
    }
    themeColor.content = theme === 'light' ? '#f5f8fc' : '#08172d';
  };
  const set = theme => {
    try {
      sessionStorage.setItem('portfolio-theme-override', JSON.stringify({
        theme,
        period: periodKey(),
        system: media.matches
      }));
    } catch {}
    apply(theme);
  };

  apply(readOverride() || automatic());
  window.portfolioTheme = { apply, automatic, media, readOverride, set };

  const updateAutomaticTheme = () => {
    if (!readOverride()) {
      apply(automatic());
    }
    updateToggle();
  };
  const updateToggle = () => {
    const toggle = document.getElementById('theme-toggle');
    if (!toggle) {
      return;
    }
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    const label = `${nextTheme[0].toUpperCase()}${nextTheme.slice(1)} mode`;
    toggle.setAttribute('aria-label', `Switch to ${label.toLowerCase()}`);
    toggle.title = `Switch to ${label.toLowerCase()}`;
    const icon = toggle.querySelector('.theme-toggle-icon');
    const text = toggle.querySelector('.theme-toggle-label');
    if (icon) {
      icon.textContent = nextTheme === 'light' ? '☼' : '☾';
    }
    if (text) {
      text.textContent = label;
    }
  };
  const createToggle = () => {
    let toggle = document.getElementById('theme-toggle');
    if (!toggle) {
      toggle = document.createElement('button');
      toggle.id = 'theme-toggle';
      toggle.type = 'button';
      toggle.className = 'theme-toggle';

      const icon = document.createElement('span');
      icon.className = 'theme-toggle-icon';
      icon.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.className = 'theme-toggle-label';
      toggle.append(icon, label);

      const header = document.querySelector('header');
      const layout = header?.querySelector('.header-layout, .container > div') || header;
      const nav = layout?.querySelector('nav');
      if (nav) {
        layout.insertBefore(toggle, nav);
      } else if (layout) {
        layout.append(toggle);
      } else {
        toggle.dataset.floating = 'true';
        document.body.prepend(toggle);
      }
    }

    if (toggle.dataset.themeBound !== 'true') {
      toggle.addEventListener('click', () => {
        set(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
        updateToggle();
      });
      toggle.dataset.themeBound = 'true';
    }
    updateToggle();
  };
  const setupToggle = () => {
    if (document.querySelector('.floating-project-nav')) {
      document.body.classList.add('has-floating-project-nav');
    }
    createToggle();
    const menuToggle = document.querySelector('header .menu-toggle');
    const pageNav = document.querySelector('header nav');
    if (menuToggle && pageNav) {
      if (!pageNav.id) {
        pageNav.id = 'portfolio-navigation';
      }
      menuToggle.setAttribute('aria-controls', pageNav.id);
      const updateMenuState = () => {
        menuToggle.setAttribute('aria-expanded', String(pageNav.classList.contains('open')));
      };
      updateMenuState();
      new MutationObserver(updateMenuState).observe(pageNav, {
        attributes: true,
        attributeFilter: ['class']
      });
    }
    media.addEventListener('change', updateAutomaticTheme);
    window.setInterval(updateAutomaticTheme, 60_000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        updateAutomaticTheme();
      }
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupToggle, { once: true });
  } else {
    setupToggle();
  }
})();
