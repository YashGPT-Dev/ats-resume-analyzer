/**
 * AI Resume Analyzer Dashboard - Core Production Application Engine
 * Architecture: Module Pattern with State Management
 */

// --- Global Application State ---
const APP_STATE = {
  activeTab: "dashboard",
  uploadedFile: null,
  atsAnalysisDone: false,
  currentAtsScore: 0,
  recruiterMode: {
    isBlindActive: false,
    currentFilter: "all",
    candidates: [
      {
        id: 1,
        rawName: "Alexander Wright",
        anonymized: "Candidate Alpha-91",
        title: "Senior Software Engineer",
        match: 94,
        skills: ["React", "Go", "Kubernetes", "AWS"],
        category: "software",
        image: "https://via.placeholder.com/80",
      },
      {
        id: 2,
        rawName: "Sarah Jenkins",
        anonymized: "Candidate Beta-44",
        title: "Lead Product Manager",
        match: 89,
        skills: ["SaaS Architecture", "SQL", "A/B Testing"],
        category: "product",
        image: "https://via.placeholder.com/80",
      },
      {
        id: 3,
        rawName: "Marcus Vance",
        anonymized: "Candidate Gamma-12",
        title: "Full-Stack Engineer",
        match: 81,
        skills: ["TypeScript", "Node.js", "GraphQL", "Docker"],
        category: "software",
        image: "https://unsplash.com",
      },
    ],
  },
};

// --- DOM Registry ---
const DOM = {
  navItems: document.querySelectorAll(".nav-item"),
  tabContents: document.querySelectorAll(".tab-content"),

  // Upload Components
  dropzone: document.getElementById("resume-dropzone"),
  fileInput: document.getElementById("resume-file-input"),
  uploadFormState: document.getElementById("upload-form-state"),
  activeFileState: document.getElementById("active-file-state"),
  selectedFileName: document.getElementById("selected-file-name"),
  removeFileBtn: document.getElementById("remove-file-btn"),
  runAnalysisBtn: document.getElementById("run-analysis-btn"),
  dashboardLoader: document.getElementById("dashboard-loader"),
  dashboardResults: document.getElementById("dashboard-results"),

  // ATS Matrix Components
  jdTextArea: document.getElementById("job-desc-input"),
  calculateAtsBtn: document.getElementById("calculate-ats-btn"),
  atsEmptyState: document.getElementById("ats-empty-state"),
  atsLoadingState: document.getElementById("ats-loading-state"),
  atsResultsState: document.getElementById("ats-results-state"),
  scoreCircle: document.getElementById("score-circle"),
  scoreText: document.getElementById("score-text"),

  // Optimizer Components
  rawBulletInput: document.getElementById("raw-bullet-input"),
  optimizeBulletBtn: document.getElementById("optimize-bullet-btn"),
  optimizerEmptyState: document.getElementById("optimizer-empty-state"),
  optimizerLoading: document.getElementById("optimizer-loading"),
  optimizerResults: document.getElementById("optimizer-results"),
  optimizedBulletText: document.getElementById("optimized-bullet-text"),
  starSituation: document.getElementById("star-situation"),
  starAction: document.getElementById("star-action"),
  starResult: document.getElementById("star-result"),
  copyBulletBtn: document.getElementById("copy-bullet-btn"),

  // Recruiter Pipeline Components
  blindModeToggle: document.getElementById("blind-mode-toggle"),
  recruiterFilter: document.getElementById("recruiter-filter"),
  recruiterTableBody: document.getElementById("recruiter-table-body"),
};

