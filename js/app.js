// app.js — Main Controller for 365 Spicery COA Suite
// Preserves all existing product data, calculations, PDF export, A4 printing, and Gemini AI key rotation.

import { SPICERY_PRODUCTS } from './products-data.js';
import { generateDefaultSpecs } from './default-specs.js';
import { generateProductDetailsWithAI, clearProductAICache } from './ai-generator.js';
import { getActiveGeminiKey, rotateGeminiKey, getCurrentKeyIndex, getTotalKeys } from './keys.js';

// Application State
const state = {
  products: SPICERY_PRODUCTS || window.SPICERY_PRODUCTS || [],
  selectedProduct: null,
  activeSpecs: null,
  activeView: 'coa', // 'coa' | 'guide' | 'dual'
  searchQuery: '',
  highlightedSearchIndex: -1,
  currentMatches: [],
  
  // Product Overview State
  overviewSearch: '',
  overviewCategory: 'ALL',
  overviewJainOnly: false,
  
  isAiGenerating: false
};

// DOM References
const DOM = {
  // Navigation
  navGenerateCoa: document.getElementById('navGenerateCoa'),
  navProductOverview: document.getElementById('navProductOverview'),

  // Single Search Bar
  mainProductSearch: document.getElementById('mainProductSearch'),
  searchClearBtn: document.getElementById('searchClearBtn'),
  searchDropdown: document.getElementById('searchDropdown'),
  searchResultsList: document.getElementById('searchResultsList'),
  searchResultCountText: document.getElementById('searchResultCountText'),

  // Active Product Selection Strip
  selectedProductMetaStrip: document.getElementById('selectedProductMetaStrip'),
  selectedProductNameText: document.getElementById('selectedProductNameText'),
  selectedProductJainBadge: document.getElementById('selectedProductJainBadge'),
  selectedProductLotText: document.getElementById('selectedProductLotText'),
  openCoaFromBannerBtn: document.getElementById('openCoaFromBannerBtn'),

  // Feature Cards
  cardGenerateCoa: document.getElementById('cardGenerateCoa'),
  cardProductOverview: document.getElementById('cardProductOverview'),

  // COA Report Modal
  coaReportModal: document.getElementById('coaReportModal'),
  modalCloseBtn: document.getElementById('modalCloseBtn'),
  modalProductName: document.getElementById('modalProductName'),
  modalProductCategory: document.getElementById('modalProductCategory'),
  modalProductLot: document.getElementById('modalProductLot'),
  modalTabCoa: document.getElementById('modalTabCoa'),
  modalTabGuide: document.getElementById('modalTabGuide'),
  modalTabDual: document.getElementById('modalTabDual'),
  modalGeminiKeyPill: document.getElementById('modalGeminiKeyPill'),
  modalKeyLabel: document.getElementById('modalKeyLabel'),
  modalAiEnhanceBtn: document.getElementById('modalAiEnhanceBtn'),
  modalAiIcon: document.getElementById('modalAiIcon'),
  modalAiText: document.getElementById('modalAiText'),
  modalEditDetailsBtn: document.getElementById('modalEditDetailsBtn'),
  modalPrintBtn: document.getElementById('modalPrintBtn'),
  modalDownloadPdfBtn: document.getElementById('modalDownloadPdfBtn'),

  // Document Containers
  coaContainer: document.getElementById('coaDocumentContainer'),
  guideContainer: document.getElementById('guideDocumentContainer'),

  // COA Specific Fields
  coaPrintDate: document.getElementById('coaPrintDate'),
  coaSampleName: document.getElementById('coaSampleName'),
  coaStartDate: document.getElementById('coaStartDate'),
  coaLotNo: document.getElementById('coaLotNo'),
  coaCompletionDate: document.getElementById('coaCompletionDate'),
  coaSampleQty: document.getElementById('coaSampleQty'),
  coaSampleCondition: document.getElementById('coaSampleCondition'),
  coaMfgDate: document.getElementById('coaMfgDate'),
  coaBestBeforeDate: document.getElementById('coaBestBeforeDate'),
  coaPackingMode: document.getElementById('coaPackingMode'),
  coaMarking: document.getElementById('coaMarking'),
  coaCharTableBody: document.getElementById('coaCharTableBody'),
  coaMicroTableBody: document.getElementById('coaMicroTableBody'),

  // Guide Specific Fields
  guideProductName: document.getElementById('guideProductName'),
  guideShortDesc: document.getElementById('guideShortDesc'),
  guideFlavourProfile: document.getElementById('guideFlavourProfile'),
  guideHowToUse: document.getElementById('guideHowToUse'),
  guideSpecType: document.getElementById('guideSpecType'),
  guideSpecTexture: document.getElementById('guideSpecTexture'),
  guideSpecTaste: document.getElementById('guideSpecTaste'),
  guideSpecDietary: document.getElementById('guideSpecDietary'),
  guideAllergenAdvice: document.getElementById('guideAllergenAdvice'),
  guideShelfLife: document.getElementById('guideShelfLife'),
  guideStorageConditions: document.getElementById('guideStorageConditions'),
  nutEnergy: document.getElementById('nutEnergy'),
  nutProtein: document.getElementById('nutProtein'),
  nutCarbs: document.getElementById('nutCarbs'),
  nutSugar: document.getElementById('nutSugar'),
  nutFat: document.getElementById('nutFat'),
  nutSodium: document.getElementById('nutSodium'),

  // Product Overview Modal
  productOverviewModal: document.getElementById('productOverviewModal'),
  overviewCloseBtn: document.getElementById('overviewCloseBtn'),
  overviewSearchInput: document.getElementById('overviewSearchInput'),
  overviewCategorySelect: document.getElementById('overviewCategorySelect'),
  overviewJainBtn: document.getElementById('overviewJainBtn'),
  overviewTableBody: document.getElementById('overviewTableBody'),

  // Quick Edit Drawer
  editorDrawer: document.getElementById('editorDrawer'),
  drawerBackdrop: document.getElementById('drawerBackdrop'),
  drawerCloseBtn: document.getElementById('drawerCloseBtn'),
  saveDrawerBtn: document.getElementById('saveDrawerBtn'),
  resetDrawerBtn: document.getElementById('resetDrawerBtn'),
  editProductName: document.getElementById('editProductName'),
  editLotNumber: document.getElementById('editLotNumber'),
  editMfgDate: document.getElementById('editMfgDate'),
  editBestBeforeDate: document.getElementById('editBestBeforeDate'),
  editStartDate: document.getElementById('editStartDate'),
  editCompletionDate: document.getElementById('editCompletionDate'),
  editSampleQty: document.getElementById('editSampleQty'),
  editPackingMode: document.getElementById('editPackingMode'),
  editColorValue: document.getElementById('editColorValue'),
  editSmellValue: document.getElementById('editSmellValue'),
  editTasteValue: document.getElementById('editTasteValue'),
  editSodium: document.getElementById('editSodium'),
  editShortDesc: document.getElementById('editShortDesc'),
  editFlavourProfile: document.getElementById('editFlavourProfile'),
  editHowToUse: document.getElementById('editHowToUse'),

  // Toast
  toastContainer: document.getElementById('toastContainer')
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  initKeyStatus();
  initOverviewCategories();
  bindEvents();

  // Set initial product (Cream & Onion Seasoning or first product)
  const defaultTarget = state.products.find(p => p.name.toLowerCase().includes('cream & onion')) || state.products[0];
  if (defaultTarget) {
    selectProduct(defaultTarget, false); // Don't auto-open modal on first page load
  }
});

