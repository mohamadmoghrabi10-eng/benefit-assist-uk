const dialog = document.querySelector("#wizard");
const form = document.querySelector("#service-form");
const panels = [...document.querySelectorAll(".form-step")];
const stepItems = [...document.querySelectorAll(".wizard-steps li")];
const errorBox = document.querySelector(".form-error");
const nextButton = document.querySelector("#next-step");
const prevButton = document.querySelector("#prev-step");
let currentStep = 1;

const services = {
  pip: { name: "مساعدة نموذج PIP", price: 49 },
  wca: { name: "مساعدة استبيان WCA50", price: 59 },
  homeless: { name: "طلب مساعدة بسبب التشرد", price: 39 },
  phone: { name: "استشارة عبر الهاتف — 30 دقيقة", price: 35 },
  written: { name: "استشارة مكتوبة", price: 29 },
  review: { name: "مراجعة وتدقيق النموذج", price: 45 },
  translation: { name: "ترجمة المستندات — سعر مبدئي", price: 25 }
};

const field = (name, label, type = "textarea", hint = "") => `
  <label class="field ${type === "textarea" ? "full" : ""}">
    <span>${label}</span>
    ${type === "select"
      ? `<select name="${name}"><option value="">اختر...</option><option>نعم</option><option>لا</option><option>أحياناً / يختلف</option></select>`
      : type === "textarea"
        ? `<textarea name="${name}" rows="4"></textarea>`
        : `<input name="${name}" type="${type}">`}
    ${hint ? `<small>${hint}</small>` : ""}
  </label>`;

const section = (title, content, open = false) =>
  `<details class="question-section" ${open ? "open" : ""}><summary>${title}</summary><div class="question-body">${content}</div></details>`;

function pipFields() {
  const activities = [
    ["pip_food", "تحضير الطعام", "هل تستطيع تحضير وجبة بسيطة بأمان، وبجودة مقبولة، كلما احتجت وخلال وقت معقول؟ اذكر المساعدة أو الإشراف أو الأدوات."],
    ["pip_eating", "الأكل والشرب", "اشرح أي صعوبة في تقطيع الطعام أو تناوله أو تذكّر الأكل أو الحاجة للتغذية العلاجية."],
    ["pip_treatment", "العلاج ومراقبة الحالة", "ما الأدوية والعلاجات التي تديرها؟ كم تستغرق؟ هل تحتاج تذكيراً أو مساعدة؟"],
    ["pip_washing", "الغسل والاستحمام", "اشرح الدخول والخروج، غسل الجسم، الأمان، الألم، التعب أو الحاجة للمساعدة."],
    ["pip_toilet", "استخدام المرحاض", "اشرح الوصول للمرحاض، خلع الملابس، النظافة أو التعامل مع السلس."],
    ["pip_dressing", "ارتداء وخلع الملابس", "اشرح صعوبة اختيار الملابس أو ارتدائها، الأزرار والجوارب والأحذية."],
    ["pip_talking", "التواصل بالكلام", "هل تستطيع التعبير والفهم شفهياً؟ اذكر الأجهزة أو دعم شخص آخر."],
    ["pip_reading", "القراءة وفهم المعلومات", "اشرح صعوبة قراءة وفهم الكلمات أو الرموز أو الإشارات."],
    ["pip_social", "التعامل مع الآخرين", "هل يسبب التواصل ضيقاً شديداً أو خطراً؟ هل تحتاج دعماً اجتماعياً؟"],
    ["pip_money", "اتخاذ قرارات مالية", "اشرح صعوبة فهم الأسعار أو الفواتير أو الميزانية."],
    ["pip_routes", "تخطيط واتباع الرحلات", "اشرح القلق، الارتباك، الحاجة لمرافق أو صعوبة الطرق غير المألوفة."],
    ["pip_moving", "الحركة والتنقل", "كم متراً تستطيع الوقوف والتحرك؟ كيف؟ ماذا يحدث أثناء وبعد ذلك؟"]
  ];
  return [
    section("حالتك الصحية والعلاج",
      field("pip_conditions", "اذكر الحالات الصحية أو الإعاقات وتاريخ بدايتها *") +
      field("pip_medication", "الأدوية والجرعات والآثار الجانبية") +
      field("pip_professionals", "الأطباء أو المختصون الذين يعرفون حالتك") +
      field("pip_aids", "الأجهزة أو التعديلات أو المساعدة التي تستخدمها"), true),
    ...activities.map(([name, title, hint]) => section(title,
      field(name + "_difficulty", "هل تواجه صعوبة؟", "select") +
      field(name + "_details", "اشرح ما يحدث في يوم عادي ويوم سيئ", "textarea", hint) +
      field(name + "_frequency", "كم يوماً في الأسبوع يحدث ذلك؟ وما المدة؟"))),
    section("الأيام المتغيرة والمعلومات الإضافية",
      field("pip_variation", "كيف تختلف حالتك بين الأيام؟ اذكر عدد الأيام الجيدة والسيئة") +
      field("pip_extra", "أي شيء آخر تريد أن يعرفه المراجع"))
  ].join("");
}

