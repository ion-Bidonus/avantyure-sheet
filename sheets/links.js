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

  <aside id="linksDock" class="links-dock" aria-label="Слот использования связок">
    <div class="links-dock__bar">
      <button type="button" id="btnToggleDock" class="links-dock__toggle">
        <span id="dockChevron">▾</span>
        <span>Слот использования</span>
      </button>
      <div class="links-dock__actions">
        <span id="dockTotalRankBadge" class="dock-rank-badge" title="Итоговый ранг связки">Ранг: +0</span>
        <button type="button" id="btnClearDock">Сбросить</button>
      </div>
    </div>
    <div id="linksDockBody" class="links-dock__body"></div>
  </aside>
`;

window.SOURCE_OVERLAY_HTML = `
  <div class="source-modal">
    <div class="source-modal__bar">
      <div class="source-modal__title-group">
        <input type="text" id="sourceModalName" class="source-modal__name" placeholder="Название источника" />
        <span id="sourceModeActions" class="source-mode-group"></span>
      </div>
      <button type="button" id="btnCloseSourceOverlay">✕ Закрыть</button>
    </div>

    <div class="source-modal__mode-bar">
      <span>Тип связок:</span>
      <div class="source-mode-group">
        <button type="button" id="btnModeReady" data-source-mode="ready">Готовые связки</button>
        <button type="button" id="btnModeImprov" data-source-mode="improv">Импровизированные связки</button>
      </div>
    </div>

    <div class="source-modal__res-box">
      <span>Ресурс:</span>
      <select id="sourceModalResSelect"></select>
      <span>Количество:</span>
      <input type="text" id="sourceModalResVal" placeholder="0" style="width:92px;" />
      <span id="sourceModalResHint" style="opacity:.75;font-size:11px;"></span>
    </div>

    <textarea id="sourceModalNotes" class="source-modal__notes" placeholder="Описание или условие источника..."></textarea>

    <div id="sourceModeContent"></div>
  </div>