// Gemini Key Status
function initKeyStatus() {
  updateKeyPill();
  DOM.modalGeminiKeyPill.addEventListener('click', () => {
    const next = rotateGeminiKey();
    updateKeyPill();
    showToast(`Rotated to Gemini Key #${next.index} of ${getTotalKeys()}`, 'info');
  });
}

function updateKeyPill() {
  DOM.modalKeyLabel.textContent = `Key #${getCurrentKeyIndex()}/${getTotalKeys()} Active`;
}

// Populate Category Filter in Overview Modal
function initOverviewCategories() {
  const categories = new Set();
  state.products.forEach(p => {
    if (p.category) categories.add(p.category.trim());
  });

  const sortedCats = Array.from(categories).sort();
  sortedCats.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    DOM.overviewCategorySelect.appendChild(opt);
  });
}

// ==========================================================
// SEARCH & AUTOCOMPLETE LOGIC (Single Search Bar)
// ==========================================================
function handleSearchInput(e) {
  const query = e.target.value.trim().toLowerCase();
  state.searchQuery = query;
  DOM.searchClearBtn.style.display = query ? 'block' : 'none';

  if (!query) {
    DOM.searchDropdown.classList.remove('active');
    return;
  }

  // Filter products by name, lotPrefix, category, or ingredients
  const matches = state.products.filter(p => {
    const matchName = p.name.toLowerCase().includes(query);
    const matchLot = (p.lotPrefix || '').toLowerCase().includes(query);
    const matchCat = (p.category || '').toLowerCase().includes(query);
    const matchIngr = (p.ingredients || '').toLowerCase().includes(query);
    return matchName || matchLot || matchCat || matchIngr;
  }).slice(0, 50); // Cap at 50 results for instant rendering

  state.currentMatches = matches;
  state.highlightedSearchIndex = -1;
  renderSearchDropdown(matches, query);
}