function wcaFields() {
  const activities = [
    ["wca_moving", "التحرك واستخدام الدرج", "المسافة، الكرسي المتحرك، التوقف، الألم أو التعب"],
    ["wca_standing", "الجلوس والوقوف", "كم تبقى جالساً أو واقفاً قبل أن تحتاج لتغيير الوضع؟"],
    ["wca_reaching", "الوصول ورفع الذراعين", "الوصول لجيب علوي أو رفع الذراع فوق الرأس"],
    ["wca_lifting", "رفع وتحريك الأشياء", "عبوة كرتونية أو لتر سائل أو جسم خفيف كبير"],
    ["wca_hands", "استخدام اليدين", "الأزرار، القلم، لوحة المفاتيح أو التقاط قطعة نقد"],
    ["wca_communication", "التواصل مع الآخرين", "التحدث والكتابة والطباعة وأي وسيلة بديلة"],
    ["wca_navigation", "التنقل بأمان", "الرؤية والسمع وعبور الطريق وتجنب المخاطر"],
    ["wca_control", "التحكم بالأمعاء أو المثانة", "التسرب، تكراره والحاجة لتبديل الملابس"],
    ["wca_consciousness", "البقاء واعياً", "الإغماء أو النوبات أو فقدان الوعي"],
    ["wca_learning", "تعلّم المهام", "تعلم استخدام منبّه أو غسالة مثلاً"],
    ["wca_hazards", "إدراك المخاطر", "الحاجة لإشراف لتجنب الحوادث"],
    ["wca_tasks", "بدء وإنهاء المهام", "التخطيط والتركيز وإكمال الروتين اليومي"],
    ["wca_change", "التعامل مع التغيير", "التغييرات المخطط لها أو المفاجئة"],
    ["wca_goingout", "الخروج من المنزل", "الذهاب لمكان مألوف أو غير مألوف دون شخص آخر"],
    ["wca_social", "التعامل الاجتماعي", "الضيق، الخوف أو صعوبة التعامل مع أشخاص"],
    ["wca_behaviour", "السلوك مع الآخرين", "أي سلوك غير مقصود قد يزعج أو يؤذي الآخرين"],
    ["wca_food", "الأكل والشرب", "الحاجة لمساعدة جسدية أو تذكير بسبب حالتك"]
  ];
  return [
    section("عن حالتك", field("wca_conditions", "الحالات الصحية أو الإعاقات وتاريخ بدايتها *") +
      field("wca_treatment", "الأدوية والعلاج والآثار الجانبية") +
      field("wca_hospital", "أي علاج في المستشفى أو موعد منتظر") +
      field("wca_professionals", "المختصون الذين يمكنهم تقديم معلومات"), true),
    ...activities.map(([name, title, hint]) => section(title,
      field(name + "_answer", "هل تستطيع القيام بهذا النشاط؟", "select") +
      field(name + "_details", "اشرح بالتفصيل مع مثال حديث", "textarea", hint))),
    section("مخاطر العمل ومعلومات إضافية",
      field("wca_risk", "هل يمكن أن يعرّضك العمل أو نشاط مرتبط به لخطر كبير؟ اشرح") +
      field("wca_extra", "أي معلومات أخرى عن قدرتك على العمل"))
  ].join("");
}

