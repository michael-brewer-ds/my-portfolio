(() => {
  const projects = [
    { href: 'video-game-sales-analysis.html', title: 'Video Game Sales Forecasting Analysis' },
    { href: 'video-to-shorts.html', title: 'Video to Shorts + Speak Your Book' },
    { href: 'instacart-analysis.html', title: 'Instacart Market Basket Analysis' },
    { href: 'megaline-analysis.html', title: 'Megaline Statistical Data Analysis' }
  ];
  const currentPage = window.location.pathname.split('/').pop();
  const currentIndex = projects.findIndex(project => project.href === currentPage);
  const navigation = document.querySelector('.project-navigation');

  if (currentIndex < 0 || !navigation) {
    return;
  }

  const previous = projects[(currentIndex - 1 + projects.length) % projects.length];
  const next = projects[(currentIndex + 1) % projects.length];
  const createLink = (href, text, label) => {
    const link = document.createElement('a');
    link.className = 'floating-nav-button';
    link.href = href;
    link.textContent = text;
    link.setAttribute('aria-label', label);
    link.title = label;
    return link;
  };

  navigation.replaceChildren(
    createLink(previous.href, '← Previous', `Previous project: ${previous.title}`),
    createLink('index.html#projects', 'All Projects', 'All projects'),
    createLink(next.href, 'Next →', `Next project: ${next.title}`)
  );
})();