function renderSearchDropdown(matches, query) {
  const list = DOM.searchResultsList;
  list.innerHTML = '';

  if (matches.length === 0) {
    list.innerHTML = `
      <div style="padding: 16px 14px; text-align: center; color: var(--text-muted); font-size: 13px;">
        No products found matching "<strong>${escapeHtml(query)}</strong>"
      </div>
    `;
    DOM.searchResultCountText.textContent = '0 Results';
    DOM.searchDropdown.classList.add('active');
    return;
  }

  DOM.searchResultCountText.textContent = `${matches.length} Suggestion${matches.length > 1 ? 's' : ''}`;

  const fragment = document.createDocumentFragment();
  matches.forEach((p, idx) => {
    const isSelected = state.selectedProduct && state.selectedProduct.id === p.id;
    const item = document.createElement('div');
    item.className = `search-result-item ${isSelected ? 'selected' : ''}`;
    item.dataset.index = idx;

    item.innerHTML = `
      <div class="result-item-main">
        <div class="result-item-title">
          <span>${escapeHtml(p.name)}</span>
          ${p.isJain ? '<span class="jain-tag">JAIN</span>' : ''}
        </div>
        <div class="result-item-sub">
          <span>${escapeHtml(p.category || 'Spices')}</span>
          <span>•</span>
          <span>LOT: ${escapeHtml(p.lotPrefix || 'SP1000')}</span>
          ${p.price1kg ? `<span>• ₹${escapeHtml(p.price1kg)}/kg</span>` : ''}
        </div>
      </div>
      <div class="result-item-action">
        <span>Generate COA</span>
        <span>→</span>
      </div>
    `;

    item.addEventListener('click', () => {
      selectProduct(p, true); // Open COA modal on select
      closeSearchDropdown();
      DOM.mainProductSearch.value = '';
      DOM.searchClearBtn.style.display = 'none';
    });

    fragment.appendChild(item);
  });

  list.appendChild(fragment);
  DOM.searchDropdown.classList.add('active');
}

function closeSearchDropdown() {
  DOM.searchDropdown.classList.remove('active');
  state.highlightedSearchIndex = -1;
}

// Keyboard Navigation in Search Dropdown
function handleSearchKeydown(e) {
  if (!DOM.searchDropdown.classList.contains('active')) {
    if (e.key === 'ArrowDown') {
      DOM.searchDropdown.classList.add('active');
    }
    return;
  }

  const items = DOM.searchResultsList.querySelectorAll('.search-result-item');
  if (items.length === 0) return;

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    state.highlightedSearchIndex = (state.highlightedSearchIndex + 1) % items.length;
    updateHighlightedSearchItem(items);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    state.highlightedSearchIndex = (state.highlightedSearchIndex - 1 + items.length) % items.length;
    updateHighlightedSearchItem(items);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    if (state.highlightedSearchIndex >= 0 && state.highlightedSearchIndex < state.currentMatches.length) {
      const chosen = state.currentMatches[state.highlightedSearchIndex];
      selectProduct(chosen, true);
      closeSearchDropdown();
      DOM.mainProductSearch.value = '';
      DOM.searchClearBtn.style.display = 'none';
    }
  } else if (e.key === 'Escape') {
    closeSearchDropdown();
  }
}

function updateHighlightedSearchItem(items) {
  items.forEach((it, idx) => {
    it.classList.toggle('highlighted', idx === state.highlightedSearchIndex);
  });
  if (state.highlightedSearchIndex >= 0 && items[state.highlightedSearchIndex]) {
    items[state.highlightedSearchIndex].scrollIntoView({ block: 'nearest' });
  }
}

// ==========================================================
// SELECT PRODUCT & RENDER
// ==========================================================
export function selectProduct(product, openModal = false) {
  if (!product) return;
  state.selectedProduct = product;

  // Update Main Search input value so user clearly sees what is selected
  DOM.mainProductSearch.value = product.name;
  DOM.searchClearBtn.style.display = 'block';

  // Update Main Dashboard Banner (if present in DOM)
  if (DOM.selectedProductNameText) DOM.selectedProductNameText.textContent = product.name;
  if (DOM.selectedProductJainBadge) DOM.selectedProductJainBadge.style.display = product.isJain ? 'inline-block' : 'none';
  if (DOM.selectedProductLotText) DOM.selectedProductLotText.textContent = `LOT: ${product.lotPrefix || 'SP1000'}`;

  // Update Modal Header
  DOM.modalProductName.textContent = product.name;
  DOM.modalProductCategory.textContent = product.category || 'Spices';
  DOM.modalProductLot.textContent = `LOT: ${product.lotPrefix || 'SP1000'}`;

  // 1. Generate Instant High-Precision Specific Specifications
  const specs = generateDefaultSpecs(product);
  state.activeSpecs = specs;

  // 2. Check Local AI Cache
  const cacheKey = 'spicery_coa_ai_' + product.name.toLowerCase().trim();
  let hasAiCache = false;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const aiData = JSON.parse(cached);
      mergeAiSpecsIntoActive(aiData);
      hasAiCache = true;
    }
  } catch (e) {}

  // 3. Render Both Documents
  renderCoaDocument();
  renderGuideDocument();

  // 4. Auto-trigger background AI enhance if not cached
  if (openModal && !hasAiCache) {
    setTimeout(() => {
      handleAiEnhance(false);
    }, 400);
  }

  // 5. Open Modal if requested
  if (openModal) {
    openCoaModal();
  }
}