function homelessFields() {
  return [
    section("وضع السكن الحالي",
      field("home_status", "أين تقيم الآن؟ *") +
      field("home_loss_date", "متى فقدت السكن أو متى يجب أن تغادر؟", "date") +
      field("home_reason", "لماذا فقدت السكن أو ستفقده؟") +
      field("home_notice", "هل لديك إشعار إخلاء أو رسالة من المالك؟", "select") +
      field("home_safe", "هل من الآمن أن تبقى في السكن الحالي؟", "select"), true),
    section("الأشخاص الذين سيعيشون معك",
      field("home_household", "اكتب اسم وعمر وصلة كل شخص ضمن أسرتك") +
      field("home_children", "تفاصيل الأطفال، المدرسة وأي ترتيبات رعاية") +
      field("home_pregnancy", "هل توجد حالة حمل؟ اذكر موعد الولادة المتوقع إن وجد")),
    section("الصحة والأمان",
      field("home_health", "أي حالات صحية أو إعاقات تؤثر على احتياجات السكن") +
      field("home_abuse", "هل يوجد عنف منزلي أو تهديد أو استغلال؟", "select") +
      field("home_risk", "اشرح أي خطر فوري أو سبب يجعل السكن غير مناسب")),
    section("السكن السابق والاتصال المحلي",
      field("home_history", "عناوين السكن خلال آخر 5 سنوات والتواريخ") +
      field("home_local", "علاقتك بالمنطقة: سكن، عمل، عائلة أو سبب آخر") +
      field("home_prev_help", "هل طلبت مساعدة تشرد من مجلس آخر؟ اذكر التفاصيل")),
    section("الدخل والمستندات",
      field("home_income", "الدخل، المزايا التي تستلمها، والمدخرات") +
      field("home_documents", "ما المستندات المتوفرة؟ هوية، إثبات دخل، إشعار إخلاء، تقارير طبية...") +
      field("home_extra", "أي شيء آخر تريد أن يعرفه موظف السكن"))
  ].join("");
}

function consultationFields(type) {
  if (type === "phone") {
    return [
      section("موضوع الاستشارة",
        field("consult_topic", "ما الموضوع أو النموذج الذي تريد مناقشته؟ *") +
        field("consult_questions", "اكتب أهم الأسئلة التي تريد الإجابة عنها") +
        field("consult_deadline", "هل لديك موعد نهائي قريب؟", "date"), true),
      section("موعد الاتصال",
        field("consult_date", "التاريخ المفضل", "date") +
        field("consult_time", "الوقت المفضل") +
        field("consult_alternative", "موعد بديل") +
        field("consult_access", "هل تحتاج مترجماً أو ترتيبات وصول خاصة؟")),
      section("معلومات تساعد المستشار",
        field("consult_background", "لخّص وضعك والمراسلات التي استلمتها") +
        field("consult_documents", "اذكر المستندات التي قد تحتاج لمراجعتها قبل المكالمة"))
    ].join("");
  }
  return [
    section("طلب الاستشارة المكتوبة",
      field("written_topic", "ما الموضوع أو النموذج الذي تسأل عنه؟ *") +
      field("written_questions", "اكتب أسئلتك بوضوح *") +
      field("written_background", "اذكر الوقائع والتواريخ المهمة") +
      field("written_deadline", "الموعد النهائي إن وجد", "date"), true),
    section("شكل الرد",
      field("written_language", "لغة الرد المطلوبة") +
      field("written_documents", "المستندات أو الرسائل المرتبطة بالسؤال"))
  ].join("");
}

function reviewFields() {
  return [
    section("النموذج المطلوب مراجعته",
      field("review_form", "اسم النموذج وإصداره إن كان معروفاً *") +
      field("review_deadline", "موعد التقديم النهائي", "date") +
      field("review_stage", "هل النموذج مكتمل أم ما زال مسودة؟") +
      field("review_focus", "ما الجوانب التي تريد التركيز عليها؟"), true),
    section("نطاق التدقيق",
      field("review_consistency", "هل توجد قرارات أو نماذج سابقة يجب مقارنتها؟") +
      field("review_evidence", "ما الأدلة أو المستندات المرفقة؟") +
      field("review_notes", "أي ملاحظات للمراجع")),
    section("إقرار مهم",
      field("review_accuracy", "أؤكد أن دوري النهائي هو مراجعة صحة الوقائع والموافقة على أي تعديل قبل تقديم النموذج.", "select"))
  ].join("");
}

