/* ==========================================================================
   Bio Factory — Shared UI Shell, CMS JSON Loader, Video Modal, Filters & Quiz
   Loads all editable site content from content/*.json (managed via Pages CMS
   and auto-synced daily from YouTube @BioFactory01).
   ========================================================================== */

(function () {
  let DATA = null;
  let site = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function waLink(message) {
    return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  function ytThumb(videoId) {
    return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  }

  async function fetchJSON(path) {
    const res = await fetch(path, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Failed to load ${path} (${res.status})`);
    return res.json();
  }

  async function loadContent() {
    const [siteData, videosData, playlistsData, coursesData, resourcesData, mcqsData, communityData] =
      await Promise.all([
        fetchJSON('content/site.json'),
        fetchJSON('content/videos.json'),
        fetchJSON('content/playlists.json'),
        fetchJSON('content/courses.json'),
        fetchJSON('content/resources.json'),
        fetchJSON('content/mcqs.json'),
        fetchJSON('content/community.json')
      ]);

    return {
      site: siteData,
      videos: videosData.items || [],
      playlists: playlistsData.items || [],
      courses: coursesData.items || [],
      resources: resourcesData.items || [],
      mcqs: mcqsData.items || [],
      testimonials: communityData.testimonials || [],
      faqs: communityData.faqs || []
    };
  }

  // Faithfully recreated BIOFACTORY vector logo matching @BioFactory01 avatar branding
  function brandLogoSVG(darkMode = false) {
    const factoryColor = darkMode ? '#F4F8F2' : '#0F1F1A';
    const subColor = darkMode ? '#B7D4BE' : '#2C4037';
    const leafCutout = darkMode ? '#0E2418' : '#FFFFFF';
    const gradId = darkMode ? 'bfGradDark' : 'bfGradLight';
    return `
      <svg class="brand-svg" viewBox="0 0 330 68" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Bio Factory — Learn Explore Grow">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#84C826"/>
            <stop offset="55%" stop-color="#2E8B35"/>
            <stop offset="100%" stop-color="#0A662E"/>
          </linearGradient>
        </defs>
        <text x="0" y="42" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="42" letter-spacing="-1.5" fill="url(#${gradId})">BI</text>
        <g transform="translate(46, 5)">
          <circle cx="21" cy="21" r="20.5" fill="url(#${gradId})"/>
          <path d="M31 11C20 11 11 17 11 29.5C15 29.5 19.5 29.2 23.5 26.8C28.8 23.6 31.2 17.8 31 11Z" fill="${leafCutout}"/>
          <path d="M12.5 29C17 24.5 22.5 19.8 28.8 14.5" stroke="url(#${gradId})" stroke-width="2.1" stroke-linecap="round"/>
        </g>
        <text x="93" y="42" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="42" letter-spacing="-1.2" fill="${factoryColor}">FACTORY</text>
        <text x="26" y="61" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="11.5" letter-spacing="3.2" fill="${subColor}">LEARN  <tspan fill="#6DB328">|</tspan>  EXPLORE  <tspan fill="#6DB328">|</tspan>  GROW</text>
      </svg>
    `;
  }

  const ICONS = {
    play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    youtube: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>',
    whatsapp: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.8 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-2-.1-.5-.1-1.1-.4-1.9-.7-3.3-1.4-5.4-4.7-5.6-4.9-.2-.2-1.3-1.8-1.3-3.4s.8-2.4 1.1-2.7c.3-.3.6-.4.8-.4h.6c.2 0 .4-.1.7.5.2.6.9 2.1.9 2.3.1.2.1.3 0 .5-.1.2-.2.3-.3.5l-.5.5c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.8.3.2.5.1.7-.1.2-.2.8-.9 1-1.3.2-.3.4-.3.7-.2.3.1 1.9.9 2.2 1.1.3.2.6.2.6.4.1.2.1.9-.1 1.5z"/></svg>',
    check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
  };

  // ---------- 1. Inject Shared Header, Footer, WhatsApp Pill & Modal ----------
  function mountShell() {
    const activePage = document.body.dataset.page || 'home';
    const navItems = [
      { id: 'home', label: 'Home', href: 'index.html' },
      { id: 'about', label: 'About', href: 'about.html' },
      { id: 'courses', label: 'Courses', href: 'courses.html' },
      { id: 'videos', label: 'Videos', href: 'videos.html' },
      { id: 'resources', label: 'Notes & Quiz', href: 'resources.html' },
      { id: 'contact', label: 'Contact', href: 'contact.html' }
    ];

    const headerMount = document.getElementById('site-header-mount');
    if (headerMount) {
      const announce = site.announcement && site.announcement.enabled
        ? `<div class="announcement-bar">
             <div class="container announcement-inner">
               <span class="announcement-badge">${esc(site.announcement.badge)}</span>
               <span>${esc(site.announcement.text)}</span>
               <a class="announcement-cta" href="${esc(site.announcement.ctaUrl)}">${esc(site.announcement.ctaLabel)} →</a>
             </div>
           </div>`
        : '';

      headerMount.innerHTML = `
        ${announce}
        <header class="site-header">
          <div class="container header-inner">
            <a class="brand-lockup" href="index.html" aria-label="Bio Factory Home">
              ${brandLogoSVG(false)}
            </a>
            <nav aria-label="Main navigation">
              <ul class="nav-links">
                ${navItems
                  .map(
                    (n) =>
                      `<li><a href="${n.href}" class="${activePage === n.id ? 'active' : ''}">${esc(n.label)}</a></li>`
                  )
                  .join('')}
              </ul>
            </nav>
            <div class="header-actions">
              <a class="btn btn-youtube btn-sm btn-desktop-only" href="${site.youtubeSubscribeUrl}" target="_blank" rel="noopener">
                ${ICONS.youtube} Subscribe
              </a>
              <button class="mobile-toggle" id="mobile-menu-open" aria-label="Open menu">
                ${ICONS.menu}
              </button>
            </div>
          </div>
        </header>
        <div class="mobile-drawer" id="mobile-drawer" aria-hidden="true">
          <div class="mobile-drawer-panel">
            <div class="mobile-drawer-head">
              <strong style="font-family:var(--font-serif);font-size:1.2rem;">${esc(site.brandName)}</strong>
              <button class="modal-close" id="mobile-menu-close" aria-label="Close menu">${ICONS.close}</button>
            </div>
            <div class="mobile-drawer-nav">
              ${navItems
                .map(
                  (n) =>
                    `<a href="${n.href}" class="${activePage === n.id ? 'active' : ''}">${esc(n.label)}</a>`
                )
                .join('')}
            </div>
            <div style="margin-top:auto;display:flex;flex-direction:column;gap:10px;">
              <a class="btn btn-youtube" href="${site.youtubeSubscribeUrl}" target="_blank" rel="noopener">${ICONS.youtube} Subscribe on YouTube</a>
              <a class="btn btn-whatsapp" href="${waLink('Hello Rekha Ma’am, I found Bio Factory online and would like to enquire about Biology classes / doubts.')}" target="_blank" rel="noopener">${ICONS.whatsapp} WhatsApp ${esc(site.phoneDisplay)}</a>
            </div>
          </div>
        </div>
      `;

      const drawer = document.getElementById('mobile-drawer');
      document.getElementById('mobile-menu-open')?.addEventListener('click', () => {
        drawer.classList.add('open');
        drawer.setAttribute('aria-hidden', 'false');
      });
      const closeDrawer = () => {
        drawer.classList.remove('open');
        drawer.setAttribute('aria-hidden', 'true');
      };
      document.getElementById('mobile-menu-close')?.addEventListener('click', closeDrawer);
      drawer?.addEventListener('click', (e) => {
        if (e.target === drawer) closeDrawer();
      });
    }

    const extraSocials = [
      site.instagramUrl
        ? `<a class="btn btn-secondary btn-sm" href="${esc(site.instagramUrl)}" target="_blank" rel="noopener">Instagram</a>`
        : '',
      site.telegramUrl
        ? `<a class="btn btn-secondary btn-sm" href="${esc(site.telegramUrl)}" target="_blank" rel="noopener">Telegram</a>`
        : ''
    ]
      .filter(Boolean)
      .join('');

    const footerMount = document.getElementById('site-footer-mount');
    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <a href="index.html" style="display:inline-block;margin-bottom:14px;">${brandLogoSVG(true)}</a>
                <p style="font-size:14.5px;line-height:1.65;margin:0 0 18px;max-width:36ch;color:#c3d8c9;">
                  <strong>${esc(site.channelTitle)}</strong> — dedicated to Class 11 &amp; 12 Biology students and NEET aspirants. Calm teaching, crystal-clear NCERT concepts, and exam-tested strategy.
                </p>
                <div style="display:flex;gap:10px;flex-wrap:wrap;">
                  <a class="btn btn-youtube btn-sm" href="${site.youtubeSubscribeUrl}" target="_blank" rel="noopener">${ICONS.youtube} ${esc(site.handle)}</a>
                  <a class="btn btn-whatsapp btn-sm" href="${waLink('Hello Rekha Ma’am, I would like to connect regarding Bio Factory Biology classes.')}" target="_blank" rel="noopener">${ICONS.whatsapp} WhatsApp</a>
                  ${extraSocials}
                </div>
              </div>
              <div>
                <h4 class="footer-heading">Explore Pages</h4>
                <ul class="footer-links">
                  ${navItems.map((n) => `<li><a href="${n.href}">${esc(n.label)}</a></li>`).join('')}
                </ul>
              </div>
              <div>
                <h4 class="footer-heading">Popular NCERT Series</h4>
                <ul class="footer-links">
                  ${DATA.playlists
                    .slice(0, 5)
                    .map(
                      (p) =>
                        `<li><a href="https://www.youtube.com/playlist?list=${esc(p.id)}" target="_blank" rel="noopener">${esc(p.title.replace('NCERT: ', '').replace('NCERT Class 11: ', ''))}</a></li>`
                    )
                    .join('')}
                </ul>
              </div>
              <div>
                <h4 class="footer-heading">Schedule &amp; Contact</h4>
                <ul class="footer-links">
                  <li><strong>Educator:</strong> ${esc(site.educatorName)}</li>
                  <li><strong>Phone / WhatsApp:</strong> <a href="${waLink('Hello Rekha Ma’am!')}" target="_blank" rel="noopener">${esc(site.phoneDisplay)}</a></li>
                  <li><strong>Uploads:</strong> Every Wednesday &amp; Friday</li>
                  <li><strong>Daily:</strong> Concept-Clearing Shorts</li>
                  <li><strong>Mode:</strong> ${esc(site.location)}</li>
                </ul>
              </div>
            </div>
            <div class="footer-bottom">
              <span>© ${new Date().getFullYear()} ${esc(site.brandName)} — ${esc(site.channelTitle)} (${esc(site.handle)}). All rights reserved.</span>
              <span>${esc(site.tagline)}</span>
            </div>
          </div>
        </footer>
        <a class="whatsapp-float" href="${waLink('Hello Rekha Ma’am! I visited the Bio Factory website and have a Biology / batch enquiry.')}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp with ${esc(site.educatorName)}">
          ${ICONS.whatsapp}
          <span>Chat with Rekha Ma’am</span>
        </a>
        <div class="modal-backdrop" id="video-modal" role="dialog" aria-modal="true" aria-labelledby="modal-video-title">
          <div class="modal-dialog">
            <div class="modal-video-box" id="modal-video-box"></div>
            <div class="modal-body">
              <div class="modal-top">
                <div>
                  <span class="chip" id="modal-video-chapter"></span>
                  <h3 id="modal-video-title" style="margin:10px 0 6px;font-family:var(--font-serif);"></h3>
                  <p id="modal-video-summary" style="margin:0;color:var(--ink-secondary);font-size:14.5px;"></p>
                </div>
                <button class="modal-close" id="modal-close-btn" aria-label="Close video player">${ICONS.close}</button>
              </div>
              <div class="modal-actions">
                <a class="btn btn-youtube btn-sm" id="modal-yt-link" href="#" target="_blank" rel="noopener">${ICONS.youtube} Watch on YouTube</a>
                <a class="btn btn-whatsapp btn-sm" id="modal-wa-link" href="#" target="_blank" rel="noopener">${ICONS.whatsapp} Ask a Doubt on This Topic</a>
              </div>
            </div>
          </div>
        </div>
      `;
    }
  }

  // ---------- 2. Video Lightbox Modal ----------
  function openVideoModal(videoId) {
    const vid = DATA.videos.find((v) => v.id === videoId);
    const modal = document.getElementById('video-modal');
    if (!modal) return;
    const box = document.getElementById('modal-video-box');
    const titleEl = document.getElementById('modal-video-title');
    const chapEl = document.getElementById('modal-video-chapter');
    const sumEl = document.getElementById('modal-video-summary');
    const ytLink = document.getElementById('modal-yt-link');
    const waAnchor = document.getElementById('modal-wa-link');

    const title = vid ? vid.title : 'Clear Biology with Rekha Lesson';
    const chapter = vid ? `${vid.chapter} • ${vid.level}` : 'NCERT Biology';
    const summary = vid ? vid.summary : 'Step-by-step NCERT Biology lesson from @BioFactory01.';
    const ytUrl = vid && vid.type === 'short'
      ? `https://www.youtube.com/shorts/${videoId}`
      : `https://www.youtube.com/watch?v=${videoId}`;

    box.innerHTML = `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0" title="${esc(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
    titleEl.textContent = title;
    chapEl.textContent = chapter;
    sumEl.textContent = summary;
    ytLink.href = ytUrl;
    waAnchor.href = waLink(`Hello Rekha Ma’am, I just watched "${title}" on Bio Factory and have a doubt / question: `);

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeVideoModal() {
    const modal = document.getElementById('video-modal');
    if (!modal) return;
    modal.classList.remove('open');
    const box = document.getElementById('modal-video-box');
    if (box) box.innerHTML = '';
    document.body.style.overflow = '';
  }

  window.openBioVideo = openVideoModal;

  function wireGlobalModalEvents() {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-video-id]');
      if (trigger) {
        e.preventDefault();
        openVideoModal(trigger.dataset.videoId);
        return;
      }
      if (e.target.closest('#modal-close-btn') || e.target.id === 'video-modal') {
        closeVideoModal();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeVideoModal();
    });
  }

  // ---------- 3. Shared Card Renderers ----------
  function renderVideoCard(v) {
    const isShort = v.type === 'short';
    return `
      <article class="video-card" data-video-id="${esc(v.id)}" tabindex="0" role="button" aria-label="Play ${esc(v.title)}">
        <div class="video-thumb-wrap">
          <img src="${ytThumb(v.id)}" alt="${esc(v.title)}" loading="lazy" />
          <span class="video-type-pill ${isShort ? 'is-short' : ''}">${isShort ? 'Daily Short' : esc(v.chapter)}</span>
          <span class="video-duration">${esc(v.duration)}</span>
          <div class="video-play-overlay">
            <span class="video-play-circle">${ICONS.play}</span>
          </div>
        </div>
        <div class="video-card-body">
          <div class="video-meta-row">
            <span>${esc(v.level)}</span>
            <span style="color:var(--ink-muted);">${esc(v.date)}</span>
          </div>
          <h3>${esc(v.title)}</h3>
          <p>${esc(v.summary)}</p>
        </div>
      </article>
    `;
  }

  function renderShortCard(v) {
    return `
      <article class="short-card" data-video-id="${esc(v.id)}" tabindex="0" role="button" aria-label="Play short ${esc(v.title)}">
        <img src="${ytThumb(v.id)}" alt="${esc(v.title)}" loading="lazy" />
        <div class="short-card-overlay">
          <span class="short-tag">SHORT • ${esc(v.duration)}</span>
          <div>
            <div class="short-chapter">${esc(v.chapter)}</div>
            <div class="short-title">${esc(v.title)}</div>
          </div>
        </div>
      </article>
    `;
  }

  function renderPlaylistCard(p) {
    return `
      <article class="playlist-card">
        <div class="playlist-top">
          <span class="chip">${esc(p.unit)}</span>
          <span style="font-family:var(--font-mono);font-size:12px;color:var(--ink-muted);">${esc(p.count)}</span>
        </div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.description)}</p>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:6px;">
          <a class="playlist-link" href="https://www.youtube.com/playlist?list=${esc(p.id)}" target="_blank" rel="noopener">
            Open Playlist ${ICONS.arrow}
          </a>
          <button class="btn btn-ghost btn-sm" data-video-id="${esc(p.coverVideoId)}" type="button">Preview</button>
        </div>
      </article>
    `;
  }

  function renderCourseCard(c) {
    const waMsg = `Hello Rekha Ma’am, I am interested in "${c.title}" at Bio Factory. Could you please share batch timings and fee details?`;
    return `
      <article class="course-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <span class="chip chip-amber">${esc(c.badge)}</span>
          <span style="font-family:var(--font-mono);font-size:12px;color:var(--green-deep);font-weight:600;">${esc(c.duration)}</span>
        </div>
        <div>
          <h3 style="font-size:1.5rem;margin-bottom:8px;">${esc(c.title)}</h3>
          <p style="margin:0;color:var(--ink-secondary);font-size:15px;">${esc(c.summary)}</p>
        </div>
        <div class="course-meta-grid">
          <div><span>Designed For</span><strong>${esc(c.audience)}</strong></div>
          <div><span>Schedule</span><strong>${esc(c.schedule)}</strong></div>
        </div>
        <ul class="check-list">
          ${(c.highlights || [])
            .map((h) => `<li><span class="check-icon">${ICONS.check}</span><span>${esc(h)}</span></li>`)
            .join('')}
        </ul>
        <div class="course-actions">
          <a class="btn btn-primary" href="contact.html?course=${encodeURIComponent(c.title)}">${esc(c.ctaText || 'Enquire Now')}</a>
          <a class="btn btn-whatsapp" href="${waLink(waMsg)}" target="_blank" rel="noopener">${ICONS.whatsapp} WhatsApp</a>
        </div>
      </article>
    `;
  }

  // ---------- 4. Page Initializers ----------
  function applyDynamicHeroFields() {
    if (site.heroEyebrow) {
      const el = document.getElementById('hero-eyebrow');
      if (el) el.textContent = site.heroEyebrow;
    }
    if (site.heroHeadline) {
      const el = document.getElementById('hero-headline');
      if (el) {
        el.innerHTML = esc(site.heroHeadline).replace('step by step', '<em>step by step</em>');
      }
    }
    if (site.heroSubheadline) {
      const el = document.getElementById('hero-subheadline');
      if (el) el.textContent = site.heroSubheadline;
    }
    if (site.portraitImage) {
      document.querySelectorAll('.educator-photo').forEach((img) => {
        img.src = site.portraitImage;
      });
    }
  }

  function initHome() {
    applyDynamicHeroFields();

    const statsEl = document.getElementById('home-stats');
    if (statsEl) {
      statsEl.innerHTML = (site.stats || [])
        .map(
          (s) => `
          <div class="stat-card">
            <div class="stat-value">${esc(s.value)}</div>
            <div class="stat-label">${esc(s.label)}</div>
          </div>`
        )
        .join('');
    }

    const latestBtn = document.getElementById('hero-latest-video');
    const latest = DATA.videos[0];
    if (latestBtn && latest) {
      latestBtn.dataset.videoId = latest.id;
      latestBtn.innerHTML = `
        <div class="latest-thumb">
          <img src="${ytThumb(latest.id)}" alt="${esc(latest.title)}" />
          <span class="latest-play-mini">${ICONS.play}</span>
        </div>
        <div style="min-width:0;">
          <div class="latest-meta-label">Latest Upload • ${esc(latest.duration)}</div>
          <div class="latest-meta-title">${esc(latest.title)}</div>
        </div>
      `;
    }

    const countLink = document.getElementById('hero-video-count-link');
    if (countLink) {
      countLink.textContent = `Browse all ${DATA.videos.length} curated lessons →`;
    }

    const featuredEl = document.getElementById('home-featured-videos');
    if (featuredEl) {
      const featured = DATA.videos.filter((v) => v.type === 'video' && v.featured).slice(0, 6);
      featuredEl.innerHTML = featured.map(renderVideoCard).join('');
    }

    const shortsEl = document.getElementById('home-shorts');
    if (shortsEl) {
      const shorts = DATA.videos.filter((v) => v.type === 'short').slice(0, 5);
      shortsEl.innerHTML = shorts.map(renderShortCard).join('');
    }

    const playlistsEl = document.getElementById('home-playlists');
    if (playlistsEl) {
      playlistsEl.innerHTML = DATA.playlists.slice(0, 6).map(renderPlaylistCard).join('');
    }

    const testimonialsEl = document.getElementById('home-testimonials');
    if (testimonialsEl) {
      testimonialsEl.innerHTML = DATA.testimonials
        .map(
          (t) => `
          <article class="testimonial-card">
            <div class="stars" aria-label="5 out of 5 stars">★★★★★</div>
            <p class="testimonial-quote">“${esc(t.quote)}”</p>
            <div class="testimonial-author">
              <strong>${esc(t.name)}</strong>
              <span>${esc(t.role)}</span>
            </div>
          </article>`
        )
        .join('');
    }
  }

  function initAbout() {
    applyDynamicHeroFields();
  }

  function initCourses() {
    const grid = document.getElementById('courses-grid');
    if (grid) {
      grid.innerHTML = DATA.courses.map(renderCourseCard).join('');
    }
  }

  function initVideos() {
    const grid = document.getElementById('videos-grid');
    const playlistGrid = document.getElementById('all-playlists-grid');
    const searchInput = document.getElementById('video-search');
    const chapterChips = document.getElementById('chapter-chips');
    const typeTabs = document.getElementById('type-tabs');
    const countEl = document.getElementById('videos-count');
    if (!grid) return;

    if (playlistGrid) {
      playlistGrid.innerHTML = DATA.playlists.map(renderPlaylistCard).join('');
    }

    const chapters = ['All Chapters', ...Array.from(new Set(DATA.videos.map((v) => v.chapter)))];
    let state = { type: 'all', chapter: 'All Chapters', q: '' };

    if (chapterChips) {
      chapterChips.innerHTML = chapters
        .map(
          (ch) =>
            `<button class="filter-btn ${ch === state.chapter ? 'active' : ''}" data-chapter="${esc(ch)}" type="button">${esc(ch)}</button>`
        )
        .join('');
    }

    function render() {
      const q = state.q.trim().toLowerCase();
      const filtered = DATA.videos.filter((v) => {
        if (state.type !== 'all' && v.type !== state.type) return false;
        if (state.chapter !== 'All Chapters' && v.chapter !== state.chapter) return false;
        if (q && !(`${v.title} ${v.chapter} ${v.summary} ${v.level}`).toLowerCase().includes(q)) return false;
        return true;
      });

      if (countEl) {
        countEl.textContent = `Showing ${filtered.length} of ${DATA.videos.length} lessons`;
      }

      if (!filtered.length) {
        grid.innerHTML = `
          <div class="card" style="grid-column:1/-1;text-align:center;padding:44px;">
            <h3>No matching lessons found</h3>
            <p style="color:var(--ink-muted);margin-bottom:18px;">Try another keyword or clear your chapter filter.</p>
            <button class="btn btn-secondary btn-sm" id="reset-video-filters" type="button">Show All Lessons</button>
          </div>
        `;
        document.getElementById('reset-video-filters')?.addEventListener('click', () => {
          state = { type: 'all', chapter: 'All Chapters', q: '' };
          if (searchInput) searchInput.value = '';
          syncButtons();
          render();
        });
        return;
      }

      grid.innerHTML = filtered.map(renderVideoCard).join('');
    }

    function syncButtons() {
      typeTabs?.querySelectorAll('[data-type]').forEach((b) => {
        b.classList.toggle('active', b.dataset.type === state.type);
      });
      chapterChips?.querySelectorAll('[data-chapter]').forEach((b) => {
        b.classList.toggle('active', b.dataset.chapter === state.chapter);
      });
    }

    typeTabs?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-type]');
      if (!btn) return;
      state.type = btn.dataset.type;
      syncButtons();
      render();
    });

    chapterChips?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-chapter]');
      if (!btn) return;
      state.chapter = btn.dataset.chapter;
      syncButtons();
      render();
    });

    searchInput?.addEventListener('input', (e) => {
      state.q = e.target.value;
      render();
    });

    render();
  }

  function initResources() {
    const notesGrid = document.getElementById('notes-grid');
    const noteChips = document.getElementById('note-chapter-chips');
    if (notesGrid) {
      const chapters = ['All Chapters', ...Array.from(new Set(DATA.resources.map((r) => r.chapter)))];
      let activeChap = 'All Chapters';

      if (noteChips) {
        noteChips.innerHTML = chapters
          .map(
            (ch) =>
              `<button class="filter-btn ${ch === activeChap ? 'active' : ''}" data-note-ch="${esc(ch)}" type="button">${esc(ch)}</button>`
          )
          .join('');
      }

      function renderNotes() {
        const list =
          activeChap === 'All Chapters'
            ? DATA.resources
            : DATA.resources.filter((r) => r.chapter === activeChap);

        notesGrid.innerHTML = list
          .map(
            (r) => `
            <article class="note-card">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                <span class="chip">${esc(r.chapter)}</span>
                <span class="chip chip-amber">${esc(r.type)}</span>
              </div>
              <h3 style="margin:0;font-size:1.3rem;">${esc(r.title)}</h3>
              <p style="margin:0;color:var(--ink-secondary);font-size:14.5px;">${esc(r.summary)}</p>
              <ul class="note-points">
                ${(r.points || []).map((pt) => `<li>${esc(pt)}</li>`).join('')}
              </ul>
              <div class="note-footer">
                <span style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-muted);">${esc(r.level)}</span>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${
                    r.pdfUrl
                      ? `<a class="btn btn-secondary btn-sm" href="${esc(r.pdfUrl)}" target="_blank" rel="noopener" download>${ICONS.download} Download PDF</a>`
                      : ''
                  }
                  ${
                    r.relatedVideoId
                      ? `<button class="btn btn-primary btn-sm" data-video-id="${esc(r.relatedVideoId)}" type="button">${ICONS.play} Watch Matching Lesson</button>`
                      : ''
                  }
                </div>
              </div>
            </article>`
          )
          .join('');
      }

      noteChips?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-note-ch]');
        if (!btn) return;
        activeChap = btn.dataset.noteCh;
        noteChips.querySelectorAll('[data-note-ch]').forEach((b) => b.classList.toggle('active', b.dataset.noteCh === activeChap));
        renderNotes();
      });

      renderNotes();
    }

    const quizBox = document.getElementById('neet-quiz-app');
    if (quizBox && DATA.mcqs.length) {
      let idx = 0;
      let score = 0;
      let answered = {};

      function renderQuiz() {
        const q = DATA.mcqs[idx];
        const chosen = answered[idx];
        const isDone = chosen !== undefined;
        const letters = ['A', 'B', 'C', 'D'];

        quizBox.innerHTML = `
          <div class="quiz-header">
            <div>
              <span class="chip">${esc(q.chapter)}</span>
              <span style="margin-left:10px;font-family:var(--font-mono);font-size:12.5px;color:var(--ink-muted);">Question ${idx + 1} of ${DATA.mcqs.length}</span>
            </div>
            <div class="quiz-score-pill">Score: ${score} / ${Object.keys(answered).length}</div>
          </div>
          <h3 class="quiz-question">${esc(q.question)}</h3>
          <div class="quiz-options">
            ${q.options
              .map((opt, i) => {
                let cls = 'quiz-option';
                if (isDone) {
                  if (i === Number(q.correctIndex)) cls += ' correct';
                  else if (i === chosen) cls += ' wrong';
                }
                return `
                  <button class="${cls}" data-opt="${i}" ${isDone ? 'disabled' : ''} type="button">
                    <span class="quiz-option-letter">${letters[i]}</span>
                    <span>${esc(opt)}</span>
                  </button>`;
              })
              .join('')}
          </div>
          ${
            isDone
              ? `<div class="quiz-explanation">
                   <strong>${chosen === Number(q.correctIndex) ? '✓ Correct (+4 NEET marks!)' : '✕ Not quite — NCERT Clarification:'}</strong>
                   ${esc(q.explanation)}
                 </div>`
              : ''
          }
          <div class="quiz-nav">
            <div style="display:flex;gap:8px;">
              <button class="btn btn-secondary btn-sm" id="quiz-prev" ${idx === 0 ? 'disabled' : ''} type="button">← Previous</button>
              <button class="btn btn-primary btn-sm" id="quiz-next" type="button">
                ${idx === DATA.mcqs.length - 1 ? 'Restart Quiz' : 'Next Question →'}
              </button>
            </div>
            <button class="btn btn-ghost btn-sm" id="quiz-reset" type="button">Reset Score</button>
          </div>
        `;

        quizBox.querySelectorAll('[data-opt]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const pick = Number(btn.dataset.opt);
            if (answered[idx] !== undefined) return;
            answered[idx] = pick;
            if (pick === Number(q.correctIndex)) score += 1;
            renderQuiz();
          });
        });

        document.getElementById('quiz-prev')?.addEventListener('click', () => {
          if (idx > 0) {
            idx -= 1;
            renderQuiz();
          }
        });

        document.getElementById('quiz-next')?.addEventListener('click', () => {
          if (idx < DATA.mcqs.length - 1) {
            idx += 1;
          } else {
            idx = 0;
            score = 0;
            answered = {};
          }
          renderQuiz();
        });

        document.getElementById('quiz-reset')?.addEventListener('click', () => {
          idx = 0;
          score = 0;
          answered = {};
          renderQuiz();
        });
      }

      renderQuiz();
    }
  }

  function initContact() {
    const params = new URLSearchParams(window.location.search);
    const preCourse = params.get('course');
    const courseSelect = document.getElementById('enquiry-interest');
    if (preCourse && courseSelect) {
      const match = Array.from(courseSelect.options).find((o) =>
        o.value.toLowerCase().includes(preCourse.toLowerCase().slice(0, 14))
      );
      if (match) courseSelect.value = match.value;
    }

    const faqMount = document.getElementById('faq-list');
    if (faqMount) {
      faqMount.innerHTML = DATA.faqs
        .map(
          (f, i) => `
          <details class="faq-item" ${i === 0 ? 'open' : ''}>
            <summary>${esc(f.q)}</summary>
            <div class="faq-answer">${esc(f.a)}</div>
          </details>`
        )
        .join('');
    }

    const form = document.getElementById('enquiry-form');
    const statusBox = document.getElementById('form-status');
    if (form && statusBox) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const name = (fd.get('name') || '').toString().trim();
        const phone = (fd.get('phone') || '').toString().trim();
        const studentClass = (fd.get('studentClass') || '').toString().trim();
        const interest = (fd.get('interest') || '').toString().trim();
        const message = (fd.get('message') || '').toString().trim();

        if (!name || !phone) return;

        const formattedText = [
          `Hello Rekha Ma’am! New Bio Factory Enquiry:`,
          `• Student / Parent Name: ${name}`,
          `• Phone / WhatsApp: ${phone}`,
          `• Class / Target: ${studentClass}`,
          `• Interest: ${interest}`,
          message ? `• Message / Chapter Doubt: ${message}` : ''
        ]
          .filter(Boolean)
          .join('\n');

        if (site.formEndpoint) {
          try {
            await fetch(site.formEndpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify({ name, phone, studentClass, interest, message })
            });
          } catch (_) {
            // Fall through gracefully to WhatsApp confirmation
          }
        }

        const directWaUrl = waLink(formattedText);
        statusBox.innerHTML = `
          <strong style="display:block;font-size:15.5px;margin-bottom:6px;">Thank you, ${esc(name)}! Your enquiry is ready.</strong>
          <p style="margin:0 0 12px;font-size:14px;">Click below to send this directly to Rekha Ma’am on WhatsApp (${esc(site.phoneDisplay)}) for the fastest response:</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a class="btn btn-whatsapp btn-sm" href="${directWaUrl}" target="_blank" rel="noopener">${ICONS.whatsapp} Send Enquiry on WhatsApp Now</a>
            <button class="btn btn-secondary btn-sm" type="button" id="copy-enquiry-btn">Copy Message</button>
          </div>
        `;
        statusBox.classList.add('show');
        statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        document.getElementById('copy-enquiry-btn')?.addEventListener('click', () => {
          navigator.clipboard?.writeText(formattedText);
          const b = document.getElementById('copy-enquiry-btn');
          if (b) b.textContent = 'Copied ✓';
        });
      });
    }
  }

  // ---------- Bootstrap ----------
  document.addEventListener('DOMContentLoaded', async () => {
    try {
      DATA = await loadContent();
      site = DATA.site;
      mountShell();
      wireGlobalModalEvents();
      const page = document.body.dataset.page;
      if (page === 'home') initHome();
      if (page === 'about') initAbout();
      if (page === 'courses') initCourses();
      if (page === 'videos') initVideos();
      if (page === 'resources') initResources();
      if (page === 'contact') initContact();
    } catch (err) {
      console.error('Bio Factory failed to load CMS content:', err);
    }
  });
})();
