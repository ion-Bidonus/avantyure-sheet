window.SHEET2_HTML = `
  <div class="sheet2-grid">
    <section class="box">
      <span class="box-title">Снаряжение / Багаж</span>
      <textarea class="field field--underlay" data-key="backpack" placeholder="Снаряжение / Багаж" style="height:480px;"></textarea>
    </section>
    <section class="box">
      <span class="box-title">Внешность и личность</span>
      <textarea class="field field--underlay" data-key="appearance" placeholder="Внешность" style="height:260px;margin-bottom:10px;"></textarea>
      <textarea class="field field--underlay" data-key="personality" placeholder="Личность и религия" style="height:210px;"></textarea>
    </section>
    <section class="box">
      <span class="box-title">Эффекты и способности</span>
      <textarea class="field field--underlay" data-key="features" placeholder="Эффекты и способности" style="height:480px;"></textarea>
    </section>
  </div>
`;

window.AvantyureSheet2 = {
  mount(container) {
    if (!container) return;
    container.innerHTML = window.SHEET2_HTML;
  }
};
