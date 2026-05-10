const state = {
  store: null,
  categories: [],
  activeCategory: "all",
  search: "",
  cart: loadCart(),
  acaiBuilder: {
    step: "base",
    activePortion: 0,
    portionCount: 1,
    quantity: 1,
    portions: [createEmptyAcaiPortion()]
  }
};

const ACAI_PRICE_PER_100G = 4.6;
const ACAI_GRAM_PRESETS = [300, 400, 500, 700, 1000];

function createEmptyAcaiPortion() {
  return {
    mode: null,
    baseId: null,
    grams: 300,
    gramsDraft: "300",
    addons: new Set()
  };
}

const elements = {
  storeName: document.getElementById("storeName"),
  heroTitle: document.getElementById("heroTitle"),
  heroText: document.getElementById("heroText"),
  cityLabel: document.getElementById("cityLabel"),
  categoryChips: document.getElementById("categoryChips"),
  menuSummary: document.getElementById("menuSummary"),
  menuGrid: document.getElementById("menuGrid"),
  cartDrawer: document.getElementById("cartDrawer"),
  cartItems: document.getElementById("cartItems"),
  subtotalValue: document.getElementById("subtotalValue"),
  deliveryValue: document.getElementById("deliveryValue"),
  totalValue: document.getElementById("totalValue"),
  floatingCartCount: document.getElementById("floatingCartCount"),
  feedback: document.getElementById("checkoutFeedback"),
  checkoutForm: document.getElementById("checkoutForm"),
  searchInput: document.getElementById("searchInput"),
  deliveryZoneSelect: document.getElementById("deliveryZoneSelect"),
  brandAccessTrigger: document.getElementById("brandAccessTrigger"),
  adminToast: document.getElementById("adminToast"),
  acaiBaseList: document.getElementById("acaiBaseList"),
  acaiAddonGroups: document.getElementById("acaiAddonGroups"),
  acaiBuilderProgress: document.getElementById("acaiBuilderProgress"),
  acaiStageKicker: document.getElementById("acaiStageKicker"),
  acaiStageTitle: document.getElementById("acaiStageTitle"),
  acaiStageDescription: document.getElementById("acaiStageDescription"),
  builderBasePanel: document.getElementById("builderBasePanel"),
  builderAddonsPanel: document.getElementById("builderAddonsPanel"),
  acaiSummaryTitle: document.getElementById("acaiSummaryTitle"),
  acaiSummaryCopy: document.getElementById("acaiSummaryCopy"),
  acaiSummaryPortions: document.getElementById("acaiSummaryPortions"),
  acaiBuilderQuantityRow: document.getElementById("acaiBuilderQuantityRow"),
  acaiBasePrice: document.getElementById("acaiBasePrice"),
  acaiAddonsPrice: document.getElementById("acaiAddonsPrice"),
  acaiComboPrice: document.getElementById("acaiComboPrice"),
  acaiBuilderFeedback: document.getElementById("acaiBuilderFeedback"),
  builderQtyMinus: document.getElementById("builderQtyMinus"),
  builderQtyPlus: document.getElementById("builderQtyPlus"),
  builderQtyValue: document.getElementById("builderQtyValue"),
  builderBackButton: document.getElementById("builderBackButton"),
  builderSecondaryButton: document.getElementById("builderSecondaryButton"),
  builderPrimaryButton: document.getElementById("builderPrimaryButton"),
  builderJumpToMenu: document.getElementById("builderJumpToMenu"),
  acaiGramsInput: document.getElementById("acaiGramsInput"),
  acaiGramPresets: document.getElementById("acaiGramPresets")
};

document.getElementById("openCartButton").addEventListener("click", openCart);
document.getElementById("closeCartButton").addEventListener("click", closeCart);
document.getElementById("floatingCartButton").addEventListener("click", openCart);
elements.checkoutForm.addEventListener("submit", handleCheckout);
elements.searchInput.addEventListener("input", (event) => {
  state.search = event.target.value.toLowerCase().trim();
  renderProducts();
});
elements.builderQtyMinus.addEventListener("click", () => updateBuilderQuantity(-1));
elements.builderQtyPlus.addEventListener("click", () => updateBuilderQuantity(1));
elements.builderBackButton.addEventListener("click", handleBuilderBack);
elements.builderSecondaryButton.addEventListener("click", handleBuilderSecondaryAction);
elements.builderPrimaryButton.addEventListener("click", handleBuilderPrimaryAction);
elements.acaiGramsInput.addEventListener("input", handleGramsInput);
elements.acaiGramsInput.addEventListener("blur", handleGramsBlur);
elements.builderJumpToMenu.addEventListener("click", () => {
  document.getElementById("menuSection").scrollIntoView({ behavior: "smooth", block: "start" });
});
setupAdminAccessShortcut();

init();