// Merge AI Response into Active Specs
function mergeAiSpecsIntoActive(ai) {
  if (!state.activeSpecs || !ai) return;
  const s = state.activeSpecs;

  if (ai.color_value) {
    const cRow = s.characteristics.find(r => r.name === 'Color Value');
    if (cRow) cRow.result = 'CHARACTERISTIC ' + ai.color_value;
  }
  if (ai.smell_value) {
    const sRow = s.characteristics.find(r => r.name === 'Smell');
    if (sRow) sRow.result = 'CHARACTERISTIC ' + ai.smell_value;
  }
  if (ai.taste_value) {
    const tRow = s.characteristics.find(r => r.name === 'Taste');
    if (tRow) tRow.result = 'CHARACTERISTIC ' + ai.taste_value;
  }
  if (ai.consistency) {
    const csRow = s.characteristics.find(r => r.name === 'Consistency');
    if (csRow) csRow.result = ai.consistency;
  }
  if (ai.volatile_oil_percent) {
    const voRow = s.characteristics.find(r => r.name.includes('Volatile oil'));
    if (voRow) voRow.result = ai.volatile_oil_percent;
  }
  if (ai.extraneous_matter_percent) {
    const emRow = s.characteristics.find(r => r.name.includes('Extraneous matter'));
    if (emRow) emRow.result = ai.extraneous_matter_percent;
  }
  if (ai.total_ash_percent) {
    const taRow = s.characteristics.find(r => r.name.includes('Total Ash'));
    if (taRow) taRow.result = ai.total_ash_percent;
  }
  if (ai.ash_insoluble_hcl_percent) {
    const aiaRow = s.characteristics.find(r => r.name.includes('Ash insoluble'));
    if (aiaRow) aiaRow.result = ai.ash_insoluble_hcl_percent;
  }
  if (ai.moisture_percent) {
    const mRow = s.characteristics.find(r => r.name.includes('Moisture'));
    if (mRow) mRow.result = ai.moisture_percent;
  }

  // Guide additions
  if (ai.short_description) s.shortDescription = ai.short_description;
  if (ai.flavour_profile) s.flavourProfile = ai.flavour_profile;
  if (ai.how_to_use) s.howToUse = ai.how_to_use;
  if (ai.taste_spec) s.specificationsText.taste = ai.taste_spec;
  if (ai.texture_spec) s.specificationsText.texture = ai.texture_spec;
  if (ai.allergen_advice) s.allergenAdvice = ai.allergen_advice;
}

// Render Certificate of Analysis (Page 1 & 2)
function renderCoaDocument() {
  const s = state.activeSpecs;
  if (!s) return;

  DOM.coaPrintDate.textContent = s.printDate;
  DOM.coaSampleName.textContent = s.productName;
  DOM.coaStartDate.textContent = s.startDate;
  DOM.coaLotNo.textContent = s.lotNumber;
  DOM.coaCompletionDate.textContent = s.completionDate;
  DOM.coaSampleQty.textContent = s.sampleQty;
  DOM.coaSampleCondition.textContent = s.sampleCondition;
  DOM.coaMfgDate.textContent = s.mfgDate;
  DOM.coaBestBeforeDate.textContent = s.bestBeforeDate;
  DOM.coaPackingMode.textContent = s.packingMode;
  DOM.coaMarking.textContent = s.marking;

  // Characteristics Table (Rows 1-11)
  const charTbody = DOM.coaCharTableBody;
  charTbody.innerHTML = '';
  s.characteristics.forEach(row => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="col-char">${escapeHtml(row.name)}</td>
      <td class="col-res">${escapeHtml(row.result)}</td>
      <td class="col-method">${escapeHtml(row.method)}</td>
    `;
    charTbody.appendChild(tr);
  });

  // Microbiological Analysis Table
  const microTbody = DOM.coaMicroTableBody;
  microTbody.innerHTML = '';
  s.microbiology.forEach(row => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="col-char">${escapeHtml(row.parameter)}</td>
      <td class="col-res">${escapeHtml(row.result)}</td>
      <td class="col-method">${escapeHtml(row.method)}</td>
    `;
    microTbody.appendChild(tr);
  });
}

// Render Quick Product Guide
function renderGuideDocument() {
  const s = state.activeSpecs;
  if (!s) return;

  DOM.guideProductName.textContent = s.productName;
  DOM.guideShortDesc.textContent = s.shortDescription;
  DOM.guideFlavourProfile.textContent = s.flavourProfile;
  DOM.guideHowToUse.textContent = s.howToUse;
  DOM.guideSpecType.textContent = s.specificationsText.productType;
  DOM.guideSpecTexture.textContent = s.specificationsText.texture;
  DOM.guideSpecTaste.textContent = s.specificationsText.taste;
  DOM.guideSpecDietary.textContent = s.specificationsText.dietary;
  DOM.guideAllergenAdvice.textContent = s.allergenAdvice;
  DOM.guideShelfLife.textContent = s.shelfLife;
  DOM.guideStorageConditions.textContent = s.storageConditions;

  // Nutrition values
  const nut = s.nutrition;
  DOM.nutEnergy.textContent = nut.energy || '350 kcal';
  DOM.nutProtein.textContent = nut.protein || '9.5g';
  DOM.nutCarbs.textContent = nut.carbs || '58.0g';
  DOM.nutSugar.textContent = nut.totalSugar || '0.0 g';
  DOM.nutFat.textContent = nut.fat || '6.0g';
  DOM.nutSodium.textContent = nut.sodium || '480mg';
}

