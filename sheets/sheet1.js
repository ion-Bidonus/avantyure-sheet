window.SHEET1_HTML = `
  <div class="sheet1-grid">
    <!-- Колонка 1 -->
    <div class="col-stack">
      <section class="box">
        <span class="box-title">Характеристики</span>
        <div class="stats-grid" id="statsGrid"></div>
      </section>

      <section class="box">
        <span class="box-title">Навыки</span>
        <div id="skillsGrid" class="skills-grid"></div>
      </section>

      <section class="box">
        <span class="box-title">Прочие владения</span>
        <div class="prof-split">
          <div class="sub-frame">
            <div class="prof-frame-head">
              <span class="prof-frame-title">Доспехи и оружие</span>
              <button type="button" class="prof-add-btn" data-prof-add="gear" title="Добавить доспех или оружие">+</button>
            </div>
            <div id="gearList" class="prof-custom-list"></div>
          </div>

          <div class="sub-frame">
            <div class="prof-frame-head">
              <span class="prof-frame-title">Компетенции</span>
              <button type="button" class="prof-add-btn" data-prof-add="competencies" title="Добавить компетенцию">+</button>
            </div>
            <div id="competenciesList" class="prof-custom-list"></div>
          </div>
        </div>

        <div class="sub-frame" style="margin-top:6px;">
          <div class="prof-frame-head">
            <span class="prof-frame-title">Языки</span>
            <button type="button" class="prof-add-btn" data-prof-add="languages" title="Добавить язык">+</button>
          </div>
          <div id="languagesList" class="prof-custom-list"></div>
        </div>
      </section>
    </div>

    <!-- Колонка 2 -->
    <div class="col-stack">
      <section class="box">
        <div class="top-meta">
          <div class="badge-wrap">
            <div class="badge-slot">
              <img src="./assets/prof-wheel.png" alt="" />
              <input class="field center med" data-key="profBonus" placeholder="+3" style="width:48px;font-size:17px;" />
            </div>
            <div class="badge-caption">Бонус мастерства</div>
          </div>
          <div class="brand-mark">Avantyure</div>
          <div class="badge-wrap">
            <div class="badge-slot">
              <img src="./assets/xp-frame.png" alt="" />
              <input class="field center big" data-key="level" placeholder="1" style="width:46px;" />
            </div>
            <div class="badge-caption">Уровень</div>
          </div>
        </div>
        <div class="identity-grid">
          <input class="field field-line center med identity-name" data-key="name" placeholder="Имя персонажа" />
          <input class="field field-line center sm" data-key="ancestry" placeholder="Родословная" />
          <input class="field field-line center sm" data-key="origin" placeholder="Происхождение" />
          <input class="field field-line center sm" data-key="profession" placeholder="Профессия" />
          <input class="field field-line center sm" data-key="background" placeholder="Предыстория" />
          <input class="field field-line center sm" data-key="className" placeholder="Класс" />
          <input class="field field-line center sm" data-key="subclass" placeholder="Архетип" />
        </div>
      </section>

      <section class="box">
        <span class="box-title">Доспехи и защита</span>
        <div class="defense-row">
          <div class="def-slot">
            <img src="./assets/shield-icon.png" alt="" />
            <input class="field center med" data-key="shield_bonus" placeholder="+3" style="width:46px;" />
          </div>
          <div class="def-slot">
            <img src="./assets/defense-chest-icon.png" alt="" />
            <input class="field center med" data-key="armor_pz" placeholder="14" style="width:46px;" />
          </div>
          <div class="def-slot">
            <img src="./assets/armor-icon.png" alt="" />
            <input class="field center med" data-key="armor_stamina" placeholder="3" style="width:46px;" />
          </div>
        </div>
        <div class="def-sub">
          <input class="field field-line center sm" data-key="shield_hp" placeholder="Прочность щита: 1/6" />
          <input class="field field-line center sm" data-key="armor_hp" placeholder="Прочность доспеха: 3/10" />
        </div>
      </section>

      <section class="box" style="padding-top:10px;">
        <div class="vitals-split">
          <div class="vital-half">
            <div class="vital-half-title">Здоровье</div>
            <div class="vital-inner">
              <div class="dice-col">
                <div class="dice-item"><img src="./assets/dice-d12.png" alt="" /><input class="field center xs" data-key="hp_d12_cur" placeholder="1" style="width:20px;" /><span class="sep">/</span><input class="field center xs" data-key="hp_d12_max" placeholder="1" style="width:20px;" /></div>
                <div class="dice-item"><img src="./assets/dice-d10.png" alt="" /><input class="field center xs" data-key="hp_d10_cur" placeholder="1" style="width:20px;" /><span class="sep">/</span><input class="field center xs" data-key="hp_d10_max" placeholder="1" style="width:20px;" /></div>
                <div class="dice-item"><img src="./assets/dice-d8.png" alt="" /><input class="field center xs" data-key="hp_d8_cur" placeholder="1" style="width:20px;" /><span class="sep">/</span><input class="field center xs" data-key="hp_d8_max" placeholder="1" style="width:20px;" /></div>
                <div class="dice-item"><img src="./assets/dice-d6.png" alt="" /><input class="field center xs" data-key="hp_d6_cur" placeholder="1" style="width:20px;" /><span class="sep">/</span><input class="field center xs" data-key="hp_d6_max" placeholder="1" style="width:20px;" /></div>
              </div>
              <div class="vital-frame">
                <img src="./assets/heart-frame.png" alt="" />
                <input class="field center med" data-key="hp_cur" placeholder="66" style="width:42px;" />
                <span class="sep">/</span>
                <input class="field center med" data-key="hp_max" placeholder="67" style="width:42px;" />
              </div>
            </div>
          </div>

          <div class="vital-half">
            <div class="vital-half-title">Рассудок</div>
            <div class="vital-inner vital-inner--flip">
              <div class="vital-frame">
                <img src="./assets/sanity-frame.png" alt="" />
                <input class="field center med" data-key="sanity_cur" placeholder="66" style="width:42px;" />
                <span class="sep">/</span>
                <input class="field center med" data-key="sanity_max" placeholder="67" style="width:42px;" />
              </div>
              <div class="dice-col">
                <div class="dice-item"><img src="./assets/dice-d12.png" alt="" /><input class="field center xs" data-key="san_d12_cur" placeholder="1" style="width:20px;" /><span class="sep">/</span><input class="field center xs" data-key="san_d12_max" placeholder="1" style="width:20px;" /></div>
                <div class="dice-item"><img src="./assets/dice-d10.png" alt="" /><input class="field center xs" data-key="san_d10_cur" placeholder="1" style="width:20px;" /><span class="sep">/</span><input class="field center xs" data-key="san_d10_max" placeholder="1" style="width:20px;" /></div>
                <div class="dice-item"><img src="./assets/dice-d8.png" alt="" /><input class="field center xs" data-key="san_d8_cur" placeholder="1" style="width:20px;" /><span class="sep">/</span><input class="field center xs" data-key="san_d8_max" placeholder="1" style="width:20px;" /></div>
                <div class="dice-item"><img src="./assets/dice-d6.png" alt="" /><input class="field center xs" data-key="san_d6_cur" placeholder="1" style="width:20px;" /><span class="sep">/</span><input class="field center xs" data-key="san_d6_max" placeholder="1" style="width:20px;" /></div>
              </div>
            </div>
          </div>
        </div>

        <div class="resolve-row">
          <span>Решимость</span>
          <input class="field field-line center med" data-key="resolve_cur" placeholder="5" style="width:54px;" />
        </div>

        <div class="tri-grid">
          <textarea class="field field--underlay sm" data-key="vulnerabilities" placeholder="Уязвимости" style="height:82px;"></textarea>
          <textarea class="field field--underlay sm" data-key="resistances" placeholder="Сопротивления" style="height:82px;"></textarea>
          <textarea class="field field--underlay sm" data-key="immunities" placeholder="Иммунитеты" style="height:82px;"></textarea>
        </div>
      </section>
    </div>

    <!-- Колонка 3 -->
    <div class="col-stack">
      <section class="box">
        <span class="box-title">Перемещение и чувства</span>
        <div class="split-frames">
          <div class="sub-frame">
            <div class="sub-frame-title">Перемещение</div>
            <textarea class="field sm" data-key="speed" placeholder="Ходьба: 30" style="height:68px;"></textarea>
          </div>
          <div class="sub-frame">
            <div class="sub-frame-title">Чувства</div>
            <textarea class="field sm" data-key="senses" placeholder="Зрение, интуиция" style="height:68px;"></textarea>
          </div>
        </div>
      </section>

      <section class="box">
        <span class="box-title">Атаки и эффекты</span>
        <div class="atk-table" id="attacksGrid">
          <div>Название</div><div class="center">Бонус</div><div class="center">Урон</div><div>Свойства</div>
        </div>
      </section>

      <section class="box">
        <span class="box-title">Состояния</span>
        <div class="cond-header">
          <img src="./assets/concentration-icon.png" alt="" />
          <span>Концентрация</span>
        </div>
        <textarea class="field field--underlay sm" data-key="conditions" placeholder="Состояния..." style="height:105px;"></textarea>
      </section>

      <section class="box">
        <span class="box-title">Ресурсы</span>
        <div id="resourcesGrid" class="res-grid"></div>
      </section>
    </div>
  </div>
`;