async function init() {
  try {
    const response = await fetch("/api/menu");
    const payload = await response.json();
    state.store = payload.store;
    state.categories = payload.categories;
    const defaultCategory = state.categories.find((category) => category.slug !== "adicionais-acai");
    if (defaultCategory) {
      state.activeCategory = defaultCategory.slug;
    }
    paintStore(payload.store);
    renderDeliveryZones();
    renderAcaiBuilder();
    renderCategoryChips();
    renderProducts();
    renderCart();
    pingViewMetric();
  } catch (error) {
    elements.menuGrid.innerHTML = `<div class="empty-state">Não foi possível carregar o cardápio agora.</div>`;
  }
}

function paintStore(store) {
  elements.storeName.textContent = store.name;
  elements.heroTitle.textContent = store.heroTitle;
  elements.heroText.textContent = store.heroText;
  elements.cityLabel.textContent = store.cityLabel;
}

function renderDeliveryZones() {
  const zones = Array.isArray(state.store?.deliveryZones) ? state.store.deliveryZones : [];
  elements.deliveryZoneSelect.innerHTML = zones
    .map((zone) => `<option value="${escapeHtml(zone.name)}">${escapeHtml(zone.name)} - ${formatCurrency(zone.fee)}</option>`)
    .join("");
  elements.deliveryZoneSelect.addEventListener("change", renderCart);
}

function getAcaiBaseItems() {
  const category = state.categories.find((entry) => entry.slug === "acai-po-guarana");
  if (!category) return [];
  return category.items.filter((item) => item.name.toLowerCase().includes("acai"));
}

function getAcaiAddonItems() {
  const category = state.categories.find((entry) => entry.slug === "adicionais-acai");
  return category ? category.items : [];
}
function getBuilderPortion(index = state.acaiBuilder.activePortion) {
  while (state.acaiBuilder.portions.length <= index) {
    state.acaiBuilder.portions.push(createEmptyAcaiPortion());
  }
  return state.acaiBuilder.portions[index];
}

function getBuilderPortions() {
  return state.acaiBuilder.portions.slice(0, state.acaiBuilder.portionCount);
}

function getPortionBaseItem(portion) {
  return portion.mode === "preset" ? findProduct(portion.baseId) : null;
}

function getPortionAddonItems(portion) {
  return Array.from(portion.addons).map(findProduct).filter(Boolean);
}

function getPortionBasePrice(portion) {
  if (portion.mode === "custom") {
    return calculateCustomAcaiPrice(portion.grams);
  }
  return Number(getPortionBaseItem(portion)?.price || 0);
}

function getPortionSummary(portion) {
  const baseItem = getPortionBaseItem(portion);
  const addonItems = getPortionAddonItems(portion);
  const basePrice = getPortionBasePrice(portion);
  const addonsPrice = addonItems.reduce((sum, item) => sum + Number(item.price || 0), 0);
  const baseLabel =
    portion.mode === "custom"
      ? `Açaí puro ${portion.grams}g`
      : baseItem
        ? baseItem.name
        : "Porção ainda não escolhida";

  return {
    baseItem,
    addonItems,
    basePrice,
    addonsPrice,
    baseLabel,
    totalPrice: roundMoney(basePrice + addonsPrice)
  };
}

function hasPortionSelection(portion) {
  if (portion.mode === "custom") {
    return Number(portion.grams || 0) >= 100;
  }
  return portion.mode === "preset" && Boolean(getPortionBaseItem(portion));
}

function hasValidBuilder() {
  return getBuilderPortions().every(hasPortionSelection);
}

function resetAcaiBuilder() {
  state.acaiBuilder = {
    step: "base",
    activePortion: 0,
    portionCount: 1,
    quantity: 1,
    portions: [createEmptyAcaiPortion()]
  };
}