// ==========================================================================
// 1. CORE ROUTING SYSTEM
// ==========================================================================
function initRoutingSystem() {
  DOM.navItems.forEach((item) => {
    item.addEventListener("click", () => {
      const targetTab = item.getAttribute("data-tab");
      if (!targetTab) return;

      APP_STATE.activeTab = targetTab;

      // Sync Navigation Tabs UI state
      DOM.navItems.forEach((nav) => {
        nav.classList.remove(
          "active",
          "bg-indigo-600/10",
          "text-indigo-400",
          "border-indigo-500",
        );
        nav.classList.add(
          "text-slate-400",
          "border-transparent",
          "hover:bg-slate-800/50",
          "hover:text-slate-200",
        );
      });

      item.classList.add(
        "active",
        "bg-indigo-600/10",
        "text-indigo-400",
        "border-indigo-500",
      );
      item.classList.remove(
        "text-slate-400",
        "border-transparent",
        "hover:bg-slate-800/50",
        "hover:text-slate-200",
      );

      // Sync Panels UI visibility state
      DOM.tabContents.forEach((tab) => tab.classList.add("hidden"));
      const activeScreen = document.getElementById(`${targetTab}-tab`);
      if (activeScreen) activeScreen.classList.remove("hidden");
    });
  });
}

// ==========================================================================
// 2. DASHBOARD / UPLOAD ENGINE
// ==========================================================================
function initUploadEngine() {
  if (!DOM.dropzone || !DOM.fileInput) return;

  // Drag Overlays handlers
  ["dragenter", "dragover"].forEach((eventName) => {
    DOM.dropzone.addEventListener(
      eventName,
      (e) => {
        e.preventDefault();
        DOM.dropzone.classList.add("border-indigo-500", "bg-indigo-600/5");
      },
      false,
    );
  });

  ["dragleave", "drop"].forEach((eventName) => {
    DOM.dropzone.addEventListener(
      eventName,
      (e) => {
        e.preventDefault();
        DOM.dropzone.classList.remove("border-indigo-500", "bg-indigo-600/5");
      },
      false,
    );
  });

  DOM.dropzone.addEventListener("drop", (e) => {
    const dataTransfer = e.dataTransfer;
    if (dataTransfer && dataTransfer.files.length) {
      processSelectedFiles(dataTransfer.files[0]);
    }
  });

  DOM.dropzone.addEventListener("click", () => DOM.fileInput.click());

  DOM.fileInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files.length) {
      processSelectedFiles(e.target.files[0]);
    }
  });

  DOM.removeFileBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    resetUploadState();
  });

  DOM.runAnalysisBtn.addEventListener("click", executionPipelineAnalysis);
}

function processSelectedFiles(file) {
  const allowedExtensions = /(\.pdf|\.docx)$/i;
  if (!allowedExtensions.exec(file.name)) {
    alert("Invalid file format. Please upload a structured PDF or DOCX file.");
    return;
  }

  APP_STATE.uploadedFile = file;
  DOM.selectedFileName.textContent = file.name;
  DOM.uploadFormState.classList.add("hidden");
  DOM.activeFileState.classList.remove("hidden");
  DOM.runAnalysisBtn.disabled = false;
}

function resetUploadState() {
  DOM.fileInput.value = "";
  APP_STATE.uploadedFile = null;
  DOM.uploadFormState.classList.remove("hidden");
  DOM.activeFileState.classList.add("hidden");
  DOM.runAnalysisBtn.disabled = true;
  DOM.dashboardResults.classList.add("hidden");
}