function translationFields() {
  return [
    section("تفاصيل الترجمة",
      field("translation_from", "اللغة الأصلية *") +
      field("translation_to", "اللغة المطلوبة *") +
      field("translation_doc", "نوع المستند وعدد الصفحات أو الكلمات التقريبي *") +
      field("translation_deadline", "موعد التسليم المطلوب", "date"), true),
    section("الغرض والتنسيق",
      field("translation_purpose", "لأي جهة أو غرض ستستخدم الترجمة؟") +
      field("translation_certified", "هل طُلبت ترجمة معتمدة أو إفادة مترجم؟", "select", "لا نعد الترجمة معتمدة ما لم نؤكد ذلك كتابةً في عرض السعر.") +
      field("translation_format", "التنسيق المطلوب: Word، PDF، أو غيره") +
      field("translation_notes", "أسماء أو مصطلحات يجب كتابتها بطريقة محددة")),
    section("السرية وجودة المصدر",
      field("translation_sensitive", "هل يحتوي المستند بيانات صحية أو مالية أو بيانات أطفال؟", "select") +
      field("translation_legibility", "هل كل الصفحات واضحة ومقروءة؟", "select"))
  ].join("");
}

function selectedService() {
  return form.elements.service.value;
}

function updateOrder() {
  const service = services[selectedService()];
  if (!service) return;
  document.querySelector("#order-service").textContent = service.name;
  document.querySelector("#order-price").textContent = `£${service.price}`;
  document.querySelector("#order-total").textContent = `£${service.price}`;
}

function renderDetails() {
  const service = selectedService();
  const container = document.querySelector("#dynamic-fields");
  if (service === "pip") {
    document.querySelector("#details-title").textContent = "كيف تؤثر حالتك على يومك؟";
    document.querySelector("#details-intro").textContent = "فكّر فيما تستطيع فعله بأمان، وبمستوى مقبول، وبشكل متكرر، وخلال وقت معقول.";
    container.innerHTML = pipFields();
  } else if (service === "wca") {
    document.querySelector("#details-title").textContent = "أخبرنا عن قدرتك على أداء الأنشطة";
    document.querySelector("#details-intro").textContent = "يُملأ WCA50 فقط إذا طُلب منك تقييم القدرة على العمل. اشرح ما يحدث معظم الوقت.";
    container.innerHTML = wcaFields();
  } else if (service === "homeless") {
    document.querySelector("#details-title").textContent = "أخبرنا عن وضع السكن";
    document.querySelector("#details-intro").textContent = "إذا كنت بلا مأوى الليلة أو في خطر، اتصل بالمجلس فوراً ولا تنتظر إكمال هذه الخدمة.";
    container.innerHTML = homelessFields();
  } else if (service === "phone" || service === "written") {
    document.querySelector("#details-title").textContent = service === "phone" ? "حضّر استشارتك الهاتفية" : "اكتب طلب الاستشارة";
    document.querySelector("#details-intro").textContent = "الاستشارة تقدم معلومات وإرشاداً عملياً عاماً، وليست استشارة قانونية أو طبية ولا تضمن نتيجة.";
    container.innerHTML = consultationFields(service);
  } else if (service === "review") {
    document.querySelector("#details-title").textContent = "أرسل نموذجك للمراجعة والتدقيق";
    document.querySelector("#details-intro").textContent = "نراجع الوضوح والاكتمال والاتساق، لكن تبقى مسؤولاً عن صحة الوقائع والموافقة على النسخة النهائية.";
    container.innerHTML = reviewFields();
  } else if (service === "translation") {
    document.querySelector("#details-title").textContent = "أخبرنا عن المستند المطلوب ترجمته";
    document.querySelector("#details-intro").textContent = "السعر الظاهر مبدئي. نؤكد السعر والمدة بعد معاينة المستند، والترجمة لا تعد معتمدة إلا باتفاق مكتوب.";
    container.innerHTML = translationFields();
  }
}

function validateStep() {
  errorBox.textContent = "";
  if (currentStep === 1 && !selectedService()) {
    errorBox.textContent = "اختر خدمة واحدة للمتابعة.";
    return false;
  }
  const active = panels[currentStep - 1];
  const required = [...active.querySelectorAll("[required]")];
  const invalid = required.find(el => el.type === "checkbox" ? !el.checked : !el.value.trim());
  if (invalid) {
    errorBox.textContent = "أكمل الخانات المطلوبة قبل المتابعة.";
    invalid.focus();
    return false;
  }
  if (currentStep === 2 && form.elements.email && !form.elements.email.validity.valid) {
    errorBox.textContent = "اكتب بريداً إلكترونياً صحيحاً.";
    form.elements.email.focus();
    return false;
  }
  return true;
}