function renderAcaiBuilder() {
  const baseItems = getAcaiBaseItems();
  const addonItems = getAcaiAddonItems();
  const portion = getBuilderPortion();

  if (!baseItems.length) {
    elements.acaiBaseList.innerHTML = `<div class="empty-state">As bases de açaí ainda não estão disponíveis.</div>`;
    return;
  }

  elements.acaiGramsInput.value = portion.gramsDraft;
  elements.acaiGramPresets.innerHTML = ACAI_GRAM_PRESETS.map(
    (grams) => `
      <button
        class="builder-gram-chip ${portion.mode === "custom" && portion.grams === grams ? "active" : ""}"
        data-builder-grams="${grams}"
        type="button"
      >
        ${grams}g
      </button>
    `
  ).join("");

  const customCard = `
    <button class="builder-base-card ${portion.mode === "custom" ? "active" : ""}" data-builder-mode="custom" type="button">
      <span class="product-code">SELF</span>
      <strong>Açaí puro por gramas</strong>
      <small>Monte sua tigela do zero por ${formatCurrency(ACAI_PRICE_PER_100G)} a cada 100g.</small>
      <span class="builder-price">${portion.mode === "custom" ? formatCurrency(calculateCustomAcaiPrice(portion.grams)) : "Toque para montar"}</span>
    </button>
  `;

  elements.acaiBaseList.innerHTML =
    customCard +
    baseItems
      .map(
        (item) => `
          <button class="builder-base-card ${portion.mode === "preset" && portion.baseId === item.id ? "active" : ""}" data-builder-base="${item.id}" type="button">
            <span class="product-code">${escapeHtml(item.code || "")}</span>
            <strong>${escapeHtml(item.name)}</strong>
            <small>${escapeHtml(item.ingredients || "")}</small>
            <span class="builder-price">${formatCurrency(item.price)}</span>
          </button>
        `
      )
      .join("");

  elements.acaiGramPresets.querySelectorAll("[data-builder-grams]").forEach((button) => {
    button.addEventListener("click", () => {
      const activePortion = getBuilderPortion();
      activePortion.mode = "custom";
      activePortion.grams = Number(button.dataset.builderGrams);
      activePortion.gramsDraft = String(activePortion.grams);
      elements.acaiGramsInput.value = activePortion.gramsDraft;
      renderAcaiBuilder();
    });
  });

  const groupedAddons = groupAcaiAddons(addonItems);
  elements.acaiAddonGroups.innerHTML = groupedAddons
    .map(
      (group) => `
        <section class="builder-addon-group">
          <header>
            <h5>${escapeHtml(group.title)}</h5>
            <span>${group.subtitle}</span>
          </header>
          <div class="builder-addon-list">
            ${group.items
              .map(
                (item) => `
                  <button class="builder-addon-chip ${portion.addons.has(item.id) ? "active" : ""}" data-builder-addon="${item.id}" type="button">
                    <span>${escapeHtml(item.name)}</span>
                    <strong>${formatCurrency(item.price)}</strong>
                  </button>
                `
              )
              .join("")}
          </div>
        </section>
      `
    )
    .join("");

  elements.acaiBaseList.querySelectorAll("[data-builder-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      const activePortion = getBuilderPortion();
      activePortion.mode = button.dataset.builderMode;
      renderAcaiBuilder();
    });
  });

  elements.acaiBaseList.querySelectorAll("[data-builder-base]").forEach((button) => {
    button.addEventListener("click", () => {
      const activePortion = getBuilderPortion();
      activePortion.mode = "preset";
      activePortion.baseId = Number(button.dataset.builderBase);
      renderAcaiBuilder();
    });
  });

  elements.acaiAddonGroups.querySelectorAll("[data-builder-addon]").forEach((button) => {
    button.addEventListener("click", () => {
      const activePortion = getBuilderPortion();
      const itemId = Number(button.dataset.builderAddon);
      if (activePortion.addons.has(itemId)) {
        activePortion.addons.delete(itemId);
      } else {
        activePortion.addons.add(itemId);
      }
      renderAcaiBuilder();
    });
  });

  renderBuilderStage();
  renderBuilderProgress();
  updateAcaiSummary();
}

function groupAcaiAddons(addons) {
  const groups = [
    { title: "Classicos", subtitle: "R$ 5,00 cada", items: addons.filter((item) => Number(item.price) === 5) },
    { title: "Premium", subtitle: "R$ 6,00 cada", items: addons.filter((item) => Number(item.price) > 5) }
  ];
  return groups.filter((group) => group.items.length);
}

function updateBuilderQuantity(delta) {
  state.acaiBuilder.quantity = Math.max(1, state.acaiBuilder.quantity + delta);
  updateAcaiSummary();
}

function renderBuilderProgress() {
  const labels = ["Porção", "Acompanhamentos", "Revisão"];
  const activeIndex = state.acaiBuilder.step === "base" ? 0 : state.acaiBuilder.step === "addons" ? 1 : 2;
  elements.acaiBuilderProgress.innerHTML = labels
    .map(
      (label, index) => `
        <div class="builder-progress-item ${index < activeIndex ? "is-complete" : ""} ${index === activeIndex ? "is-active" : ""}">
          <span>${index + 1}</span>
          <strong>${label}</strong>
        </div>
      `
    )
    .join("");
}

function renderBuilderStage() {
  const isSecondPortion = state.acaiBuilder.activePortion === 1;
  const stageLabel = isSecondPortion ? "2ª porção" : "1ª porção";

  if (state.acaiBuilder.step === "base") {
    elements.acaiStageKicker.textContent = isSecondPortion ? "Passo 3" : "Passo 1";
    elements.acaiStageTitle.textContent = `Escolha a ${stageLabel}`;
    elements.acaiStageDescription.textContent = "Selecione o tamanho da tigela antes de seguir para os acompanhamentos.";
  } else if (state.acaiBuilder.step === "addons") {
    elements.acaiStageKicker.textContent = isSecondPortion ? "Passo 4" : "Passo 2";
    elements.acaiStageTitle.textContent = `Complete a ${stageLabel}`;
    elements.acaiStageDescription.textContent = "Adicione acompanhamentos favoritos ou avance com o açaí puro.";
  } else {
    elements.acaiStageKicker.textContent = "Revisão final";
    elements.acaiStageTitle.textContent = "Confira suas porções";
    elements.acaiStageDescription.textContent = "Revise tudo, escolha a quantidade e só então envie para o carrinho.";
  }

  elements.builderBasePanel.classList.toggle("is-hidden", state.acaiBuilder.step !== "base");
  elements.builderAddonsPanel.classList.toggle("is-hidden", state.acaiBuilder.step !== "addons");
}

