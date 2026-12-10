/**
 * PathFinder UI & Application Controller
 */
(function () {
  const TRAIT_LABELS = {
    technical: "Technical",
    analytical: "Analytical",
    creative: "Creative",
    interpersonal: "Interpersonal",
    leadership: "Leadership"
  };

  const state = {
    activeView: "home",
    adminTab: "overview",
    sqlInspectTable: "careers",
    quizIndex: 0,
    quizAnswers: {}, // question_id -> option object
    quizCompletedReport: null
  };

  // --- Utilities ---
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMoney(num) {
    return "$" + Number(num || 0).toLocaleString("en-US");
  }

  function toast(message, type = "success") {
    const container = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function openModal(title, html) {
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = html;
    document.getElementById("modalBackdrop").classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("modalBackdrop").classList.add("hidden");
  }

  function statusTag(status) {
    const map = {
      pending: "tag-amber",
      confirmed: "tag-primary",
      completed: "tag-success",
      cancelled: "tag-danger"
    };
    return `<span class="tag ${map[status] || ""}">${esc(status.toUpperCase())}</span>`;
  }

  // --- Navigation ---
  function navigate(viewName) {
    const user = PortalDB.getActiveUser();
    if (viewName === "admin" && (!user || user.role !== "admin")) {
      toast("Admin role required to access Admin & SQL Explorer.", "error");
      return;
    }
    state.activeView = viewName;
    document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === viewName);
    });
    document.getElementById("navLinks").classList.remove("open");
    renderCurrentView();
  }

  function renderCurrentView() {
    renderAuthArea();
    switch (state.activeView) {
      case "home":
        renderHome();
        break;
      case "quiz":
        renderQuiz();
        break;
      case "careers":
        renderCareers();
        break;
      case "colleges":
        renderColleges();
        break;
      case "counseling":
        renderCounseling();
        break;
      case "admin":
        renderAdmin();
        break;
    }
  }

  // --- Auth UI ---
  function renderAuthArea() {
    const user = PortalDB.getActiveUser();
    const authArea = document.getElementById("authArea");
    const adminBtn = document.getElementById("navAdminBtn");
    adminBtn.classList.toggle("hidden", !user || user.role !== "admin");

    if (!user) {
      authArea.innerHTML = `
        <button class="btn btn-secondary btn-sm" id="openLoginBtn">Sign In</button>
        <button class="btn btn-primary btn-sm" id="openRegisterBtn">Register</button>
      `;
      document.getElementById("openLoginBtn").onclick = () => openAuthModal("login");
      document.getElementById("openRegisterBtn").onclick = () => openAuthModal("register");
      return;
    }

    const initials = user.full_name
      .split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

    authArea.innerHTML = `
      <div class="user-pill">
        <span class="avatar-dot">${esc(initials)}</span>
        <span><strong>${esc(user.full_name)}</strong> <span class="muted">(${esc(user.role)})</span></span>
      </div>
      <button class="btn btn-secondary btn-sm" id="logoutBtn">Sign Out</button>
    `;
    document.getElementById("logoutBtn").onclick = () => {
      PortalDB.setActiveUser(null);
      if (state.activeView === "admin") state.activeView = "home";
      toast("Signed out.");
      navigate(state.activeView);
    };
  }

  function openAuthModal(mode = "login") {
    const isLogin = mode === "login";
    const html = `
      <div class="admin-tabs" style="margin-bottom:1rem">
        <button class="tab-btn ${isLogin ? "active" : ""}" id="switchLoginTab">Sign In</button>
        <button class="tab-btn ${!isLogin ? "active" : ""}" id="switchRegisterTab">Create Account</button>
      </div>
      ${
        isLogin
          ? `
          <form id="loginForm" class="form-stack">
            <label class="field">
              <span>Email</span>
              <input type="email" id="loginEmail" class="input" placeholder="you@careerguide.edu" required />
            </label>
            <label class="field">
              <span>Password</span>
              <input type="password" id="loginPassword" class="input" placeholder="Enter password" required />
            </label>
            <button type="submit" class="btn btn-primary">Sign In</button>
          </form>
          <div style="margin-top:1.1rem; padding-top:1rem; border-top:1px solid var(--border)">
            <p class="small muted" style="margin:0 0 0.55rem"><strong>Quick Demo Logins (Seeded SQL Accounts):</strong></p>
            <div class="tags-row">
              <button class="btn btn-secondary btn-sm demo-login" data-email="student@careerguide.edu" data-pass="student123">Student (Aarav)</button>
              <button class="btn btn-secondary btn-sm demo-login" data-email="counselor@careerguide.edu" data-pass="counselor123">Counselor (Dr. Meera)</button>
              <button class="btn btn-secondary btn-sm demo-login" data-email="admin@careerguide.edu" data-pass="admin123">Admin</button>
            </div>
          </div>
          `
          : `
          <form id="registerForm" class="form-stack">
            <label class="field">
              <span>Full Name</span>
              <input type="text" id="regName" class="input" placeholder="e.g. Kavya Menon" required />
            </label>
            <div class="form-row-2">
              <label class="field">
                <span>Email</span>
                <input type="email" id="regEmail" class="input" placeholder="kavya@example.com" required />
              </label>
              <label class="field">
                <span>Role</span>
                <select id="regRole" class="input">
                  <option value="student">Student</option>
                  <option value="counselor">Career Counselor</option>
                </select>
              </label>
            </div>
            <div class="form-row-2">
              <label class="field">
                <span>Academic Stream / Department</span>
                <input type="text" id="regStream" class="input" placeholder="e.g. Computer Science" required />
              </label>
              <label class="field">
                <span>Education / Qualification</span>
                <input type="text" id="regEdu" class="input" placeholder="e.g. High School / B.Tech" required />
              </label>
            </div>
            <label class="field">
              <span>Password</span>
              <input type="password" id="regPass" class="input" minlength="5" placeholder="Minimum 5 characters" required />
            </label>
            <button type="submit" class="btn btn-primary">Create Account &amp; Sign In</button>
          </form>
          `
      }
    `;
    openModal(isLogin ? "Sign In to PathFinder" : "Register Account", html);

    document.getElementById("switchLoginTab").onclick = () => openAuthModal("login");
    document.getElementById("switchRegisterTab").onclick = () => openAuthModal("register");

    if (isLogin) {
      document.getElementById("loginForm").onsubmit = (e) => {
        e.preventDefault();
        const res = PortalDB.authenticate(
          document.getElementById("loginEmail").value,
          document.getElementById("loginPassword").value
        );
        if (!res.ok) return toast(res.error, "error");
        closeModal();
        toast(`Welcome back, ${res.user.full_name}!`);
        renderCurrentView();
      };
      document.querySelectorAll(".demo-login").forEach((btn) => {
        btn.onclick = () => {
          const res = PortalDB.authenticate(btn.dataset.email, btn.dataset.pass);
          if (res.ok) {
            closeModal();
            toast(`Signed in as ${res.user.full_name} (${res.user.role}).`);
            renderCurrentView();
          }
        };
      });
    } else {
      document.getElementById("registerForm").onsubmit = (e) => {
        e.preventDefault();
        const res = PortalDB.registerUser({
          full_name: document.getElementById("regName").value,
          email: document.getElementById("regEmail").value,
          password: document.getElementById("regPass").value,
          role: document.getElementById("regRole").value,
          stream_or_dept: document.getElementById("regStream").value,
          education_level: document.getElementById("regEdu").value
        });
        if (!res.ok) return toast(res.error, "error");
        closeModal();
        toast(`Account created for ${res.user.full_name}!`);
        renderCurrentView();
      };
    }
  }

  // --- Home View ---
  function renderHome() {
    const db = PortalDB.loadDb();
    const user = PortalDB.getActiveUser();
    const statsEl = document.getElementById("heroStats");
    statsEl.innerHTML = `
      <div class="stat-tile"><strong>${db.careers.length}</strong><span>Career Paths</span></div>
      <div class="stat-tile"><strong>${db.courses.length}</strong><span>Accredited Courses</span></div>
      <div class="stat-tile"><strong>${PortalDB.getCounselorsWithProfiles().length}</strong><span>Active Counselors</span></div>
      <div class="stat-tile"><strong>${db.counseling_sessions.length}</strong><span>Sessions Booked</span></div>
    `;

    const banner = document.getElementById("userWelcomeBanner");
    if (!user) {
      banner.classList.remove("hidden");
      banner.innerHTML = `
        <div>
          <strong>Exploring as Guest</strong>
          <p class="muted small" style="margin:0.15rem 0 0">Sign in with one click (Student, Counselor, or Admin) or register to save quiz reports &amp; book sessions.</p>
        </div>
        <button class="btn btn-primary btn-sm" id="bannerSignInBtn">Sign In / Demo Login</button>
      `;
      document.getElementById("bannerSignInBtn").onclick = () => openAuthModal("login");
    } else {
      banner.classList.remove("hidden");
      let summary = `${esc(user.stream_or_dept)} &middot; ${esc(user.education_level)}`;
      let actionHtml = `<button class="btn btn-secondary btn-sm" data-nav="quiz">Take Quiz</button>`;
      if (user.role === "counselor") {
        const pending = db.counseling_sessions.filter((s) => s.counselor_id === user.user_id && s.status === "pending").length;
        summary = `Counselor Desk &middot; ${pending} pending booking request(s)`;
        actionHtml = `<button class="btn btn-primary btn-sm" data-nav="counseling">Open Counselor Desk</button>`;
      } else if (user.role === "admin") {
        summary = `System Administrator &middot; Manage SQL tables, users, careers &amp; bookings`;
        actionHtml = `<button class="btn btn-primary btn-sm" data-nav="admin">Open Admin &amp; SQL</button>`;
      }
      banner.innerHTML = `
        <div>
          <strong>Welcome, ${esc(user.full_name)}</strong>
          <p class="muted small" style="margin:0.15rem 0 0">${summary}</p>
        </div>
        <div class="tags-row">${actionHtml}</div>
      `;
      banner.querySelectorAll("[data-nav]").forEach((el) => {
        el.onclick = () => navigate(el.dataset.nav);
      });
    }

    const featured = PortalDB.getCareersWithDetails().slice(0, 3);
    document.getElementById("homeFeaturedCareers").innerHTML = featured.map(careerCardHtml).join("");
    bindCareerCardEvents(document.getElementById("homeFeaturedCareers"));
  }

  // --- Shared Career Card & Detail Modal ---
  function careerCardHtml(c) {
    const coreSkills = c.skills.slice(0, 3).map((s) => `<span class="tag">${esc(s.skill_name)}</span>`).join("");
    return `
      <article class="career-card">
        <div class="career-meta">
          <span class="tag tag-primary">${esc(c.category)}</span>
          <span class="tag tag-teal">${esc(c.growth_outlook)}</span>
        </div>
        <h3>${esc(c.title)}</h3>
        <p class="muted small" style="margin:0; flex:1">${esc(c.summary)}</p>
        <div class="salary-line">${formatMoney(c.avg_salary_min)} &ndash; ${formatMoney(c.avg_salary_max)} / yr</div>
        <div class="tags-row">${coreSkills}</div>
        <div class="career-meta" style="margin-top:0.3rem">
          <span class="muted small">${c.courses.length} course(s)</span>
          <button class="btn btn-secondary btn-sm view-career-btn" data-career-id="${c.career_id}">Details &amp; Roadmap</button>
        </div>
      </article>
    `;
  }

  function bindCareerCardEvents(root) {
    root.querySelectorAll(".view-career-btn").forEach((btn) => {
      btn.onclick = () => showCareerModal(Number(btn.dataset.careerId));
    });
  }

  function showCareerModal(careerId) {
    const career = PortalDB.getCareersWithDetails().find((c) => c.career_id === careerId);
    if (!career) return;
    const skillsHtml = career.skills.length
      ? career.skills
          .map(
            (s) =>
              `<span class="tag ${s.importance === "core" ? "tag-primary" : ""}">${esc(s.skill_name)} (${esc(s.importance)})</span>`
          )
          .join("")
      : `<span class="muted small">No skills mapped yet.</span>`;

    const coursesHtml = career.courses.length
      ? `<ul style="margin:0.4rem 0 0; padding-left:1.2rem">${career.courses
          .map(
            (co) =>
              `<li><strong>${esc(co.course_name)}</strong> &mdash; ${esc(co.college_name)} (${esc(co.degree_level)}, ${co.duration_months} mos, ${formatMoney(co.annual_fee_usd)}/yr)</li>`
          )
          .join("")}</ul>`
      : `<p class="muted small">No courses linked yet.</p>`;

    openModal(
      career.title,
      `
      <div class="stack-md">
        <div class="tags-row">
          <span class="tag tag-primary">${esc(career.category)}</span>
          <span class="tag tag-teal">${esc(career.growth_outlook)}</span>
          <span class="tag">Primary Trait: ${esc(TRAIT_LABELS[career.primary_trait] || career.primary_trait)}</span>
        </div>
        <p style="margin:0">${esc(career.summary)}</p>
        <div class="card" style="background:var(--surface-alt); box-shadow:none">
          <div><strong>Compensation Range:</strong> ${formatMoney(career.avg_salary_min)} &ndash; ${formatMoney(career.avg_salary_max)} / year</div>
          <div style="margin-top:0.35rem"><strong>Recommended Education:</strong> ${esc(career.education_req)}</div>
        </div>
        <div>
          <strong>Required Skills</strong>
          <div class="tags-row" style="margin-top:0.45rem">${skillsHtml}</div>
        </div>
        <div>
          <strong>Aligned Colleges &amp; Courses</strong>
          ${coursesHtml}
        </div>
        <div class="tags-row" style="justify-content:flex-end; margin-top:0.5rem">
          <button class="btn btn-primary" id="modalBookCareerBtn">Discuss with a Counselor</button>
        </div>
      </div>
      `
    );
    document.getElementById("modalBookCareerBtn").onclick = () => {
      closeModal();
      navigate("counseling");
      const topicEl = document.getElementById("bookTopicInput");
      if (topicEl) topicEl.value = `Roadmap & colleges for ${career.title}`;
    };
  }

  // --- Quiz View ---
  function renderQuiz() {
    const db = PortalDB.loadDb();
    const questions = db.quiz_questions;
    const container = document.getElementById("quizContainer");

    if (state.quizCompletedReport) {
      renderQuizReport(container, state.quizCompletedReport);
    } else {
      const q = questions[state.quizIndex];
      const pct = Math.round(((state.quizIndex + 1) / questions.length) * 100);
      const selectedOpt = state.quizAnswers[q.question_id];

      container.innerHTML = `
        <div class="career-meta" style="margin-bottom:0.5rem">
          <span class="small muted">Question ${state.quizIndex + 1} of ${questions.length}</span>
          <span class="small muted">${pct}% Complete</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <h2 style="margin:0 0 0.4rem">${esc(q.question_text)}</h2>
        <p class="muted small" style="margin:0">Pick the option that describes you best.</p>
        <div class="quiz-options">
          ${q.options
            .map(
              (opt) => `
              <button class="quiz-option ${selectedOpt && selectedOpt.option_id === opt.option_id ? "selected" : ""}" data-opt-id="${opt.option_id}">
                ${esc(opt.option_text)}
              </button>`
            )
            .join("")}
        </div>
        <div class="career-meta" style="margin-top:1.4rem">
          <button class="btn btn-secondary" id="quizPrevBtn" ${state.quizIndex === 0 ? "disabled" : ""}>&larr; Previous</button>
          <button class="btn btn-primary" id="quizNextBtn">
            ${state.quizIndex === questions.length - 1 ? "See My Career Matches" : "Next Question &rarr;"}
          </button>
        </div>
      `;

      container.querySelectorAll(".quiz-option").forEach((btn) => {
        btn.onclick = () => {
          const optId = Number(btn.dataset.optId);
          state.quizAnswers[q.question_id] = q.options.find((o) => o.option_id === optId);
          renderQuiz();
        };
      });

      document.getElementById("quizPrevBtn").onclick = () => {
        if (state.quizIndex > 0) {
          state.quizIndex--;
          renderQuiz();
        }
      };

      document.getElementById("quizNextBtn").onclick = () => {
        if (!state.quizAnswers[q.question_id]) {
          toast("Please choose an option before continuing.", "error");
          return;
        }
        if (state.quizIndex < questions.length - 1) {
          state.quizIndex++;
          renderQuiz();
        } else {
          computeAndSaveQuizReport();
        }
      };
    }

    renderQuizHistory();
  }

  function computeAndSaveQuizReport() {
    const scores = { technical: 0, analytical: 0, creative: 0, interpersonal: 0, leadership: 0 };
    Object.values(state.quizAnswers).forEach((opt) => {
      scores[opt.trait_key] = (scores[opt.trait_key] || 0) + opt.weight;
    });

    const sortedTraits = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const topTrait = sortedTraits[0][0];
    const maxPossible = Math.max(1, sortedTraits[0][1]);

    const careers = PortalDB.getCareersWithDetails().map((c) => {
      const pScore = scores[c.primary_trait] || 0;
      const sScore = scores[c.secondary_trait] || 0;
      const raw = pScore * 1.35 + sScore * 0.85;
      const norm = Math.min(98, Math.max(58, Math.round(55 + (raw / (maxPossible * 2.1)) * 43)));
      return { ...c, matchScore: norm };
    });
    careers.sort((a, b) => b.matchScore - a.matchScore);

    const topMatches = careers.slice(0, 3);
    const user = PortalDB.getActiveUser();
    let savedToDb = false;
    if (user && user.role === "student") {
      PortalDB.saveQuizResult(user.user_id, topTrait, topMatches[0].career_id, topMatches[0].matchScore, scores);
      savedToDb = true;
    }

    state.quizCompletedReport = { scores, topTrait, topMatches, savedToDb };
    renderQuiz();
  }

  function renderQuizReport(container, report) {
    const maxVal = Math.max(1, ...Object.values(report.scores));
    const barsHtml = Object.entries(report.scores)
      .sort((a, b) => b[1] - a[1])
      .map(([trait, val]) => {
        const pct = Math.round((val / maxVal) * 100);
        return `
          <div class="trait-bar-row">
            <strong>${esc(TRAIT_LABELS[trait])}</strong>
            <div class="trait-bar-track"><div class="trait-bar-fill" style="width:${pct}%"></div></div>
            <span class="muted">${val} pts</span>
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="career-meta">
        <div>
          <span class="tag tag-teal">Top Aptitude: ${esc(TRAIT_LABELS[report.topTrait])}</span>
          <h2 style="margin:0.45rem 0 0.2rem">Your Personalized Career Matches</h2>
          <p class="muted small" style="margin:0">
            ${
              report.savedToDb
                ? "Saved to your SQL quiz_results history."
                : "Sign in as a Student to save this result to your profile history."
            }
          </p>
        </div>
        <button class="btn btn-secondary btn-sm" id="retakeFromReportBtn">Retake Assessment</button>
      </div>

      <div class="card" style="margin-top:1rem; background:var(--surface-alt); box-shadow:none">
        <strong>Trait Breakdown</strong>
        <div class="trait-bars">${barsHtml}</div>
      </div>

      <div class="grid-3" style="margin-top:1.15rem">
        ${report.topMatches
          .map(
            (c, idx) => `
          <article class="career-card">
            <div class="career-meta">
              <span class="tag tag-primary">#${idx + 1} Match &middot; ${c.matchScore}%</span>
              <span class="tag">${esc(c.category)}</span>
            </div>
            <h3>${esc(c.title)}</h3>
            <p class="muted small" style="margin:0; flex:1">${esc(c.summary)}</p>
            <div class="salary-line">${formatMoney(c.avg_salary_min)} &ndash; ${formatMoney(c.avg_salary_max)}</div>
            <div class="tags-row">
              <button class="btn btn-secondary btn-sm view-career-btn" data-career-id="${c.career_id}">View Skills &amp; Colleges</button>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;
    bindCareerCardEvents(container);
    document.getElementById("retakeFromReportBtn").onclick = resetQuiz;
  }

  function renderQuizHistory() {
    const user = PortalDB.getActiveUser();
    const section = document.getElementById("quizHistorySection");
    if (!user) {
      section.classList.add("hidden");
      return;
    }
    const db = PortalDB.loadDb();
    const results = db.quiz_results.filter((r) => user.role === "admin" || r.student_id === user.user_id);
    if (!results.length) {
      section.classList.add("hidden");
      return;
    }
    section.classList.remove("hidden");
    document.getElementById("quizHistoryList").innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Date</th><th>Top Trait</th><th>Recommended Career</th><th>Match Score</th></tr>
          </thead>
          <tbody>
            ${results
              .map((r) => {
                const career = db.careers.find((c) => c.career_id === r.recommended_career_id);
                return `
                  <tr>
                    <td>${esc(new Date(r.taken_at).toLocaleDateString())}</td>
                    <td><span class="tag tag-teal">${esc(TRAIT_LABELS[r.top_trait] || r.top_trait)}</span></td>
                    <td><strong>${esc(career ? career.title : "Career #" + r.recommended_career_id)}</strong></td>
                    <td><strong>${r.match_score}%</strong></td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function resetQuiz() {
    state.quizIndex = 0;
    state.quizAnswers = {};
    state.quizCompletedReport = null;
    renderQuiz();
  }

  // --- Careers View ---
  function renderCareers() {
    const careers = PortalDB.getCareersWithDetails();
    const catSelect = document.getElementById("careerCategoryFilter");
    const currentCat = catSelect.value || "all";
    const categories = [...new Set(careers.map((c) => c.category))].sort();
    catSelect.innerHTML =
      `<option value="all">All Categories</option>` +
      categories.map((cat) => `<option value="${esc(cat)}">${esc(cat)}</option>`).join("");
    catSelect.value = categories.includes(currentCat) || currentCat === "all" ? currentCat : "all";

    const query = document.getElementById("careerSearchInput").value.trim().toLowerCase();
    const trait = document.getElementById("careerTraitFilter").value;
    const sortBy = document.getElementById("careerSortSelect").value;

    let filtered = careers.filter((c) => {
      const skillText = c.skills.map((s) => s.skill_name.toLowerCase()).join(" ");
      const matchesQuery =
        !query ||
        c.title.toLowerCase().includes(query) ||
        c.summary.toLowerCase().includes(query) ||
        skillText.includes(query);
      const matchesCat = catSelect.value === "all" || c.category === catSelect.value;
      const matchesTrait =
        trait === "all" || c.primary_trait === trait || c.secondary_trait === trait;
      return matchesQuery && matchesCat && matchesTrait;
    });

    if (sortBy === "salary_desc") filtered.sort((a, b) => b.avg_salary_max - a.avg_salary_max);
    else if (sortBy === "salary_asc") filtered.sort((a, b) => a.avg_salary_min - b.avg_salary_min);
    else filtered.sort((a, b) => a.title.localeCompare(b.title));

    const grid = document.getElementById("careersGrid");
    grid.innerHTML = filtered.length
      ? filtered.map(careerCardHtml).join("")
      : `<div class="card" style="grid-column:1/-1"><p class="muted" style="margin:0">No careers match your filters. Try clearing the search box.</p></div>`;
    bindCareerCardEvents(grid);
  }

  // --- Colleges & Courses View ---
  function renderColleges() {
    const courses = PortalDB.getCoursesWithDetails();
    const query = document.getElementById("collegeSearchInput").value.trim().toLowerCase();
    const typeFilter = document.getElementById("collegeTypeFilter").value;
    const levelFilter = document.getElementById("courseLevelFilter").value;

    const filtered = courses.filter((co) => {
      const text = `${co.course_name} ${co.college_name} ${co.location} ${co.career_title}`.toLowerCase();
      return (
        (!query || text.includes(query)) &&
        (typeFilter === "all" || co.institution_type === typeFilter) &&
        (levelFilter === "all" || co.degree_level === levelFilter)
      );
    });

    const grid = document.getElementById("coursesGrid");
    grid.innerHTML = filtered.length
      ? filtered
          .map(
            (co) => `
          <article class="course-card">
            <div class="career-meta">
              <span class="tag tag-primary">${esc(co.degree_level)}</span>
              <span class="tag tag-teal">${esc(co.institution_type)}</span>
            </div>
            <h3 style="margin:0.65rem 0 0.2rem">${esc(co.course_name)}</h3>
            <p class="muted small" style="margin:0 0 0.7rem">
              <strong>${esc(co.college_name)}</strong> &middot; ${esc(co.location)}
            </p>
            <div class="tags-row" style="margin-bottom:0.75rem">
              <span class="tag">Target Career: ${esc(co.career_title)}</span>
              <span class="tag">${co.duration_months} Months</span>
              <span class="tag">${esc(co.accreditation)}</span>
            </div>
            <div class="career-meta">
              <span class="salary-line">${formatMoney(co.annual_fee_usd)} / year</span>
              <button class="btn btn-secondary btn-sm view-career-from-course" data-career-id="${co.career_id}">View Career Path</button>
            </div>
          </article>
        `
          )
          .join("")
      : `<div class="card" style="grid-column:1/-1"><p class="muted" style="margin:0">No courses match the selected criteria.</p></div>`;

    grid.querySelectorAll(".view-career-from-course").forEach((btn) => {
      btn.onclick = () => showCareerModal(Number(btn.dataset.careerId));
    });
  }

  // --- Counseling View ---
  function renderCounseling() {
    const user = PortalDB.getActiveUser();
    const counselors = PortalDB.getCounselorsWithProfiles();

    // Counselor Desk (only if logged in as counselor)
    const desk = document.getElementById("counselorWorkspace");
    if (user && user.role === "counselor") {
      desk.classList.remove("hidden");
      renderCounselorDesk(desk, user, counselors);
    } else {
      desk.classList.add("hidden");
    }

    // Counselor Cards
    document.getElementById("counselorsList").innerHTML = counselors
      .map(
        (cn) => `
        <article class="counselor-card">
          <div class="career-meta">
            <h3 style="margin:0">${esc(cn.full_name)}</h3>
            <span class="tag tag-teal">&#9733; ${Number(cn.rating || 4.8).toFixed(2)} &middot; ${cn.experience_yrs} yrs exp</span>
          </div>
          <p class="small" style="margin:0.35rem 0"><strong>${esc(cn.specialization)}</strong></p>
          <p class="muted small" style="margin:0 0 0.6rem">${esc(cn.bio)}</p>
          <div class="tags-row">
            ${cn.available_slots
              .split(",")
              .map((s) => `<span class="tag">${esc(s.trim())}</span>`)
              .join("")}
          </div>
        </article>
      `
      )
      .join("");

    // Populate Booking Form
    const counselorSelect = document.getElementById("bookCounselorSelect");
    const slotSelect = document.getElementById("bookSlotSelect");
    counselorSelect.innerHTML = counselors
      .map((cn) => `<option value="${cn.user_id}">${esc(cn.full_name)} (${esc(cn.specialization)})</option>`)
      .join("");

    function syncSlots() {
      const selected = counselors.find((c) => c.user_id === Number(counselorSelect.value));
      const slots = selected ? selected.available_slots.split(",").map((s) => s.trim()).filter(Boolean) : [];
      slotSelect.innerHTML = slots.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("");
    }
    counselorSelect.onchange = syncSlots;
    syncSlots();

    const dateInput = document.getElementById("bookDateInput");
    if (!dateInput.value) {
      const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      dateInput.value = tomorrow;
    }

    document.getElementById("bookingForm").onsubmit = (e) => {
      e.preventDefault();
      const active = PortalDB.getActiveUser();
      if (!active) {
        toast("Please sign in as a Student to book a session.", "error");
        openAuthModal("login");
        return;
      }
      const res = PortalDB.createBooking({
        student_id: active.user_id,
        counselor_id: counselorSelect.value,
        session_date: dateInput.value,
        time_slot: slotSelect.value,
        topic: document.getElementById("bookTopicInput").value,
        student_notes: document.getElementById("bookNotesInput").value
      });
      if (!res.ok) return toast(res.error, "error");
      document.getElementById("bookTopicInput").value = "";
      document.getElementById("bookNotesInput").value = "";
      toast("Counseling session request submitted!");
      renderCounseling();
    };

    // My Sessions Table
    const sessionsWrap = document.getElementById("mySessionsList");
    if (!user) {
      sessionsWrap.innerHTML = `<p class="muted" style="margin:0">Sign in to view your booked counseling sessions.</p>`;
      return;
    }
    const sessions = PortalDB.getSessionsWithDetails().filter(
      (s) => user.role === "admin" || s.student_id === user.user_id || s.counselor_id === user.user_id
    );
    if (!sessions.length) {
      sessionsWrap.innerHTML = `<p class="muted" style="margin:0">No counseling sessions booked yet. Use the booking form to schedule one.</p>`;
      return;
    }
    sessionsWrap.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Date &amp; Slot</th><th>Counselor</th><th>Topic &amp; Notes</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            ${sessions
              .map(
                (s) => `
              <tr>
                <td><strong>${esc(s.session_date)}</strong><br><span class="small muted">${esc(s.time_slot)}</span></td>
                <td>${esc(s.counselor_name)}</td>
                <td>
                  <strong>${esc(s.topic)}</strong>
                  ${s.student_notes ? `<div class="small muted">Student: ${esc(s.student_notes)}</div>` : ""}
                  ${s.counselor_notes ? `<div class="small" style="color:var(--teal)">Counselor: ${esc(s.counselor_notes)}</div>` : ""}
                </td>
                <td>${statusTag(s.status)}</td>
                <td>
                  ${
                    s.status === "pending" || s.status === "confirmed"
                      ? `<button class="btn btn-danger-outline btn-sm cancel-session-btn" data-session-id="${s.session_id}">Cancel</button>`
                      : `<span class="small muted">&mdash;</span>`
                  }
                </td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
    sessionsWrap.querySelectorAll(".cancel-session-btn").forEach((btn) => {
      btn.onclick = () => {
        PortalDB.updateSessionStatus(btn.dataset.sessionId, "cancelled");
        toast("Session cancelled.");
        renderCounseling();
      };
    });
  }

  function renderCounselorDesk(deskEl, user, counselors) {
    const myProfile = counselors.find((c) => c.user_id === user.user_id) || {};
    const myBookings = PortalDB.getSessionsWithDetails().filter((s) => s.counselor_id === user.user_id);

    deskEl.innerHTML = `
      <div class="card" style="margin-bottom:1.5rem; border-left:4px solid var(--primary)">
        <div class="section-head" style="margin-bottom:0.8rem">
          <div>
            <h2>Counselor Desk &mdash; ${esc(user.full_name)}</h2>
            <p class="muted small">Review student requests, update session status, and manage your available time slots.</p>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Student</th><th>Date &amp; Slot</th><th>Topic</th><th>Status &amp; Notes</th><th>Update</th></tr>
            </thead>
            <tbody>
              ${
                myBookings.length
                  ? myBookings
                      .map(
                        (b) => `
                <tr>
                  <td><strong>${esc(b.student_name)}</strong><br><span class="small muted">${esc(b.student_email)}</span></td>
                  <td>${esc(b.session_date)}<br><span class="small muted">${esc(b.time_slot)}</span></td>
                  <td><strong>${esc(b.topic)}</strong><div class="small muted">${esc(b.student_notes)}</div></td>
                  <td>
                    <div style="margin-bottom:0.4rem">${statusTag(b.status)}</div>
                    <input type="text" class="input counselor-note-input" data-session-id="${b.session_id}" value="${esc(b.counselor_notes)}" placeholder="Add guidance notes..." />
                  </td>
                  <td>
                    <div class="tags-row">
                      <button class="btn btn-primary btn-sm desk-status-btn" data-id="${b.session_id}" data-status="confirmed">Confirm</button>
                      <button class="btn btn-secondary btn-sm desk-status-btn" data-id="${b.session_id}" data-status="completed">Complete</button>
                      <button class="btn btn-danger-outline btn-sm desk-status-btn" data-id="${b.session_id}" data-status="cancelled">Cancel</button>
                    </div>
                  </td>
                </tr>
              `
                      )
                      .join("")
                  : `<tr><td colspan="5" class="muted">No student bookings assigned to you yet.</td></tr>`
              }
            </tbody>
          </table>
        </div>

        <form id="counselorProfileForm" class="form-stack" style="margin-top:1.25rem; padding-top:1rem; border-top:1px solid var(--border)">
          <strong>Update Your Counselor Profile &amp; Time Slots</strong>
          <div class="form-row-2">
            <label class="field">
              <span>Specialization</span>
              <input type="text" id="cpSpec" class="input" value="${esc(myProfile.specialization || "")}" required />
            </label>
            <label class="field">
              <span>Available Slots (comma-separated)</span>
              <input type="text" id="cpSlots" class="input" value="${esc(myProfile.available_slots || "")}" required />
            </label>
          </div>
          <label class="field">
            <span>Bio</span>
            <input type="text" id="cpBio" class="input" value="${esc(myProfile.bio || "")}" />
          </label>
          <div><button type="submit" class="btn btn-secondary btn-sm">Save Counselor Profile</button></div>
        </form>
      </div>
    `;

    deskEl.querySelectorAll(".desk-status-btn").forEach((btn) => {
      btn.onclick = () => {
        const noteInput = deskEl.querySelector(`.counselor-note-input[data-session-id="${btn.dataset.id}"]`);
        PortalDB.updateSessionStatus(btn.dataset.id, btn.dataset.status, noteInput ? noteInput.value : "");
        toast(`Session marked ${btn.dataset.status}.`);
        renderCounseling();
      };
    });

    document.getElementById("counselorProfileForm").onsubmit = (e) => {
      e.preventDefault();
      PortalDB.updateCounselorProfile(user.user_id, {
        specialization: document.getElementById("cpSpec").value,
        available_slots: document.getElementById("cpSlots").value,
        bio: document.getElementById("cpBio").value
      });
      toast("Counselor profile updated.");
      renderCounseling();
    };
  }

  // --- Admin & SQL View ---
  function renderAdmin() {
    document.querySelectorAll("#adminTabs .tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.adminTab === state.adminTab);
      btn.onclick = () => {
        state.adminTab = btn.dataset.adminTab;
        renderAdmin();
      };
    });

    const root = document.getElementById("adminTabContent");
    const db = PortalDB.loadDb();

    if (state.adminTab === "overview") {
      root.innerHTML = `
        <div class="grid-4">
          <div class="card"><span class="muted small">Registered Users</span><h2 style="margin:0.2rem 0 0">${db.users.length}</h2></div>
          <div class="card"><span class="muted small">Career Paths</span><h2 style="margin:0.2rem 0 0">${db.careers.length}</h2></div>
          <div class="card"><span class="muted small">Colleges / Courses</span><h2 style="margin:0.2rem 0 0">${db.colleges.length} / ${db.courses.length}</h2></div>
          <div class="card"><span class="muted small">Quiz Attempts / Sessions</span><h2 style="margin:0.2rem 0 0">${db.quiz_results.length} / ${db.counseling_sessions.length}</h2></div>
        </div>
        <div class="card" style="margin-top:1.15rem">
          <h3 style="margin-top:0">Relational SQL Architecture Summary</h3>
          <p class="muted small">All frontend modules map 1-to-1 to the 10 normalized tables defined in <code>sql/schema.sql</code> and populated in <code>sql/seed.sql</code>. Use the <strong>SQL Table Viewer</strong> tab to inspect live records or <strong>Export Live .SQL</strong> to download current INSERT statements.</p>
        </div>
      `;
    } else if (state.adminTab === "careers") {
      renderAdminCareers(root);
    } else if (state.adminTab === "colleges") {
      renderAdminColleges(root);
    } else if (state.adminTab === "users") {
      renderAdminUsersAndSessions(root);
    } else if (state.adminTab === "sql") {
      renderAdminSqlViewer(root, db);
    }
  }

  function renderAdminCareers(root) {
    const careers = PortalDB.getCareersWithDetails();
    root.innerHTML = `
      <div class="grid-2" style="align-items:start">
        <div class="card">
          <h3 style="margin-top:0">Add New Career Path</h3>
          <form id="adminCareerForm" class="form-stack">
            <label class="field"><span>Title</span><input id="acTitle" class="input" placeholder="e.g. Cloud Security Architect" required /></label>
            <div class="form-row-2">
              <label class="field"><span>Category</span><input id="acCategory" class="input" placeholder="Technology" required /></label>
              <label class="field"><span>Growth Outlook</span><input id="acGrowth" class="input" placeholder="High (+18%)" required /></label>
            </div>
            <div class="form-row-2">
              <label class="field"><span>Min Salary (USD)</span><input type="number" id="acMin" class="input" value="70000" required /></label>
              <label class="field"><span>Max Salary (USD)</span><input type="number" id="acMax" class="input" value="140000" required /></label>
            </div>
            <div class="form-row-2">
              <label class="field"><span>Primary Trait</span>
                <select id="acTrait1" class="input">
                  <option value="technical">Technical</option>
                  <option value="analytical">Analytical</option>
                  <option value="creative">Creative</option>
                  <option value="interpersonal">Interpersonal</option>
                  <option value="leadership">Leadership</option>
                </select>
              </label>
              <label class="field"><span>Secondary Trait</span>
                <select id="acTrait2" class="input">
                  <option value="analytical">Analytical</option>
                  <option value="technical">Technical</option>
                  <option value="creative">Creative</option>
                  <option value="interpersonal">Interpersonal</option>
                  <option value="leadership">Leadership</option>
                </select>
              </label>
            </div>
            <label class="field"><span>Education Requirement</span><input id="acEdu" class="input" placeholder="B.S. in Computer Science" required /></label>
            <label class="field"><span>Skills (comma-separated)</span><input id="acSkills" class="input" placeholder="SQL, Cloud IAM, Risk Auditing" required /></label>
            <label class="field"><span>Summary</span><textarea id="acSummary" class="input" rows="2" required></textarea></label>
            <button type="submit" class="btn btn-primary">Insert Career Row</button>
          </form>
        </div>

        <div class="card">
          <h3 style="margin-top:0">Existing Careers (${careers.length})</h3>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Title</th><th>Category</th><th>Salary</th><th>Action</th></tr></thead>
              <tbody>
                ${careers
                  .map(
                    (c) => `
                  <tr>
                    <td><strong>${esc(c.title)}</strong></td>
                    <td>${esc(c.category)}</td>
                    <td>${formatMoney(c.avg_salary_min)}&ndash;${formatMoney(c.avg_salary_max)}</td>
                    <td><button class="btn btn-danger-outline btn-sm del-career-btn" data-id="${c.career_id}">Delete</button></td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    document.getElementById("adminCareerForm").onsubmit = (e) => {
      e.preventDefault();
      PortalDB.saveCareer({
        title: document.getElementById("acTitle").value,
        category: document.getElementById("acCategory").value,
        growth_outlook: document.getElementById("acGrowth").value,
        avg_salary_min: document.getElementById("acMin").value,
        avg_salary_max: document.getElementById("acMax").value,
        primary_trait: document.getElementById("acTrait1").value,
        secondary_trait: document.getElementById("acTrait2").value,
        education_req: document.getElementById("acEdu").value,
        skills_csv: document.getElementById("acSkills").value,
        summary: document.getElementById("acSummary").value
      });
      toast("Career inserted into SQL store.");
      renderAdmin();
    };

    root.querySelectorAll(".del-career-btn").forEach((btn) => {
      btn.onclick = () => {
        PortalDB.deleteCareer(btn.dataset.id);
        toast("Career removed.");
        renderAdmin();
      };
    });
  }

  function renderAdminColleges(root) {
    const db = PortalDB.loadDb();
    const courses = PortalDB.getCoursesWithDetails();
    root.innerHTML = `
      <div class="grid-2" style="align-items:start">
        <div class="stack-md">
          <div class="card">
            <h3 style="margin-top:0">Add College / Institution</h3>
            <form id="adminCollegeForm" class="form-stack">
              <label class="field"><span>College Name</span><input id="colName" class="input" required /></label>
              <div class="form-row-2">
                <label class="field"><span>Location</span><input id="colLoc" class="input" placeholder="City, Country" required /></label>
                <label class="field"><span>Type</span>
                  <select id="colType" class="input">
                    <option value="Public">Public</option>
                    <option value="Private">Private</option>
                    <option value="Online / Hybrid">Online / Hybrid</option>
                  </select>
                </label>
              </div>
              <label class="field"><span>Accreditation</span><input id="colAcc" class="input" placeholder="ABET / NAAC A+" /></label>
              <button type="submit" class="btn btn-primary btn-sm">Add College</button>
            </form>
          </div>

          <div class="card">
            <h3 style="margin-top:0">Add Course Program</h3>
            <form id="adminCourseForm" class="form-stack">
              <label class="field"><span>Course Name</span><input id="crsName" class="input" required /></label>
              <div class="form-row-2">
                <label class="field"><span>College</span>
                  <select id="crsCollege" class="input">
                    ${db.colleges.map((c) => `<option value="${c.college_id}">${esc(c.name)}</option>`).join("")}
                  </select>
                </label>
                <label class="field"><span>Target Career</span>
                  <select id="crsCareer" class="input">
                    ${db.careers.map((c) => `<option value="${c.career_id}">${esc(c.title)}</option>`).join("")}
                  </select>
                </label>
              </div>
              <div class="form-row-2">
                <label class="field"><span>Degree Level</span>
                  <select id="crsLevel" class="input">
                    <option value="Bachelor">Bachelor</option>
                    <option value="Master">Master</option>
                    <option value="Certificate">Certificate</option>
                  </select>
                </label>
                <label class="field"><span>Duration (Months)</span><input type="number" id="crsDur" class="input" value="36" required /></label>
              </div>
              <label class="field"><span>Annual Fee (USD)</span><input type="number" id="crsFee" class="input" value="5000" required /></label>
              <button type="submit" class="btn btn-primary btn-sm">Add Course</button>
            </form>
          </div>
        </div>

        <div class="card">
          <h3 style="margin-top:0">Courses Directory (${courses.length})</h3>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Course</th><th>College</th><th>Career</th><th>Action</th></tr></thead>
              <tbody>
                ${courses
                  .map(
                    (co) => `
                  <tr>
                    <td><strong>${esc(co.course_name)}</strong><br><span class="small muted">${esc(co.degree_level)} &middot; ${formatMoney(co.annual_fee_usd)}</span></td>
                    <td>${esc(co.college_name)}</td>
                    <td>${esc(co.career_title)}</td>
                    <td><button class="btn btn-danger-outline btn-sm del-course-btn" data-id="${co.course_id}">Delete</button></td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    document.getElementById("adminCollegeForm").onsubmit = (e) => {
      e.preventDefault();
      PortalDB.saveCollege({
        name: document.getElementById("colName").value,
        location: document.getElementById("colLoc").value,
        institution_type: document.getElementById("colType").value,
        accreditation: document.getElementById("colAcc").value,
        website_url: ""
      });
      toast("College added.");
      renderAdmin();
    };

    document.getElementById("adminCourseForm").onsubmit = (e) => {
      e.preventDefault();
      PortalDB.saveCourse({
        course_name: document.getElementById("crsName").value,
        college_id: document.getElementById("crsCollege").value,
        career_id: document.getElementById("crsCareer").value,
        degree_level: document.getElementById("crsLevel").value,
        duration_months: document.getElementById("crsDur").value,
        annual_fee_usd: document.getElementById("crsFee").value
      });
      toast("Course added.");
      renderAdmin();
    };

    root.querySelectorAll(".del-course-btn").forEach((btn) => {
      btn.onclick = () => {
        PortalDB.deleteCourse(btn.dataset.id);
        toast("Course deleted.");
        renderAdmin();
      };
    });
  }

  function renderAdminUsersAndSessions(root) {
    const db = PortalDB.loadDb();
    const sessions = PortalDB.getSessionsWithDetails();
    root.innerHTML = `
      <div class="stack-md">
        <div class="card">
          <h3 style="margin-top:0">Registered Users (${db.users.length})</h3>
          <div class="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Stream / Dept</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${db.users
                  .map(
                    (u) => `
                  <tr>
                    <td>#${u.user_id}</td>
                    <td><strong>${esc(u.full_name)}</strong></td>
                    <td>${esc(u.email)}</td>
                    <td><span class="tag">${esc(u.role)}</span></td>
                    <td>${esc(u.stream_or_dept)}</td>
                    <td>${u.is_active ? `<span class="tag tag-success">Active</span>` : `<span class="tag tag-danger">Suspended</span>`}</td>
                    <td>
                      ${
                        u.role === "admin"
                          ? `<span class="small muted">Protected</span>`
                          : `<button class="btn btn-secondary btn-sm toggle-user-btn" data-id="${u.user_id}">${u.is_active ? "Suspend" : "Activate"}</button>`
                      }
                    </td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <h3 style="margin-top:0">All Counseling Bookings (${sessions.length})</h3>
          <div class="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Student</th><th>Counselor</th><th>Date &amp; Slot</th><th>Topic</th><th>Status</th><th>Update</th></tr></thead>
              <tbody>
                ${sessions
                  .map(
                    (s) => `
                  <tr>
                    <td>#${s.session_id}</td>
                    <td>${esc(s.student_name)}</td>
                    <td>${esc(s.counselor_name)}</td>
                    <td>${esc(s.session_date)} (${esc(s.time_slot)})</td>
                    <td>${esc(s.topic)}</td>
                    <td>${statusTag(s.status)}</td>
                    <td>
                      <select class="input admin-session-status" data-id="${s.session_id}" style="min-width:130px">
                        ${["pending", "confirmed", "completed", "cancelled"]
                          .map((st) => `<option value="${st}" ${s.status === st ? "selected" : ""}>${st}</option>`)
                          .join("")}
                      </select>
                    </td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll(".toggle-user-btn").forEach((btn) => {
      btn.onclick = () => {
        PortalDB.toggleUserActive(btn.dataset.id);
        toast("User status updated.");
        renderAdmin();
      };
    });

    root.querySelectorAll(".admin-session-status").forEach((sel) => {
      sel.onchange = () => {
        PortalDB.updateSessionStatus(sel.dataset.id, sel.value);
        toast(`Booking #${sel.dataset.id} updated to ${sel.value}.`);
        renderAdmin();
      };
    });
  }

  function renderAdminSqlViewer(root, db) {
    const tables = [
      "users",
      "counselor_profiles",
      "careers",
      "skills",
      "career_skills",
      "colleges",
      "courses",
      "quiz_results",
      "counseling_sessions"
    ];
    const rows = db[state.sqlInspectTable] || [];
    const cols = rows.length ? Object.keys(rows[0]) : [];

    root.innerHTML = `
      <div class="card">
        <div class="career-meta" style="margin-bottom:0.85rem">
          <div>
            <strong>SELECT * FROM <code>${esc(state.sqlInspectTable)}</code>;</strong>
            <span class="muted small" style="margin-left:0.5rem">(${rows.length} row(s))</span>
          </div>
          <select id="sqlTableSelect" class="input" style="max-width:240px">
            ${tables.map((t) => `<option value="${t}" ${t === state.sqlInspectTable ? "selected" : ""}>${t} (${(db[t] || []).length})</option>`).join("")}
          </select>
        </div>

        <div class="table-wrap">
          ${
            rows.length
              ? `<table>
                  <thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
                  <tbody>
                    ${rows
                      .map(
                        (r) =>
                          `<tr>${cols
                            .map((c) => `<td class="small">${esc(typeof r[c] === "object" ? JSON.stringify(r[c]) : r[c])}</td>`)
                            .join("")}</tr>`
                      )
                      .join("")}
                  </tbody>
                </table>`
              : `<p class="muted">Table is currently empty.</p>`
          }
        </div>
      </div>
    `;

    document.getElementById("sqlTableSelect").onchange = (e) => {
      state.sqlInspectTable = e.target.value;
      renderAdmin();
    };
  }

  // --- Initialization ---
  function init() {
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        navigate(btn.dataset.nav);
      });
    });

    document.getElementById("navToggle").onclick = () => {
      document.getElementById("navLinks").classList.toggle("open");
    };

    document.getElementById("modalCloseBtn").onclick = closeModal;
    document.getElementById("modalBackdrop").onclick = (e) => {
      if (e.target.id === "modalBackdrop") closeModal();
    };

    document.getElementById("restartQuizBtn").onclick = resetQuiz;

    ["careerSearchInput", "careerCategoryFilter", "careerTraitFilter", "careerSortSelect"].forEach((id) => {
      document.getElementById(id).addEventListener("input", renderCareers);
      document.getElementById(id).addEventListener("change", renderCareers);
    });

    ["collegeSearchInput", "collegeTypeFilter", "courseLevelFilter"].forEach((id) => {
      document.getElementById(id).addEventListener("input", renderColleges);
      document.getElementById(id).addEventListener("change", renderColleges);
    });

    document.getElementById("exportSqlBtn").onclick = () => {
      const sqlText = PortalDB.exportToSql();
      const blob = new Blob([sqlText], { type: "application/sql" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "career_guidance_portal_export.sql";
      a.click();
      URL.revokeObjectURL(url);
      toast("Live database exported as .sql file.");
    };

    document.getElementById("resetDbBtn").onclick = () => {
      PortalDB.resetDatabase();
      toast("Database restored to initial SQL seed state.");
      renderCurrentView();
    };

    renderCurrentView();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
