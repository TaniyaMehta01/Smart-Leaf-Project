const $ = (id) => document.getElementById(id);
const fileInput = $("leafImage");
let selectedFile = null;
let latestResult = null;
const HISTORY_KEY = "smartLeafHistory";
const THEME_KEY = "smartLeafTheme";

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  const btn = $("themeToggle");
  if (btn) {
    btn.textContent = isDark ? "☀️" : "🌙";
    btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }
}

applyTheme(localStorage.getItem(THEME_KEY) || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

$("themeToggle").addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, nextTheme);
  applyTheme(nextTheme);
});

const LANG_KEY = "smartLeafLang";
let currentLang = localStorage.getItem(LANG_KEY) || "en";

const translations = {
  en: {
    navHow: "How it works",
    navHistory: "My scans",
    navCare: "Plant care",
    navCta: "Scan a leaf <span>↗</span>",
    eyebrow: "AI-POWERED PLANT HEALTH ASSISTANT",
    heroTitle: "A healthier plant<br>starts with <em>one scan.</em>",
    heroText: "Upload a photo of a leaf and get an AI-generated screening, helpful symptom information and simple care guidance.",
    startScan: "Start free scan <span>→</span>",
    seeHow: "See how it works ↓",
    trust1: "✓ No model training required",
    trust2: "✓ Private image processing",
    cardLabel: "PLANT HEALTH CHECK",
    cardTitle: "Early care matters.",
    tagTop: "✦ AI leaf analysis",
    tagBottom: "Grow with confidence",
    scannerEyebrow: "01 — LET'S TAKE A LOOK",
    scannerTitle: "Check your plant's health",
    scannerSub: "Choose a clear photo of one leaf. Good lighting helps the AI understand visible symptoms.",
    dropTitle: "Drop your leaf photo here",
    dropText: "or browse files from your device",
    browse: "Browse image",
    fileHint: "JPG, PNG or WEBP · Max 8 MB",
    removeImg: "Remove ×",
    cameraHint: "On mobile, use Browse image to capture a photo.",
    analyze: "Analyze leaf <span>→</span>",
    privacyNote: "🔒 Your image is sent to the configured AI provider for analysis. It is not saved on our server.",
    photoTips: "Photo tips",
    tip1: "Use natural, even lighting.",
    tip2: "Keep the leaf in focus.",
    tip3: "Show spots, edges and discolouration clearly.",
    tip4: "Avoid busy backgrounds.",
    tipsNote: "A single clear leaf photo usually works best.",
    analysing: "Analysing your leaf…",
    analysingSub: "AI is reviewing visible patterns. This may take a few seconds.",
    resultEyebrow: "02 — YOUR SCREENING RESULT",
    resultTitle: "Here's what we found",
    printReport: "↧ Print report",
    uncertaintyNote: "⚠ This is an AI estimate, not a confirmed diagnosis. Consider a clearer image or consult an agricultural expert.",
    possibleId: "POSSIBLE IDENTIFICATION",
    plantLabel: "Plant:",
    certaintyLabel: "AI certainty:",
    symptomsTitle: "Visible symptoms",
    preventionTitle: "General prevention",
    nextStepsTitle: "Suggested next steps",
    disclaimer: "Important: This tool provides preliminary educational screening only. AI can be wrong. Do not rely on this result alone to make crop-treatment decisions.",
    howEyebrow: "02 — SIMPLE BY DESIGN",
    howTitle: "From leaf photo to useful insight",
    howSub: "Three simple steps to get started with plant-health screening.",
    step1Title: "Upload a photo",
    step1Desc: "Select or capture a clear image of the plant leaf you want to check.",
    step2Title: "AI analyses it",
    step2Desc: "The image is securely sent to an external AI vision service for review.",
    step3Title: "Get care guidance",
    step3Desc: "Review possible symptoms, prevention ideas and uncertainty warnings.",
    historyEyebrow: "03 — YOUR GARDEN JOURNAL",
    historyTitle: "Recent scans",
    historySub: "Scan history is stored locally in this browser on this device.",
    emptyHistory: "No scans yet. Your completed scans will appear here.",
    clearHistory: "Clear scan history",
    careEyebrow: "04 — ASK & LEARN",
    careTitle: "A little plant-care<br><em>knowledge goes far.</em>",
    careSub: "Ask a general question about watering, sunlight, leaf care or common plant problems.",
    questionLabel: "Your plant-care question",
    questionPlaceholder: "e.g. Why are the edges of my money plant leaves turning brown?",
    askBtn: "Ask Smart Leaf AI <span>→</span>",
    thinking: "Thinking…",
    preparingAnswer: "Preparing an answer…",
    enterQuestion: "Please enter a question first.",
    noDetails: "No details provided by the AI.",
    historyMetaPlant: "Plant",
    historyMetaCertainty: "Certainty",
    footerTag: "Growing better, one leaf at a time.",
    footerCopy: "© 2026 Smart Leaf AI · Educational prototype",
    backToTop: "Back to top ↑"
  },
  hi: {
    navHow: "यह कैसे काम करता है",
    navHistory: "मेरे स्कैन",
    navCare: "पौधों की देखभाल",
    navCta: "पत्ती स्कैन करें <span>↗</span>",
    eyebrow: "AI आधारित पौधों का स्वास्थ्य सहायक",
    heroTitle: "स्वस्थ पौधे की शुरुआत<br><em>एक स्कैन से।</em>",
    heroText: "पत्ती की फोटो अपलोड करें और AI से संभावित बीमारी, लक्षणों और देखभाल की सामान्य जानकारी पाएं।",
    startScan: "मुफ्त स्कैन शुरू करें <span>→</span>",
    seeHow: "यह कैसे काम करता है ↓",
    trust1: "✓ किसी मॉडल प्रशिक्षण की आवश्यकता नहीं",
    trust2: "✓ निजी इमेज प्रोसेसिंग",
    cardLabel: "पौधे की स्वास्थ्य जांच",
    cardTitle: "समय पर देखभाल ज़रूरी है।",
    tagTop: "✦ AI पत्ती विश्लेषण",
    tagBottom: "विश्वास के साथ उगाएं",
    scannerEyebrow: "01 — आइए जांच करें",
    scannerTitle: "अपने पौधे का स्वास्थ्य जांचें",
    scannerSub: "एक पत्ती की साफ फोटो चुनें। अच्छी रोशनी से AI को लक्षण समझने में मदद मिलती है।",
    dropTitle: "पत्ती की फोटो यहां डालें",
    dropText: "या अपने डिवाइस से फोटो चुनें",
    browse: "फोटो चुनें",
    fileHint: "JPG, PNG या WEBP · अधिकतम 8 MB",
    removeImg: "हटाएं ×",
    cameraHint: "मोबाइल पर फोटो लेने के लिए फोटो चुनें दबाएं।",
    analyze: "पत्ती का विश्लेषण करें <span>→</span>",
    privacyNote: "🔒 विश्लेषण के लिए आपकी फोटो AI सेवा को भेजी जाती है। यह हमारे सर्वर पर सेव नहीं होती।",
    photoTips: "फोटो के सुझाव",
    tip1: "प्राकृतिक और समान रोशनी का उपयोग करें।",
    tip2: "पत्ती को स्पष्ट फ़ोकस में रखें।",
    tip3: "धब्बे, किनारे और रंग परिवर्तन साफ दिखाएं।",
    tip4: "भीड़-भाड़ वाली पृष्ठभूमि से बचें।",
    tipsNote: "एक साफ पत्ती की फोटो सबसे बेहतर परिणाम देती है।",
    analysing: "आपकी पत्ती का विश्लेषण हो रहा है…",
    analysingSub: "AI दिखाई देने वाले लक्षणों की समीक्षा कर रहा है। इसमें कुछ सेकंड लग सकते हैं।",
    resultEyebrow: "02 — आपकी जांच का परिणाम",
    resultTitle: "विश्लेषण का परिणाम",
    printReport: "↧ रिपोर्ट प्रिंट करें",
    uncertaintyNote: "⚠ यह एक AI अनुमान है, पक्का निदान नहीं। बेहतर फोटो लें या किसी कृषि विशेषज्ञ से सलाह लें।",
    possibleId: "संभावित पहचान",
    plantLabel: "पौधा:",
    certaintyLabel: "AI निश्चितता:",
    symptomsTitle: "दिखाई देने वाले लक्षण",
    preventionTitle: "सामान्य रोकथाम",
    nextStepsTitle: "सुझाए गए अगले कदम",
    disclaimer: "महत्वपूर्ण: यह टूल केवल प्रारंभिक शैक्षिक जांच के लिए है। AI गलत हो सकता है। फसल उपचार के निर्णय केवल इस परिणाम के आधार पर न लें।",
    howEyebrow: "02 — सरल डिज़ाइन",
    howTitle: "पत्ती की फोटो से उपयोगी जानकारी तक",
    howSub: "पौधों की स्वास्थ्य जांच शुरू करने के तीन आसान कदम।",
    step1Title: "फोटो अपलोड करें",
    step1Desc: "जिस पत्ती की जांच करनी है उसकी एक साफ फोटो चुनें या खींचें।",
    step2Title: "AI विश्लेषण करता है",
    step2Desc: "समीक्षा के लिए फोटो को सुरक्षित रूप से AI विज़न सेवा पर भेजा जाता है।",
    step3Title: "देखभाल की सलाह पाएं",
    step3Desc: "संभावित लक्षण, रोकथाम के उपाय और सावधानी संबंधी सुझाव देखें।",
    historyEyebrow: "03 — आपकी बगिया डायरी",
    historyTitle: "हाल के स्कैन",
    historySub: "स्कैन इतिहास आपके इस ब्राउज़र और डिवाइस पर ही सहेजा जाता है।",
    emptyHistory: "अभी कोई स्कैन नहीं है। आपके पूरे हुए स्कैन यहां दिखाई देंगे।",
    clearHistory: "स्कैन इतिहास साफ़ करें",
    careEyebrow: "04 — पूछें और सीखें",
    careTitle: "पौधों की देखभाल का<br><em>थोड़ा ज्ञान बहुत काम आता है।</em>",
    careSub: "पानी देने, धूप, पत्तियों की देखभाल या आम समस्याओं के बारे में सामान्य सवाल पूछें।",
    questionLabel: "पौधे की देखभाल से जुड़ा आपका सवाल",
    questionPlaceholder: "जैसे: मेरे मनी प्लांट की पत्तियों के किनारे भूरे क्यों हो रहे हैं?",
    askBtn: "Smart Leaf AI से पूछें <span>→</span>",
    thinking: "सोच रहा है…",
    preparingAnswer: "उत्तर तैयार किया जा रहा है…",
    enterQuestion: "कृपया पहले कोई सवाल लिखें।",
    noDetails: "AI द्वारा कोई विवरण नहीं दिया गया।",
    historyMetaPlant: "पौधा",
    historyMetaCertainty: "निश्चितता",
    footerTag: "एक-एक पत्ती के साथ बेहतर बागवानी।",
    footerCopy: "© 2026 Smart Leaf AI · शैक्षिक प्रोटोटाइप",
    backToTop: "ऊपर जाएं ↑"
  }
};

