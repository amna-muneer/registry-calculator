// wizard.js - Registry Expense Calculator step-by-step wizard
// Renders into <div id="wizard-root"></div>. No build tools needed - plain JS.
// Bilingual: English / Urdu. Language toggle sits above the wizard; all logic
// below is byte-for-byte the same as the original — only text is now pulled
// through t() / tv() instead of being hardcoded.

(function () {
  const root = document.getElementById('wizard-root');
  if (!root) return;

  // ---------- I18N ----------
  const translations = {
    en: { 
      stepLabel: (i, t) => `STEP ${i} OF ${t}`,
      langToggleLabel: 'Language',
      back: 'Back',
      continue: 'Continue',
      calculate: 'Calculate Expenses',

      selectTransactionType: 'Select Transaction Type',
      txn_sale_title: 'Sale',
      txn_sale_desc: 'Standard buyer-seller property transfer.',
      txn_gift_title: 'Gift',
      txn_gift_desc: 'Heir, Non-Heir, or Tamleek transfer.',
      txn_poa_title: 'Power of Attorney',
      txn_poa_desc: 'Legal Heir or Non-Heir attorney appointment.',

      selectGiftType: 'Select Gift Type',
      gift_heir_title: 'Heir',
      gift_heir_desc: 'Transfer to immediate legal heirs (exempt from withholding taxes).',
      gift_non_heir_title: 'Non-Heir',
      gift_non_heir_desc: 'Gift to other relatives or individuals.',
      gift_tamleek_title: 'Tamleek (Family Agricultural Land Transfer)',
      gift_tamleek_desc: 'Between immediate family for agricultural/rural land (exempt from Registration Fee, Baldia/TMA, and FBR taxes).',

      selectPoaType: 'Select Power of Attorney Type',
      poa_heir_title: 'Legal Heir',
      poa_heir_desc: 'Power of Attorney granted to immediate legal heirs.',
      poa_non_heir_title: 'Non-Heir',
      poa_non_heir_desc: 'Power of Attorney granted to other relatives or individuals.',

      tamleekTitle: 'Confirm Tamleek Eligibility Requirements',
      tamleek_rel_title: 'Relationship Confirmation',
      tamleek_rel_desc: 'I confirm this transfer is between immediate family members (parents, children, or spouses).',
      tamleek_land_title: 'Agricultural/Rural Land Confirmation',
      tamleek_land_desc: 'I confirm this property is agricultural/rural land eligible for Tamleek transfer.',

      propertyDetails: 'Property Details',
      propertyType: 'Property Type',
      plot: 'Plot',
      building: 'Building',
      plotValue: 'Plot Value (Rs.)',
      plotPlaceholder: 'e.g. 5000000',
      buildingValue: 'Building/Construction Value (Rs.)',
      buildingPlaceholder: 'e.g. 500000',
      buildingMapStatus: 'Building Map Status',
      approved: 'Approved',
      notApproved: 'Not Approved',

      filerStatusTitle: 'Filer Status',
      fbrStatus: (role) => `${role} FBR Status`,
      filer: 'Filer',
      nonFiler: 'Non-Filer',

      reviewTitle: 'Review Details',
      reviewTransactionType: 'Transaction Type',
      reviewSubType: 'Sub Type',
      reviewPropertyType: 'Property Type',
      reviewPlotValue: 'Plot Value',
      reviewBuildingValue: 'Building Value',
      reviewMapStatus: 'Map Status',
      statusLabel: (role) => `${role} Status`,

      calculating: 'Calculating your registry expenses…',
      errorMsg: 'Something went wrong calculating your expenses. Please try again.',

      calcComplete: 'Calculation Complete',
      calcCompleteSub: 'Below is the detailed registry expenses invoice.',
      transaction: 'Transaction',
      totalValuation: 'Total Valuation',
      grandTotal: 'Grand Total Expenses',
      exempt: 'Exempt',
      downloadPdf: 'Download PDF',
      share: 'Share',
      startNew: 'Start New Calculation',

      party_sale_a: 'Buyer', party_sale_b: 'Seller',
      party_gift_a: 'Donee', party_gift_b: 'Donor',
      party_poa_a: 'Attorney', party_poa_b: 'Principal',
      party_default_a: 'Party A', party_default_b: 'Party B',

      val_sale: 'Sale', val_gift: 'Gift', val_poa: 'Power of Attorney',
      val_heir: 'Heir', val_non_heir: 'Non-Heir', val_tamleek: 'Tamleek',
      val_plot: 'Plot', val_building: 'Building',
      val_filer: 'Filer', val_non_filer: 'Non-Filer',

      shareSummaryTitle: 'Registry Expense Calculation',
      shareTransactionLine: (txn) => `Transaction: ${txn}`,
      shareValuationLine: (v) => `Total Valuation: Rs. ${v}`,
      shareGrandTotalLine: (v) => `Grand Total Expenses: Rs. ${v}`,
      shareVia: '— via Malik Salman Property advisor',
      copiedMsg: 'Summary copied to clipboard — paste it anywhere to share.',
      copyFailMsg: 'Could not copy automatically. Here is your summary:\n\n',

      pdfLibError: 'PDF library failed to load. Check your internet connection and try again.',
      pdfCompanyName: 'Malik Salman Property advisor',
      pdfInvoiceTitle: 'Registry Expense Invoice',
      pdfTransactionLabel: 'Transaction:',
      pdfTotalValuationLabel: 'Total Valuation:',
      pdfGrandTotalLabel: 'GRAND TOTAL EXPENSES',
      pdfFeeBreakdown: 'Fee Breakdown',
      pdfNote: null
    },
    ur: {
      stepLabel: (i, t) => `مرحلہ ${i} از ${t}`,
      langToggleLabel: 'زبان',
      back: 'پیچھے',
      continue: 'جاری رکھیں',
      calculate: 'اخراجات کا حساب لگائیں',

      selectTransactionType: 'ٹرانزیکشن کی قسم منتخب کریں',
      txn_sale_title: 'فروخت',
      txn_sale_desc: 'خریدار اور بیچنے والے کے درمیان معیاری جائیداد کی منتقلی۔',
      txn_gift_title: 'ہبہ',
      txn_gift_desc: 'وارث، غیر وارث، یا تملیک منتقلی۔',
      txn_poa_title: 'مختار نامہ (پاور آف اٹارنی)',
      txn_poa_desc: 'قانونی وارث یا غیر وارث کے لیے مختار نامہ۔',

      selectGiftType: 'ہبہ کی قسم منتخب کریں',
      gift_heir_title: 'وارث',
      gift_heir_desc: 'براہ راست قانونی وارثوں کو منتقلی (ودہولڈنگ ٹیکس سے مستثنیٰ)۔',
      gift_non_heir_title: 'غیر وارث',
      gift_non_heir_desc: 'دیگر رشتہ داروں یا افراد کو ہبہ۔',
      gift_tamleek_title: 'تملیک (خاندانی زرعی زمین کی منتقلی)',
      gift_tamleek_desc: 'قریبی خاندان کے درمیان زرعی/دیہی زمین کی منتقلی (رجسٹریشن فیس، بلدیہ/ٹی ایم اے، اور ایف بی آر ٹیکسز سے مستثنیٰ)۔',

      selectPoaType: 'مختار نامہ کی قسم منتخب کریں',
      poa_heir_title: 'قانونی وارث',
      poa_heir_desc: 'قریبی قانونی وارثوں کو دیا گیا مختار نامہ۔',
      poa_non_heir_title: 'غیر وارث',
      poa_non_heir_desc: 'دیگر رشتہ داروں یا افراد کو دیا گیا مختار نامہ۔',

      tamleekTitle: 'تملیک اہلیت کی شرائط کی تصدیق کریں',
      tamleek_rel_title: 'رشتے کی تصدیق',
      tamleek_rel_desc: 'میں تصدیق کرتا/کرتی ہوں کہ یہ منتقلی قریبی خاندان کے افراد (والدین، اولاد، یا میاں بیوی) کے درمیان ہے۔',
      tamleek_land_title: 'زرعی/دیہی زمین کی تصدیق',
      tamleek_land_desc: 'میں تصدیق کرتا/کرتی ہوں کہ یہ جائیداد زرعی/دیہی زمین ہے جو تملیک منتقلی کے لیے اہل ہے۔',

      propertyDetails: 'جائیداد کی تفصیلات',
      propertyType: 'جائیداد کی قسم',
      plot: 'پلاٹ',
      building: 'عمارت',
      plotValue: 'پلاٹ کی مالیت (روپے)',
      plotPlaceholder: 'مثال کے طور پر 5000000',
      buildingValue: 'عمارت/تعمیراتی مالیت (روپے)',
      buildingPlaceholder: 'مثال کے طور پر 500000',
      buildingMapStatus: 'عمارت کے نقشے کی صورتحال',
      approved: 'منظور شدہ',
      notApproved: 'غیر منظور شدہ',

      filerStatusTitle: 'فائلر کی حیثیت',
      fbrStatus: (role) => `${role} کی ایف بی آر حیثیت`,
      filer: 'فائلر',
      nonFiler: 'نان فائلر',

      reviewTitle: 'تفصیلات کا جائزہ',
      reviewTransactionType: 'ٹرانزیکشن کی قسم',
      reviewSubType: 'ذیلی قسم',
      reviewPropertyType: 'جائیداد کی قسم',
      reviewPlotValue: 'پلاٹ کی مالیت',
      reviewBuildingValue: 'عمارت کی مالیت',
      reviewMapStatus: 'نقشے کی صورتحال',
      statusLabel: (role) => `${role} کی حیثیت`,

      calculating: 'آپ کے رجسٹری اخراجات کا حساب لگایا جا رہا ہے…',
      errorMsg: 'اخراجات کا حساب لگاتے وقت کچھ غلط ہو گیا۔ براہ کرم دوبارہ کوشش کریں۔',

      calcComplete: 'حساب مکمل ہو گیا',
      calcCompleteSub: 'ذیل میں تفصیلی رجسٹری اخراجات کا انوائس ہے۔',
      transaction: 'ٹرانزیکشن',
      totalValuation: 'کل مالیت',
      grandTotal: 'کل اخراجات',
      exempt: 'مستثنیٰ',
      downloadPdf: 'پی ڈی ایف ڈاؤن لوڈ کریں',
      share: 'شیئر کریں',
      startNew: 'نیا حساب شروع کریں',

      party_sale_a: 'خریدار', party_sale_b: 'بیچنے والا',
      party_gift_a: 'ہبہ لینے والا', party_gift_b: 'ہبہ دینے والا',
      party_poa_a: 'مختار', party_poa_b: 'موکل',
      party_default_a: 'فریق اول', party_default_b: 'فریق دوم',

      val_sale: 'فروخت', val_gift: 'ہبہ', val_poa: 'مختار نامہ',
      val_heir: 'وارث', val_non_heir: 'غیر وارث', val_tamleek: 'تملیک',
      val_plot: 'پلاٹ', val_building: 'عمارت',
      val_filer: 'فائلر', val_non_filer: 'نان فائلر',

      shareSummaryTitle: 'رجسٹری اخراجات کا حساب',
      shareTransactionLine: (txn) => `ٹرانزیکشن: ${txn}`,
      shareValuationLine: (v) => `کل مالیت: روپے ${v}`,
      shareGrandTotalLine: (v) => `کل اخراجات: روپے ${v}`,
      shareVia: '— حفیظ پراپرٹی ایڈوائزر کے ذریعے',
      copiedMsg: 'خلاصہ کلپ بورڈ میں کاپی ہو گیا — اسے کہیں بھی پیسٹ کر کے شیئر کریں۔',
      copyFailMsg: 'خودکار کاپی نہیں ہو سکی۔ آپ کا خلاصہ یہ ہے:\n\n',

      // The PDF is generated by jsPDF using a Latin font (helvetica), which
      // cannot render Urdu/Arabic script glyphs correctly. To avoid producing
      // a broken/garbled PDF, the invoice PDF itself stays in English even
      // when the wizard UI is in Urdu, and we add a small note explaining why.
      pdfLibError: 'پی ڈی ایف لائبریری لوڈ نہ ہو سکی۔ اپنا انٹرنیٹ کنکشن چیک کریں اور دوبارہ کوشش کریں۔',
      pdfCompanyName: 'Malik Salman Property advisor',
      pdfInvoiceTitle: 'Registry Expense Invoice',
      pdfTransactionLabel: 'Transaction:',
      pdfTotalValuationLabel: 'Total Valuation:',
      pdfGrandTotalLabel: 'GRAND TOTAL EXPENSES',
      pdfFeeBreakdown: 'Fee Breakdown',
      pdfNote: '(PDF generated in English — Urdu script is not supported by the PDF font)'
    }
  };

  function t(key, ...args) {
    const entry = translations[state.lang][key];
    if (typeof entry === 'function') return entry(...args);
    return entry !== undefined ? entry : translations.en[key];
  }

  // Translates a raw state/result value (e.g. 'non_heir', 'filer') using the
  // val_ / party_ maps above. Falls back to the original English
  // capitalize+replace behavior if no translation exists for that value.
  function tv(prefix, raw) {
    if (!raw) return raw;
    const key = prefix + raw;
    const entry = translations[state.lang][key];
    if (entry !== undefined) return entry;
    return capitalize(String(raw).replace('_', ' '));
  }

  // ---------- STATE ----------
  const state = {
    lang: 'en',                // 'en' | 'ur'
    transaction_type: null,   // 'sale' | 'gift' | 'poa'
    sub_type: null,           // 'heir' | 'non_heir' | 'tamleek' (gift/poa only)
    tamleek_confirmed: false,
    property_type: null,      // 'plot' | 'building'
    plot_value: '',
    building_value: '',
    building_map_approved: true,
    payer_a_status: 'filer',  // buyer/donee/attorney
    payer_b_status: 'filer',  // seller/donor/principal
    step: 0
  };

  // ---------- STEP FLOW DEFINITION ----------
  // Returns the ordered list of step ids for the current selections.
  function getSteps() {
    const steps = ['transaction_type'];
    if (state.transaction_type === 'gift' || state.transaction_type === 'poa') {
      steps.push('sub_type');
    }
    if (state.transaction_type === 'gift' && state.sub_type === 'tamleek') {
      steps.push('tamleek_eligibility');
      steps.push('review');
      return steps; // Tamleek skips property + party status entirely (flat exempt fees)
    }
    steps.push('property');
    steps.push('parties');
    steps.push('review');
    return steps;
  }

  function currentStepId() {
    return getSteps()[state.step];
  }

  function totalSteps() {
    return getSteps().length;
  }

  // ---------- LABELS ----------
  function labels() {
    if (state.transaction_type === 'sale') return { a: t('party_sale_a'), b: t('party_sale_b') };
    if (state.transaction_type === 'gift') return { a: t('party_gift_a'), b: t('party_gift_b') };
    if (state.transaction_type === 'poa') return { a: t('party_poa_a'), b: t('party_poa_b') };
    return { a: t('party_default_a'), b: t('party_default_b') };
  }

  // ---------- RENDER ----------
  function render() {
    const stepId = currentStepId();
    const idx = state.step + 1;
    const total = totalSteps();

    root.setAttribute('dir', state.lang === 'ur' ? 'rtl' : 'ltr');
    root.style.fontFamily = state.lang === 'ur'
      ? "'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', sans-serif"
      : '';

    root.innerHTML = `
      <div class="wiz-lang-toggle" role="group" aria-label="${t('langToggleLabel')}">
        <button type="button" data-lang="en" class="${state.lang === 'en' ? 'active' : ''}">EN</button>
        <button type="button" data-lang="ur" class="${state.lang === 'ur' ? 'active' : ''}">اردو</button>
      </div>
      <div class="wiz-progress-label">${t('stepLabel', idx, total)}</div>
      <div class="wiz-progress-bar"><div class="wiz-progress-fill" style="width:${(idx / total) * 100}%"></div></div>
      <div id="wiz-step-content"></div>
    `;

    root.querySelectorAll('.wiz-lang-toggle [data-lang]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.lang !== btn.dataset.lang) {
          state.lang = btn.dataset.lang;
          render();
        }
      });
    });

    const content = document.getElementById('wiz-step-content');

    if (stepId === 'transaction_type') renderTransactionType(content);
    else if (stepId === 'sub_type') renderSubType(content);
    else if (stepId === 'tamleek_eligibility') renderTamleekEligibility(content);
    else if (stepId === 'property') renderProperty(content);
    else if (stepId === 'parties') renderParties(content);
    else if (stepId === 'review') renderReview(content);
  }

  function goNext() {
    if (state.step < totalSteps() - 1) {
      state.step++;
      render();
      window.scrollTo({ top: root.offsetTop - 20, behavior: 'smooth' });
    } else {
      submitCalculation();
    }
  }

  function goBack() {
    if (state.step > 0) {
      state.step--;
      render();
    }
  }

  function navButtons(container, { nextLabel = null, nextDisabled = false } = {}) {
    const nav = document.createElement('div');
    nav.className = 'wiz-nav';
    nav.innerHTML = `
      <button class="btn-secondary" id="wiz-back" ${state.step === 0 ? 'style="visibility:hidden"' : ''}>${t('back')}</button>
      <button class="btn-primary" id="wiz-next" ${nextDisabled ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''}>${nextLabel || t('continue')}</button>
    `;
    container.appendChild(nav);
    document.getElementById('wiz-back').addEventListener('click', goBack);
    document.getElementById('wiz-next').addEventListener('click', goNext);
  }

  // ---------- STEP: Transaction Type ----------
  function renderTransactionType(container) {
    const options = [
      { id: 'sale', title: t('txn_sale_title'), desc: t('txn_sale_desc') },
      { id: 'gift', title: t('txn_gift_title'), desc: t('txn_gift_desc') },
      { id: 'poa', title: t('txn_poa_title'), desc: t('txn_poa_desc') }
    ];
    container.innerHTML = `<h2 class="wiz-title">${t('selectTransactionType')}</h2>` +
      options.map(o => `
        <div class="wiz-option ${state.transaction_type === o.id ? 'selected' : ''}" data-id="${o.id}">
          <div class="wiz-option-text"><h4>${o.title}</h4><p>${o.desc}</p></div>
          <div class="wiz-radio"></div>
        </div>
      `).join('');

    container.querySelectorAll('.wiz-option').forEach(el => {
      el.addEventListener('click', () => {
        state.transaction_type = el.dataset.id;
        state.sub_type = null;
        state.step = 0;
        goNext();
      });
    });
  }

  // ---------- STEP: Sub Type (Gift / PoA) ----------
  function renderSubType(container) {
    let options, title;
    if (state.transaction_type === 'gift') {
      title = t('selectGiftType');
      options = [
        { id: 'heir', title: t('gift_heir_title'), desc: t('gift_heir_desc') },
        { id: 'non_heir', title: t('gift_non_heir_title'), desc: t('gift_non_heir_desc') },
        { id: 'tamleek', title: t('gift_tamleek_title'), desc: t('gift_tamleek_desc') }
      ];
    } else {
      title = t('selectPoaType');
      options = [
        { id: 'heir', title: t('poa_heir_title'), desc: t('poa_heir_desc') },
        { id: 'non_heir', title: t('poa_non_heir_title'), desc: t('poa_non_heir_desc') }
      ];
    }

    container.innerHTML = `<h2 class="wiz-title">${title}</h2>` +
      options.map(o => `
        <div class="wiz-option ${state.sub_type === o.id ? 'selected' : ''}" data-id="${o.id}">
          <div class="wiz-option-text"><h4>${o.title}</h4><p>${o.desc}</p></div>
          <div class="wiz-radio"></div>
        </div>
      `).join('');

    const nav = document.createElement('div');
    navButtons(container, { nextDisabled: !state.sub_type });

    container.querySelectorAll('.wiz-option').forEach(el => {
      el.addEventListener('click', () => {
        state.sub_type = el.dataset.id;
        render();
      });
    });
  }

  // ---------- STEP: Tamleek Eligibility ----------
  function renderTamleekEligibility(container) {
    container.innerHTML = `<h2 class="wiz-title">${t('tamleekTitle')}</h2>`;

    const items = [
      { key: 'rel', title: t('tamleek_rel_title'), desc: t('tamleek_rel_desc') },
      { key: 'land', title: t('tamleek_land_title'), desc: t('tamleek_land_desc') }
    ];

    items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'wiz-checkbox-option' + (state[item.key + '_checked'] ? ' checked' : '');
      div.innerHTML = `<div class="box">${state[item.key + '_checked'] ? '✓' : ''}</div>
        <div><h4 style="font-size:15px;margin-bottom:4px;">${item.title}</h4><p style="font-size:13px;color:var(--ink-soft);">${item.desc}</p></div>`;
      div.addEventListener('click', () => {
        state[item.key + '_checked'] = !state[item.key + '_checked'];
        state.tamleek_confirmed = !!(state.rel_checked && state.land_checked);
        render();
      });
      container.appendChild(div);
    });

    navButtons(container, { nextDisabled: !state.tamleek_confirmed });
  }

  // ---------- STEP: Property Details ----------
  function renderProperty(container) {
    container.innerHTML = `<h2 class="wiz-title">${t('propertyDetails')}</h2>`;

    const typeField = document.createElement('div');
    typeField.className = 'wiz-field';
    typeField.innerHTML = `<label>${t('propertyType')}</label>
      <div class="wiz-toggle-row">
        <button data-type="plot" class="${state.property_type === 'plot' ? 'active' : ''}">${t('plot')}</button>
        <button data-type="building" class="${state.property_type === 'building' ? 'active' : ''}">${t('building')}</button>
      </div>`;
    container.appendChild(typeField);

    const plotField = document.createElement('div');
    plotField.className = 'wiz-field';
    plotField.innerHTML = `<label>${t('plotValue')}</label>
      <input type="number" id="plot_value" min="0" value="${state.plot_value}" placeholder="${t('plotPlaceholder')}">`;
    container.appendChild(plotField);

    if (state.property_type === 'building') {
      const bField = document.createElement('div');
      bField.className = 'wiz-field';
      bField.innerHTML = `<label>${t('buildingValue')}</label>
        <input type="number" id="building_value" min="0" value="${state.building_value}" placeholder="${t('buildingPlaceholder')}">`;
      container.appendChild(bField);

      const mapField = document.createElement('div');
      mapField.className = 'wiz-field';
      mapField.innerHTML = `<label>${t('buildingMapStatus')}</label>
        <div class="wiz-toggle-row">
          <button data-map="approved" class="${state.building_map_approved ? 'active' : ''}">${t('approved')}</button>
          <button data-map="not_approved" class="${!state.building_map_approved ? 'active' : ''}">${t('notApproved')}</button>
        </div>`;
      container.appendChild(mapField);
    }

    navButtons(container, { nextDisabled: !state.property_type || !state.plot_value });

    container.querySelectorAll('[data-type]').forEach(btn =>
      btn.addEventListener('click', () => { state.property_type = btn.dataset.type; render(); })
    );
    const plotInput = document.getElementById('plot_value');
    if (plotInput) plotInput.addEventListener('input', e => { state.plot_value = e.target.value; document.getElementById('wiz-next').disabled = !state.property_type || !state.plot_value; });
    const bInput = document.getElementById('building_value');
    if (bInput) bInput.addEventListener('input', e => { state.building_value = e.target.value; });
    container.querySelectorAll('[data-map]').forEach(btn =>
      btn.addEventListener('click', () => { state.building_map_approved = btn.dataset.map === 'approved'; render(); })
    );
  }

  // ---------- STEP: Party FBR Status ----------
  function renderParties(container) {
    const L = labels();
    container.innerHTML = `<h2 class="wiz-title">${t('filerStatusTitle')}</h2>`;

    const aField = document.createElement('div');
    aField.className = 'wiz-field';
    aField.innerHTML = `<label>${t('fbrStatus', L.a)}</label>
      <div class="wiz-toggle-row">
        <button data-role="a" data-status="filer" class="${state.payer_a_status === 'filer' ? 'active' : ''}">${t('filer')}</button>
        <button data-role="a" data-status="non_filer" class="${state.payer_a_status === 'non_filer' ? 'active' : ''}">${t('nonFiler')}</button>
      </div>`;
    container.appendChild(aField);

    const bField = document.createElement('div');
    bField.className = 'wiz-field';
    bField.innerHTML = `<label>${t('fbrStatus', L.b)}</label>
      <div class="wiz-toggle-row">
        <button data-role="b" data-status="filer" class="${state.payer_b_status === 'filer' ? 'active' : ''}">${t('filer')}</button>
        <button data-role="b" data-status="non_filer" class="${state.payer_b_status === 'non_filer' ? 'active' : ''}">${t('nonFiler')}</button>
      </div>`;
    container.appendChild(bField);

    navButtons(container);

    container.querySelectorAll('[data-role]').forEach(btn =>
      btn.addEventListener('click', () => {
        if (btn.dataset.role === 'a') state.payer_a_status = btn.dataset.status;
        else state.payer_b_status = btn.dataset.status;
        render();
      })
    );
  }

  // ---------- STEP: Review ----------
  function renderReview(container) {
    const L = labels();
    container.innerHTML = `<h2 class="wiz-title">${t('reviewTitle')}</h2>`;

    const rows = [
      [t('reviewTransactionType'), tv('val_', state.transaction_type)],
      state.sub_type ? [t('reviewSubType'), tv('val_', state.sub_type)] : null,
      state.property_type ? [t('reviewPropertyType'), tv('val_', state.property_type)] : null,
      state.plot_value ? [t('reviewPlotValue'), 'Rs. ' + Number(state.plot_value).toLocaleString()] : null,
      state.building_value ? [t('reviewBuildingValue'), 'Rs. ' + Number(state.building_value).toLocaleString()] : null,
      state.property_type === 'building' ? [t('reviewMapStatus'), state.building_map_approved ? t('approved') : t('notApproved')] : null,
      state.transaction_type !== 'gift' || state.sub_type !== 'tamleek' ? [t('statusLabel', L.a), tv('val_', state.payer_a_status)] : null,
      state.transaction_type !== 'gift' || state.sub_type !== 'tamleek' ? [t('statusLabel', L.b), tv('val_', state.payer_b_status)] : null
    ].filter(Boolean);

    rows.forEach(([label, value]) => {
      const row = document.createElement('div');
      row.className = 'wiz-review-row';
      row.innerHTML = `<span class="label">${label}</span><span class="value">${value}</span>`;
      container.appendChild(row);
    });

    navButtons(container, { nextLabel: t('calculate') });
  }

  // ---------- SUBMIT ----------
  async function submitCalculation() {
    root.innerHTML = `<div class="wiz-loading">${t('calculating')}</div>`;

    const payload = {
      transaction_type: state.transaction_type,
      sub_type: state.sub_type,
      property_type: state.sub_type === 'tamleek' ? 'land' : state.property_type,
      plot_value: Number(state.plot_value) || 0,
      building_value: Number(state.building_value) || 0,
      building_map_approved: state.building_map_approved,
      payer_a_status: state.payer_a_status,
      payer_b_status: state.payer_b_status
    };

    try {
      const res = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Server error');
      const result = await res.json();
      renderResult(result);
    } catch (err) {
      root.innerHTML = `<div class="wiz-error">${t('errorMsg')}</div>`;
      console.error(err);
    }
  }

  function renderResult(result) {
    const subTypeText = result.sub_type ? ' (' + tv('val_', result.sub_type) + ')' : '';
    root.innerHTML = `
      <h2 class="wiz-title" style="text-align:center;">${t('calcComplete')}</h2>
      <p style="text-align:center;color:var(--ink-soft);margin-bottom:24px;">${t('calcCompleteSub')}</p>
      <div class="invoice-card">
        <div class="invoice-header">
          <div><div class="label">${t('transaction')}</div><div class="value">${tv('val_', result.transaction_type)}${subTypeText}</div></div>
          <div><div class="label">${t('totalValuation')}</div><div class="value mono">Rs. ${Number(result.total_valuation).toLocaleString()}</div></div>
        </div>
        <div class="invoice-total">
          <div class="label">${t('grandTotal')}</div>
          <div class="amount mono">Rs. ${Number(result.grand_total).toLocaleString()}</div>
        </div>
        <div class="invoice-rows">
          ${result.line_items.map(li => `
            <div class="invoice-row">
              <span>${li.fee_name} <small style="color:var(--ink-soft);">(${li.payer_role})</small></span>
              <span class="amount mono">${li.exempt ? t('exempt') : 'Rs. ' + li.amount.toLocaleString()}</span>
            </div>
          `).join('')}
        </div>
      </div>
      <div style="text-align:center;margin-top:30px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
        <button class="btn-primary" id="wiz-download">${t('downloadPdf')}</button>
        <button class="btn-secondary" id="wiz-share">${t('share')}</button>
        <button class="btn-secondary" id="wiz-restart">${t('startNew')}</button>
      </div>
    `;

    document.getElementById('wiz-download').addEventListener('click', () => downloadPdf(result));
    document.getElementById('wiz-share').addEventListener('click', () => shareResult(result));

    document.getElementById('wiz-restart').addEventListener('click', () => {
      Object.assign(state, {
        transaction_type: null, sub_type: null, tamleek_confirmed: false,
        property_type: null, plot_value: '', building_value: '',
        building_map_approved: true, payer_a_status: 'filer', payer_b_status: 'filer', step: 0
      });
      render();
    });
  }

  function capitalize(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
  }

  // ---------- PDF DOWNLOAD ----------
  // NOTE: jsPDF's built-in fonts (helvetica) only support Latin script, so the
  // invoice PDF is always generated in English regardless of the selected UI
  // language — rendering Urdu here would produce garbled/missing glyphs. If
  // you need a genuinely Urdu PDF, a Unicode Nastaliq font would need to be
  // embedded into jsPDF (addFont), which is a separate piece of work.
  function downloadPdf(result) {
    if (typeof window.jspdf === 'undefined') {
      alert(t('pdfLibError'));
      return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    // Header
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(translations.en.pdfCompanyName, 14, y);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(translations.en.pdfInvoiceTitle, 14, y + 6);
    doc.text(new Date().toLocaleDateString(), pageWidth - 14, y, { align: 'right' });
    y += 16;
    doc.setDrawColor(200);
    doc.line(14, y, pageWidth - 14, y);
    y += 10;

    // Transaction summary
    const subTypeText = result.sub_type ? ' (' + capitalize(result.sub_type.replace('_', ' ')) + ')' : '';
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(translations.en.pdfTransactionLabel, 14, y);
    doc.setFont('helvetica', 'normal');
    doc.text(`${capitalize(result.transaction_type)}${subTypeText}`, 55, y);
    y += 7;
    doc.setFont('helvetica', 'bold');
    doc.text(translations.en.pdfTotalValuationLabel, 14, y);
    doc.setFont('helvetica', 'normal');
    doc.text('Rs. ' + Number(result.total_valuation).toLocaleString(), 55, y);
    y += 12;

    // Grand total box
    doc.setFillColor(240, 235, 221);
    doc.rect(14, y, pageWidth - 28, 18, 'F');
    doc.setFontSize(10);
    doc.text(translations.en.pdfGrandTotalLabel, 20, y + 7);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Rs. ' + Number(result.grand_total).toLocaleString(), 20, y + 14);
    y += 28;

    // Line items
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(translations.en.pdfFeeBreakdown, 14, y);
    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);

    result.line_items.forEach(li => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.text(`${li.fee_name} (${li.payer_role})`, 14, y);
      const amountText = li.exempt ? 'Exempt' : 'Rs. ' + li.amount.toLocaleString();
      doc.text(amountText, pageWidth - 14, y, { align: 'right' });
      doc.setDrawColor(230);
      doc.line(14, y + 2, pageWidth - 14, y + 2);
      y += 9;
    });

    if (state.lang === 'ur') {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.text(translations.ur.pdfNote, 14, y + 8);
    }

    doc.save(`registry-invoice-${Date.now()}.pdf`);
  }

  // ---------- SHARE ----------
  function shareResult(result) {
    const subTypeText = result.sub_type ? ' (' + tv('val_', result.sub_type) + ')' : '';
    const summary = `${t('shareSummaryTitle')}\n` +
      `${t('shareTransactionLine', tv('val_', result.transaction_type) + subTypeText)}\n` +
      `${t('shareValuationLine', Number(result.total_valuation).toLocaleString())}\n` +
      `${t('shareGrandTotalLine', Number(result.grand_total).toLocaleString())}\n` +
      `${t('shareVia')}`;

    if (navigator.share) {
      navigator.share({ title: t('shareSummaryTitle'), text: summary }).catch(() => {});
    } else {
      navigator.clipboard.writeText(summary).then(() => {
        alert(t('copiedMsg'));
      }).catch(() => {
        alert(t('copyFailMsg') + summary);
      });
    }
  }

  // ---------- INIT ----------
  render();
})();