`;

window.AvantyureLinks = {
  state: {
    classes: [],
    activeClassId: null,
    activeSourceId: null,
    dock: {
      collapsed: false,
      mode: null, // 'ready' | 'improv' | null
      readyCard: null,
      form: null,
      effects: []
    }
  },

  mount(sheetContainer, overlayContainer, hooks) {
    this.hooks = hooks || {};
    if (sheetContainer) sheetContainer.innerHTML = window.LINKS_HTML;
    if (overlayContainer) overlayContainer.innerHTML = window.SOURCE_OVERLAY_HTML;
    this.bindEvents();
    this.renderView();
  },

  syncDockVisibility() {
    const dock = document.getElementById("linksDock");
    const sheet3 = document.getElementById("sheet3");
    if (!dock) return;
    const isSheet3Active = !!(sheet3 && sheet3.classList.contains("is-active"));
    dock.classList.toggle("is-visible", isSheet3Active);
    dock.classList.toggle("is-collapsed", !!this.state.dock.collapsed);
    const chevron = document.getElementById("dockChevron");
    if (chevron) chevron.textContent = this.state.dock.collapsed ? "▸" : "▾";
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
      linkMode: null,
      notes: "",
      cards: [],
      forms: [],
      effects: []
    };
  },

  createBoostItem() {
    return {
      id: "bst_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      name: "",
      rank: 0,
      desc: ""
    };
  },

  clampRank(raw) {
    const cleaned = String(raw ?? "").replace(/[^\d-]/g, "");
    const num = parseInt(cleaned, 10);
    if (Number.isNaN(num)) return 0;
    return Math.max(0, Math.min(10, num));
  },

  formatRank(rank) {
    const n = this.clampRank(rank);
    return n > 0 ? `+${n}` : `${n}`;
  },

  normalizeBoosts(rawBoosts) {
    if (!Array.isArray(rawBoosts)) return [];
    return rawBoosts.map((b, i) => ({
      id: b?.id || `bst_${i}`,
      name: typeof b?.name === "string" ? b.name : "",
      rank: this.clampRank(b?.rank),
      desc: typeof b?.desc === "string" ? b.desc : ""
    }));
  },

  createImprovCard(kind, index) {
    const label = kind === "forms" ? "Форма" : "Эффект";
    return {
      id: (kind === "forms" ? "frm_" : "eff_") + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      title: `${label} ${index}`,
      rows: [
        ["", ""],
        ["", ""],
        ["", ""]
      ],
      boosts: [],
      body: ""
    };
  },

  normalizeImprovList(rawList, kind) {
    if (!Array.isArray(rawList)) return [];
    const label = kind === "forms" ? "Форма" : "Эффект";
    return rawList.map((item, idx) => {
      const rows = Array.isArray(item?.rows) ? item.rows : [];
      const normalizedRows = [0, 1, 2].map(r => {
        const pair = Array.isArray(rows[r]) ? rows[r] : [];
        return [String(pair[0] ?? ""), String(pair[1] ?? "")];
      });
      return {
        id: item?.id || `${kind}_${idx}`,
        title: typeof item?.title === "string" ? item.title : `${label} ${idx + 1}`,
        rows: normalizedRows,
        boosts: this.normalizeBoosts(item?.boosts),
        body: typeof item?.body === "string" ? item.body : ""
      };
    });
  },

  createLinkCard(index) {
    return {
      id: "crd_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      title: "Связка " + index,
      desc: "",
      form: null,
      effects: []
    };
  },

  normalizeReadyCard(raw, index = 1) {
    const form = raw?.form ? this.normalizeImprovList([raw.form], "forms")[0] : null;
    const effects = this.normalizeImprovList(raw?.effects, "effects");
    const legacyDesc = typeof raw?.body === "string" ? raw.body : "";
    return {
      id: raw?.id || ("crd_" + Date.now().toString(36) + "_" + index),
      title: typeof raw?.title === "string" ? raw.title : ("Связка " + index),
      desc: typeof raw?.desc === "string" ? raw.desc : legacyDesc,
      form,
      effects
    };
  },

  getImprovCardRank(card) {
    if (!card) return 0;
    const boosts = this.normalizeBoosts(card.boosts);
    return boosts.reduce((sum, b) => sum + this.clampRank(b.rank), 0);
  },

  getReadyCardRank(card) {
    if (!card) return 0;
    const norm = this.normalizeReadyCard(card);
    let total = norm.form ? this.getImprovCardRank(norm.form) : 0;
    total += norm.effects.reduce((sum, ef) => sum + this.getImprovCardRank(ef), 0);
    return total;
  },

  getDockTotalRank() {
    const dock = this.state.dock || {};
    if (dock.mode === "ready" && dock.readyCard) {
      return this.getReadyCardRank(dock.readyCard);
    }
    if (dock.mode === "improv") {
      let total = 0;
      if (dock.form) total += this.getImprovCardRank(dock.form);
      if (Array.isArray(dock.effects)) {
        total += dock.effects.reduce((sum, ef) => sum + this.getImprovCardRank(ef), 0);
      }
      return total;
    }
    return 0;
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
      list.push({ key, index: i, label: customName, name: customName, val });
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

  getNestedReadyCard(readyCard, kind, nestedId) {
    if (!readyCard) return null;
    if (kind === "forms") {
      return readyCard.form && readyCard.form.id === nestedId ? readyCard.form : null;
    }
    if (kind === "effects") {
      return (readyCard.effects || []).find(ef => ef.id === nestedId) || null;
    }
    return null;
  },

  syncDockWithReadyCard(card) {
    if (this.state.dock.mode === "ready" && this.state.dock.readyCard?.id === card.id) {
      this.state.dock.readyCard = this.normalizeReadyCard(card);
      this.renderDock();
    }
  },

  exportState() {
    const d = this.state.dock || {};
    return {
      classes: this.state.classes.map(c => ({
        id: c.id,
        name: c.name,
        sources: Array.isArray(c.sources) ? c.sources.map(s => ({
          id: s.id,
          name: s.name,
          resourceKey: s.resourceKey || "res1",
          linkMode: s.linkMode === "ready" || s.linkMode === "improv" ? s.linkMode : null,
          notes: s.notes || "",
          cards: Array.isArray(s.cards) ? s.cards.map((crd, i) => this.normalizeReadyCard(crd, i + 1)) : [],
          forms: this.normalizeImprovList(s.forms, "forms"),
          effects: this.normalizeImprovList(s.effects, "effects")
        })) : []
      })),
      activeClassId: this.state.activeClassId,
      activeSourceId: this.state.activeSourceId,
      dock: {
        collapsed: !!d.collapsed,
        mode: d.mode === "ready" || d.mode === "improv" ? d.mode : null,
        readyCard: d.readyCard ? this.normalizeReadyCard(d.readyCard) : null,
        form: d.form ? this.normalizeImprovList([d.form], "forms")[0] : null,
        effects: this.normalizeImprovList(d.effects, "effects")
      }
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
          linkMode: s.linkMode === "ready" || s.linkMode === "improv" ? s.linkMode : null,
          notes: typeof s.notes === "string" ? s.notes : "",
          cards: Array.isArray(s.cards) ? s.cards.map((crd, cIdx) => this.normalizeReadyCard(crd, cIdx + 1)) : [],
          forms: this.normalizeImprovList(s.forms, "forms"),
          effects: this.normalizeImprovList(s.effects, "effects")
        })) : []
      }));
      this.state.activeClassId = rawLinks.activeClassId || null;
      this.state.activeSourceId = rawLinks.activeSourceId || null;
    } else {
      this.state.classes = [];
      this.state.activeClassId = null;
      this.state.activeSourceId = null;
    }

    const d = rawLinks?.dock || {};
    this.state.dock = {
      collapsed: !!d.collapsed,
      mode: d.mode === "ready" || d.mode === "improv" ? d.mode : null,
      readyCard: d.readyCard ? this.normalizeReadyCard(d.readyCard) : null,
      form: d.form ? this.normalizeImprovList([d.form], "forms")[0] : null,
      effects: this.normalizeImprovList(d.effects, "effects")
    };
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

  renderDockBoostChips(card) {
    const boosts = this.normalizeBoosts(card?.boosts);
    if (!boosts.length) return "";
    return `
      <div class="dock-mini-card__boosts">
        ${boosts.map(b => {
          const descHtml = b.desc
            ? `<div class="dock-mini-card__boost-desc">${this.escapeAttr(b.desc)}</div>`
            : "";
          return `
            <div class="dock-mini-card__boost-item">
              <div class="dock-mini-card__boost-head">${this.escapeAttr(b.name || "Усиление")} ${this.formatRank(b.rank)}</div>
              ${descHtml}
            </div>
          `;
        }).join("")}
      </div>
    `;
  },

  renderDock() {
    this.syncDockVisibility();
    const body = document.getElementById("linksDockBody");
    const badge = document.getElementById("dockTotalRankBadge");
    if (badge) {
      badge.textContent = `Ранг: ${this.formatRank(this.getDockTotalRank())}`;
    }
    if (!body) return;
    const dock = this.state.dock;

    if (dock.mode === "ready" && dock.readyCard) {
      const c = this.normalizeReadyCard(dock.readyCard);
      const formHtml = c.form ? `
        <div class="dock-mini-card">
          <div class="dock-mini-card__top">
            <span>Форма: ${this.escapeAttr(c.form.title || "Форма")} (${this.formatRank(this.getImprovCardRank(c.form))})</span>
          </div>
          <div class="dock-mini-card__body">${this.escapeAttr(c.form.body || "")}</div>
          ${this.renderDockBoostChips(c.form)}
        </div>
      ` : `<div class="links-dock__drop-hint">Форма не добавлена</div>`;

      const effectsHtml = (c.effects || []).map(ef => `
        <div class="dock-mini-card">
          <div class="dock-mini-card__top">
            <span>Эффект: ${this.escapeAttr(ef.title || "Эффект")} (${this.formatRank(this.getImprovCardRank(ef))})</span>
          </div>
          <div class="dock-mini-card__body">${this.escapeAttr(ef.body || "")}</div>
          ${this.renderDockBoostChips(ef)}
        </div>
      `).join("");

      body.innerHTML = `
        <div class="dock-mini-card">
          <div class="dock-mini-card__top">
            <span>${this.escapeAttr(c.title || "Связка")}</span>
            <button type="button" class="prof-del-btn" id="btnDockClearReady" title="Убрать">×</button>
          </div>
          <div class="dock-mini-card__body">${this.escapeAttr(c.desc || "")}</div>
          <div class="links-dock__split">
            ${formHtml}
            ${effectsHtml}
          </div>
        </div>
      `;
      return;
    }

    if (dock.mode === "improv" && (dock.form || (dock.effects && dock.effects.length))) {
      const formRank = dock.form ? this.getImprovCardRank(dock.form) : 0;
      const formHtml = dock.form ? `
        <div class="dock-mini-card">
          <div class="dock-mini-card__top">
            <span>${this.escapeAttr(dock.form.title || "Форма")} (${this.formatRank(formRank)})</span>
            <button type="button" class="prof-del-btn" id="btnDockRemoveForm" title="Убрать форму">×</button>
          </div>
          <table class="dock-mini-table"><tbody>
            ${(dock.form.rows || []).map(r => `<tr><td>${this.escapeAttr(r[0] || "")}</td><td>${this.escapeAttr(r[1] || "")}</td></tr>`).join("")}
          </tbody></table>
          <div class="dock-mini-card__body">${this.escapeAttr(dock.form.body || "")}</div>
          ${this.renderDockBoostChips(dock.form)}
        </div>
      ` : `<div class="links-dock__drop-hint">Перетащите карточку формы сюда (только одна)</div>`;

      const effectsHtml = (dock.effects && dock.effects.length)
        ? dock.effects.map(ef => {
            const efRank = this.getImprovCardRank(ef);
            return `
              <div class="dock-mini-card">
                <div class="dock-mini-card__top">
                  <span>${this.escapeAttr(ef.title || "Эффект")} (${this.formatRank(efRank)})</span>
                  <button type="button" class="prof-del-btn" data-dock-remove-effect="${this.escapeAttr(ef.id)}" title="Убрать эффект">×</button>
                </div>
                <table class="dock-mini-table"><tbody>
                  ${(ef.rows || []).map(r => `<tr><td>${this.escapeAttr(r[0] || "")}</td><td>${this.escapeAttr(r[1] || "")}</td></tr>`).join("")}
                </tbody></table>
                <div class="dock-mini-card__body">${this.escapeAttr(ef.body || "")}</div>
                ${this.renderDockBoostChips(ef)}
              </div>
            `;
          }).join("")
        : `<div class="links-dock__drop-hint" style="flex:1 1 auto;">Перетащите сюда один или несколько эффектов</div>`;

      body.innerHTML = `
        <div class="links-dock__split">
          <div class="links-dock__section">
            <div class="links-dock__section-head"><span>Форма (1 макс.)</span></div>
            ${formHtml}
          </div>
          <div class="links-dock__section">
            <div class="links-dock__section-head"><span>Эффекты (${(dock.effects || []).length})</span></div>
            <div class="links-dock__effects-row">${effectsHtml}</div>
          </div>
        </div>
      `;
      return;
    }

    body.innerHTML = `<div class="links-dock__drop-hint">Перетащите сюда готовую связку, форму или эффекты для использования.</div>`;
  },

  renderNestedReadyCard(readyCardId, card, kind, removeAttr) {
    const rows = Array.isArray(card.rows) ? card.rows : [["", ""], ["", ""], ["", ""]];
    const boosts = this.normalizeBoosts(card.boosts);
    const cardRank = this.getImprovCardRank(card);

    const rowsHtml = [0, 1, 2].map(r => {
      const pair = Array.isArray(rows[r]) ? rows[r] : ["", ""];
      return `
        <tr>
          <td><input type="text" class="com-card__cell" data-ready-nested-kind="${kind}" data-ready-card-id="${this.escapeAttr(readyCardId)}" data-nested-id="${this.escapeAttr(card.id)}" data-row="${r}" data-col="0" value="${this.escapeAttr(pair[0] ?? "")}" /></td>
          <td><input type="text" class="com-card__cell" data-ready-nested-kind="${kind}" data-ready-card-id="${this.escapeAttr(readyCardId)}" data-nested-id="${this.escapeAttr(card.id)}" data-row="${r}" data-col="1" value="${this.escapeAttr(pair[1] ?? "")}" /></td>
        </tr>
      `;
    }).join("");

    const boostsHtml = boosts.map(b => `
      <div class="com-card__boost-item">
        <div class="com-card__boost-row">
          <input type="text" class="com-card__boost-name" data-ready-boost-kind="${kind}" data-ready-card-id="${this.escapeAttr(readyCardId)}" data-nested-id="${this.escapeAttr(card.id)}" data-boost-id="${this.escapeAttr(b.id)}" data-boost-field="name" value="${this.escapeAttr(b.name)}" placeholder="Название усиления" />
          <input type="text" class="com-card__boost-rank" data-ready-boost-kind="${kind}" data-ready-card-id="${this.escapeAttr(readyCardId)}" data-nested-id="${this.escapeAttr(card.id)}" data-boost-id="${this.escapeAttr(b.id)}" data-boost-field="rank" value="${this.formatRank(b.rank)}" title="Ранг от 0 до +10" />
          <button type="button" class="com-card__boost-del" data-ready-remove-boost="${kind}" data-ready-card-id="${this.escapeAttr(readyCardId)}" data-nested-id="${this.escapeAttr(card.id)}" data-boost-id="${this.escapeAttr(b.id)}" title="Удалить усиление">×</button>
        </div>
        <textarea class="com-card__boost-desc" data-ready-boost-kind="${kind}" data-ready-card-id="${this.escapeAttr(readyCardId)}" data-nested-id="${this.escapeAttr(card.id)}" data-boost-id="${this.escapeAttr(b.id)}" data-boost-field="desc" placeholder="Описание усиления...">${this.escapeAttr(b.desc)}</textarea>
      </div>
    `).join("");

    return `
      <div class="ready-nested-card">
        <div class="ready-nested-card__bar">
          <span>${kind === "forms" ? "Форма" : "Эффект"} · ${this.formatRank(cardRank)}</span>
          <button type="button" class="prof-del-btn" ${removeAttr} title="Удалить">×</button>
        </div>
        <input type="text" class="com-card__title" data-ready-nested-kind="${kind}" data-ready-card-id="${this.escapeAttr(readyCardId)}" data-nested-id="${this.escapeAttr(card.id)}" data-nested-field="title" value="${this.escapeAttr(card.title)}" placeholder="Название" />
        <table class="com-card__table"><tbody>${rowsHtml}</tbody></table>
        <textarea class="com-card__body ready-nested-card__body" data-ready-nested-kind="${kind}" data-ready-card-id="${this.escapeAttr(readyCardId)}" data-nested-id="${this.escapeAttr(card.id)}" data-nested-field="body" placeholder="Описание...">${this.escapeAttr(card.body)}</textarea>
        <div class="com-card__boosts">
          <div class="com-card__boosts-head">
            <span>Усиления</span>
            <button type="button" class="com-card__boost-add" data-ready-add-boost="${kind}" data-ready-card-id="${this.escapeAttr(readyCardId)}" data-nested-id="${this.escapeAttr(card.id)}" title="Добавить усиление">+</button>
          </div>
          <div class="com-card__boosts-list">${boostsHtml}</div>
        </div>
      </div>
    `;
  },

  renderImprovCards(list, kind, sourceName, emptyText) {
    const cards = Array.isArray(list) ? list : [];
    if (!cards.length) {
      return `<p class="class-page__placeholder" style="grid-column:1/-1;">${emptyText}</p>`;
    }
    return cards.map(card => {
      const rows = Array.isArray(card.rows) ? card.rows : [["", ""], ["", ""], ["", ""]];
      const boosts = this.normalizeBoosts(card.boosts);
      const rowsHtml = [0, 1, 2].map(r => {
        const pair = Array.isArray(rows[r]) ? rows[r] : ["", ""];
        return `
          <tr>
            <td><input type="text" class="com-card__cell" data-improv-kind="${kind}" data-card-id="${this.escapeAttr(card.id)}" data-row="${r}" data-col="0" value="${this.escapeAttr(pair[0] ?? "")}" /></td>
            <td><input type="text" class="com-card__cell" data-improv-kind="${kind}" data-card-id="${this.escapeAttr(card.id)}" data-row="${r}" data-col="1" value="${this.escapeAttr(pair[1] ?? "")}" /></td>
          </tr>
        `;
      }).join("");

      const boostsRowsHtml = boosts.map(b => `
        <div class="com-card__boost-item">
          <div class="com-card__boost-row">
            <input type="text" class="com-card__boost-name" data-boost-kind="${kind}" data-card-id="${this.escapeAttr(card.id)}" data-boost-id="${this.escapeAttr(b.id)}" data-boost-field="name" value="${this.escapeAttr(b.name)}" placeholder="Название усиления" />
            <input type="text" class="com-card__boost-rank" data-boost-kind="${kind}" data-card-id="${this.escapeAttr(card.id)}" data-boost-id="${this.escapeAttr(b.id)}" data-boost-field="rank" value="${this.formatRank(b.rank)}" title="Ранг от 0 до +10" />
            <button type="button" class="com-card__boost-del" data-remove-boost="${kind}" data-card-id="${this.escapeAttr(card.id)}" data-boost-id="${this.escapeAttr(b.id)}" title="Удалить усиление">×</button>
          </div>
          <textarea class="com-card__boost-desc" data-boost-kind="${kind}" data-card-id="${this.escapeAttr(card.id)}" data-boost-id="${this.escapeAttr(b.id)}" data-boost-field="desc" placeholder="Описание усиления...">${this.escapeAttr(b.desc)}</textarea>
        </div>
      `).join("");

      return `
        <article class="com-card" draggable="true" data-drag-type="${kind}" data-card-id="${this.escapeAttr(card.id)}" tabindex="0">
          <div class="com-card__ribbon" style="justify-content:flex-end;">
            <button type="button" class="com-card__del" data-remove-improv="${kind}" data-card-id="${this.escapeAttr(card.id)}" title="Удалить">×</button>
          </div>
          <input type="text" class="com-card__title" data-improv-kind="${kind}" data-card-field="title" data-card-id="${this.escapeAttr(card.id)}" value="${this.escapeAttr(card.title)}" placeholder="Название" />
          <table class="com-card__table"><tbody>${rowsHtml}</tbody></table>
          <textarea class="com-card__body" data-improv-kind="${kind}" data-card-field="body" data-card-id="${this.escapeAttr(card.id)}" placeholder="Описание...">${this.escapeAttr(card.body)}</textarea>
          <div class="com-card__boosts">
            <div class="com-card__boosts-head">
              <span>Усиления</span>
              <button type="button" class="com-card__boost-add" data-add-boost="${kind}" data-card-id="${this.escapeAttr(card.id)}" title="Добавить усиление">+</button>
            </div>
            <div class="com-card__boosts-list">${boostsRowsHtml}</div>
          </div>
          <div class="com-card__footer">
            <span>${this.escapeAttr(sourceName || "Источник")}</span>
            <span>Перетащите в слот</span>
          </div>
        </article>
      `;
    }).join("");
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
    const actionsEl = document.getElementById("sourceModeActions");
    const contentEl = document.getElementById("sourceModeContent");
    const btnReady = document.getElementById("btnModeReady");
    const btnImprov = document.getElementById("btnModeImprov");

    if (nameInp && document.activeElement !== nameInp) nameInp.value = src.name || "";
    if (notesInp && document.activeElement !== notesInp) notesInp.value = src.notes || "";
    this.syncResourceWidgets();

    const mode = src.linkMode === "ready" || src.linkMode === "improv" ? src.linkMode : null;
    btnReady?.classList.toggle("active", mode === "ready");
    btnImprov?.classList.toggle("active", mode === "improv");

    if (!mode) {
      if (actionsEl) actionsEl.innerHTML = "";
      if (contentEl) {
        contentEl.innerHTML = `<div class="source-mode-placeholder">Выберите «Тип связок» выше: «Готовые связки» или «Импровизированные связки».</div>`;
      }
      return;
    }

    if (mode === "ready") {
      if (actionsEl) {
        actionsEl.innerHTML = `<button type="button" id="btnCreateLinkCard" class="active">+ Создать связку</button>`;
      }
      const cards = Array.isArray(src.cards) ? src.cards : [];
      const cardsHtml = !cards.length
        ? `<p class="class-page__placeholder" style="grid-column:1/-1;">Карточек связок пока нет. Нажмите «+ Создать связку».</p>`
        : cards.map((rawCard, idx) => {
            const card = this.normalizeReadyCard(rawCard, idx + 1);
            const totalRank = this.getReadyCardRank(card);

            const formHtml = card.form
              ? this.renderNestedReadyCard(card.id, card.form, "forms", `data-ready-clear-form="${this.escapeAttr(card.id)}"`)
              : `<div class="ready-slot-empty">Форма не добавлена</div>`;

            const effectsHtml = card.effects.length
              ? card.effects.map(ef => this.renderNestedReadyCard(
                  card.id,
                  ef,
                  "effects",
                  `data-ready-remove-effect="${this.escapeAttr(card.id)}" data-effect-id="${this.escapeAttr(ef.id)}"`
                )).join("")
              : `<div class="ready-slot-empty">Эффекты не добавлены</div>`;

            return `
              <article class="com-card com-card--ready" draggable="true" data-drag-type="ready" data-card-id="${this.escapeAttr(card.id)}" tabindex="0">
                <div class="com-card__ribbon" style="justify-content:flex-end;">
                  <button type="button" class="com-card__del" data-remove-card="${this.escapeAttr(card.id)}" title="Удалить связку">×</button>
                </div>
                <input type="text" class="com-card__title" data-ready-field="title" data-card-id="${this.escapeAttr(card.id)}" value="${this.escapeAttr(card.title)}" placeholder="Название связки" />
                <textarea class="com-card__short-desc" data-ready-field="desc" data-card-id="${this.escapeAttr(card.id)}" placeholder="Небольшое описание связки...">${this.escapeAttr(card.desc)}</textarea>
                <div class="ready-slot-box">
                  <div class="ready-slot-box__head">
                    <span>Форма (1 макс.)</span>
                    <button type="button" class="com-card__boost-add" data-ready-pick-form="${this.escapeAttr(card.id)}" title="Создать форму">+</button>
                  </div>
                  ${formHtml}
                </div>
                <div class="ready-slot-box">
                  <div class="ready-slot-box__head">
                    <span>Эффекты (${card.effects.length})</span>
                    <button type="button" class="com-card__boost-add" data-ready-add-effect="${this.escapeAttr(card.id)}" title="Создать эффект">+</button>
                  </div>
                  <div class="ready-slot-list">${effectsHtml}</div>
                </div>
                <div class="com-card__rank-box">
                  <span>Итоговый ранг связки</span>
                  <strong>${this.formatRank(totalRank)}</strong>
                </div>
              </article>
            `;
          }).join("");
      if (contentEl) {
        contentEl.innerHTML = `<div id="sourceLinksGrid" class="links-cards-grid">${cardsHtml}</div>`;
      }
      return;
    }

    if (actionsEl) {
      actionsEl.innerHTML = `
        <button type="button" id="btnAddFormCard" class="active">+ Добавить форму</button>
        <button type="button" id="btnAddEffectCard" class="active">+ Добавить эффект</button>
      `;
    }
    const formsHtml = this.renderImprovCards(src.forms, "forms", src.name, "Форм пока нет. Нажмите «+ Добавить форму».");
    const effectsHtml = this.renderImprovCards(src.effects, "effects", src.name, "Эффектов пока нет. Нажмите «+ Добавить эффект».");
    if (contentEl) {
      contentEl.innerHTML = `
        <div class="improv-columns">
          <section class="improv-column">
            <h3 class="improv-column__title">Формы</h3>
            <div id="improvFormsGrid" class="improv-cards-grid">${formsHtml}</div>
          </section>
          <section class="improv-column">
            <h3 class="improv-column__title">Эффекты</h3>
            <div id="improvEffectsGrid" class="improv-cards-grid">${effectsHtml}</div>
          </section>
        </div>
      `;
    }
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
            const countText = src.linkMode === "improv"
              ? `Форм: ${(src.forms || []).length} · Эффектов: ${(src.effects || []).length}`
              : `Связок: ${(src.cards || []).length}`;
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
                  <span>${countText}</span>
                  <span>Открыть ↗</span>
                </div>
              </div>
            `;
          }).join("");
        }
      }
      this.renderSourceOverlay();
      this.renderDock();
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
    this.renderDock();
  },

  bindEvents() {
    const save = () => this.hooks.onSave && this.hooks.onSave();
    const status = (msg) => this.hooks.onStatus && this.hooks.onStatus(msg);

    document.addEventListener("dragstart", (e) => {
      const card = e.target.closest(".com-card[data-drag-type][data-card-id]");
      if (!card || e.target.matches("input, textarea, button, select")) return;
      const src = this.getActiveSource();
      if (!src) return;
      const payload = {
        dragType: card.dataset.dragType,
        cardId: card.dataset.cardId,
        sourceId: src.id,
        classId: this.state.activeClassId
      };
      e.dataTransfer?.setData("text/plain", JSON.stringify(payload));
      this._dragPayload = payload;
    });

    document.addEventListener("dragover", (e) => {
      const dock = e.target.closest("#linksDock");
      if (!dock) return;
      e.preventDefault();
      dock.classList.add("is-dragover");
    });

    document.addEventListener("dragleave", (e) => {
      const dock = document.getElementById("linksDock");
      if (!dock) return;
      if (!dock.contains(e.relatedTarget)) dock.classList.remove("is-dragover");
    });

    document.addEventListener("drop", (e) => {
      const dock = e.target.closest("#linksDock");
      if (!dock) return;
      e.preventDefault();
      dock.classList.remove("is-dragover");

      let payload = this._dragPayload;
      if (!payload) {
        try { payload = JSON.parse(e.dataTransfer?.getData("text/plain") || "null"); } catch (_) {}
      }
      this._dragPayload = null;
      if (!payload) return;

      const cls = this.state.classes.find(c => c.id === payload.classId) || this.getActiveClass();
      const src = cls && (cls.sources || []).find(s => s.id === payload.sourceId);
      if (!src) return;

      const d = this.state.dock;
      d.collapsed = false;

      if (payload.dragType === "ready") {
        const card = (src.cards || []).find(c => c.id === payload.cardId);
        if (!card) return;
        d.mode = "ready";
        d.readyCard = this.normalizeReadyCard(card);
        d.form = null;
        d.effects = [];
        this.renderDock(); save(); status("Связка добавлена в слот");
        return;
      }

      if (payload.dragType === "forms") {
        const form = (src.forms || []).find(c => c.id === payload.cardId);
        if (!form) return;
        if (d.mode !== "improv") { d.readyCard = null; d.effects = []; }
        d.mode = "improv";
        d.form = this.normalizeImprovList([form], "forms")[0];
        this.renderDock(); save(); status("Форма обновлена в слоте");
        return;
      }

      if (payload.dragType === "effects") {
        const eff = (src.effects || []).find(c => c.id === payload.cardId);
        if (!eff) return;
        if (d.mode !== "improv") { d.readyCard = null; d.form = null; }
        d.mode = "improv";
        d.effects = this.normalizeImprovList(d.effects, "effects");
        const clone = this.normalizeImprovList([eff], "effects")[0];
        clone.id = "dock_eff_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
        d.effects.push(clone);
        this.renderDock(); save(); status("Эффект добавлен в слот");
      }
    });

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
        return;
      }
      if (target.matches("[data-ready-boost-kind][data-boost-field='rank']")) {
        const src = this.getActiveSource();
        if (!src) return;
        src.cards = (src.cards || []).map((c, i) => this.normalizeReadyCard(c, i + 1));
        const readyCard = src.cards.find(c => c.id === target.dataset.readyCardId);
        const nested = this.getNestedReadyCard(readyCard, target.dataset.readyBoostKind, target.dataset.nestedId);
        const boost = nested && (nested.boosts || []).find(b => b.id === target.dataset.boostId);
        if (boost) {
          boost.rank = this.clampRank(target.value);
          target.value = this.formatRank(boost.rank);
          this.renderSourceOverlay();
          this.syncDockWithReadyCard(readyCard);
          save();
        }
        return;
      }
      if (target.matches("[data-boost-kind][data-boost-field='rank']")) {
        const src = this.getActiveSource();
        const kind = target.dataset.boostKind;
        const card = src && (src[kind] || []).find(c => c.id === target.dataset.cardId);
        const boost = card && (card.boosts || []).find(b => b.id === target.dataset.boostId);
        if (boost) {
          boost.rank = this.clampRank(target.value);
          target.value = this.formatRank(boost.rank);
          this.renderDock();
          save();
        }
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
      if (target.matches("[data-ready-field]")) {
        const src = this.getActiveSource();
        if (!src) return;
        src.cards = (src.cards || []).map((c, i) => this.normalizeReadyCard(c, i + 1));
        const card = src.cards.find(c => c.id === target.dataset.cardId);
        if (card) {
          card[target.dataset.readyField] = target.value;
          this.syncDockWithReadyCard(card);
          save();
        }
        return;
      }
      if (target.matches("[data-ready-nested-kind]")) {
        const src = this.getActiveSource();
        if (!src) return;
        src.cards = (src.cards || []).map((c, i) => this.normalizeReadyCard(c, i + 1));
        const readyCard = src.cards.find(c => c.id === target.dataset.readyCardId);
        const nested = this.getNestedReadyCard(readyCard, target.dataset.readyNestedKind, target.dataset.nestedId);
        if (!nested) return;
        if (target.dataset.nestedField) {
          nested[target.dataset.nestedField] = target.value;
        } else if (target.dataset.row !== undefined && target.dataset.col !== undefined) {
          const r = Number(target.dataset.row);
          const col = Number(target.dataset.col);
          nested.rows[r][col] = target.value;
        }
        this.syncDockWithReadyCard(readyCard);
        save();
        return;
      }
      if (target.matches("[data-ready-boost-kind][data-boost-field]")) {
        const src = this.getActiveSource();
        if (!src) return;
        src.cards = (src.cards || []).map((c, i) => this.normalizeReadyCard(c, i + 1));
        const readyCard = src.cards.find(c => c.id === target.dataset.readyCardId);
        const nested = this.getNestedReadyCard(readyCard, target.dataset.readyBoostKind, target.dataset.nestedId);
        const boost = nested && (nested.boosts || []).find(b => b.id === target.dataset.boostId);
        if (!boost) return;
        const field = target.dataset.boostField;
        if (field === "rank") {
          boost.rank = this.clampRank(target.value);
          this.syncDockWithReadyCard(readyCard);
        } else {
          boost[field] = target.value;
          if (field === "desc") this.syncDockWithReadyCard(readyCard);
        }
        save();
        return;
      }
      if (target.matches("[data-improv-kind][data-card-field]")) {
        const src = this.getActiveSource();
        const kind = target.dataset.improvKind;
        const card = src && (src[kind] || []).find(c => c.id === target.dataset.cardId);
        if (card) { card[target.dataset.cardField] = target.value; save(); }
        return;
      }
      if (target.matches("[data-improv-kind][data-row][data-col]")) {
        const src = this.getActiveSource();
        const kind = target.dataset.improvKind;
        const card = src && (src[kind] || []).find(c => c.id === target.dataset.cardId);
        if (card) {
          const r = Number(target.dataset.row);
          const c = Number(target.dataset.col);
          card.rows = Array.isArray(card.rows) ? card.rows : [["", ""], ["", ""], ["", ""]];
          card.rows[r] = Array.isArray(card.rows[r]) ? card.rows[r] : ["", ""];
          card.rows[r][c] = target.value;
          save();
        }
        return;
      }
      if (target.matches("[data-boost-kind][data-boost-field]")) {
        const src = this.getActiveSource();
        const kind = target.dataset.boostKind;
        const card = src && (src[kind] || []).find(c => c.id === target.dataset.cardId);
        const boost = card && (card.boosts || []).find(b => b.id === target.dataset.boostId);
        if (boost) {
          const field = target.dataset.boostField;
          if (field === "rank") {
            boost.rank = this.clampRank(target.value);
            this.renderDock();
          } else {
            boost[field] = target.value;
            if (field === "desc") this.renderDock();
          }
          save();
        }
      }
    });

    document.addEventListener("click", (e) => {
      const pickFormBtn = e.target.closest("[data-ready-pick-form]");
      if (pickFormBtn) {
        e.stopPropagation();
        const src = this.getActiveSource();
        if (!src) return;
        src.cards = (src.cards || []).map((c, i) => this.normalizeReadyCard(c, i + 1));
        const card = src.cards.find(c => c.id === pickFormBtn.dataset.readyPickForm);
        if (!card) return;
        card.form = this.createImprovCard("forms", 1);
        this.syncDockWithReadyCard(card);
        this.renderSourceOverlay(); this.renderView(); save(); status("Создана форма внутри связки");
        return;
      }
      const addEffectBtn = e.target.closest("[data-ready-add-effect]");
      if (addEffectBtn) {
        e.stopPropagation();
        const src = this.getActiveSource();
        if (!src) return;
        src.cards = (src.cards || []).map((c, i) => this.normalizeReadyCard(c, i + 1));
        const card = src.cards.find(c => c.id === addEffectBtn.dataset.readyAddEffect);
        if (!card) return;
        card.effects.push(this.createImprovCard("effects", card.effects.length + 1));
        this.syncDockWithReadyCard(card);
        this.renderSourceOverlay(); this.renderView(); save(); status("Создан эффект внутри связки");
        return;
      }
      const clearFormBtn = e.target.closest("[data-ready-clear-form]");
      if (clearFormBtn) {
        e.stopPropagation();
        const src = this.getActiveSource();
        if (!src) return;
        src.cards = (src.cards || []).map((c, i) => this.normalizeReadyCard(c, i + 1));
        const card = src.cards.find(c => c.id === clearFormBtn.dataset.readyClearForm);
        if (!card) return;
        card.form = null;
        this.syncDockWithReadyCard(card);
        this.renderSourceOverlay(); this.renderView(); save(); status("Форма удалена");
        return;
      }
      const remReadyEffectBtn = e.target.closest("[data-ready-remove-effect]");
      if (remReadyEffectBtn) {
        e.stopPropagation();
        const src = this.getActiveSource();
        if (!src) return;
        src.cards = (src.cards || []).map((c, i) => this.normalizeReadyCard(c, i + 1));
        const card = src.cards.find(c => c.id === remReadyEffectBtn.dataset.readyRemoveEffect);
        if (!card) return;
        card.effects = card.effects.filter(ef => ef.id !== remReadyEffectBtn.dataset.effectId);
        this.syncDockWithReadyCard(card);
        this.renderSourceOverlay(); this.renderView(); save(); status("Эффект удалён");
        return;
      }
      const addReadyBoostBtn = e.target.closest("[data-ready-add-boost]");
      if (addReadyBoostBtn) {
        e.stopPropagation();
        const src = this.getActiveSource();
        if (!src) return;
        src.cards = (src.cards || []).map((c, i) => this.normalizeReadyCard(c, i + 1));
        const readyCard = src.cards.find(c => c.id === addReadyBoostBtn.dataset.readyCardId);
        const nested = this.getNestedReadyCard(readyCard, addReadyBoostBtn.dataset.readyAddBoost, addReadyBoostBtn.dataset.nestedId);
        if (!nested) return;
        nested.boosts = this.normalizeBoosts(nested.boosts);
        nested.boosts.push(this.createBoostItem());
        this.syncDockWithReadyCard(readyCard);
        this.renderSourceOverlay(); save(); status("Добавлено усиление");
        return;
      }
      const remReadyBoostBtn = e.target.closest("[data-ready-remove-boost]");
      if (remReadyBoostBtn) {
        e.stopPropagation();
        const src = this.getActiveSource();
        if (!src) return;
        src.cards = (src.cards || []).map((c, i) => this.normalizeReadyCard(c, i + 1));
        const readyCard = src.cards.find(c => c.id === remReadyBoostBtn.dataset.readyCardId);
        const nested = this.getNestedReadyCard(readyCard, remReadyBoostBtn.dataset.readyRemoveBoost, remReadyBoostBtn.dataset.nestedId);
        if (!nested) return;
        nested.boosts = (nested.boosts || []).filter(b => b.id !== remReadyBoostBtn.dataset.boostId);
        this.syncDockWithReadyCard(readyCard);
        this.renderSourceOverlay(); save(); status("Усиление удалено");
        return;
      }
      const addBoostBtn = e.target.closest("[data-add-boost]");
      if (addBoostBtn) {
        e.stopPropagation();
        const src = this.getActiveSource();
        if (!src) return;
        const kind = addBoostBtn.dataset.addBoost;
        const card = (src[kind] || []).find(c => c.id === addBoostBtn.dataset.cardId);
        if (!card) return;
        card.boosts = this.normalizeBoosts(card.boosts);
        card.boosts.push(this.createBoostItem());
        this.renderSourceOverlay(); save(); status("Добавлено усиление");
        return;
      }
      const remBoostBtn = e.target.closest("[data-remove-boost]");
      if (remBoostBtn) {
        e.stopPropagation();
        const src = this.getActiveSource();
        if (!src) return;
        const kind = remBoostBtn.dataset.removeBoost;
        const card = (src[kind] || []).find(c => c.id === remBoostBtn.dataset.cardId);
        if (!card) return;
        card.boosts = (card.boosts || []).filter(b => b.id !== remBoostBtn.dataset.boostId);
        this.renderSourceOverlay(); this.renderDock(); save(); status("Усиление удалено");
        return;
      }
      if (e.target.closest("#btnToggleDock")) {
        this.state.dock.collapsed = !this.state.dock.collapsed;
        this.syncDockVisibility();
        save();
        return;
      }
      if (e.target.closest("#btnClearDock")) {
        this.state.dock.mode = null;
        this.state.dock.readyCard = null;
        this.state.dock.form = null;
        this.state.dock.effects = [];
        this.renderDock(); save(); status("Слот очищен");
        return;
      }
      if (e.target.closest("#btnDockClearReady")) {
        this.state.dock.readyCard = null;
        this.state.dock.mode = null;
        this.renderDock(); save();
        return;
      }
      if (e.target.closest("#btnDockRemoveForm")) {
        this.state.dock.form = null;
        if (!this.state.dock.effects?.length) this.state.dock.mode = null;
        this.renderDock(); save();
        return;
      }
      const remEffBtn = e.target.closest("[data-dock-remove-effect]");
      if (remEffBtn) {
        const id = remEffBtn.dataset.dockRemoveEffect;
        this.state.dock.effects = (this.state.dock.effects || []).filter(ef => ef.id !== id);
        if (!this.state.dock.form && !this.state.dock.effects.length) this.state.dock.mode = null;
        this.renderDock(); save();
        return;
      }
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
      if (e.target.closest("#btnCloseSourceOverlay")) {
        this.state.activeSourceId = null;
        this.renderSourceOverlay(); this.renderView(); save(); status("Источник закрыт");
        return;
      }
      const modeBtn = e.target.closest("[data-source-mode]");
      if (modeBtn) {
        const src = this.getActiveSource();
        if (!src) return;
        src.linkMode = modeBtn.dataset.sourceMode;
        this.renderSourceOverlay(); this.renderView(); save();
        status(src.linkMode === "ready" ? "Режим: Готовые связки" : "Режим: Импровизированные связки");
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
        return;
      }
      if (e.target.closest("#btnAddFormCard")) {
        const src = this.getActiveSource();
        if (!src) return;
        src.forms = this.normalizeImprovList(src.forms, "forms");
        src.forms.push(this.createImprovCard("forms", src.forms.length + 1));
        this.renderSourceOverlay(); this.renderView(); save(); status("Добавлена форма");
        return;
      }
      if (e.target.closest("#btnAddEffectCard")) {
        const src = this.getActiveSource();
        if (!src) return;
        src.effects = this.normalizeImprovList(src.effects, "effects");
        src.effects.push(this.createImprovCard("effects", src.effects.length + 1));
        this.renderSourceOverlay(); this.renderView(); save(); status("Добавлен эффект");
        return;
      }
      const removeImprovBtn = e.target.closest("[data-remove-improv]");
      if (removeImprovBtn) {
        e.stopPropagation();
        const src = this.getActiveSource();
        if (!src) return;
        const kind = removeImprovBtn.dataset.removeImprov;
        const id = removeImprovBtn.dataset.cardId;
        src[kind] = (src[kind] || []).filter(c => c.id !== id);
        this.renderSourceOverlay(); this.renderView(); save(); status("Карточка удалена");
      }
    });
  }
};