function applyLanguage(lang) {
  currentLang = translations[lang] ? lang : "en";
  const dict = translations[currentLang];
  localStorage.setItem(LANG_KEY, currentLang);
  $("language").value = currentLang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (dict[key]) el.innerHTML = dict[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (dict[key]) el.placeholder = dict[key];
  });
  document.documentElement.lang = currentLang;
  renderHistory();
}

$("language").addEventListener("change", (e) => applyLanguage(e.target.value));

$("browseBtn").addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => handleFile(fileInput.files[0]));
["dragenter","dragover"].forEach(type => $("dropZone").addEventListener(type, e => { e.preventDefault(); $("dropZone").classList.add("dragover"); }));
["dragleave","drop"].forEach(type => $("dropZone").addEventListener(type, e => { e.preventDefault(); $("dropZone").classList.remove("dragover"); }));
$("dropZone").addEventListener("drop", e => handleFile(e.dataTransfer.files[0]));

function handleFile(file) {
  $("errorBox").classList.add("hidden");
  if (!file) return;
  if (!["image/jpeg","image/png","image/webp"].includes(file.type)) return showError("Please choose a JPG, PNG or WEBP image.");
  if (file.size > 8 * 1024 * 1024) return showError("Image must be smaller than 8 MB.");
  selectedFile = file;
  $("preview").src = URL.createObjectURL(file);
  $("fileName").textContent = file.name;
  $("uploadPrompt").classList.add("hidden");
  $("previewWrap").classList.remove("hidden");
  $("analyzeBtn").disabled = false;
}
$("removeImage").addEventListener("click", () => {
  selectedFile = null; fileInput.value = ""; $("preview").src = "";
  $("previewWrap").classList.add("hidden"); $("uploadPrompt").classList.remove("hidden"); $("analyzeBtn").disabled = true;
});