// ==========================================================
// MODAL CONTROLS
// ==========================================================
function openCoaModal() {
  DOM.coaReportModal.classList.add('open');
  document.body.style.overflow = 'hidden';
  switchModalView(state.activeView || 'coa');
}

function closeCoaModal() {
  DOM.coaReportModal.classList.remove('open');
  document.body.style.overflow = '';
}

function switchModalView(view) {
  state.activeView = view;

  DOM.modalTabCoa.classList.toggle('active', view === 'coa');
  DOM.modalTabGuide.classList.toggle('active', view === 'guide');
  DOM.modalTabDual.classList.toggle('active', view === 'dual');

  document.body.classList.remove('view-coa-active', 'view-guide-active', 'view-dual-active');
  document.body.classList.add(`view-${view}-active`);

  if (view === 'coa') {
    DOM.coaContainer.style.display = 'block';
    DOM.guideContainer.style.display = 'none';
  } else if (view === 'guide') {
    DOM.coaContainer.style.display = 'none';
    DOM.guideContainer.style.display = 'block';
  } else if (view === 'dual') {
    DOM.coaContainer.style.display = 'block';
    DOM.guideContainer.style.display = 'block';
  }
}

// ==========================================================
// PRODUCT OVERVIEW MODAL
// ==========================================================
function openProductOverviewModal() {
  DOM.productOverviewModal.classList.add('open');
  document.body.style.overflow = 'hidden';
  renderOverviewTable();
}

function closeProductOverviewModal() {
  DOM.productOverviewModal.classList.remove('open');
  document.body.style.overflow = '';
}