function updateAcaiSummary() {
  const portionSummaries = getBuilderPortions().map(getPortionSummary);
  const portionsBase = portionSummaries.reduce((sum, portion) => sum + portion.basePrice, 0);
  const portionsAddons = portionSummaries.reduce((sum, portion) => sum + portion.addonsPrice, 0);
  const comboTotal = (portionsBase + portionsAddons) * state.acaiBuilder.quantity;
  const canReview = hasValidBuilder();

  elements.builderQtyValue.textContent = String(state.acaiBuilder.quantity);
  elements.acaiSummaryTitle.textContent = state.acaiBuilder.step === "review" ? "Seu combo está pronto" : "Seu açaí começa aqui";
  elements.acaiSummaryCopy.textContent = !canReview
    ? "Escolha a primeira porção para liberar os próximos passos."
    : state.acaiBuilder.portionCount === 1
      ? "Você pode finalizar assim ou adicionar uma segunda porção."
      : "As duas porções serão enviadas juntas no mesmo pedido.";
  elements.acaiBasePrice.textContent = formatCurrency(portionsBase * state.acaiBuilder.quantity);
  elements.acaiAddonsPrice.textContent = formatCurrency(portionsAddons * state.acaiBuilder.quantity);
  elements.acaiComboPrice.textContent = formatCurrency(comboTotal);
  elements.acaiBuilderQuantityRow.classList.toggle("is-hidden", state.acaiBuilder.step !== "review");

  elements.acaiSummaryPortions.innerHTML = portionSummaries
    .map((summary, index) => {
      const selected = hasPortionSelection(getBuilderPortion(index));
      const addonText = summary.addonItems.length
        ? `Acompanhamentos: ${summary.addonItems.map((item) => item.name).join(", ")}`
        : "Sem acompanhamentos.";

      return `
        <article class="builder-portion-card ${state.acaiBuilder.activePortion === index ? "is-active" : ""}">
          <div class="builder-portion-card-header">
            <div>
              <span>${index === 0 ? "1ª porção" : "2ª porção"}</span>
              <strong>${escapeHtml(summary.baseLabel)}</strong>
            </div>
            ${selected ? `<button class="builder-edit-link" data-edit-portion="${index}" type="button">Editar</button>` : ""}
          </div>
          <p>${selected ? escapeHtml(addonText) : "Ainda não escolhida."}</p>
          <div class="builder-portion-card-footer">
            <strong>${formatCurrency(summary.totalPrice)}</strong>
          </div>
        </article>
      `;
    })
    .join("");

  elements.acaiSummaryPortions.querySelectorAll("[data-edit-portion]").forEach((button) => {
    button.addEventListener("click", () => {
      state.acaiBuilder.activePortion = Number(button.dataset.editPortion);
      state.acaiBuilder.step = "base";
      elements.acaiBuilderFeedback.textContent = "";
      renderAcaiBuilder();
    });
  });

  elements.builderBackButton.classList.toggle("is-hidden", state.acaiBuilder.step === "base" && state.acaiBuilder.activePortion === 0);
  elements.builderSecondaryButton.classList.toggle("is-hidden", state.acaiBuilder.step !== "review");
  elements.builderSecondaryButton.textContent = state.acaiBuilder.portionCount === 1 ? "Adicionar 2ª porção" : "Remover 2ª porção";
  elements.builderPrimaryButton.textContent =
    state.acaiBuilder.step === "base"
      ? "Continuar para acompanhamentos"
      : state.acaiBuilder.step === "addons"
        ? "Revisar pedido"
        : "Adicionar ao pedido";
}

function handleBuilderPrimaryAction() {
  const portion = getBuilderPortion();

  if (state.acaiBuilder.step === "base") {
    if (!hasPortionSelection(portion)) {
      elements.acaiBuilderFeedback.textContent = "Escolha uma porção antes de continuar.";
      return;
    }
    elements.acaiBuilderFeedback.textContent = "";
    state.acaiBuilder.step = "addons";
    renderAcaiBuilder();
    return;
  }

  if (state.acaiBuilder.step === "addons") {
    elements.acaiBuilderFeedback.textContent = "";
    state.acaiBuilder.step = "review";
    renderAcaiBuilder();
    return;
  }

  addAcaiComboToCart();
}

function handleBuilderBack() {
  if (state.acaiBuilder.step === "addons") {
    state.acaiBuilder.step = "base";
  } else if (state.acaiBuilder.step === "review") {
    state.acaiBuilder.activePortion = state.acaiBuilder.portionCount === 2 ? 1 : 0;
    state.acaiBuilder.step = "addons";
  } else if (state.acaiBuilder.step === "base" && state.acaiBuilder.activePortion === 1) {
    state.acaiBuilder.step = "review";
  }

  elements.acaiBuilderFeedback.textContent = "";
  renderAcaiBuilder();
}

