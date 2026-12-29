window.LINKS_HTML = `
  <div id="linksLobby">
    <div class="links-header">
      <div>
        <h2 class="links-title">Связки</h2>
        <div class="links-subtitle">Сетка классов по 5 в ряд. Нажмите на иконку класса, чтобы открыть его страницу.</div>
      </div>
    </div>
    <div id="linksClassesGrid" class="links-grid"></div>
  </div>

  <div id="classPage" class="class-page" aria-live="polite">
    <div class="class-page__bar">
      <div class="class-page__title-wrap">
        <button type="button" id="btnBackToClasses">← Назад к классам</button>
        <input type="text" id="classPageTitleInput" class="class-page__title-input" placeholder="Название класса" />
      </div>
      <button type="button" id="btnAddSource" class="active">+ Добавить источник</button>
    </div>
    <div id="sourcesGrid" class="sources-grid"></div>
  </div>
`;

window.SOURCE_OVERLAY_HTML = `
  <div class="source-modal">
    <div class="source-modal__bar">
      <div class="source-modal__title-group">
        <input type="text" id="sourceModalName" class="source-modal__name" placeholder="Название источника" />
        <button type="button" id="btnCreateLinkCard" class="active">+ Создать связку</button>
      </div>
      <button type="button" id="btnCloseSourceOverlay">✕ Закрыть</button>
    </div>

    <div class="source-modal__res-box">
      <span>Ресурс с Листа 1:</span>
      <select id="sourceModalResSelect"></select>
      <span>Количество / параметр:</span>
      <input type="text" id="sourceModalResVal" placeholder="0" style="width:92px;" />
      <span id="sourceModalResHint" style="opacity:.75;font-size:11px;"></span>
    </div>

    <textarea id="sourceModalNotes" class="source-modal__notes" placeholder="Описание или условие источника..."></textarea>

    <div id="sourceLinksGrid" class="links-cards-grid"></div>
  </div>
`;