function renderOverviewTable() {
  const query = state.overviewSearch.toLowerCase().trim();
  const cat = state.overviewCategory;
  const jainOnly = state.overviewJainOnly;

  const filtered = state.products.filter(p => {
    if (cat !== 'ALL' && p.category !== cat) return false;
    if (jainOnly && !p.isJain) return false;
    if (query) {
      const matchName = p.name.toLowerCase().includes(query);
      const matchLot = (p.lotPrefix || '').toLowerCase().includes(query);
      const matchCat = (p.category || '').toLowerCase().includes(query);
      const matchIngr = (p.ingredients || '').toLowerCase().includes(query);
      return matchName || matchLot || matchCat || matchIngr;
    }
    return true;
  });

  const tbody = DOM.overviewTableBody;
  tbody.innerHTML = '';

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; padding: 40px; color: var(--text-muted);">
          No products found matching your filter criteria.
        </td>
      </tr>
    `;
    return;
  }

  const fragment = document.createDocumentFragment();
  // Render up to 250 items for fluid scrolling
  filtered.slice(0, 250).forEach(p => {
    const tr = document.createElement('tr');
    tr.style.cursor = 'pointer';
    tr.innerHTML = `
      <td>
        <div style="font-weight: 600; color: var(--navy); display: flex; align-items: center; gap: 6px;">
          <span>${escapeHtml(p.name)}</span>
          ${p.isJain ? '<span class="jain-tag">JAIN</span>' : ''}
        </div>
        ${p.ingredients ? `<div style="font-size: 11px; color: var(--text-muted); margin-top: 3px; max-width: 380px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(p.ingredients)}</div>` : ''}
      </td>
      <td><span style="background: #F1F5F9; padding: 2px 8px; border-radius: 4px; font-size: 11.5px; color: #475569;">${escapeHtml(p.category || 'Spice')}</span></td>
      <td><strong>${p.price1kg ? `₹${escapeHtml(p.price1kg)}` : '—'}</strong></td>
      <td><code style="font-family: monospace; font-size: 12px; color: var(--text-muted);">${escapeHtml(p.lotPrefix || 'SP1000')}</code></td>
      <td style="text-align: right;">
        <button class="btn-table-coa" data-id="${p.id}">Generate COA →</button>
      </td>
    `;

    tr.addEventListener('click', () => {
      selectProduct(p, true);
      closeProductOverviewModal();
    });

    fragment.appendChild(tr);
  });

  tbody.appendChild(fragment);
}

// ==========================================================
// AI ENHANCEMENT VIA GEMINI
// ==========================================================
async function handleAiEnhance(force = true) {
  if (!state.selectedProduct || state.isAiGenerating) return;

  if (force) {
    clearProductAICache(state.selectedProduct.name);
  }

  state.isAiGenerating = true;
  DOM.modalAiEnhanceBtn.classList.add('loading');
  DOM.modalAiIcon.textContent = '⏳';
  DOM.modalAiText.textContent = 'AI Generating...';

  try {
    const result = await generateProductDetailsWithAI(state.selectedProduct, (percent, msg) => {
      DOM.modalAiText.textContent = `${percent}%`;
    });

    mergeAiSpecsIntoActive(result.data);
    renderCoaDocument();
    renderGuideDocument();
    updateKeyPill();

    showToast(`✨ Generated live AI specifications for ${state.selectedProduct.name}!`, 'success', 3500);
  } catch (err) {
    console.warn('[AI Notice]', err);
    showToast(`High-precision botanical specifications active for ${state.selectedProduct.name}.`, 'info', 3000);
  } finally {
    state.isAiGenerating = false;
    DOM.modalAiEnhanceBtn.classList.remove('loading');
    DOM.modalAiIcon.textContent = '✨';
    DOM.modalAiText.textContent = 'AI Regenerate';
  }
}

// ==========================================================
// QUICK EDIT DRAWER
// ==========================================================
function openDrawer() {
  const s = state.activeSpecs;
  if (!s) return;

  DOM.editProductName.value = s.cleanProductName || s.productName || '';
  DOM.editLotNumber.value = s.lotNumber;
  DOM.editMfgDate.value = s.mfgDate;
  DOM.editBestBeforeDate.value = s.bestBeforeDate;
  DOM.editStartDate.value = s.startDate;
  DOM.editCompletionDate.value = s.completionDate;
  DOM.editSampleQty.value = s.sampleQty;
  DOM.editPackingMode.value = s.packingMode;

  const colorRow = s.characteristics.find(r => r.name === 'Color Value');
  DOM.editColorValue.value = colorRow ? colorRow.result.replace('CHARACTERISTIC ', '') : '';

  const smellRow = s.characteristics.find(r => r.name === 'Smell');
  DOM.editSmellValue.value = smellRow ? smellRow.result.replace('CHARACTERISTIC ', '') : '';

  const tasteRow = s.characteristics.find(r => r.name === 'Taste');
  DOM.editTasteValue.value = tasteRow ? tasteRow.result.replace('CHARACTERISTIC ', '') : '';

  const sodiumRow = s.characteristics.find(r => r.name.toLowerCase().includes('sodium'));
  if (DOM.editSodium) {
    DOM.editSodium.value = sodiumRow ? sodiumRow.result : (s.nutrition && s.nutrition.sodium ? s.nutrition.sodium : '');
  }

  DOM.editShortDesc.value = s.shortDescription;
  DOM.editFlavourProfile.value = s.flavourProfile;
  DOM.editHowToUse.value = s.howToUse;

  DOM.editorDrawer.classList.add('open');
  DOM.drawerBackdrop.classList.add('active');
}

function closeDrawer() {
  DOM.editorDrawer.classList.remove('open');
  DOM.drawerBackdrop.classList.remove('active');
}

function saveDrawerData() {
  const s = state.activeSpecs;
  if (!s) return;

  const newProductName = DOM.editProductName.value.trim();
  if (newProductName) {
    s.cleanProductName = newProductName;
    s.productName = newProductName.toUpperCase();
    s.marking = `365 SPICERY ${newProductName.toUpperCase()}`;
    DOM.modalProductName.textContent = newProductName;
    if (DOM.selectedProductNameText) DOM.selectedProductNameText.textContent = newProductName;
  }

  s.lotNumber = DOM.editLotNumber.value.trim();
  DOM.modalProductLot.textContent = `LOT: ${s.lotNumber}`;
  if (DOM.selectedProductLotText) DOM.selectedProductLotText.textContent = `LOT: ${s.lotNumber}`;
  s.mfgDate = DOM.editMfgDate.value.trim();
  s.bestBeforeDate = DOM.editBestBeforeDate.value.trim();
  s.startDate = DOM.editStartDate.value.trim();
  s.completionDate = DOM.editCompletionDate.value.trim();
  s.sampleQty = DOM.editSampleQty.value.trim();
  s.packingMode = DOM.editPackingMode.value.trim();

  const colorRow = s.characteristics.find(r => r.name === 'Color Value');
  if (colorRow) colorRow.result = 'CHARACTERISTIC ' + DOM.editColorValue.value.trim();

  const smellRow = s.characteristics.find(r => r.name === 'Smell');
  if (smellRow) smellRow.result = 'CHARACTERISTIC ' + DOM.editSmellValue.value.trim();

  const tasteRow = s.characteristics.find(r => r.name === 'Taste');
  if (tasteRow) tasteRow.result = 'CHARACTERISTIC ' + DOM.editTasteValue.value.trim();

  if (DOM.editSodium) {
    const newSodium = DOM.editSodium.value.trim();
    if (newSodium) {
      const sodiumRow = s.characteristics.find(r => r.name.toLowerCase().includes('sodium'));
      if (sodiumRow) sodiumRow.result = newSodium;
      const shortSodium = newSodium.replace(/\s*\([^)]*\)\s*/g, '').trim();
      if (s.nutrition) s.nutrition.sodium = shortSodium || newSodium;
    }
  }

  s.shortDescription = DOM.editShortDesc.value.trim();
  s.flavourProfile = DOM.editFlavourProfile.value.trim();
  s.howToUse = DOM.editHowToUse.value.trim();

  renderCoaDocument();
  renderGuideDocument();
  closeDrawer();
  showToast('Specifications updated successfully!', 'success');
}

// ==========================================================
// DOWNLOAD PDF & PRINT
// ==========================================================
async function downloadDocumentPdf() {
  const rawName = (state.activeSpecs && (state.activeSpecs.cleanProductName || state.activeSpecs.productName))
    || (state.selectedProduct ? state.selectedProduct.name : 'Document');
  const pName = rawName.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'Document';
  const view = state.activeView;
  let pageElements = [];
  let filename = '';

  if (view === 'guide') {
    pageElements = [document.getElementById('guidePage')].filter(Boolean);
    filename = `365_Spicery_${pName}_Product_Guide.pdf`;
  } else if (view === 'dual') {
    pageElements = [
      document.getElementById('coaPage1'),
      document.getElementById('coaPage2'),
      document.getElementById('guidePage')
    ].filter(Boolean);
    filename = `365_Spicery_${pName}_COA_and_Guide.pdf`;
  } else {
    pageElements = [
      document.getElementById('coaPage1'),
      document.getElementById('coaPage2')
    ].filter(Boolean);
    filename = `365_Spicery_${pName}_COA.pdf`;
  }

  if (pageElements.length === 0) return;

  showToast('Generating high-resolution PDF download...', 'info', 2500);

  if (!window.html2pdf) {
    window.print();
    return;
  }

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    let pdf = null;

    // Render each .document-page independently onto exactly one A4 PDF page
    // using html2pdf's internal container placement (without width/windowWidth
    // overrides, which shift capture coordinates inside wide browser viewports).
    for (let i = 0; i < pageElements.length; i++) {
      const clone = pageElements[i].cloneNode(true);
      clone.removeAttribute('id');
      clone.style.width = '210mm';
      clone.style.maxWidth = 'none';
      clone.style.minHeight = '297mm';
      clone.style.height = 'auto';
      clone.style.margin = '0';
      clone.style.boxShadow = 'none';
      clone.style.overflow = 'visible';
      clone.style.transform = 'none';
      clone.style.pageBreakBefore = 'auto';
      clone.style.pageBreakAfter = 'auto';
      clone.style.breakBefore = 'auto';
      clone.style.breakAfter = 'auto';

      const canvas = await window.html2pdf()
        .set({
          margin: 0,
          html2canvas: {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff',
            scrollX: 0,
            scrollY: 0
          },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        })
        .from(clone)
        .toCanvas()
        .get('canvas');

      if (!pdf) {
        const JsPdfCtor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
        if (JsPdfCtor) {
          pdf = new JsPdfCtor({ unit: 'mm', format: 'a4', orientation: 'portrait' });
        } else {
          const seed = document.createElement('div');
          seed.style.cssText = 'width:10px;height:10px;background:#ffffff;';
          pdf = await window.html2pdf()
            .set({
              margin: 0,
              html2canvas: { scale: 1, logging: false, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0 },
              jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            })
            .from(seed)
            .toPdf()
            .get('pdf');
          while (pdf.internal.getNumberOfPages() > 1) {
            pdf.deletePage(pdf.internal.getNumberOfPages());
          }
        }
        const pw = pdf.internal.pageSize.getWidth();
        const ph = pdf.internal.pageSize.getHeight();
        pdf.setFillColor(255, 255, 255);
        pdf.rect(0, 0, pw, ph, 'F');
      } else {
        pdf.addPage('a4', 'portrait');
      }

      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      let drawW = pageW;
      let drawH = (canvas.height * pageW) / canvas.width;
      let drawX = 0;

      if (drawH > pageH) {
        const ratio = pageH / drawH;
        drawH = pageH;
        drawW = pageW * ratio;
        drawX = (pageW - drawW) / 2;
      }

      const imgData = canvas.toDataURL('image/jpeg', 0.98);
      pdf.addImage(imgData, 'JPEG', drawX, 0, drawW, drawH, undefined, 'FAST');
    }

    pdf.save(filename);
    showToast(`Saved ${filename}!`, 'success', 3500);
  } catch (err) {
    console.error('PDF export error:', err);
    showToast('Direct download error, opening system print...', 'warning');
    window.print();
  }
}

// ==========================================================
// TOAST NOTIFICATIONS
// ==========================================================
function showToast(message, type = 'info', duration = 3000) {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;

  DOM.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ==========================================================
// BIND ALL UI EVENTS
// ==========================================================
function bindEvents() {
  // Navigation Items (Only Two)
  DOM.navGenerateCoa.addEventListener('click', () => {
    DOM.navGenerateCoa.classList.add('active');
    DOM.navProductOverview.classList.remove('active');
    openCoaModal();
  });

  DOM.navProductOverview.addEventListener('click', () => {
    DOM.navProductOverview.classList.add('active');
    DOM.navGenerateCoa.classList.remove('active');
    openProductOverviewModal();
  });

  // Single Search Bar Interactions
  DOM.mainProductSearch.addEventListener('input', handleSearchInput);
  DOM.mainProductSearch.addEventListener('keydown', handleSearchKeydown);
  DOM.mainProductSearch.addEventListener('focus', (e) => {
    if (e.target.value.trim()) {
      DOM.searchDropdown.classList.add('active');
    }
  });

  DOM.searchClearBtn.addEventListener('click', () => {
    DOM.mainProductSearch.value = '';
    state.searchQuery = '';
    DOM.searchClearBtn.style.display = 'none';
    closeSearchDropdown();
    DOM.mainProductSearch.focus();
  });

  // Click outside search dropdown closes it
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-section')) {
      closeSearchDropdown();
    }
  });

  // Active Product Banner Button
  DOM.openCoaFromBannerBtn.addEventListener('click', openCoaModal);

  // Feature Card 1: Generate COA
  DOM.cardGenerateCoa.addEventListener('click', () => {
    if (state.selectedProduct) {
      openCoaModal();
    } else {
      DOM.mainProductSearch.focus();
      showToast('Please search and select a spice product first.', 'info');
    }
  });

  // Feature Card 2: Product Overview
  DOM.cardProductOverview.addEventListener('click', () => {
    openProductOverviewModal();
  });

  // Modal Close Events
  DOM.modalCloseBtn.addEventListener('click', closeCoaModal);
  DOM.coaReportModal.addEventListener('click', (e) => {
    if (e.target === DOM.coaReportModal) closeCoaModal();
  });

  // Modal View Tabs
  DOM.modalTabCoa.addEventListener('click', () => switchModalView('coa'));
  DOM.modalTabGuide.addEventListener('click', () => switchModalView('guide'));
  DOM.modalTabDual.addEventListener('click', () => switchModalView('dual'));

  // Modal Actions
  DOM.modalAiEnhanceBtn.addEventListener('click', handleAiEnhance);
  DOM.modalEditDetailsBtn.addEventListener('click', openDrawer);
  DOM.modalPrintBtn.addEventListener('click', () => window.print());
  DOM.modalDownloadPdfBtn.addEventListener('click', downloadDocumentPdf);

  // Overview Modal Events
  DOM.overviewCloseBtn.addEventListener('click', closeProductOverviewModal);
  DOM.productOverviewModal.addEventListener('click', (e) => {
    if (e.target === DOM.productOverviewModal) closeProductOverviewModal();
  });

  DOM.overviewSearchInput.addEventListener('input', (e) => {
    state.overviewSearch = e.target.value;
    renderOverviewTable();
  });

  DOM.overviewCategorySelect.addEventListener('change', (e) => {
    state.overviewCategory = e.target.value;
    renderOverviewTable();
  });

  DOM.overviewJainBtn.addEventListener('click', () => {
    state.overviewJainOnly = !state.overviewJainOnly;
    DOM.overviewJainBtn.classList.toggle('active', state.overviewJainOnly);
    renderOverviewTable();
  });

  // Drawer Events
  DOM.drawerCloseBtn.addEventListener('click', closeDrawer);
  DOM.drawerBackdrop.addEventListener('click', closeDrawer);
  DOM.saveDrawerBtn.addEventListener('click', saveDrawerData);
  DOM.resetDrawerBtn.addEventListener('click', () => {
    if (state.selectedProduct) {
      clearProductAICache(state.selectedProduct.name);
      state.activeSpecs = generateDefaultSpecs(state.selectedProduct);
      DOM.modalProductName.textContent = state.selectedProduct.name;
      DOM.modalProductLot.textContent = `LOT: ${state.activeSpecs.lotNumber}`;
      if (DOM.selectedProductNameText) DOM.selectedProductNameText.textContent = state.selectedProduct.name;
      if (DOM.selectedProductLotText) DOM.selectedProductLotText.textContent = `LOT: ${state.activeSpecs.lotNumber}`;
      openDrawer();
      renderCoaDocument();
      renderGuideDocument();
      showToast('Reset specifications to factory standards.', 'info');
    }
  });

  // Global Keyboard Shortcuts
  window.addEventListener('keydown', (e) => {
    // ⌘ K or Ctrl+K focuses main search bar
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      DOM.mainProductSearch.focus();
      DOM.mainProductSearch.select();
    }
    // Escape closes modals/drawer
    if (e.key === 'Escape') {
      if (DOM.editorDrawer.classList.contains('open')) {
        closeDrawer();
      } else if (DOM.coaReportModal.classList.contains('open')) {
        closeCoaModal();
      } else if (DOM.productOverviewModal.classList.contains('open')) {
        closeProductOverviewModal();
      }
    }
    // ⌘ P or Ctrl+P prints document if modal is open
    if ((e.metaKey || e.ctrlKey) && e.key === 'p') {
      if (DOM.coaReportModal.classList.contains('open')) {
        e.preventDefault();
        window.print();
      }
    }
  });
}