function handleBuilderSecondaryAction() {
  if (state.acaiBuilder.step !== "review") {
    return;
  }

  if (state.acaiBuilder.portionCount === 1) {
    state.acaiBuilder.portionCount = 2;
    state.acaiBuilder.activePortion = 1;
    getBuilderPortion(1);
    state.acaiBuilder.step = "base";
  } else {
    state.acaiBuilder.portions = [state.acaiBuilder.portions[0]];
    state.acaiBuilder.portionCount = 1;
    state.acaiBuilder.activePortion = 0;
    state.acaiBuilder.step = "review";
  }

  elements.acaiBuilderFeedback.textContent = "";
  renderAcaiBuilder();
}

function addAcaiComboToCart() {
  if (!hasValidBuilder()) {
    elements.acaiBuilderFeedback.textContent = "Complete a montagem do açaí antes de enviar para o carrinho.";
    return;
  }

  addAcaiComboItem({
    quantity: state.acaiBuilder.quantity,
    portions: getBuilderPortions().map((portion) => {
      const summary = getPortionSummary(portion);
      return {
        mode: portion.mode,
        grams: portion.mode === "custom" ? portion.grams : null,
        baseProductId: portion.mode === "preset" ? summary.baseItem?.id || null : null,
        baseName: summary.baseLabel,
        addonIds: summary.addonItems.map((item) => item.id).sort((left, right) => left - right),
        addonNames: summary.addonItems.map((item) => item.name)
      };
    })
  });
  renderCart();
  resetAcaiBuilder();
  renderAcaiBuilder();
  elements.acaiBuilderFeedback.textContent = "Açaí adicionado ao pedido com sucesso.";
  openCart();
}

function renderCategoryChips() {
  const categoryOrder = state.categories.filter((category) => category.slug !== "adicionais-acai");
  const chips = [
    `<button class="chip ${state.activeCategory === "all" ? "active" : ""}" data-category="all" type="button">Todos</button>`,
    ...categoryOrder.map(
      (category) =>
        `<button class="chip ${state.activeCategory === category.slug ? "active" : ""}" data-category="${category.slug}" type="button">${category.name}</button>`
    )
  ];
  elements.categoryChips.innerHTML = chips.join("");
  elements.categoryChips.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeCategory = button.dataset.category;
      renderCategoryChips();
      renderProducts();
    });
  });
}

function renderProducts() {
  const visibleCategories = state.categories.filter((category) => category.slug !== "adicionais-acai");
  const filteredCategories = visibleCategories
    .filter((category) => category.slug !== "adicionais-acai")
    .map((category) => ({
      ...category,
      items: category.items.filter((item) => {
        const categoryMatch = state.activeCategory === "all" || category.slug === state.activeCategory;
        const haystack = `${item.name} ${item.description} ${item.ingredients}`.toLowerCase();
        const searchMatch = !state.search || haystack.includes(state.search);
        return categoryMatch && searchMatch;
      })
    }))
    .filter((category) => category.items.length > 0);

  const totalVisibleItems = filteredCategories.reduce((sum, category) => sum + category.items.length, 0);
  const currentCategoryLabel =
    state.activeCategory === "all"
      ? "Todo o cardápio"
      : visibleCategories.find((category) => category.slug === state.activeCategory)?.name || "Categoria";
  const summaryParts = [
    `<strong>${escapeHtml(currentCategoryLabel)}</strong>`,
    `<span>${totalVisibleItems} item(ns)</span>`
  ];
  if (state.activeCategory !== "all") {
    summaryParts.push(`<button class="menu-summary-button" id="showAllProductsButton" type="button">Ver tudo</button>`);
  }
  elements.menuSummary.innerHTML = summaryParts.join("");

  if (!filteredCategories.length) {
    elements.menuGrid.innerHTML = `<div class="empty-state">Nenhum item encontrado para esse filtro.</div>`;
    const showAllButton = document.getElementById("showAllProductsButton");
    if (showAllButton) {
      showAllButton.addEventListener("click", () => {
        state.activeCategory = "all";
        renderCategoryChips();
        renderProducts();
      });
    }
    return;
  }

  elements.menuGrid.innerHTML = filteredCategories
    .map(
      (category, categoryIndex) => `
        <article class="menu-category" style="animation-delay:${categoryIndex * 90}ms">
          <header class="menu-category-header">
            <p class="section-label">${category.slug.replace(/-/g, " ")}</p>
            <h3 class="menu-category-title">${category.name}</h3>
            <p>${category.description || ""}</p>
          </header>
          <div class="products-list">
            ${category.items.map(renderProductCard).join("")}
          </div>
        </article>
      `
    )
    .join("");

  const showAllButton = document.getElementById("showAllProductsButton");
  if (showAllButton) {
    showAllButton.addEventListener("click", () => {
      state.activeCategory = "all";
      renderCategoryChips();
      renderProducts();
    });
  }

  elements.menuGrid.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => {
      const productId = Number(button.dataset.add);
      const quantity = Number(elements.menuGrid.querySelector(`[data-quantity-input="${productId}"]`)?.textContent || "1");
      const product = findProduct(productId);
      if (!product) return;
      addToCart(product, quantity);
    });
  });

  elements.menuGrid.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => {
      const productId = Number(button.dataset.productId);
      const direction = Number(button.dataset.step);
      const quantityEl = elements.menuGrid.querySelector(`[data-quantity-input="${productId}"]`);
      const nextValue = Math.max(1, Number(quantityEl.textContent) + direction);
      quantityEl.textContent = String(nextValue);
    });
  });
}