function executionPipelineAnalysis() {
  if (!APP_STATE.uploadedFile) return;

  DOM.runAnalysisBtn.disabled = true;
  DOM.dashboardLoader.classList.remove("hidden");
  DOM.dashboardResults.classList.add("hidden");

  // Async pipeline processing mock delays
  setTimeout(() => {
    DOM.dashboardLoader.classList.add("hidden");
    DOM.dashboardResults.classList.remove("hidden");
    DOM.runAnalysisBtn.disabled = false;
    DOM.dashboardResults.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 2000);
}

// ==========================================================================
// 3. ATS RADIAL METRIC ENGINE
// ==========================================================================
function initAtsEngine() {
  if (!DOM.calculateAtsBtn) return;

  DOM.calculateAtsBtn.addEventListener("click", () => {
    const textPayload = DOM.jdTextArea.value.trim();
    if (!textPayload) {
      alert(
        "Please copy and paste your targeted operational job description specifications.",
      );
      return;
    }

    DOM.calculateAtsBtn.disabled = true;
    DOM.atsEmptyState.classList.add("hidden");
    DOM.atsResultsState.classList.add("hidden");
    DOM.atsLoadingState.classList.remove("hidden");

    setTimeout(() => {
      DOM.atsLoadingState.classList.add("hidden");
      DOM.atsResultsState.classList.remove("hidden");
      DOM.calculateAtsBtn.disabled = false;

      // Trigger Animation Vector calculations
      APP_STATE.atsAnalysisDone = true;
      APP_STATE.currentAtsScore = 84;
      renderAtsRadialMetrics(APP_STATE.currentAtsScore);
    }, 1800);
  });
}

function renderAtsRadialMetrics(score) {
  const radius = 40;
  const totalCircumference = 2 * Math.PI * radius; // Approx 251.327
  const targetOffset = totalCircumference - (score / 100) * totalCircumference;

  DOM.scoreCircle.style.strokeDashoffset = targetOffset;
  DOM.scoreText.textContent = `${score}%`;
}

// ==========================================================================
// 4. BULLET POINTER AI OPTIMIZER
// ==========================================================================
function initBulletOptimizer() {
  if (!DOM.optimizeBulletBtn) return;

  DOM.optimizeBulletBtn.addEventListener("click", () => {
    const textValue = DOM.rawBulletInput.value.trim();
    if (!textValue) {
      alert(
        "Please supply an evaluation candidate sentence or job history statement fragment.",
      );
      return;
    }

    DOM.optimizeBulletBtn.disabled = true;
    DOM.optimizerEmptyState.classList.add("hidden");
    DOM.optimizerResults.classList.add("hidden");
    DOM.optimizerLoading.classList.remove("hidden");

    setTimeout(() => {
      DOM.optimizerLoading.classList.add("hidden");
      DOM.optimizerResults.classList.remove("hidden");
      DOM.optimizeBulletBtn.disabled = false;

      // Structural Framework Mapping
      DOM.optimizedBulletText.innerHTML = `"Engineered a micro-frontend framework conversion variant that <strong>optimized platform rendering speeds by 42%</strong>, scaling user concurrent capacity thresholds across <strong>1.2M monthly workflows</strong>."`;
      DOM.starSituation.textContent =
        "Legacy system platform experienced substantial performance drops under dense application queries.";
      DOM.starAction.textContent =
        "Spearheaded modular architectural redesign using clean decoupling patterns and distributed state asset caching.";
      DOM.starResult.textContent =
        "Boosted rendering responsive efficiency thresholds by 42% and successfully supported a user layout pool of 1.2M active sessions.";
    }, 1500);
  });

  DOM.copyBulletBtn.addEventListener("click", () => {
    const rawStringText = DOM.optimizedBulletText.innerText;
    navigator.clipboard
      .writeText(rawStringText)
      .then(() => {
        const originalLayoutCache = DOM.copyBulletBtn.innerHTML;
        DOM.copyBulletBtn.innerHTML = `<i class="fas fa-check text-emerald-400"></i> <span class="text-emerald-400">Copied!</span>`;
        setTimeout(
          () => (DOM.copyBulletBtn.innerHTML = originalLayoutCache),
          2000,
        );
      })
      .catch((err) => {
        console.error(
          "Secure execution clipboard extraction runtime exception block:",
          err,
        );
      });
  });
}

// ==========================================================================
// 5. RECRUITER HUD COMPONENT MANAGEMENT
// ==========================================================================
function initRecruiterHub() {
  if (!DOM.blindModeToggle || !DOM.recruiterFilter) return;

  DOM.blindModeToggle.addEventListener("change", (e) => {
    APP_STATE.recruiterMode.isBlindActive = e.target.checked;
    renderRecruiterDataPipeline();
  });

  DOM.recruiterFilter.addEventListener("change", (e) => {
    APP_STATE.recruiterMode.currentFilter = e.target.value;
    renderRecruiterDataPipeline();
  });

  // Baseline Render
  renderRecruiterDataPipeline();
}

function renderRecruiterDataPipeline() {
  if (!DOM.recruiterTableBody) return;

  const config = APP_STATE.recruiterMode;
  DOM.recruiterTableBody.innerHTML = "";

  const filterCriteriaMatches = config.candidates.filter((item) => {
    if (config.currentFilter === "all") return true;
    return item.category === config.currentFilter;
  });

  if (filterCriteriaMatches.length === 0) {
    DOM.recruiterTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="py-8 text-center text-xs text-slate-500 font-medium tracking-wide">
                    No application profiles match criteria settings.
                </td>
            </tr>`;
    return;
  }

  filterCriteriaMatches.forEach((candidate) => {
    const trNode = document.createElement("tr");
    trNode.className =
      "hover:bg-slate-800/20 transition-colors border-b border-slate-800/40";

    // PII Masking Evaluator
    const profileAvatarHTML = config.isBlindActive
      ? `<div class="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-slate-400 border border-slate-600">
                 <i class="fas fa-user-secret text-sm"></i>
               </div>`
      : `<img src="${candidate.image}" alt="Candidate Avatar" class="w-9 h-9 rounded-full object-cover border border-slate-700">`;

    const renderProfileName = config.isBlindActive
      ? candidate.anonymized
      : candidate.rawName;
    const subtextMetaLabel = config.isBlindActive
      ? "[PII Confidential Redacted]"
      : "Active Applicant";

    // Skills Iteration Generator Loops
    const interactiveStackBadges = candidate.skills
      .map(
        (stackItem) =>
          `<span class="px-2 py-0.5 bg-slate-900 border border-slate-800 rounded text-xs text-slate-400 font-medium">${stackItem}</span>`,
      )
      .join(" ");

    trNode.innerHTML = `
            <td class="py-4 px-6 flex items-center gap-3">
                ${profileAvatarHTML}
                <div>
                    <p class="text-sm font-semibold text-slate-200">${renderProfileName}</p>
                    <p class="text-xs text-slate-500">${subtextMetaLabel}</p>
                </div>
            </td>
            <td class="py-4 px-6 text-sm text-slate-300 font-medium">${candidate.title}</td>
            <td class="py-4 px-6">
                <div class="flex items-center gap-2">
                    <div class="w-12 bg-slate-900 rounded-full h-1.5 border border-slate-800">
                        <div class="bg-indigo-500 h-1.5 rounded-full" style="width: ${candidate.match}%"></div>
                    </div>
                    <span class="text-xs font-bold text-slate-200 font-mono">${candidate.match}%</span>
                </div>
            </td>
            <td class="py-4 px-6">
                <div class="flex flex-wrap gap-1.5 max-w-xs">${interactiveStackBadges}</div>
            </td>
            <td class="py-4 px-6 text-right">
                <button class="px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-all">
                    Review Profile
                </button>
            </td>
        `;
    DOM.recruiterTableBody.appendChild(trNode);
  });
}

// ==========================================================================
// 6. MAIN SYSTEM INITIALIZER ENTRY POINT
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  try {
    initRoutingSystem();
    initUploadEngine();
    initAtsEngine();
    initBulletOptimizer();
    initRecruiterHub();
    console.log("AI Analyzer Matrix dashboard initialized cleanly.");
  } catch (criticalInitializationError) {
    console.error(
      "Critical Runtime System Stack crash captured inside execution lifecycle:",
      criticalInitializationError,
    );
  }
});
document.addEventListener("DOMContentLoaded", () => {
  try {
    initRoutingSystem();
    initUploadEngine();
    initAtsEngine();
    initBulletOptimizer();
    initRecruiterHub();

    document.getElementById("nav-dashboard-tab")?.click();
    document.addEventListener("DOMContentLoaded", () => {
      try {
        initRoutingSystem();
        initUploadEngine();
        initAtsEngine();
        initBulletOptimizer();
        initRecruiterHub();

        document.getElementById("nav-dashboard-tab")?.click();

        console.log("AI Analyzer Matrix dashboard initialized cleanly.");
      } catch (e) {
        console.error(e);
      }
    });
    console.log("AI Analyzer Matrix dashboard initialized cleanly.");
  } catch (err) {
    console.error(err);
  }
});