function showStep(step) {
  currentStep = step;
  panels.forEach(panel => panel.classList.toggle("active", Number(panel.dataset.panel) === step));
  stepItems.forEach(item => {
    const value = Number(item.dataset.step);
    item.classList.toggle("active", value === step);
    item.classList.toggle("done", value < step);
  });
  document.querySelector(".wizard-progress i").style.width = `${step * 20}%`;
  prevButton.style.visibility = step === 1 ? "hidden" : "visible";
  nextButton.textContent = step === 5 ? "إرسال للمراجعة ✓" : "متابعة ←";
  errorBox.textContent = "";
  document.querySelector(".wizard-content").scrollTop = 0;
}

function review() {
  const data = new FormData(form);
  const service = services[selectedService()];
  const answered = [...data.entries()].filter(([, value]) => value && !["on"].includes(value)).length;
  document.querySelector("#review-box").innerHTML = `
    <div class="review-card"><h3>الخدمة</h3><p>${service.name} — £${service.price}</p></div>
    <div class="review-card"><h3>صاحب الطلب</h3><p>${data.get("firstName")} ${data.get("lastName")}</p><p>${data.get("email")} · ${data.get("phone")}</p></div>
    <div class="review-card"><h3>التفاصيل</h3><p>تمت تعبئة ${answered} خانة. يمكنك الرجوع لتعديل أي إجابة قبل الإرسال.</p></div>`;
}

function saveDraft(showMessage = true) {
  const data = Object.fromEntries(new FormData(form).entries());
  localStorage.setItem("sanadDraft", JSON.stringify({ step: currentStep, data, savedAt: new Date().toISOString() }));
  if (showMessage) toast("تم حفظ المسودة على هذا الجهاز.");
}

function loadDraft() {
  const saved = localStorage.getItem("sanadDraft");
  if (!saved) return;
  try {
    const { data } = JSON.parse(saved);
    Object.entries(data).forEach(([name, value]) => {
      const control = form.elements[name];
      if (!control) return;
      if (control instanceof RadioNodeList) {
        [...control].find(item => item.value === value)?.click();
      } else if (control.type === "checkbox") control.checked = value === "on";
      else control.value = value;
    });
  } catch {}
}

function toast(message) {
  const el = document.querySelector(".toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}

document.querySelectorAll(".open-wizard").forEach(button => button.addEventListener("click", () => {
  dialog.showModal();
  showStep(1);
}));
document.querySelectorAll(".choose-service").forEach(button => button.addEventListener("click", () => {
  const value = button.closest("[data-service]").dataset.service;
  dialog.showModal();
  form.querySelector(`input[value="${value}"]`).checked = true;
  showStep(1);
}));
document.querySelector(".close-wizard").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
prevButton.addEventListener("click", () => showStep(Math.max(1, currentStep - 1)));
nextButton.addEventListener("click", () => {
  if (!validateStep()) return;
  if (currentStep === 1) updateOrder();
  if (currentStep === 3) renderDetails();
  if (currentStep === 4) review();
  if (currentStep === 5) {
    toast("تمت المحاكاة بنجاح — لا توجد بيانات أُرسلت فعلياً.");
    localStorage.removeItem("sanadDraft");
    setTimeout(() => dialog.close(), 1200);
    return;
  }
  showStep(currentStep + 1);
});
document.querySelector(".save-draft").addEventListener("click", () => saveDraft());
form.addEventListener("change", () => saveDraft(false));
document.querySelector("#share-consent").addEventListener("change", event => {
  const fields = document.querySelector(".sharing-fields");
  fields.hidden = !event.target.checked;
  form.elements.shareRecipient.required = event.target.checked;
  if (!event.target.checked) {
    form.elements.shareRecipient.value = "";
    form.elements.shareDestination.value = "";
    form.elements.shareScope.value = "";
  }
});
const cookieNotice = document.querySelector(".cookie-notice");
if (localStorage.getItem("sanadStorageNotice") === "dismissed") cookieNotice.hidden = true;
document.querySelector("#dismiss-cookie").addEventListener("click", () => {
  localStorage.setItem("sanadStorageNotice", "dismissed");
  cookieNotice.hidden = true;
});
loadDraft();
showStep(1);