$("analyzeBtn").addEventListener("click", async () => {
  if (!selectedFile) return;
  $("loading").classList.remove("hidden"); $("errorBox").classList.add("hidden"); $("resultSection").classList.add("hidden"); $("analyzeBtn").disabled = true;
  const form = new FormData(); form.append("leafImage", selectedFile);
  try {
    const response = await fetch("/api/analyze", { method:"POST", body:form });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Analysis failed.");
    latestResult = data.result;
    renderResult(latestResult);
    saveHistory(latestResult);
  } catch (error) { showError(error.message); }
  finally { $("loading").classList.add("hidden"); $("analyzeBtn").disabled = false; }
});

function fillList(id, values) {
  const list = $(id); list.innerHTML = "";
  const fallback = translations[currentLang]?.noDetails || "No details provided by the AI.";
  (Array.isArray(values) && values.length ? values : [fallback]).forEach(value => {
    const li = document.createElement("li"); li.textContent = String(value); list.appendChild(li);
  });
}
function renderResult(r) {
  $("diseaseName").textContent = r.disease || "Unable to identify";
  $("plantName").textContent = r.plant || "Unknown";
  $("confidence").textContent = r.confidence || "Not provided";
  $("description").textContent = r.description || r.confidenceNote || "";
  fillList("symptoms", r.symptoms); fillList("prevention", r.prevention); fillList("nextSteps", r.nextSteps);
  $("uncertainty").classList.toggle("hidden", !(r.isUncertain || String(r.confidence).toLowerCase() === "low"));
  $("resultSection").classList.remove("hidden");
  $("resultSection").scrollIntoView({ behavior:"smooth", block:"start" });
}
function showError(message) { $("errorBox").textContent = message; $("errorBox").classList.remove("hidden"); }
function getHistory() { try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); } catch { return []; } }
function saveHistory(result) {
  const history = getHistory();
  history.unshift({ disease:result.disease || "Unknown", plant:result.plant || "Unknown", confidence:result.confidence || "—", date:new Date().toISOString() });
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 12)));
  renderHistory();
}
function renderHistory() {
  const history = getHistory(), container = $("historyList");
  const dict = translations[currentLang] || translations.en;
  container.innerHTML = "";
  if (!history.length) {
    const empty = document.createElement("div");
    empty.className = "empty-history";
    empty.textContent = dict.emptyHistory;
    container.appendChild(empty);
    $("clearHistory").classList.add("hidden");
    return;
  }
  $("clearHistory").classList.remove("hidden");
  history.forEach(item => {
    const card = document.createElement("article"); card.className = "history-item";
    const title = document.createElement("strong"); title.textContent = item.disease;
    const plant = document.createElement("small"); plant.textContent = `${dict.historyMetaPlant}: ${item.plant} · ${dict.historyMetaCertainty}: ${item.confidence}`;
    const date = document.createElement("small"); date.textContent = new Date(item.date).toLocaleString();
    card.append(title, plant, date); container.appendChild(card);
  });
}
$("clearHistory").addEventListener("click", () => { localStorage.removeItem(HISTORY_KEY); renderHistory(); });
$("printBtn").addEventListener("click", () => window.print());

$("askBtn").addEventListener("click", async () => {
  const dict = translations[currentLang] || translations.en;
  const question = $("question").value.trim();
  if (!question) { $("answer").textContent = dict.enterQuestion; $("answer").classList.remove("hidden"); return; }
  $("askBtn").disabled = true; $("askBtn").textContent = dict.thinking; $("answer").classList.remove("hidden"); $("answer").textContent = dict.preparingAnswer;
  try {
    const response = await fetch("/api/ask", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({question}) });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to answer.");
    $("answer").textContent = data.answer;
  } catch (error) { $("answer").textContent = error.message; }
  finally { $("askBtn").disabled = false; $("askBtn").innerHTML = (translations[currentLang] || translations.en).askBtn; }
});
applyLanguage(currentLang);