function renderProductCard(item) {
  const isAcaiBase = item.name.toLowerCase().includes("acai") && !item.name.toLowerCase().includes("adicional");
  return `
    <article class="product-card ${isAcaiBase ? "product-card-acai" : ""}">
      <div class="product-visual">
        ${
          item.imageUrl
            ? `<img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" />`
            : `<div class="product-visual-fallback">${escapeHtml(item.name.slice(0, 1).toUpperCase())}</div>`
        }
      </div>
      <div class="product-top">
        <div>
          ${item.code ? `<span class="product-code">Cod. ${item.code}</span>` : ""}
          <h4 class="product-name">${item.name}</h4>
          <p>${item.description || item.ingredients || ""}</p>
        </div>
        <span class="product-price">${formatCurrency(item.price)}</span>
      </div>
      ${item.ingredients ? `<p>${item.ingredients}</p>` : ""}
      <div class="product-actions">
        <div class="quantity-picker">
          <button type="button" data-step="-1" data-product-id="${item.id}">-</button>
          <strong data-quantity-input="${item.id}">1</strong>
          <button type="button" data-step="1" data-product-id="${item.id}">+</button>
        </div>
        <button class="add-button" data-add="${item.id}" type="button">${isAcaiBase ? "Adicionar base" : "Adicionar"}</button>
      </div>
    </article>
  `;
}

function findProduct(productId) {
  for (const category of state.categories) {
    const match = category.items.find((item) => item.id === productId);
    if (match) return match;
  }
  return null;
}

function addToCart(product, quantity, rerender = true) {
  const existing = state.cart.find((item) => item.cartKey === `product-${product.id}`);
  if (existing) {
    existing.quantity += quantity;
  } else {
    state.cart.push({
      cartKey: `product-${product.id}`,
      productId: product.id,
      name: product.name,
      unitPrice: product.price,
      quantity
    });
  }

  persistCart();
  if (rerender) {
    renderCart();
  }
}

function addAcaiComboItem(combo) {
  const normalizedPortions = (Array.isArray(combo.portions) ? combo.portions : []).map((portion) => ({
    mode: portion.mode,
    grams: portion.mode === "custom" ? Number(portion.grams || 0) : null,
    baseProductId: portion.mode === "preset" ? Number(portion.baseProductId || 0) : null,
    addonIds: Array.isArray(portion.addonIds) ? portion.addonIds.map(Number).filter(Boolean) : [],
    baseLabel: portion.baseName || "Açaí personalizado",
    addonLabels: Array.isArray(portion.addonNames) ? portion.addonNames : []
  }));

  const portionSummaries = normalizedPortions.map((portion) => {
    const baseUnitPrice = portion.mode === "custom" ? calculateCustomAcaiPrice(portion.grams) : Number(findProduct(portion.baseProductId)?.price || 0);
    const addonItems = portion.addonIds.map(findProduct).filter(Boolean);
    const addonsUnitPrice = addonItems.reduce((sum, item) => sum + Number(item.price || 0), 0);
    return {
      ...portion,
      unitPrice: roundMoney(baseUnitPrice + addonsUnitPrice)
    };
  });

  const cartKey = buildAcaiComboCartKey({ portions: portionSummaries });
  const existing = state.cart.find((entry) => entry.cartKey === cartKey);
  if (existing) {
    existing.quantity += combo.quantity;
  } else {
    const comboName = portionSummaries.length > 1 ? `${portionSummaries.length} porções de açaí` : portionSummaries[0]?.baseLabel || "Açaí personalizado";
    state.cart.push({
      cartKey,
      kind: "acaiCombo",
      productId: null,
      name: comboName,
      unitPrice: portionSummaries.reduce((sum, portion) => sum + portion.unitPrice, 0),
      quantity: combo.quantity,
      combo: {
        portions: portionSummaries
      }
    });
  }
  persistCart();
}

function renderCart() {
  if (!state.cart.length) {
    elements.cartItems.innerHTML = `<div class="empty-state">Seu carrinho ainda está vazio.</div>`;
  } else {
    elements.cartItems.innerHTML = state.cart
      .map(
        (item) => `
          <article class="cart-item">
            <div class="cart-item-top">
              <div>
                <div class="cart-item-name">${item.name}</div>
                ${renderCartItemDetails(item)}
                <div class="cart-item-meta">${item.quantity}x ${formatCurrency(item.unitPrice)}</div>
              </div>
              <strong>${formatCurrency(item.unitPrice * item.quantity)}</strong>
            </div>
            <div class="product-actions">
              <div class="quantity-picker">
                <button type="button" data-cart-step="-1" data-cart-key="${item.cartKey}">-</button>
                <strong>${item.quantity}</strong>
                <button type="button" data-cart-step="1" data-cart-key="${item.cartKey}">+</button>
              </div>
              <button class="add-button" data-cart-remove="${item.cartKey}" type="button">Remover</button>
            </div>
          </article>
        `
      )
      .join("");
  }

  const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = getSelectedDeliveryFee();
  const total = subtotal + deliveryFee;
  elements.subtotalValue.textContent = formatCurrency(subtotal);
  elements.deliveryValue.textContent = formatCurrency(deliveryFee);
  elements.totalValue.textContent = formatCurrency(total);
  elements.floatingCartCount.textContent = `${state.cart.reduce((sum, item) => sum + item.quantity, 0)} item(ns)`;

  elements.cartItems.querySelectorAll("[data-cart-step]").forEach((button) => {
    button.addEventListener("click", () => changeCartQuantity(button.dataset.cartKey, Number(button.dataset.cartStep)));
  });
  elements.cartItems.querySelectorAll("[data-cart-remove]").forEach((button) => {
    button.addEventListener("click", () => removeCartItem(button.dataset.cartRemove));
  });
}

function changeCartQuantity(cartKey, delta) {
  const item = state.cart.find((entry) => entry.cartKey === cartKey);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    state.cart = state.cart.filter((entry) => entry.cartKey !== cartKey);
  }
  persistCart();
  renderCart();
}

function removeCartItem(cartKey) {
  state.cart = state.cart.filter((entry) => entry.cartKey !== cartKey);
  persistCart();
  renderCart();
}

function openCart() {
  renderCart();
  elements.cartDrawer.classList.add("is-open");
  elements.cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  elements.cartDrawer.classList.remove("is-open");
  elements.cartDrawer.setAttribute("aria-hidden", "true");
}

async function handleCheckout(event) {
  event.preventDefault();
  if (!state.cart.length) {
    elements.feedback.textContent = "Adicione pelo menos um item antes de finalizar.";
    return;
  }

  const formData = new FormData(event.currentTarget);
  const payload = {
    customerName: formData.get("customerName"),
    customerPhone: formData.get("customerPhone"),
    customerAddress: formData.get("customerAddress"),
    neighborhood: formData.get("neighborhood"),
    referenceInfo: formData.get("referenceInfo"),
    paymentMethod: formData.get("paymentMethod"),
    deliveryZoneName: formData.get("deliveryZoneName"),
    notes: formData.get("notes"),
    items: state.cart.map((item) => {
      if (item.kind === "acaiCombo") {
        return {
          kind: "acaiCombo",
          quantity: item.quantity,
          combo: {
            portions: Array.isArray(item.combo?.portions)
              ? item.combo.portions.map((portion) => ({
                  mode: portion.mode || "custom",
                  grams: portion.mode === "custom" ? portion.grams || null : null,
                  baseProductId: portion.mode === "preset" ? portion.baseProductId || null : null,
                  addonIds: Array.isArray(portion.addonIds) ? portion.addonIds : []
                }))
              : [
                  {
                    mode: item.combo?.mode || "custom",
                    grams: item.combo?.grams || null,
                    baseProductId: item.combo?.baseProductId || null,
                    addonIds: Array.isArray(item.combo?.addonIds) ? item.combo.addonIds : []
                  }
                ]
          }
        };
      }
      return {
        kind: "product",
        productId: item.productId,
        quantity: item.quantity
      };
    })
  };

  try {
    elements.feedback.textContent = "Gerando resumo do pedido...";
    const response = await fetch("/api/orders/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || "Não foi possível gerar o pedido.");
    }
    elements.feedback.textContent = `Pedido ${result.orderId} pronto. Abrindo WhatsApp...`;
    localStorage.removeItem("point-do-acai-cart");
    state.cart = [];
    renderCart();
    window.open(result.whatsappLink, "_blank");
  } catch (error) {
    elements.feedback.textContent = error.message;
  }
}

function persistCart() {
  localStorage.setItem("point-do-acai-cart", JSON.stringify(state.cart));
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("point-do-acai-cart") || "[]")
      .filter(Boolean)
      .map((item) => normalizeCartItem(item))
      .filter(Boolean);
  } catch (error) {
    return [];
  }
}

function handleGramsInput(event) {
  const portion = getBuilderPortion();
  const rawValue = String(event.target.value || "");
  portion.gramsDraft = rawValue;
  portion.mode = "custom";

  const parsed = Number(rawValue);
  if (rawValue && Number.isFinite(parsed)) {
    portion.grams = Math.max(100, parsed);
  }

  updateAcaiSummary();
}

function handleGramsBlur() {
  const portion = getBuilderPortion();
  const parsed = Number(portion.gramsDraft || 0);
  portion.grams = Math.max(100, Number.isFinite(parsed) && parsed > 0 ? parsed : portion.grams || 300);
  portion.gramsDraft = String(portion.grams);
  renderAcaiBuilder();
}
function calculateCustomAcaiPrice(grams) {
  return roundMoney((Number(grams || 0) / 100) * ACAI_PRICE_PER_100G);
}

function getSelectedDeliveryFee() {
  const selectedName = elements.deliveryZoneSelect?.value;
  const selectedZone = (state.store?.deliveryZones || []).find((zone) => zone.name === selectedName);
  return Number(selectedZone?.fee || 0);
}

function setupAdminAccessShortcut() {
  let taps = 0;
  let resetTimer = null;

  const trigger = () => {
    taps += 1;
    clearTimeout(resetTimer);

    if (taps >= 5) {
      taps = 0;
      showAdminToast("Abrindo painel administrativo...");
      window.setTimeout(() => {
        window.location.href = "/admin/";
      }, 700);
      return;
    }

    showAdminToast(`Toque ${5 - taps}x na logo para abrir o admin`);
    resetTimer = window.setTimeout(() => {
      taps = 0;
      hideAdminToast();
    }, 1300);
  };

  elements.brandAccessTrigger.addEventListener("click", trigger);
  elements.brandAccessTrigger.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      trigger();
    }
  });
}

function showAdminToast(message) {
  elements.adminToast.textContent = message;
  elements.adminToast.classList.add("is-visible");
}

function hideAdminToast() {
  elements.adminToast.classList.remove("is-visible");
}

async function pingViewMetric() {
  try {
    const alreadyTracked = sessionStorage.getItem("point-view-tracked");
    if (alreadyTracked) return;
    sessionStorage.setItem("point-view-tracked", "1");
    await fetch("/api/metrics/view", { method: "POST" });
  } catch (error) {
    console.debug(error);
  }
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function roundMoney(value) {
  return Math.round(Number(value || 0) * 100) / 100;
}

function renderCartItemDetails(item) {
  if (item.kind !== "acaiCombo" || !item.combo) {
    return "";
  }

  const portions = Array.isArray(item.combo.portions)
    ? item.combo.portions
    : [
        {
          mode: item.combo.mode,
          grams: item.combo.grams,
          baseLabel: item.combo.baseLabel,
          addonLabels: item.combo.addonLabels || []
        }
      ];

  const lines = portions.map((portion, index) => {
    const baseLabel = portion.mode === "custom" ? `${portion.grams}g de açaí puro` : portion.baseLabel;
    const addonsLabel = Array.isArray(portion.addonLabels) && portion.addonLabels.length ? ` | Acompanhamentos: ${portion.addonLabels.join(", ")}` : "";
    return `${portions.length > 1 ? `${index + 1}ª porção: ` : ""}${baseLabel}${addonsLabel}`;
  });

  return lines.length ? `<div class="cart-item-detail">${lines.map((line) => escapeHtml(line)).join("<br />")}</div>` : "";
}

function buildAcaiComboCartKey(combo) {
  const portions = Array.isArray(combo.portions)
    ? combo.portions
    : [
        {
          mode: combo.mode,
          grams: combo.grams,
          baseProductId: combo.baseProductId,
          addonIds: combo.addonIds || []
        }
      ];

  const portionsPart = portions
    .map((portion) => {
      const modePart = portion.mode === "custom" ? `grams-${portion.grams}` : `base-${portion.baseProductId}`;
      const addonsPart = Array.isArray(portion.addonIds) && portion.addonIds.length ? portion.addonIds.join("-") : "sem-addons";
      return `${modePart}-${addonsPart}`;
    })
    .join("__");

  return `acai-combo-${portionsPart}`;
}

function normalizeCartItem(item) {
  if (!item) return null;

  if (item.kind === "acaiCombo" || item.combo) {
    const rawPortions = Array.isArray(item.combo?.portions)
      ? item.combo.portions
      : [
          {
            mode: item.combo?.mode || "custom",
            grams: Number(item.combo?.grams || 0) || null,
            baseProductId: Number(item.combo?.baseProductId || 0) || null,
            addonIds: Array.isArray(item.combo?.addonIds) ? item.combo.addonIds.map(Number).filter(Boolean) : [],
            baseLabel: item.combo?.baseLabel || item.name || "Açaí personalizado",
            addonLabels: Array.isArray(item.combo?.addonLabels) ? item.combo.addonLabels : []
          }
        ];

    const portions = rawPortions.map((portion) => ({
      mode: portion.mode || "custom",
      grams: Number(portion.grams || 0) || null,
      baseProductId: Number(portion.baseProductId || 0) || null,
      addonIds: Array.isArray(portion.addonIds) ? portion.addonIds.map(Number).filter(Boolean) : [],
      baseLabel: portion.baseLabel || item.name || "Açaí personalizado",
      addonLabels: Array.isArray(portion.addonLabels) ? portion.addonLabels : []
    }));

    return {
      ...item,
      kind: "acaiCombo",
      name: item.name || (portions.length > 1 ? `${portions.length} porções de açaí` : portions[0]?.baseLabel || "Açaí personalizado"),
      quantity: Math.max(1, Number(item.quantity || 1)),
      unitPrice: Number(item.unitPrice || 0),
      combo: { portions },
      cartKey: item.cartKey || buildAcaiComboCartKey({ portions })
    };
  }

  if (!item.productId) {
    return null;
  }

  return {
    ...item,
    kind: "product",
    quantity: Math.max(1, Number(item.quantity || 1)),
    cartKey: item.cartKey || `product-${item.productId}`
  };
}