window.AvantyureLinks = {
  state: {
    classes: [],
    activeClassId: null,
    activeSourceId: null
  },

  mount(sheetContainer, overlayContainer, hooks) {
    this.hooks = hooks || {};
    if (sheetContainer) sheetContainer.innerHTML = window.LINKS_HTML;
    if (overlayContainer) overlayContainer.innerHTML = window.SOURCE_OVERLAY_HTML;
    this.bindEvents();
    this.renderView();
  },

  createClassItem(index) {
    return {
      id: "cls_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      name: "Класс " + index,
      sources: []
    };
  },

  createSourceItem(index) {
    return {
      id: "src_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      name: "Источник " + index,
      resourceKey: "res1",
      notes: "",
      cards: []
    };
  },

  createLinkCard(index) {
    return {
      id: "crd_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      title: "Связка " + index,
      tag: "Тег / условие",
      power: "+1",
      body: ""
    };
  },

  escapeAttr(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  },

  getResourceOptions() {
    const list = [];
    for (let i = 1; i <= 9; i++) {
      const key = `res${i}`;
      const nameEl = document.querySelector(`[data-key="${key}_name"]`);
      const valEl = document.querySelector(`[data-key="${key}_val"]`);
      const customName = (nameEl && nameEl.value.trim()) ? nameEl.value.trim() : `Ресурс ${i}`;
      const val = valEl ? valEl.value : "0";
      list.push({ key, index: i, label: `${customName} (${val || "0"})`, name: customName, val });
    }
    return list;
  },

  getActiveClass() {
    return this.state.classes.find(c => c.id === this.state.activeClassId) || null;
  },

  getActiveSource() {
    const cls = this.getActiveClass();
    if (!cls) return null;
    return (cls.sources || []).find(s => s.id === this.state.activeSourceId) || null;
  },

  exportState() {
    return {
      classes: this.state.classes.map(c => ({
        id: c.id,
        name: c.name,
        sources: Array.isArray(c.sources) ? c.sources.map(s => ({
          id: s.id,
          name: s.name,
          resourceKey: s.resourceKey || "res1",
          notes: s.notes || "",
          cards: Array.isArray(s.cards) ? s.cards : []
        })) : []
      })),
      activeClassId: this.state.activeClassId,
      activeSourceId: this.state.activeSourceId
    };
  },

  importState(rawLinks) {
    if (rawLinks && Array.isArray(rawLinks.classes)) {
      this.state.classes = rawLinks.classes.map((c, idx) => ({
        id: c.id || ("cls_" + idx),
        name: typeof c.name === "string" ? c.name : ("Класс " + (idx + 1)),
        sources: Array.isArray(c.sources) ? c.sources.map((s, sIdx) => ({
          id: s.id || ("src_" + idx + "_" + sIdx),
          name: typeof s.name === "string" ? s.name : ("Источник " + (sIdx + 1)),
          resourceKey: s.resourceKey || "res1",
          notes: typeof s.notes === "string" ? s.notes : "",
          cards: Array.isArray(s.cards) ? s.cards : []
        })) : []
      }));
      this.state.activeClassId = rawLinks.activeClassId || null;
      this.state.activeSourceId = rawLinks.activeSourceId || null;
    } else {
      this.state.classes = [];
      this.state.activeClassId = null;
      this.state.activeSourceId = null;
    }
    this.renderView();
  },

  syncResourceWidgets() {
    const opts = this.getResourceOptions();
    document.querySelectorAll("[data-source-res-select]").forEach(sel => {
      const key = sel.dataset.sourceResSelect;
      const currentVal = sel.value || key;
      sel.innerHTML = opts.map(o => `<option value="${o.key}">${this.escapeAttr(o.label)}</option>`).join("");
      sel.value = opts.some(o => o.key === currentVal) ? currentVal : "res1";
    });
    document.querySelectorAll("[data-source-res-val]").forEach(inp => {
      const resKey = inp.dataset.sourceResVal;
      const sheetValEl = document.querySelector(`[data-key="${resKey}_val"]`);
      if (sheetValEl && document.activeElement !== inp) inp.value = sheetValEl.value;
    });

    const activeSrc = this.getActiveSource();
    const overlay = document.getElementById("sourceOverlay");
    if (activeSrc && overlay && overlay.classList.contains("is-open")) {
      const sel = document.getElementById("sourceModalResSelect");
      const valInp = document.getElementById("sourceModalResVal");
      const hint = document.getElementById("sourceModalResHint");
      const resKey = activeSrc.resourceKey || "res1";
      if (sel) {
        sel.innerHTML = opts.map(o => `<option value="${o.key}">${this.escapeAttr(o.label)}</option>`).join("");
        sel.value = resKey;
      }
      const sheetValEl = document.querySelector(`[data-key="${resKey}_val"]`);
      if (valInp && document.activeElement !== valInp) valInp.value = sheetValEl ? sheetValEl.value : "0";
      if (hint) {
        const opt = opts.find(o => o.key === resKey);
        hint.textContent = opt ? `Синхронизировано с «${opt.name}» на Листе 1` : "";
      }
    }
  },

  renderSourceOverlay() {
    const overlay = document.getElementById("sourceOverlay");
    const src = this.getActiveSource();
    if (!overlay) return;
    if (!src) {
      overlay.classList.remove("is-open");
      return;
    }
    overlay.classList.add("is-open");
    const nameInp = document.getElementById("sourceModalName");
    const notesInp = document.getElementById("sourceModalNotes");
    const cardsGrid = document.getElementById("sourceLinksGrid");
    if (nameInp && document.activeElement !== nameInp) nameInp.value = src.name || "";
    if (notesInp && document.activeElement !== notesInp) notesInp.value = src.notes || "";
    this.syncResourceWidgets();

    const cards = Array.isArray(src.cards) ? src.cards : [];
    if (!cards.length) {
      cardsGrid.innerHTML = `<p class="class-page__placeholder" style="grid-column:1/-1;">Карточек связок пока нет. Нажмите «+ Создать связку».</p>`;
      return;
    }
    cardsGrid.innerHTML = cards.map((card, idx) => `
      <article class="com-card" data-card-id="${this.escapeAttr(card.id)}" tabindex="0">
        <div class="com-card__ribbon">
          <span>СВЯЗКА · #${idx + 1}</span>
          <button type="button" class="com-card__del" data-remove-card="${this.escapeAttr(card.id)}" title="Удалить связку">×</button>
        </div>
        <input type="text" class="com-card__title" data-card-field="title" data-card-id="${this.escapeAttr(card.id)}" value="${this.escapeAttr(card.title)}" placeholder="Название связки" />
        <div class="com-card__tag-row">
          <input type="text" class="com-card__tag" data-card-field="tag" data-card-id="${this.escapeAttr(card.id)}" value="${this.escapeAttr(card.tag)}" placeholder="Тег / условие" />
          <input type="text" class="com-card__power" data-card-field="power" data-card-id="${this.escapeAttr(card.id)}" value="${this.escapeAttr(card.power)}" placeholder="+1" />
        </div>
        <textarea class="com-card__body" data-card-field="body" data-card-id="${this.escapeAttr(card.id)}" placeholder="Эффект, триггер или связь...">${this.escapeAttr(card.body)}</textarea>
        <div class="com-card__footer">
          <span>${this.escapeAttr(src.name || "Источник")}</span>
          <span>Наведите для чтения</span>
        </div>
      </article>
    `).join("");
  },

  renderView() {
    const lobby = document.getElementById("linksLobby");
    const page = document.getElementById("classPage");
    const grid = document.getElementById("linksClassesGrid");
    const titleInput = document.getElementById("classPageTitleInput");
    const sourcesGrid = document.getElementById("sourcesGrid");
    if (!lobby || !page || !grid) return;

    const activeClass = this.getActiveClass();
    if (activeClass) {
      lobby.style.display = "none";
      page.classList.add("is-open");
      if (titleInput) {
        titleInput.value = activeClass.name;
        titleInput.dataset.classId = activeClass.id;
      }
      const opts = this.getResourceOptions();
      const sources = Array.isArray(activeClass.sources) ? activeClass.sources : [];
      if (sourcesGrid) {
        if (!sources.length) {
          sourcesGrid.innerHTML = `<p class="class-page__placeholder" style="grid-column:1/-1;">Источников пока нет. Нажмите «+ Добавить источник».</p>`;
        } else {
          sourcesGrid.innerHTML = sources.map((src, idx) => {
            const resKey = src.resourceKey || "res1";
            const resValEl = document.querySelector(`[data-key="${resKey}_val"]`);
            const resVal = resValEl ? resValEl.value : "0";
            const initials = (src.name || "И").trim().slice(0, 2).toUpperCase();
            const selectHtml = opts.map(o => `<option value="${o.key}" ${o.key === resKey ? "selected" : ""}>${this.escapeAttr(o.name)}</option>`).join("");
            return `
              <div class="source-tile" data-source-id="${this.escapeAttr(src.id)}" title="Открыть источник поверх класса">
                <button type="button" class="source-remove" data-remove-source="${this.escapeAttr(src.id)}" title="Удалить источник">×</button>
                <div class="source-tile__top">
                  <div class="source-tile__badge">${this.escapeAttr(initials || (idx + 1))}</div>
                  <input type="text" class="source-tile__name" data-source-name-input="${this.escapeAttr(src.id)}" value="${this.escapeAttr(src.name)}" placeholder="Название источника" />
                </div>
                <div class="source-tile__res-row">
                  <select class="source-tile__select" data-source-res-select="${this.escapeAttr(src.id)}">${selectHtml}</select>
                  <input type="text" class="source-tile__val" data-source-res-val="${resKey}" data-source-id="${this.escapeAttr(src.id)}" value="${this.escapeAttr(resVal)}" placeholder="0" />
                </div>
                <div class="source-tile__meta">
                  <span>Связок: ${(src.cards || []).length}</span>
                  <span>Открыть ↗</span>
                </div>
              </div>
            `;
          }).join("");
        }
      }
      this.renderSourceOverlay();
      return;
    }

    this.state.activeSourceId = null;
    this.renderSourceOverlay();
    lobby.style.display = "block";
    page.classList.remove("is-open");

    const addTile = `
      <button type="button" class="class-tile class-tile--add" id="btnAddClassTile" title="Добавить класс">
        <span class="class-plus">+</span>
        <span class="class-add-label">Добавить класс</span>
      </button>
    `;

    const classTiles = this.state.classes.map((cls, idx) => {
      const initials = (cls.name || "К").trim().slice(0, 2).toUpperCase();
      return `
        <div class="class-tile" data-class-id="${this.escapeAttr(cls.id)}" title="Открыть страницу класса">
          <button type="button" class="class-remove" data-remove-class="${this.escapeAttr(cls.id)}" title="Удалить класс">×</button>
          <div class="class-icon-badge">${this.escapeAttr(initials || (idx + 1))}</div>
          <input type="text" class="class-name-input" data-class-name-input="${this.escapeAttr(cls.id)}" value="${this.escapeAttr(cls.name)}" placeholder="Название класса" aria-label="Название класса" />
          <span class="class-open-hint">Источников: ${(cls.sources || []).length}</span>
        </div>
      `;
    }).join("");

    grid.innerHTML = addTile + classTiles;
  },

  bindEvents() {
    const save = () => this.hooks.onSave && this.hooks.onSave();
    const status = (msg) => this.hooks.onStatus && this.hooks.onStatus(msg);

    document.addEventListener("change", (e) => {
      const target = e.target;
      if (!target) return;
      if (target.matches("[data-source-res-select]")) {
        const cls = this.getActiveClass();
        const src = cls && (cls.sources || []).find(s => s.id === target.dataset.sourceResSelect);
        if (src) { src.resourceKey = target.value; this.renderView(); save(); }
        return;
      }
      if (target.id === "sourceModalResSelect") {
        const src = this.getActiveSource();
        if (src) { src.resourceKey = target.value; this.syncResourceWidgets(); this.renderView(); save(); }
      }
    });

    document.addEventListener("input", (e) => {
      const target = e.target;
      if (!target) return;
      if (target.matches("[data-class-name-input]")) {
        const cls = this.state.classes.find(c => c.id === target.dataset.classNameInput);
        if (cls) {
          cls.name = target.value;
          const badge = target.closest(".class-tile")?.querySelector(".class-icon-badge");
          if (badge) badge.textContent = (target.value || "К").trim().slice(0, 2).toUpperCase() || "К";
          save();
        }
        return;
      }
      if (target.id === "classPageTitleInput") {
        const cls = this.state.classes.find(c => c.id === target.dataset.classId);
        if (cls) { cls.name = target.value; save(); }
        return;
      }
      if (target.matches("[data-source-name-input]")) {
        const cls = this.getActiveClass();
        const src = cls && (cls.sources || []).find(s => s.id === target.dataset.sourceNameInput);
        if (src) {
          src.name = target.value;
          const badge = target.closest(".source-tile")?.querySelector(".source-tile__badge");
          if (badge) badge.textContent = (target.value || "И").trim().slice(0, 2).toUpperCase() || "И";
          if (this.state.activeSourceId === src.id) {
            const modalName = document.getElementById("sourceModalName");
            if (modalName && document.activeElement !== modalName) modalName.value = src.name;
          }
          save();
        }
        return;
      }
      if (target.matches("[data-source-res-val]")) {
        const resKey = target.dataset.sourceResVal;
        const sheetValEl = document.querySelector(`[data-key="${resKey}_val"]`);
        if (sheetValEl) sheetValEl.value = target.value;
        this.syncResourceWidgets();
        save();
        return;
      }
      if (target.id === "sourceModalName") {
        const src = this.getActiveSource();
        if (src) {
          src.name = target.value;
          const tileInp = document.querySelector(`[data-source-name-input="${src.id}"]`);
          if (tileInp && document.activeElement !== tileInp) tileInp.value = src.name;
          save();
        }
        return;
      }
      if (target.id === "sourceModalResVal") {
        const src = this.getActiveSource();
        if (src) {
          const resKey = src.resourceKey || "res1";
          const sheetValEl = document.querySelector(`[data-key="${resKey}_val"]`);
          if (sheetValEl) sheetValEl.value = target.value;
          this.syncResourceWidgets();
          save();
        }
        return;
      }
      if (target.id === "sourceModalNotes") {
        const src = this.getActiveSource();
        if (src) { src.notes = target.value; save(); }
        return;
      }
      if (target.matches("[data-card-field]")) {
        const src = this.getActiveSource();
        const card = src && (src.cards || []).find(c => c.id === target.dataset.cardId);
        if (card) { card[target.dataset.cardField] = target.value; save(); }
      }
    });

    document.addEventListener("click", (e) => {
      if (e.target.closest("#btnAddClassTile")) {
        const nextClass = this.createClassItem(this.state.classes.length + 1);
        this.state.classes.push(nextClass);
        this.renderView(); save(); status("Добавлен класс: " + nextClass.name);
        return;
      }
      const removeClassBtn = e.target.closest("[data-remove-class]");
      if (removeClassBtn) {
        e.stopPropagation();
        const id = removeClassBtn.dataset.removeClass;
        this.state.classes = this.state.classes.filter(c => c.id !== id);
        if (this.state.activeClassId === id) { this.state.activeClassId = null; this.state.activeSourceId = null; }
        this.renderView(); save(); status("Класс удалён");
        return;
      }
      if (e.target.closest("[data-class-name-input]")) { e.stopPropagation(); return; }
      const classTile = e.target.closest(".class-tile[data-class-id]");
      if (classTile) {
        this.state.activeClassId = classTile.dataset.classId;
        this.state.activeSourceId = null;
        this.renderView(); save(); status("Открыта страница класса");
        return;
      }
      if (e.target.closest("#btnBackToClasses")) {
        this.state.activeClassId = null;
        this.state.activeSourceId = null;
        this.renderView(); save(); status("Возврат к выбору классов");
        return;
      }
      if (e.target.closest("#btnAddSource")) {
        const cls = this.getActiveClass();
        if (!cls) return;
        const src = this.createSourceItem((cls.sources || []).length + 1);
        cls.sources.push(src);
        this.renderView(); save(); status("Добавлен источник: " + src.name);
        return;
      }
      const removeSourceBtn = e.target.closest("[data-remove-source]");
      if (removeSourceBtn) {
        e.stopPropagation();
        const cls = this.getActiveClass();
        if (!cls) return;
        const id = removeSourceBtn.dataset.removeSource;
        cls.sources = (cls.sources || []).filter(s => s.id !== id);
        if (this.state.activeSourceId === id) this.state.activeSourceId = null;
        this.renderView(); save(); status("Источник удалён");
        return;
      }
      if (e.target.closest("[data-source-name-input], [data-source-res-select], [data-source-res-val]")) {
        e.stopPropagation();
        return;
      }
      const sourceTile = e.target.closest(".source-tile[data-source-id]");
      if (sourceTile) {
        this.state.activeSourceId = sourceTile.dataset.sourceId;
        this.renderSourceOverlay(); save(); status("Открыт источник");
        return;
      }
      if (e.target.closest("#btnCloseSourceOverlay") || e.target.id === "sourceOverlay") {
        this.state.activeSourceId = null;
        this.renderSourceOverlay(); this.renderView(); save(); status("Источник закрыт");
        return;
      }
      if (e.target.closest("#btnCreateLinkCard")) {
        const src = this.getActiveSource();
        if (!src) return;
        src.cards = Array.isArray(src.cards) ? src.cards : [];
        src.cards.push(this.createLinkCard(src.cards.length + 1));
        this.renderSourceOverlay(); this.renderView(); save(); status("Создана карточка связки");
        return;
      }
      const removeCardBtn = e.target.closest("[data-remove-card]");
      if (removeCardBtn) {
        e.stopPropagation();
        const src = this.getActiveSource();
        if (!src) return;
        const id = removeCardBtn.dataset.removeCard;
        src.cards = (src.cards || []).filter(c => c.id !== id);
        this.renderSourceOverlay(); this.renderView(); save(); status("Связка удалена");
      }
    });
  }
};