window.AvantyureSheet1 = {
  STATS_META: [
    { key: "str", label: "СИЛА" },
    { key: "dex", label: "ЛОВКОСТЬ" },
    { key: "con", label: "ТЕЛОСЛОЖЕНИЕ", long: true },
    { key: "int", label: "ИНТЕЛЛЕКТ" },
    { key: "wis", label: "МУДРОСТЬ" },
    { key: "cha", label: "ХАРИЗМА" },
    { key: "wil", label: "ВОЛЯ" },
    { key: "acc", label: "ТОЧНОСТЬ" },
    { key: "aim", label: "МЕТКОСТЬ" }
  ],
  OX_TABLE: {
    1: 13, 2: 11, 3: 9, 4: 7, 5: 5, 6: 4, 7: 3, 8: 2, 9: 1,
    10: 0,
    11: 1, 12: 2, 13: 3, 14: 4, 15: 5, 16: 7, 17: 9, 18: 11, 19: 13, 20: 15,
    21: 18, 22: 21, 23: 24, 24: 27, 25: 30, 26: 34, 27: 38, 28: 42, 29: 46, 30: 50
  },
  STAT_LABELS_RU: {
    str: "СИЛ", dex: "ЛОВ", con: "ТЕЛ",
    int: "ИНТ", wis: "МУД", cha: "ХАР",
    wil: "ВОЛ", acc: "ТОЧ", aim: "МЕТ"
  },
  SKILLS: [
    { key: "sk_alchemy", label: "АЛХИМИЯ" }, { key: "sk_analysis", label: "АНАЛИЗ" }, { key: "sk_arcana", label: "АРКАНА" },
    { key: "sk_athletics", label: "АТЛЕТИКА" }, { key: "sk_ancient_lore", label: "ВЕТХОЗНАНИЕ" }, { key: "sk_attention", label: "ВНИМАНИЕ" },
    { key: "sk_survival", label: "ВЫЖИВАНИЕ" }, { key: "sk_endurance", label: "ВЫНОСЛИВОСТЬ" }, { key: "sk_literacy", label: "ГРАМОТНОСТЬ" },
    { key: "sk_handling", label: "ДРЕССИРОВКА" },
    { key: "sk_riding", label: "ЕЗДА" }, { key: "sk_intimidation", label: "ЗАПУГИВАНИЕ" }, { key: "sk_history", label: "ИСТОРИЯ" },
    { key: "sk_maneuver", label: "МАНЁВРЕННОСТЬ" }, { key: "sk_insight", label: "ПРОНИЦАТЕЛЬНОСТЬ" }, { key: "sk_focus", label: "СОСРЕДОТОЧЕННОСТЬ" },
    { key: "sk_medicine", label: "МЕДИЦИНА" }, { key: "sk_mechanics", label: "МЕХАНИКА" }, { key: "sk_motor", label: "МОТОРИКА" },
    { key: "sk_charm", label: "ОБВОРОЖЕНИЕ" },
    { key: "sk_deception", label: "ОБМАН" }, { key: "sk_society", label: "ОБЩЕСТВО" }, { key: "sk_occultism", label: "ОККУЛЬТИЗМ" },
    { key: "sk_swimming", label: "ПЛАВАНИЕ" }, { key: "sk_nature", label: "ПРИРОДА" }, { key: "sk_religion", label: "РЕЛИГИЯ" },
    { key: "sk_reflex", label: "РЕФЛЕКС" }, { key: "sk_crafting", label: "РУКОДЕЛИЕ" }, { key: "sk_stealth", label: "СКРЫТНОСТЬ" },
    { key: "sk_persuasion", label: "УБЕЖДЕНИЕ" }
  ],

  profSvgs: null,
  hooks: null,
  customData: {
    gear: [],
    competencies: [],
    languages: []
  },

  mount(container, profSvgs, hooks) {
    if (!container) return;
    this.profSvgs = profSvgs || {};
    this.hooks = hooks || {};
    container.innerHTML = window.SHEET1_HTML;
    this.renderStats(this.profSvgs);
    this.renderSkills(this.profSvgs);
    this.renderAttacks();
    this.renderResources();
    this.renderCustomLists();
    this.bindCustomEvents();
  },

  uid(prefix) {
    return prefix + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
  },

  escapeAttr(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  },

  exportCustomData() {
    return {
      gear: (this.customData.gear || []).map(x => ({ id: x.id, name: x.name || "" })),
      competencies: (this.customData.competencies || []).map(x => ({
        id: x.id,
        name: x.name || "",
        prof: Number(x.prof) || 0
      })),
      languages: (this.customData.languages || []).map(x => ({
        id: x.id,
        name: x.name || "",
        level: Math.max(1, Math.min(5, Number(x.level) || 1))
      }))
    };
  },

  importCustomData(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    this.customData = {
      gear: Array.isArray(src.gear) ? src.gear.map((x, i) => ({
        id: x.id || ("gear_" + i),
        name: typeof x.name === "string" ? x.name : ""
      })) : [],
      competencies: Array.isArray(src.competencies) ? src.competencies.map((x, i) => ({
        id: x.id || ("comp_" + i),
        name: typeof x.name === "string" ? x.name : "",
        prof: Math.max(0, Math.min(3, Number(x.prof) || 0))
      })) : [],
      languages: Array.isArray(src.languages) ? src.languages.map((x, i) => ({
        id: x.id || ("lang_" + i),
        name: typeof x.name === "string" ? x.name : "",
        level: Math.max(1, Math.min(5, Number(x.level) || 1))
      })) : []
    };
    this.renderCustomLists();
  },

  renderCustomLists() {
    const gearEl = document.getElementById("gearList");
    const compEl = document.getElementById("competenciesList");
    const langEl = document.getElementById("languagesList");

    if (gearEl) {
      gearEl.innerHTML = (this.customData.gear || []).map(item => `
        <div class="prof-custom-row" data-custom-row="gear" data-id="${this.escapeAttr(item.id)}">
          <input type="text" class="prof-custom-input" data-custom-name="gear" data-id="${this.escapeAttr(item.id)}" value="${this.escapeAttr(item.name)}" placeholder="Доспех / оружие" />
          <button type="button" class="prof-del-btn" data-custom-del="gear" data-id="${this.escapeAttr(item.id)}" title="Удалить">×</button>
        </div>
      `).join("");
    }

    if (compEl) {
      const svgs = this.profSvgs || {};
      compEl.innerHTML = (this.customData.competencies || []).map(item => {
        const prof = Math.max(0, Math.min(3, Number(item.prof) || 0));
        return `
          <div class="prof-custom-row" data-custom-row="competencies" data-id="${this.escapeAttr(item.id)}">
            <input type="text" class="prof-custom-input" data-custom-name="competencies" data-id="${this.escapeAttr(item.id)}" value="${this.escapeAttr(item.name)}" placeholder="Компетенция" />
            <button type="button" class="prof-toggle" data-custom-prof-id="${this.escapeAttr(item.id)}" data-prof-state="${prof}" aria-label="${this.escapeAttr(item.name || "Компетенция")}" title="Владение">${svgs[prof] || ""}</button>
            <button type="button" class="prof-del-btn" data-custom-del="competencies" data-id="${this.escapeAttr(item.id)}" title="Удалить">×</button>
          </div>
        `;
      }).join("");
    }

    if (langEl) {
      langEl.innerHTML = (this.customData.languages || []).map(item => {
        const lvl = Math.max(1, Math.min(5, Number(item.level) || 1));
        return `
          <div class="prof-custom-row" data-custom-row="languages" data-id="${this.escapeAttr(item.id)}">
            <input type="text" class="prof-custom-input" data-custom-name="languages" data-id="${this.escapeAttr(item.id)}" value="${this.escapeAttr(item.name)}" placeholder="Язык" />
            <input type="number" class="lang-level-input" data-lang-level-id="${this.escapeAttr(item.id)}" min="1" max="5" step="1" value="${lvl}" title="Уровень владения (1–5)" />
            <button type="button" class="prof-del-btn" data-custom-del="languages" data-id="${this.escapeAttr(item.id)}" title="Удалить">×</button>
          </div>
        `;
      }).join("");
    }
  },

  bindCustomEvents() {
    if (this._bound) return;
    this._bound = true;
    const save = () => this.hooks?.onSave && this.hooks.onSave();

    document.addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-prof-add]");
      if (addBtn) {
        const kind = addBtn.dataset.profAdd;
        if (kind === "gear") {
          this.customData.gear.push({ id: this.uid("gear"), name: "" });
        } else if (kind === "competencies") {
          this.customData.competencies.push({ id: this.uid("comp"), name: "", prof: 0 });
        } else if (kind === "languages") {
          this.customData.languages.push({ id: this.uid("lang"), name: "", level: 1 });
        }
        this.renderCustomLists();
        save();
        return;
      }

      const delBtn = e.target.closest("[data-custom-del]");
      if (delBtn) {
        const kind = delBtn.dataset.customDel;
        const id = delBtn.dataset.id;
        if (Array.isArray(this.customData[kind])) {
          this.customData[kind] = this.customData[kind].filter(x => x.id !== id);
          this.renderCustomLists();
          save();
        }
        return;
      }

      const profBtn = e.target.closest("[data-custom-prof-id]");
      if (profBtn) {
        const id = profBtn.dataset.customProfId;
        const item = (this.customData.competencies || []).find(x => x.id === id);
        if (item) {
          item.prof = ((Number(item.prof) || 0) + 1) % 4;
          this.renderCustomLists();
          save();
        }
      }
    });

    document.addEventListener("input", (e) => {
      const t = e.target;
      if (!t) return;
      if (t.matches("[data-custom-name]")) {
        const kind = t.dataset.customName;
        const id = t.dataset.id;
        const item = (this.customData[kind] || []).find(x => x.id === id);
        if (item) { item.name = t.value; save(); }
        return;
      }
      if (t.matches("[data-lang-level-id]")) {
        const id = t.dataset.langLevelId;
        const item = (this.customData.languages || []).find(x => x.id === id);
        if (item) {
          const digits = String(t.value).replace(/\D+/g, "");
          if (digits === "") return;
          const clamped = Math.max(1, Math.min(5, parseInt(digits, 10)));
          item.level = clamped;
          t.value = String(clamped);
          save();
        }
      }
    });

    document.addEventListener("blur", (e) => {
      const t = e.target;
      if (!t || !t.matches("[data-lang-level-id]")) return;
      const id = t.dataset.langLevelId;
      const item = (this.customData.languages || []).find(x => x.id === id);
      if (item) {
        const num = parseInt(String(t.value).replace(/\D+/g, ""), 10);
        const clamped = Number.isNaN(num) ? 1 : Math.max(1, Math.min(5, num));
        item.level = clamped;
        t.value = String(clamped);
        save();
      }
    }, true);
  },

  renderStats(profSvgs) {
    const el = document.getElementById("statsGrid");
    if (!el) return;
    el.innerHTML = this.STATS_META.map(s => `
      <div class="stat-card">
        <img class="bg-scroll" src="./assets/stat-scroll.png" alt="" />
        <div class="stat-top">
          <span class="stat-label ${s.long ? "stat-label--long" : ""}" title="${s.label}">${s.label}</span>
          <button type="button" class="prof-toggle" data-prof-key="stat_${s.key}" data-prof-state="0" aria-label="${s.label}" title="${s.label}: Нет владения">${profSvgs[0]}</button>
        </div>
        <input class="field center stat-mod" data-key="${s.key}_mod" data-auto-mod="${s.key}" placeholder="0" readonly tabindex="-1" />
        <input class="field center stat-val" data-key="${s.key}_val" data-stat-val="${s.key}" type="text" inputmode="numeric" maxlength="2" placeholder="10" />
      </div>
    `).join("");
  },

  renderSkills(profSvgs) {
    const grid = document.getElementById("skillsGrid");
    if (!grid) return;
    grid.innerHTML = this.SKILLS.map(sk => `
      <div class="skill-row" data-skill="${sk.key}">
        <span class="skill-name" title="${sk.label}">${sk.label}</span>
        <button type="button" class="prof-toggle" data-prof-key="${sk.key}" data-prof-state="0" aria-label="${sk.label}" title="${sk.label}: Нет владения">${profSvgs[0]}</button>
      </div>
    `).join("");
  },

  renderAttacks() {
    const grid = document.getElementById("attacksGrid");
    if (!grid) return;
    for (let i = 1; i <= 6; i++) {
      grid.insertAdjacentHTML("beforeend", `
        <input class="field field--underlay xs" data-key="atk${i}_name" />
        <input class="field field--underlay center xs" data-key="atk${i}_bon" />
        <input class="field field--underlay center xs" data-key="atk${i}_dmg" />
        <input class="field field--underlay xs" data-key="atk${i}_prop" />
      `);
    }
  },

  renderResources() {
    const grid = document.getElementById("resourcesGrid");
    if (!grid) return;
    let html = "";
    for (let i = 1; i <= 9; i++) {
      html += `
        <div class="res-slot">
          <img src="./assets/resource-frame.png" alt="" />
          <input class="field field-line center xs" data-key="res${i}_name" placeholder="Ресурс ${i}" />
          <input class="field center med" data-key="res${i}_val" placeholder="0" />
        </div>
      `;
    }
    grid.innerHTML = html;
  },

  calcModifier(val) {
    const mod = Math.floor((val - 10) / 2);
    return mod > 0 ? `+${mod}` : String(mod);
  },

  sanitizeStatInput(el) {
    let digits = el.value.replace(/\D+/g, "");
    if (digits === "") { el.value = ""; return null; }
    let num = parseInt(digits, 10);
    if (num > 30) { num = 30; digits = "30"; }
    el.value = digits;
    return num < 1 ? null : num;
  },

  getOxDelta(rawVal) {
    if (rawVal === null || Number.isNaN(rawVal)) return 0;
    const clamped = Math.max(1, Math.min(30, rawVal));
    const base = this.OX_TABLE[clamped] ?? 0;
    return clamped < 10 ? -base : base;
  },

  syncOxCalculator() {
    const totalEl = document.getElementById("oxTotal");
    const breakdownEl = document.getElementById("oxBreakdown");
    if (!totalEl || !breakdownEl) return;
    let sum = 0;
    const cards = this.STATS_META.map(s => {
      const statKey = s.key;
      const valEl = document.querySelector(`[data-stat-val="${statKey}"]`);
      const digits = valEl ? valEl.value.replace(/\D+/g, "") : "";
      const num = digits === "" ? null : Math.max(1, Math.min(30, parseInt(digits, 10)));
      const delta = this.getOxDelta(num);
      sum += delta;
      return `<div class="ox-item"><strong>${this.STAT_LABELS_RU[statKey]} (${num === null ? "—" : num})</strong>${delta > 0 ? `+${delta}` : delta}</div>`;
    });
    totalEl.textContent = String(sum);
    totalEl.classList.toggle("is-neg", sum < 0);
    breakdownEl.innerHTML = cards.join("");
  },

  syncModifier(statKey) {
    const valEl = document.querySelector(`[data-stat-val="${statKey}"]`);
    const modEl = document.querySelector(`[data-auto-mod="${statKey}"]`);
    if (!valEl || !modEl) return;
    const num = this.sanitizeStatInput(valEl);
    modEl.value = num === null ? "" : this.calcModifier(num);
  },

  syncAllModifiers() {
    this.STATS_META.forEach(s => this.syncModifier(s.key));
    this.syncOxCalculator();
  }
};
