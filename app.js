(function () {
  const STORAGE_KEY = "avantyure_sheet_v1";

  const PROF_SVGS = {
    0: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.2" fill="none" stroke="#19120c" stroke-width="2.1"/></svg>`,
    1: `<svg viewBox="0 0 24 24"><path d="M12 2.8 A9.2 9.2 0 0 0 12 21.2 Z" fill="#2458a6"/><circle cx="12" cy="12" r="9.2" fill="none" stroke="#19120c" stroke-width="2.1"/></svg>`,
    2: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.2" fill="#2458a6" stroke="#19120c" stroke-width="2.1"/></svg>`,
    3: `<svg viewBox="0 0 24 24"><path d="M12 2.2 L14.95 8.55 L21.9 9.4 L16.75 14.2 L18.1 21.1 L12 17.75 L5.9 21.1 L7.25 14.2 L2.1 9.4 L9.05 8.55 Z" fill="#2458a6" stroke="#19120c" stroke-width="1.8" stroke-linejoin="round"/></svg>`
  };
  const PROF_TITLES = {
    0: "Нет владения",
    1: "Половина владения",
    2: "Владение",
    3: "Мастерство"
  };

  function setStatus(msg) {
    const el = document.getElementById("statusText");
    if (el) el.textContent = msg;
  }

  function getFields() {
    return Array.from(document.querySelectorAll("[data-key]"));
  }

  function getProfButtons() {
    return Array.from(document.querySelectorAll("[data-prof-key]"));
  }

  function setProfState(btn, state) {
    const s = Number(state) || 0;
    const safeState = (s >= 0 && s <= 3) ? s : 0;
    btn.dataset.profState = String(safeState);
    btn.innerHTML = PROF_SVGS[safeState];
    btn.title = `${btn.getAttribute("aria-label") || ""}: ${PROF_TITLES[safeState]}`;
  }

  function readData() {
    const data = {};
    getFields().forEach(el => { data[el.dataset.key] = el.value; });
    getProfButtons().forEach(btn => { data[btn.dataset.profKey] = Number(btn.dataset.profState) || 0; });
    if (window.AvantyureSheet1?.exportCustomData) {
      data._customProficiencies = window.AvantyureSheet1.exportCustomData();
    }
    if (window.AvantyureLinks) {
      data._links = window.AvantyureLinks.exportState();
    }
    return data;
  }

  function applyData(data) {
    if (!data || typeof data !== "object") return;
    getFields().forEach(el => {
      if (Object.prototype.hasOwnProperty.call(data, el.dataset.key)) {
        el.value = data[el.dataset.key];
      }
    });
    getProfButtons().forEach(btn => {
      if (Object.prototype.hasOwnProperty.call(data, btn.dataset.profKey)) {
        setProfState(btn, data[btn.dataset.profKey]);
      }
    });
    if (window.AvantyureSheet1?.importCustomData) {
      window.AvantyureSheet1.importCustomData(data._customProficiencies);
    }
    if (window.AvantyureLinks) {
      window.AvantyureLinks.importState(data._links);
    }
  }

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readData()));
      setStatus("Сохранено в браузере");
    } catch (e) {
      setStatus("Ошибка сохранения");
    }
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        applyData(JSON.parse(raw));
      } else if (window.AvantyureLinks) {
        window.AvantyureLinks.renderView();
      }
    } catch (e) {
      if (window.AvantyureLinks) window.AvantyureLinks.renderView();
      setStatus("Не удалось прочитать сохранение");
    }
  }

  function initOxDrawer() {
    const drawer = document.getElementById("oxDrawer");
    const btn = document.getElementById("btnOxToggle");
    const chevron = document.getElementById("oxChevron");
    if (!drawer || !btn) return;
    btn.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
      if (chevron) chevron.textContent = open ? "▾" : "▸";
    });
  }

  window.avantyureShowSheet = function (num) {
    const s1 = document.getElementById("sheet1");
    const s2 = document.getElementById("sheet2");
    const s3 = document.getElementById("sheet3");
    if (s1) s1.classList.toggle("is-active", num === 1);
    if (s2) s2.classList.toggle("is-active", num === 2);
    if (s3) s3.classList.toggle("is-active", num === 3);

    document.getElementById("btnSheet1")?.classList.toggle("active", num === 1);
    document.getElementById("btnSheet2")?.classList.toggle("active", num === 2);
    document.getElementById("btnSheet3")?.classList.toggle("active", num === 3);

    if (num === 3 && window.AvantyureLinks) {
      window.AvantyureLinks.renderView();
    }
    window.AvantyureLinks?.syncDockVisibility?.();
    setStatus(num === 1 ? "Открыт Лист 1" : num === 2 ? "Открыт Лист 2" : "Открыт раздел «Связки»");
  };

  window.avantyureToggleGrid = function () {
    const sheets = [
      document.getElementById("sheet1"),
      document.getElementById("sheet2"),
      document.getElementById("sheet3")
    ];
    const enabled = !(sheets[0] && sheets[0].classList.contains("show-boxes"));
    sheets.forEach(s => s && s.classList.toggle("show-boxes", enabled));
    document.getElementById("btnGrid")?.classList.toggle("active", enabled);
    setStatus(enabled ? "Сетка полей: ВКЛ" : "Сетка полей: ВЫКЛ");
  };

  window.avantyureExport = function () {
    const blob = new Blob([JSON.stringify(readData(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "avantyure-character.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("JSON скачан");
  };

  window.avantyureImport = async function (event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    try {
      applyData(JSON.parse(await file.text()));
      saveData();
      window.AvantyureSheet1?.syncAllModifiers();
      setStatus("JSON загружен");
    } catch (e) {
      setStatus("Ошибка файла JSON");
    } finally {
      event.target.value = "";
    }
  };

  window.avantyureReset = function () {
    if (!window.confirm("Очистить все поля листа?")) return;
    localStorage.removeItem(STORAGE_KEY);
    getFields().forEach(el => { el.value = ""; });
    getProfButtons().forEach(btn => setProfState(btn, 0));
    window.AvantyureSheet1?.importCustomData({ gear: [], competencies: [], languages: [] });
    window.AvantyureLinks?.importState({
      classes: [],
      activeClassId: null,
      activeSourceId: null,
      dock: { collapsed: false, mode: null, readyCard: null, form: null, effects: [] }
    });
    window.AvantyureSheet1?.syncAllModifiers();
    setStatus("Поля очищены");
  };

  document.addEventListener("input", function (e) {
    const target = e.target;
    if (!target || !target.matches("[data-key]")) return;
    if (target.matches("[data-stat-val]")) {
      window.AvantyureSheet1?.syncModifier(target.dataset.statVal);
      window.AvantyureSheet1?.syncOxCalculator();
    }
    if (/^res\d+_(name|val)$/.test(target.dataset.key)) {
      window.AvantyureLinks?.syncResourceWidgets();
    }
    saveData();
  });

  document.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-prof-key]");
    if (!btn) return;
    setProfState(btn, ((Number(btn.dataset.profState) || 0) + 1) % 4);
    saveData();
  });

  document.addEventListener("blur", function (e) {
    const target = e.target;
    if (!target || !target.matches("[data-stat-val]")) return;
    if (target.value === "0") {
      target.value = "1";
      window.AvantyureSheet1?.syncModifier(target.dataset.statVal);
      window.AvantyureSheet1?.syncOxCalculator();
      saveData();
    }
  }, true);

  // Монтирование модулей
  window.AvantyureSheet1?.mount(
    document.getElementById("sheet1"),
    PROF_SVGS,
    { onSave: saveData, onStatus: setStatus }
  );
  window.AvantyureSheet2?.mount(document.getElementById("sheet2"));
  window.AvantyureLinks?.mount(
    document.getElementById("sheet3"),
    document.getElementById("sourceOverlay"),
    { onSave: saveData, onStatus: setStatus }
  );

  initOxDrawer();
  loadData();
  window.AvantyureSheet1?.syncAllModifiers();
  window.AvantyureLinks?.syncDockVisibility?.();
})();
