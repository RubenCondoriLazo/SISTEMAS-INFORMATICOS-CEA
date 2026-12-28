/* Lógica compartida para index.html y carrera.html — EduConnectRubén (Fase 1) */
(function () {
  const esc = (str) => String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const normalize = (str) => String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  function setupMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const nav = document.getElementById('nav-links');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function statusBadge(carrera) {
    const icon = carrera.estado === 'lista'
      ? getIcon('check-circle', 13)
      : getIcon('clock', 13);
    return `<span class="status-pill status-pill--${esc(carrera.estado)}">${icon}${esc(carrera.estadoLabel)}</span>`;
  }

  async function loadCatalog() {
    const res = await fetch('data/catalogo.json');
    if (!res.ok) throw new Error('No se pudo cargar data/catalogo.json');
    return res.json();
  }

  /* ===================================================================
     PÁGINA PRINCIPAL (index.html)
     =================================================================== */
  function initHome(catalog) {
    const container = document.getElementById('catalog-container');
    const searchInput = document.getElementById('career-search');
    const searchClear = document.getElementById('search-clear');
    const resultsInfo = document.getElementById('results-info');
    const driveWrap = document.getElementById('drive-resources');

    // Iconos estáticos de interfaz
    const slotSearch = document.getElementById('search-icon-slot');
    if (slotSearch) slotSearch.innerHTML = getIcon('search', 20);
    if (searchClear) searchClear.innerHTML = getIcon('x', 16);

    const pPdf = document.getElementById('ico-portal-pdf');
    const pMedia = document.getElementById('ico-portal-media');
    const pLogin = document.getElementById('ico-portal-login');
    if (pPdf) pPdf.innerHTML = getIcon('download', 22);
    if (pMedia) pMedia.innerHTML = getIcon('headphones', 22);
    if (pLogin) pLogin.innerHTML = getIcon('graduation-cap', 22);

    // Estadísticas y cita
    const t = catalog.academia.totales;
    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setText('stat-areas', t.areas);
    setText('stat-carreras', t.carreras);
    setText('stat-semestres', t.semestres);
    setText('stat-temas', t.temas.toLocaleString('es-BO'));
    setText('footer-quote', `«${catalog.academia.cita}»`);

    // Mapa rápido de áreas
    const areaMap = {};
    catalog.areas.forEach((a) => { areaMap[a.id] = a; });

    // Estado de filtros
    let activeStatus = 'all';
    let activeArea = 'all';
    let query = '';

    function renderCatalog() {
      const nq = normalize(query.trim());
      const filtered = catalog.carreras.filter((c) => {
        if (activeStatus !== 'all' && c.estado !== activeStatus) return false;
        if (activeArea !== 'all' && c.area !== activeArea) return false;
        if (!nq) return true;
        const haystack = normalize([
          c.numero, c.codigo, c.nombre, c.nombreCorto,
          c.enfoque, c.ingresosRapidos,
          areaMap[c.area]?.nombre || '',
          ...(c.semestres || []).map((s) => `${s.titulo} ${s.resumen}`)
        ].join(' '));
        return haystack.includes(nq);
      });

      if (resultsInfo) {
        resultsInfo.textContent = `Mostrando ${filtered.length} de ${catalog.carreras.length} carreras`;
      }

      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            ${getIcon('search', 36)}
            <h3>No encontramos carreras con ese filtro</h3>
            <p>Prueba otra palabra (ej. "IA", "Electricidad", "Cocina", "Redes") o limpia los filtros.</p>
            <button type="button" class="btn btn-primary" id="btn-reset-filters" style="margin-top: 1rem;">
              Mostrar las 16 carreras
            </button>
          </div>`;
        const resetBtn = document.getElementById('btn-reset-filters');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            activeStatus = 'all';
            activeArea = 'all';
            query = '';
            if (searchInput) searchInput.value = '';
            if (searchClear) searchClear.classList.remove('visible');
            syncFilterChips();
            renderCatalog();
          });
        }
        return;
      }

      const html = catalog.areas.map((area) => {
        const items = filtered.filter((c) => c.area === area.id);
        if (items.length === 0) return '';

        const cardsHtml = items.map((c) => `
          <article class="career-card" id="career-card-${esc(c.codigo)}">
            <div class="career-top">
              <div class="career-icon" style="background:${esc(area.colorSuave)};color:${esc(area.color)};" aria-hidden="true">
                ${getIcon(c.icono, 26)}
              </div>
              <div class="career-badges">
                <span class="code-pill">${esc(c.numero)} • ${esc(c.codigo)}</span>
                ${statusBadge(c)}
              </div>
            </div>

            <h3 class="career-title">${esc(c.nombre)}</h3>
            <p class="career-meta">4 semestres · 20 módulos · Técnico Medio II</p>
            <p class="career-job"><strong>Trabajo / ingresos:</strong> ${esc(c.ingresosRapidos)}</p>

            <div class="career-actions">
              <a href="carrera.html?c=${encodeURIComponent(c.codigo)}" class="btn btn-primary btn-grow">
                Ver carrera ${getIcon('arrow-right', 15)}
              </a>
              <a href="${esc(c.driveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" title="Abrir carpeta en Google Drive" aria-label="Abrir carpeta de ${esc(c.nombre)} en Google Drive">
                ${getIcon('folder-open', 16)} Drive
              </a>
            </div>
          </article>
        `).join('');

        return `
          <section class="area-block" id="area-${esc(area.id)}" aria-labelledby="heading-area-${esc(area.id)}">
            <div class="area-header" style="background:${esc(area.colorSuave)};border-color:${esc(area.colorBorde)};">
              <div class="area-header-left">
                <div class="area-icon-box" style="background:${esc(area.color)};">
                  ${getIcon(area.icono, 22)}
                </div>
                <div>
                  <h2 id="heading-area-${esc(area.id)}" style="color:${esc(area.color)};">${esc(area.nombre)}</h2>
                  <p>${esc(area.descripcion)}</p>
                </div>
              </div>
              <span class="area-count" style="background:${esc(area.color)};">
                ${items.length} ${items.length === 1 ? 'carrera' : 'carreras'}
              </span>
            </div>
            <div class="careers-grid">${cardsHtml}</div>
          </section>
        `;
      }).join('');

      container.innerHTML = html;
    }

    function syncFilterChips() {
      document.querySelectorAll('[data-filter]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.filter === activeStatus);
      });
      document.querySelectorAll('[data-area]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.area === activeArea);
      });
    }

    document.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeStatus = btn.dataset.filter;
        syncFilterChips();
        renderCatalog();
      });
    });

    document.querySelectorAll('[data-area]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeArea = activeArea === btn.dataset.area ? 'all' : btn.dataset.area;
        syncFilterChips();
        renderCatalog();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        query = e.target.value;
        if (searchClear) searchClear.classList.toggle('visible', query.length > 0);
        renderCatalog();
      });
    }

    if (searchClear) {
      searchClear.addEventListener('click', () => {
        query = '';
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        searchClear.classList.remove('visible');
        renderCatalog();
      });
    }

    // Recursos globales de Google Drive
    if (driveWrap && Array.isArray(catalog.recursosDrive)) {
      driveWrap.innerHTML = catalog.recursosDrive.map((r) => `
        <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="drive-card ${r.destacado ? 'drive-card--highlight' : ''}">
          <span class="drive-icon">${getIcon(r.icono, 20)}</span>
          <div class="drive-text">
            <h3>${esc(r.titulo)}</h3>
            <p>${esc(r.descripcion)}</p>
          </div>
          <span style="color:var(--muted);" aria-hidden="true">${getIcon('external-link', 16)}</span>
        </a>
      `).join('');
    }

    renderCatalog();
  }

  /* ===================================================================
     PÁGINA DE DETALLE DE CARRERA (carrera.html?c=IA)
     =================================================================== */
  async function initCareerDetail(catalog) {
    const content = document.getElementById('career-content');
    const breadcrumb = document.getElementById('career-breadcrumb');
    const params = new URLSearchParams(window.location.search);
    const code = (params.get('c') || 'IA').toUpperCase();

    const idx = catalog.carreras.findIndex((c) => c.codigo.toUpperCase() === code);
    if (idx === -1) {
      content.innerHTML = `
        <div class="empty-state">
          ${getIcon('alert-triangle', 36)}
          <h3>Carrera no encontrada</h3>
          <p>No encontramos el código <strong>${esc(code)}</strong> en el catálogo de 16 carreras.</p>
          <a href="index.html#carreras" class="btn btn-primary" style="margin-top: 1rem;">
            ${getIcon('arrow-left', 16)} Volver al catálogo
          </a>
        </div>`;
      return;
    }

    const carrera = catalog.carreras[idx];
    const area = catalog.areas.find((a) => a.id === carrera.area) || catalog.areas[0];
    const prev = catalog.carreras[(idx - 1 + catalog.carreras.length) % catalog.carreras.length];
    const next = catalog.carreras[(idx + 1) % catalog.carreras.length];

    document.title = `${carrera.numero} • ${carrera.codigo} — ${carrera.nombre} | EduConnectRubén`;

    if (breadcrumb) {
      breadcrumb.innerHTML = `
        <a href="index.html">Inicio</a>
        ${getIcon('chevron-right', 14)}
        <a href="index.html#area-${esc(area.id)}">${esc(area.nombreCorto)}</a>
        ${getIcon('chevron-right', 14)}
        <span style="color:var(--text);">${esc(carrera.numero)} • ${esc(carrera.codigo)} — ${esc(carrera.nombreCorto)}</span>
      `;
    }

    // Cargar malla de módulos si existe archivo JSON para esta carrera (ej. SIS.json)
    let modulesData = null;
    if (carrera.dataArchivo) {
      try {
        const mr = await fetch(carrera.dataArchivo);
        if (mr.ok) modulesData = await mr.json();
      } catch (e) {
        console.warn('No se pudo cargar malla detallada:', e);
      }
    }

    const momentsHtml = (catalog.momentos || []).map((m) => `
      <div class="moment-card">
        <span class="moment-num">${esc(m.orden)}</span>
        <div>
          <h3>${esc(m.nombre)}</h3>
          <p>${esc(m.descripcion)}</p>
        </div>
      </div>
    `).join('');

    const noticeHtml = carrera.estado === 'lista'
      ? `<div class="notice-box notice-box--success">
           ${getIcon('check-circle', 20)}
           <div><strong>Edición oficial publicada:</strong> ${esc(carrera.resumenPublicado || 'Material completo disponible en Google Drive.')}</div>
         </div>`
      : (carrera.notaResponsable
          ? `<div class="notice-box">
               ${getIcon('alert-triangle', 20)}
               <div><strong>Nota responsable:</strong> ${esc(carrera.notaResponsable)}</div>
             </div>`
          : '');

    const extraBtnHtml = carrera.driveArchivosUrl
      ? `<a href="${esc(carrera.driveArchivosUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-success">
           ${getIcon('folder-open', 17)} Ver 282 archivos
         </a>`
      : (carrera.codigo === 'SIS'
          ? `<a href="public.html" class="btn btn-success">
               ${getIcon('download', 17)} Descargas PDF
             </a>`
          : '');

    let activeSemIdx = 0;

    function renderSemesterBody(semIdx) {
      const sem = carrera.semestres[semIdx];
      const target = document.getElementById('semester-body');
      if (!target || !sem) return;

      const detailedSem = modulesData?.semestres?.find((s) => s.num === sem.num);
      if (detailedSem && detailedSem.modulos?.length) {
        target.innerHTML = `
          <div class="section-header" style="margin-bottom: 1rem;">
            <div>
              <h2 class="section-title">${esc(sem.titulo)}: ${esc(sem.resumen)}</h2>
              <p class="section-sub">5 módulos con los colores estándar del catálogo oficial. Para descargar PDFs o ver multimedia usa los botones de acceso.</p>
            </div>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
              <a href="public.html" class="btn btn-secondary">${getIcon('download', 15)} PDFs</a>
              <a href="tercer_grupo.html" class="btn btn-secondary">${getIcon('headphones', 15)} Multimedia</a>
            </div>
          </div>
          <div class="modules-grid">
            ${detailedSem.modulos.map((mod, mi) => {
              const color = catalog.coloresModulo[mi % catalog.coloresModulo.length];
              return `
                <article class="module-card">
                  <div class="module-head" style="background:${esc(color.hex)};">
                    <div class="module-code">${esc(mod.codigo)} · ${esc(color.nombre)}</div>
                    <h3 class="module-title">${esc(mod.etiqueta)}: ${esc(mod.titulo)}</h3>
                  </div>
                  <ul class="module-topics">
                    ${mod.temas.map((tema) => `
                      <li>
                        <span class="topic-code">T${esc(tema.num)}</span>
                        <span>${esc(tema.titulo)}</span>
                      </li>
                    `).join('')}
                  </ul>
                </article>
              `;
            }).join('')}
          </div>
        `;
        return;
      }

      const paletteHtml = catalog.coloresModulo.map((c) => `
        <span class="palette-chip" style="background:${esc(c.hex)};">Módulo ${esc(c.romano)} · ${esc(c.nombre)}</span>
      `).join('');

      target.innerHTML = `
        <div class="sem-roadmap-card">
          <h2>${esc(sem.titulo)} — ${esc(sem.resumen)}</h2>
          <p>
            ${carrera.estado === 'lista'
              ? `Este semestre ya cuenta con sus libros PDF, Google Docs editables, temas sueltos y carátulas dentro de la carpeta oficial de Google Drive.`
              : `Esta carrera forma parte de <strong>${esc(carrera.estadoLabel)}</strong>. Tendrá 5 módulos organizados con los 5 colores oficiales (T0 a T4) y estructura <code>${esc(carrera.codigo)}-S${esc(sem.num)}-M[1..5]-T[0..4]</code>.`}
          </p>
          <div class="palette-strip" aria-label="Colores estándar de módulos">${paletteHtml}</div>
          <div style="display:flex;flex-wrap:wrap;gap:0.6rem;">
            <a href="${esc(carrera.driveArchivosUrl || carrera.driveUrl)}" target="_blank" rel="noopener noreferrer" class="btn ${carrera.estado === 'lista' ? 'btn-success' : 'btn-primary'}">
              ${getIcon('folder-open', 17)} ${carrera.estado === 'lista' ? 'Abrir archivos publicados en Drive' : 'Abrir carpeta de la carrera en Drive'}
            </a>
            <a href="index.html#carreras" class="btn btn-secondary">
              ${getIcon('arrow-left', 16)} Ver otras carreras
            </a>
          </div>
        </div>
      `;
    }

    content.innerHTML = `
      <section class="career-hero-card">
        <div class="career-hero-top">
          <div class="career-hero-identity">
            <div class="career-hero-icon" style="background:${esc(area.colorSuave)};color:${esc(area.color)};">
              ${getIcon(carrera.icono, 34)}
            </div>
            <div>
              <div class="career-hero-pills">
                <span class="code-pill">${esc(carrera.numero)} • ${esc(carrera.codigo)}</span>
                ${statusBadge(carrera)}
                <span class="code-pill" style="background:${esc(area.colorSuave)};color:${esc(area.color)};">${esc(area.nombreCorto)}</span>
              </div>
              <h1>${esc(carrera.nombre)}</h1>
              <p style="color:var(--muted);font-size:0.9rem;font-weight:600;">
                Hasta Nivel Técnico Medio II · 4 semestres · 20 módulos · 100 temas
              </p>
            </div>
          </div>

          <div class="career-hero-actions">
            ${extraBtnHtml}
            <a href="${esc(carrera.driveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
              ${getIcon('external-link', 16)} Abrir carpeta Drive
            </a>
          </div>
        </div>

        <div class="info-pair">
          <div class="info-box">
            <h3>Enfoque de la carrera</h3>
            <p>${esc(carrera.enfoque)}</p>
          </div>
          <div class="info-box">
            <h3>Ingresos / trabajo rápido</h3>
            <p>${esc(carrera.ingresosRapidos)}</p>
          </div>
        </div>

        ${noticeHtml}
      </section>

      <section aria-labelledby="momentos-title">
        <h2 id="momentos-title" style="font-size:1.05rem;font-weight:800;margin-bottom:0.75rem;">
          Los 4 momentos por tema (100 pts)
        </h2>
        <div class="moments-grid">${momentsHtml}</div>
      </section>

      <section aria-label="Semestres de la carrera">
        <div class="sem-tabs" role="tablist">
          ${carrera.semestres.map((s, i) => `
            <button
              type="button"
              role="tab"
              aria-selected="${i === 0 ? 'true' : 'false'}"
              class="sem-tab ${i === 0 ? 'active' : ''}"
              data-sem-idx="${i}"
              id="sem-tab-${i}"
            >
              <span class="sem-tab-title">${esc(s.titulo)}</span>
              <span class="sem-tab-sub">${esc(s.resumen)}</span>
            </button>
          `).join('')}
        </div>

        <div id="semester-body"></div>
      </section>

      <nav class="pager" aria-label="Carreras anterior y siguiente">
        <a href="carrera.html?c=${encodeURIComponent(prev.codigo)}" class="pager-link">
          <span class="pager-label">${getIcon('arrow-left', 13)} Anterior</span>
          <span class="pager-title">${esc(prev.numero)} • ${esc(prev.codigo)} — ${esc(prev.nombreCorto)}</span>
        </a>
        <a href="carrera.html?c=${encodeURIComponent(next.codigo)}" class="pager-link pager-link--next">
          <span class="pager-label">Siguiente ${getIcon('arrow-right', 13)}</span>
          <span class="pager-title">${esc(next.numero)} • ${esc(next.codigo)} — ${esc(next.nombreCorto)}</span>
        </a>
      </nav>
    `;

    document.querySelectorAll('[data-sem-idx]').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeSemIdx = parseInt(tab.dataset.semIdx, 10);
        document.querySelectorAll('[data-sem-idx]').forEach((t) => {
          const isActive = parseInt(t.dataset.semIdx, 10) === activeSemIdx;
          t.classList.toggle('active', isActive);
          t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
        renderSemesterBody(activeSemIdx);
      });
    });

    renderSemesterBody(activeSemIdx);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    setupMobileMenu();
    try {
      const catalog = await loadCatalog();
      if (document.getElementById('catalog-container')) {
        initHome(catalog);
      } else if (document.getElementById('career-content')) {
        await initCareerDetail(catalog);
      }
    } catch (err) {
      console.error(err);
      const target = document.getElementById('catalog-container') || document.getElementById('career-content');
      if (target) {
        target.innerHTML = `<div class="empty-state"><h3>No se pudo cargar el catálogo</h3><p>Verifica que el archivo <code>data/catalogo.json</code> esté accesible desde un servidor web.</p></div>`;
      }
    }
  });
})();
