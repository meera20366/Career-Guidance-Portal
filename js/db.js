/**
 * PathFinder Client-Side Relational Store
 * Mirrors sql/schema.sql and sql/seed.sql in localStorage so the portal runs
 * directly in any browser without a server, while supporting SQL export.
 */
(function (global) {
  const STORAGE_KEY = "pathfinder_sql_db_v1";
  const SESSION_KEY = "pathfinder_active_user_v1";

  function createSeedState() {
    return {
      users: [
        { user_id: 1, full_name: "Aarav Sharma", email: "student@careerguide.edu", password_hash: "student123", role: "student", stream_or_dept: "Computer Science & Math", education_level: "Undergraduate (Year 2)", is_active: true, created_at: "2026-12-01T09:00:00Z" },
        { user_id: 2, full_name: "Priya Nair", email: "priya.nair@careerguide.edu", password_hash: "priya123", role: "student", stream_or_dept: "Biology & Chemistry", education_level: "High School Senior", is_active: true, created_at: "2026-12-02T10:30:00Z" },
        { user_id: 3, full_name: "Dr. Meera Krishnan", email: "counselor@careerguide.edu", password_hash: "counselor123", role: "counselor", stream_or_dept: "STEM & Tech Careers", education_level: "Ph.D. Career Psychology", is_active: true, created_at: "2026-11-20T08:00:00Z" },
        { user_id: 4, full_name: "Rohan Verma", email: "rohan.verma@careerguide.edu", password_hash: "rohan123", role: "counselor", stream_or_dept: "Business, Design & Global Admissions", education_level: "MBA, Certified Career Coach", is_active: true, created_at: "2026-11-22T08:00:00Z" },
        { user_id: 5, full_name: "Portal Admin", email: "admin@careerguide.edu", password_hash: "admin123", role: "admin", stream_or_dept: "Administration", education_level: "System Administrator", is_active: true, created_at: "2026-11-15T08:00:00Z" }
      ],
      counselor_profiles: [
        { counselor_id: 3, specialization: "Software, Data Science & Engineering Pathways", experience_yrs: 11, bio: "Helps students map technical strengths to high-growth engineering, AI, and research careers.", available_slots: "09:30 AM, 11:30 AM, 03:00 PM, 05:00 PM", rating: 4.92 },
        { counselor_id: 4, specialization: "Product Design, Finance & International Universities", experience_yrs: 8, bio: "Guides students through portfolio building, business degrees, and scholarship applications.", available_slots: "10:00 AM, 01:30 PM, 04:00 PM, 06:00 PM", rating: 4.85 }
      ],
      careers: [
        { career_id: 1, title: "Full-Stack Software Engineer", category: "Technology", summary: "Design, build, and maintain end-to-end web platforms, APIs, and scalable cloud services.", avg_salary_min: 75000, avg_salary_max: 145000, growth_outlook: "Very High (+22%)", education_req: "B.S. in Computer Science or Bootcamp + Portfolio", primary_trait: "technical", secondary_trait: "analytical" },
        { career_id: 2, title: "Data Scientist & AI Analyst", category: "Technology", summary: "Extract insights from complex datasets using statistical modeling, SQL, and machine learning.", avg_salary_min: 85000, avg_salary_max: 160000, growth_outlook: "Very High (+35%)", education_req: "B.S./M.S. in Data Science, Statistics, or CS", primary_trait: "analytical", secondary_trait: "technical" },
        { career_id: 3, title: "UX / Product Designer", category: "Design & Media", summary: "Research user behavior, craft wireframes and prototypes, and shape intuitive digital products.", avg_salary_min: 68000, avg_salary_max: 128000, growth_outlook: "High (+16%)", education_req: "B.Des. / HCI Certificate + Design Portfolio", primary_trait: "creative", secondary_trait: "interpersonal" },
        { career_id: 4, title: "Financial & Investment Analyst", category: "Business & Finance", summary: "Evaluate market trends, build valuation models, and advise organizations on capital allocation.", avg_salary_min: 70000, avg_salary_max: 138000, growth_outlook: "Steady (+9%)", education_req: "B.Com / BBA / B.S. in Finance + CFA Track", primary_trait: "analytical", secondary_trait: "leadership" },
        { career_id: 5, title: "Clinical Psychologist & Counselor", category: "Healthcare", summary: "Assess mental health needs, provide evidence-based therapy, and guide personal well-being.", avg_salary_min: 62000, avg_salary_max: 112000, growth_outlook: "High (+14%)", education_req: "M.A./Psy.D. in Clinical Psychology + Licensure", primary_trait: "interpersonal", secondary_trait: "analytical" },
        { career_id: 6, title: "Biomedical Engineer", category: "Engineering", summary: "Combine engineering principles with medical sciences to create diagnostic devices and prosthetics.", avg_salary_min: 72000, avg_salary_max: 132000, growth_outlook: "High (+10%)", education_req: "B.Tech / B.S. in Biomedical Engineering", primary_trait: "technical", secondary_trait: "interpersonal" },
        { career_id: 7, title: "Product Manager", category: "Business & Finance", summary: "Define product strategy, align engineering and design teams, and ship customer-centric features.", avg_salary_min: 90000, avg_salary_max: 165000, growth_outlook: "High (+15%)", education_req: "Bachelor in Tech/Business + Product Experience", primary_trait: "leadership", secondary_trait: "analytical" },
        { career_id: 8, title: "Environmental & Sustainability Specialist", category: "Science & Policy", summary: "Analyze ecological impact, design green compliance programs, and lead ESG initiatives.", avg_salary_min: 58000, avg_salary_max: 105000, growth_outlook: "High (+13%)", education_req: "B.S./M.S. in Environmental Science or Policy", primary_trait: "interpersonal", secondary_trait: "creative" }
      ],
      skills: [
        { skill_id: 1, skill_name: "SQL & Relational Databases", skill_type: "technical" },
        { skill_id: 2, skill_name: "JavaScript & HTML/CSS", skill_type: "technical" },
        { skill_id: 3, skill_name: "Python & Machine Learning", skill_type: "technical" },
        { skill_id: 4, skill_name: "Statistical Modeling", skill_type: "analytical" },
        { skill_id: 5, skill_name: "Figma & Wireframing", skill_type: "creative" },
        { skill_id: 6, skill_name: "User Research & Empathy", skill_type: "interpersonal" },
        { skill_id: 7, skill_name: "Financial Modeling", skill_type: "analytical" },
        { skill_id: 8, skill_name: "Strategic Communication", skill_type: "interpersonal" },
        { skill_id: 9, skill_name: "Systems Architecture", skill_type: "technical" },
        { skill_id: 10, skill_name: "Clinical Assessment", skill_type: "interpersonal" },
        { skill_id: 11, skill_name: "Biomechanics & Lab Instrumentation", skill_type: "technical" },
        { skill_id: 12, skill_name: "Roadmap Prioritization", skill_type: "analytical" }
      ],
      career_skills: [
        { career_id: 1, skill_id: 1, importance: "core" },
        { career_id: 1, skill_id: 2, importance: "core" },
        { career_id: 1, skill_id: 9, importance: "recommended" },
        { career_id: 2, skill_id: 1, importance: "core" },
        { career_id: 2, skill_id: 3, importance: "core" },
        { career_id: 2, skill_id: 4, importance: "core" },
        { career_id: 3, skill_id: 5, importance: "core" },
        { career_id: 3, skill_id: 6, importance: "core" },
        { career_id: 3, skill_id: 2, importance: "recommended" },
        { career_id: 4, skill_id: 7, importance: "core" },
        { career_id: 4, skill_id: 4, importance: "core" },
        { career_id: 4, skill_id: 8, importance: "recommended" },
        { career_id: 5, skill_id: 10, importance: "core" },
        { career_id: 5, skill_id: 6, importance: "core" },
        { career_id: 5, skill_id: 8, importance: "core" },
        { career_id: 6, skill_id: 11, importance: "core" },
        { career_id: 6, skill_id: 4, importance: "recommended" },
        { career_id: 6, skill_id: 9, importance: "recommended" },
        { career_id: 7, skill_id: 12, importance: "core" },
        { career_id: 7, skill_id: 8, importance: "core" },
        { career_id: 7, skill_id: 6, importance: "recommended" },
        { career_id: 8, skill_id: 4, importance: "core" },
        { career_id: 8, skill_id: 8, importance: "core" },
        { career_id: 8, skill_id: 6, importance: "recommended" }
      ],
      colleges: [
        { college_id: 1, name: "National Institute of Technology & Computing", location: "Bengaluru, IN", institution_type: "Public", accreditation: "NAAC A++ / ABET", website_url: "https://nitc.example.edu" },
        { college_id: 2, name: "Horizon School of Design & Digital Arts", location: "Mumbai, IN", institution_type: "Private", accreditation: "UGC Recognized", website_url: "https://horizondesign.example.edu" },
        { college_id: 3, name: "Apex Global Business & Finance Institute", location: "Singapore / Online", institution_type: "Online / Hybrid", accreditation: "AACSB Accredited", website_url: "https://apexfinance.example.edu" },
        { college_id: 4, name: "Meridian Health & Life Sciences University", location: "Chennai, IN", institution_type: "Public", accreditation: "MCI / NAAC A+", website_url: "https://meridianhealth.example.edu" },
        { college_id: 5, name: "Pacific Valley Engineering & Sustainability Hub", location: "Austin, US", institution_type: "Private", accreditation: "ABET Accredited", website_url: "https://pacificvalley.example.edu" }
      ],
      courses: [
        { course_id: 1, college_id: 1, career_id: 1, course_name: "B.Tech in Computer Science & Web Systems", degree_level: "Bachelor", duration_months: 48, annual_fee_usd: 4200 },
        { course_id: 2, college_id: 1, career_id: 2, course_name: "M.S. in Applied Data Science & SQL Engineering", degree_level: "Master", duration_months: 24, annual_fee_usd: 6500 },
        { course_id: 3, college_id: 2, career_id: 3, course_name: "B.Des in Human-Computer Interaction & UX", degree_level: "Bachelor", duration_months: 48, annual_fee_usd: 7800 },
        { course_id: 4, college_id: 3, career_id: 4, course_name: "B.B.A. in Quantitative Finance & Markets", degree_level: "Bachelor", duration_months: 36, annual_fee_usd: 8900 },
        { course_id: 5, college_id: 4, career_id: 5, course_name: "M.Sc. in Clinical & Counseling Psychology", degree_level: "Master", duration_months: 24, annual_fee_usd: 5100 },
        { course_id: 6, college_id: 4, career_id: 6, course_name: "B.Tech in Biomedical Devices & Bioinformatics", degree_level: "Bachelor", duration_months: 48, annual_fee_usd: 5600 },
        { course_id: 7, college_id: 3, career_id: 7, course_name: "Executive Certificate in Product Management", degree_level: "Certificate", duration_months: 9, annual_fee_usd: 3400 },
        { course_id: 8, college_id: 5, career_id: 8, course_name: "M.S. in Environmental Systems & ESG Policy", degree_level: "Master", duration_months: 24, annual_fee_usd: 9200 }
      ],
      quiz_questions: [
        {
          question_id: 1,
          question_text: "When starting a new group project, which role do you naturally gravitate toward?",
          options: [
            { option_id: 1, option_text: "Building the working prototype, database, or technical system", trait_key: "technical", weight: 3 },
            { option_id: 2, option_text: "Researching data, spotting patterns, and verifying logic", trait_key: "analytical", weight: 3 },
            { option_id: 3, option_text: "Sketching the visual concept, layout, or storytelling angle", trait_key: "creative", weight: 3 },
            { option_id: 4, option_text: "Coordinating teammates, timeline, and final presentation", trait_key: "leadership", weight: 3 }
          ]
        },
        {
          question_id: 2,
          question_text: "Which kind of problem feels most rewarding to solve?",
          options: [
            { option_id: 5, option_text: "Debugging a slow query or automating a repetitive workflow", trait_key: "technical", weight: 3 },
            { option_id: 6, option_text: "Understanding why people behave a certain way and supporting them", trait_key: "interpersonal", weight: 3 },
            { option_id: 7, option_text: "Evaluating numbers to predict risks and better returns", trait_key: "analytical", weight: 3 },
            { option_id: 8, option_text: "Redesigning a confusing experience so it feels effortless", trait_key: "creative", weight: 3 }
          ]
        },
        {
          question_id: 3,
          question_text: "What kind of school or college subject energizes you most?",
          options: [
            { option_id: 9, option_text: "Computer Science, Coding, or Engineering Labs", trait_key: "technical", weight: 3 },
            { option_id: 10, option_text: "Mathematics, Statistics, or Economics", trait_key: "analytical", weight: 3 },
            { option_id: 11, option_text: "Psychology, Biology, or Social Impact Studies", trait_key: "interpersonal", weight: 3 },
            { option_id: 12, option_text: "Visual Arts, Media, or Design Thinking", trait_key: "creative", weight: 3 }
          ]
        },
        {
          question_id: 4,
          question_text: "How do you prefer to spend a typical workday in your future career?",
          options: [
            { option_id: 13, option_text: "Deep focus writing code, configuring tools, or testing hardware", trait_key: "technical", weight: 2 },
            { option_id: 14, option_text: "Meeting clients or patients 1-on-1 to listen and advise", trait_key: "interpersonal", weight: 3 },
            { option_id: 15, option_text: "Leading strategy discussions and aligning cross-functional goals", trait_key: "leadership", weight: 3 },
            { option_id: 16, option_text: "Analyzing dashboards, spreadsheets, and market reports", trait_key: "analytical", weight: 2 }
          ]
        },
        {
          question_id: 5,
          question_text: "If you had to launch a campus initiative in 30 days, what would you own?",
          options: [
            { option_id: 17, option_text: "The website, sign-up portal, and SQL database", trait_key: "technical", weight: 2 },
            { option_id: 18, option_text: "Branding, posters, and user experience flow", trait_key: "creative", weight: 3 },
            { option_id: 19, option_text: "Budgeting, sponsor ROI, and attendance metrics", trait_key: "analytical", weight: 2 },
            { option_id: 20, option_text: "Pitching stakeholders and recruiting volunteers", trait_key: "leadership", weight: 3 }
          ]
        },
        {
          question_id: 6,
          question_text: "Friends usually come to you for help when they need:",
          options: [
            { option_id: 21, option_text: "Tech troubleshooting or building something from scratch", trait_key: "technical", weight: 2 },
            { option_id: 22, option_text: "Empathetic listening and thoughtful personal advice", trait_key: "interpersonal", weight: 3 },
            { option_id: 23, option_text: "Breaking down a tough decision with pros, cons, and data", trait_key: "analytical", weight: 2 },
            { option_id: 24, option_text: "Fresh creative ideas or organizing everyone into action", trait_key: "leadership", weight: 2 }
          ]
        },
        {
          question_id: 7,
          question_text: "Which achievement would make you proudest 5 years after graduation?",
          options: [
            { option_id: 25, option_text: "Shipping software or medical tech used by thousands daily", trait_key: "technical", weight: 3 },
            { option_id: 26, option_text: "Leading a product or business unit to measurable growth", trait_key: "leadership", weight: 3 },
            { option_id: 27, option_text: "Winning recognition for an intuitive, human-centered design", trait_key: "creative", weight: 3 },
            { option_id: 28, option_text: "Improving community health, sustainability, or well-being", trait_key: "interpersonal", weight: 3 }
          ]
        },
        {
          question_id: 8,
          question_text: "Which toolset sounds most exciting to master next?",
          options: [
            { option_id: 29, option_text: "SQL, Python, APIs, and Cloud Architecture", trait_key: "technical", weight: 3 },
            { option_id: 30, option_text: "Statistical Forecasting & Financial Models", trait_key: "analytical", weight: 3 },
            { option_id: 31, option_text: "Figma, Design Systems, and Usability Testing", trait_key: "creative", weight: 3 },
            { option_id: 32, option_text: "Product Roadmaps, Stakeholder Negotiation & Coaching", trait_key: "leadership", weight: 3 }
          ]
        }
      ],
      quiz_results: [
        {
          result_id: 1,
          student_id: 1,
          top_trait: "technical",
          recommended_career_id: 1,
          match_score: 92,
          trait_scores_json: JSON.stringify({ technical: 14, analytical: 11, creative: 5, interpersonal: 4, leadership: 6 }),
          taken_at: "2026-12-05T14:20:00Z"
        }
      ],
      counseling_sessions: [
        { session_id: 1, student_id: 1, counselor_id: 3, session_date: "2026-12-18", time_slot: "11:30 AM", topic: "Transitioning into Data Engineering vs Full-Stack", student_notes: "I enjoy SQL and building web apps, unsure which specialization fits best.", counselor_notes: "Strong analytical foundation; review M.S. vs portfolio track.", status: "confirmed", created_at: "2026-12-06T11:00:00Z" },
        { session_id: 2, student_id: 2, counselor_id: 4, session_date: "2026-12-20", time_slot: "01:30 PM", topic: "Undergraduate Biomedical & Healthcare Options", student_notes: "Need guidance comparing public vs private universities.", counselor_notes: "", status: "pending", created_at: "2026-12-07T15:40:00Z" }
      ]
    };
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {
      // Fall back to fresh seed
    }
    const seed = createSeedState();
    saveDb(seed);
    return seed;
  }

  function saveDb(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  function nextId(rows, pkField) {
    return rows.reduce((max, row) => Math.max(max, Number(row[pkField]) || 0), 0) + 1;
  }

  function getActiveUser() {
    try {
      const userId = Number(localStorage.getItem(SESSION_KEY));
      if (!userId) return null;
      const db = loadDb();
      const user = db.users.find((u) => u.user_id === userId && u.is_active);
      return user || null;
    } catch (_) {
      return null;
    }
  }

  function setActiveUser(userId) {
    if (userId) {
      localStorage.setItem(SESSION_KEY, String(userId));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }

  function authenticate(email, password) {
    const db = loadDb();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password_hash === password
    );
    if (!user) return { ok: false, error: "Invalid email or password." };
    if (!user.is_active) return { ok: false, error: "This account is currently suspended by Admin." };
    setActiveUser(user.user_id);
    return { ok: true, user };
  }

  function registerUser({ full_name, email, password, role, stream_or_dept, education_level, specialization }) {
    const db = loadDb();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: "An account with this email already exists." };
    }
    const safeRole = role === "counselor" ? "counselor" : "student";
    const user_id = nextId(db.users, "user_id");
    const newUser = {
      user_id,
      full_name: full_name.trim(),
      email: cleanEmail,
      password_hash: password,
      role: safeRole,
      stream_or_dept: stream_or_dept.trim() || "General",
      education_level: education_level.trim() || "Student",
      is_active: true,
      created_at: new Date().toISOString()
    };
    db.users.push(newUser);
    if (safeRole === "counselor") {
      db.counselor_profiles.push({
        counselor_id: user_id,
        specialization: (specialization || stream_or_dept || "General Career Guidance").trim(),
        experience_yrs: 3,
        bio: "Newly registered counselor ready to guide students on career pathways.",
        available_slots: "10:00 AM, 02:00 PM, 04:30 PM",
        rating: 4.8
      });
    }
    saveDb(db);
    setActiveUser(user_id);
    return { ok: true, user: newUser };
  }

  function getCareersWithDetails() {
    const db = loadDb();
    return db.careers.map((career) => {
      const mappedSkills = db.career_skills
        .filter((cs) => cs.career_id === career.career_id)
        .map((cs) => {
          const skill = db.skills.find((s) => s.skill_id === cs.skill_id);
          return skill ? { ...skill, importance: cs.importance } : null;
        })
        .filter(Boolean);
      const courses = db.courses
        .filter((co) => co.career_id === career.career_id)
        .map((co) => {
          const college = db.colleges.find((c) => c.college_id === co.college_id);
          return { ...co, college_name: college ? college.name : "Partner College", location: college ? college.location : "" };
        });
      return { ...career, skills: mappedSkills, courses };
    });
  }

  function getCoursesWithDetails() {
    const db = loadDb();
    return db.courses.map((co) => {
      const college = db.colleges.find((c) => c.college_id === co.college_id);
      const career = db.careers.find((cr) => cr.career_id === co.career_id);
      return {
        ...co,
        college_name: college ? college.name : "Unknown College",
        location: college ? college.location : "",
        institution_type: college ? college.institution_type : "Public",
        accreditation: college ? college.accreditation : "",
        career_title: career ? career.title : "General Track",
        career_category: career ? career.category : ""
      };
    });
  }

  function getCounselorsWithProfiles() {
    const db = loadDb();
    return db.users
      .filter((u) => u.role === "counselor" && u.is_active)
      .map((u) => {
        const profile = db.counselor_profiles.find((p) => p.counselor_id === u.user_id) || {
          counselor_id: u.user_id,
          specialization: u.stream_or_dept || "Career Guidance",
          experience_yrs: 2,
          bio: "",
          available_slots: "10:00 AM, 02:00 PM",
          rating: 4.8
        };
        return { ...u, ...profile };
      });
  }

  function getSessionsWithDetails() {
    const db = loadDb();
    return db.counseling_sessions.map((s) => {
      const student = db.users.find((u) => u.user_id === s.student_id);
      const counselor = db.users.find((u) => u.user_id === s.counselor_id);
      return {
        ...s,
        student_name: student ? student.full_name : "Unknown Student",
        student_email: student ? student.email : "",
        counselor_name: counselor ? counselor.full_name : "Unknown Counselor"
      };
    });
  }

  function saveQuizResult(studentId, topTrait, recommendedCareerId, matchScore, traitScores) {
    const db = loadDb();
    const record = {
      result_id: nextId(db.quiz_results, "result_id"),
      student_id: studentId,
      top_trait: topTrait,
      recommended_career_id: recommendedCareerId,
      match_score: matchScore,
      trait_scores_json: JSON.stringify(traitScores),
      taken_at: new Date().toISOString()
    };
    db.quiz_results.unshift(record);
    saveDb(db);
    return record;
  }

  function createBooking({ student_id, counselor_id, session_date, time_slot, topic, student_notes }) {
    const db = loadDb();
    const duplicate = db.counseling_sessions.some(
      (s) =>
        s.counselor_id === Number(counselor_id) &&
        s.session_date === session_date &&
        s.time_slot === time_slot &&
        s.status !== "cancelled"
    );
    if (duplicate) {
      return { ok: false, error: "That time slot is already booked with this counselor. Please pick another slot." };
    }
    const session = {
      session_id: nextId(db.counseling_sessions, "session_id"),
      student_id: Number(student_id),
      counselor_id: Number(counselor_id),
      session_date,
      time_slot,
      topic: topic.trim(),
      student_notes: (student_notes || "").trim(),
      counselor_notes: "",
      status: "pending",
      created_at: new Date().toISOString()
    };
    db.counseling_sessions.unshift(session);
    saveDb(db);
    return { ok: true, session };
  }

  function updateSessionStatus(sessionId, status, counselorNotes) {
    const db = loadDb();
    const target = db.counseling_sessions.find((s) => s.session_id === Number(sessionId));
    if (!target) return false;
    if (status) target.status = status;
    if (typeof counselorNotes === "string") target.counselor_notes = counselorNotes.trim();
    saveDb(db);
    return true;
  }

  function updateCounselorProfile(counselorId, { specialization, available_slots, bio }) {
    const db = loadDb();
    let profile = db.counselor_profiles.find((p) => p.counselor_id === Number(counselorId));
    if (!profile) {
      profile = { counselor_id: Number(counselorId), experience_yrs: 2, rating: 4.8 };
      db.counselor_profiles.push(profile);
    }
    profile.specialization = specialization.trim();
    profile.available_slots = available_slots.trim();
    profile.bio = bio.trim();
    saveDb(db);
    return true;
  }

  function saveCareer(payload) {
    const db = loadDb();
    let careerId = payload.career_id ? Number(payload.career_id) : null;
    if (careerId) {
      const existing = db.careers.find((c) => c.career_id === careerId);
      if (!existing) return false;
      Object.assign(existing, {
        title: payload.title.trim(),
        category: payload.category.trim(),
        summary: payload.summary.trim(),
        avg_salary_min: Number(payload.avg_salary_min),
        avg_salary_max: Number(payload.avg_salary_max),
        growth_outlook: payload.growth_outlook.trim(),
        education_req: payload.education_req.trim(),
        primary_trait: payload.primary_trait,
        secondary_trait: payload.secondary_trait
      });
    } else {
      careerId = nextId(db.careers, "career_id");
      db.careers.push({
        career_id: careerId,
        title: payload.title.trim(),
        category: payload.category.trim(),
        summary: payload.summary.trim(),
        avg_salary_min: Number(payload.avg_salary_min),
        avg_salary_max: Number(payload.avg_salary_max),
        growth_outlook: payload.growth_outlook.trim(),
        education_req: payload.education_req.trim(),
        primary_trait: payload.primary_trait,
        secondary_trait: payload.secondary_trait
      });
    }

    if (typeof payload.skills_csv === "string") {
      db.career_skills = db.career_skills.filter((cs) => cs.career_id !== careerId);
      const names = payload.skills_csv
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      names.forEach((name, idx) => {
        let skill = db.skills.find((s) => s.skill_name.toLowerCase() === name.toLowerCase());
        if (!skill) {
          skill = {
            skill_id: nextId(db.skills, "skill_id"),
            skill_name: name,
            skill_type: payload.primary_trait === "creative" ? "creative" : payload.primary_trait === "analytical" ? "analytical" : payload.primary_trait === "interpersonal" ? "interpersonal" : "technical"
          };
          db.skills.push(skill);
        }
        db.career_skills.push({
          career_id: careerId,
          skill_id: skill.skill_id,
          importance: idx < 2 ? "core" : "recommended"
        });
      });
    }
    saveDb(db);
    return true;
  }

  function deleteCareer(careerId) {
    const db = loadDb();
    const id = Number(careerId);
    db.careers = db.careers.filter((c) => c.career_id !== id);
    db.career_skills = db.career_skills.filter((cs) => cs.career_id !== id);
    db.courses = db.courses.filter((co) => co.career_id !== id);
    saveDb(db);
  }

  function saveCollege(payload) {
    const db = loadDb();
    const college_id = nextId(db.colleges, "college_id");
    db.colleges.push({
      college_id,
      name: payload.name.trim(),
      location: payload.location.trim(),
      institution_type: payload.institution_type,
      accreditation: payload.accreditation.trim() || "Accredited",
      website_url: payload.website_url.trim() || "https://example.edu"
    });
    saveDb(db);
    return college_id;
  }

  function saveCourse(payload) {
    const db = loadDb();
    const course_id = nextId(db.courses, "course_id");
    db.courses.push({
      course_id,
      college_id: Number(payload.college_id),
      career_id: Number(payload.career_id),
      course_name: payload.course_name.trim(),
      degree_level: payload.degree_level,
      duration_months: Number(payload.duration_months),
      annual_fee_usd: Number(payload.annual_fee_usd)
    });
    saveDb(db);
    return course_id;
  }

  function deleteCourse(courseId) {
    const db = loadDb();
    db.courses = db.courses.filter((c) => c.course_id !== Number(courseId));
    saveDb(db);
  }

  function toggleUserActive(userId) {
    const db = loadDb();
    const user = db.users.find((u) => u.user_id === Number(userId));
    if (!user || user.role === "admin") return false;
    user.is_active = !user.is_active;
    saveDb(db);
    return true;
  }

  function sqlVal(val) {
    if (val === null || val === undefined) return "NULL";
    if (typeof val === "number") return String(val);
    if (typeof val === "boolean") return val ? "TRUE" : "FALSE";
    return "'" + String(val).replace(/'/g, "''") + "'";
  }

  function exportToSql() {
    const db = loadDb();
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
    const lines = [
      "-- PathFinder Career Guidance Portal - Live SQL Snapshot",
      "-- Generated: " + new Date().toISOString(),
      ""
    ];
    tables.forEach((table) => {
      const rows = db[table] || [];
      lines.push(`-- Table: ${table} (${rows.length} rows)`);
      rows.forEach((row) => {
        const cols = Object.keys(row);
        const vals = cols.map((c) => sqlVal(row[c]));
        lines.push(`INSERT INTO ${table} (${cols.join(", ")}) VALUES (${vals.join(", ")});`);
      });
      lines.push("");
    });
    return lines.join("\n");
  }

  function resetDatabase() {
    const seed = createSeedState();
    saveDb(seed);
    return seed;
  }

  global.PortalDB = {
    loadDb,
    saveDb,
    getActiveUser,
    setActiveUser,
    authenticate,
    registerUser,
    getCareersWithDetails,
    getCoursesWithDetails,
    getCounselorsWithProfiles,
    getSessionsWithDetails,
    saveQuizResult,
    createBooking,
    updateSessionStatus,
    updateCounselorProfile,
    saveCareer,
    deleteCareer,
    saveCollege,
    saveCourse,
    deleteCourse,
    toggleUserActive,
    exportToSql,
    resetDatabase
  };
})(window);
