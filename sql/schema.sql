-- ============================================================================
-- Career Guidance Portal - Relational SQL Schema (MySQL 8+ / SQLite 3+ compatible)
-- ============================================================================

-- 1. Users (Students, Counselors, Admins)
CREATE TABLE IF NOT EXISTS users (
    user_id         INT PRIMARY KEY AUTO_INCREMENT,
    full_name       VARCHAR(120) NOT NULL,
    email           VARCHAR(160) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    role            VARCHAR(20) NOT NULL CHECK (role IN ('student', 'counselor', 'admin')),
    stream_or_dept  VARCHAR(100),
    education_level VARCHAR(80),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Counselor Profiles (1-to-1 extension for users with role = 'counselor')
CREATE TABLE IF NOT EXISTS counselor_profiles (
    counselor_id    INT PRIMARY KEY,
    specialization  VARCHAR(140) NOT NULL,
    experience_yrs  INT NOT NULL DEFAULT 1,
    bio             TEXT,
    available_slots VARCHAR(255) NOT NULL,
    rating          DECIMAL(3, 2) DEFAULT 4.80,
    FOREIGN KEY (counselor_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- 3. Career Paths
CREATE TABLE IF NOT EXISTS careers (
    career_id       INT PRIMARY KEY AUTO_INCREMENT,
    title           VARCHAR(140) NOT NULL UNIQUE,
    category        VARCHAR(80) NOT NULL,
    summary         TEXT NOT NULL,
    avg_salary_min  INT NOT NULL,
    avg_salary_max  INT NOT NULL,
    growth_outlook  VARCHAR(60) NOT NULL,
    education_req   VARCHAR(160) NOT NULL,
    primary_trait   VARCHAR(40) NOT NULL,
    secondary_trait VARCHAR(40) NOT NULL
);

-- 4. Skills Catalog
CREATE TABLE IF NOT EXISTS skills (
    skill_id        INT PRIMARY KEY AUTO_INCREMENT,
    skill_name      VARCHAR(100) NOT NULL UNIQUE,
    skill_type      VARCHAR(40) NOT NULL CHECK (skill_type IN ('technical', 'analytical', 'creative', 'interpersonal'))
);

-- 5. Career-to-Skill Mapping (Many-to-Many)
CREATE TABLE IF NOT EXISTS career_skills (
    career_id       INT NOT NULL,
    skill_id        INT NOT NULL,
    importance      VARCHAR(20) NOT NULL DEFAULT 'core' CHECK (importance IN ('core', 'recommended')),
    PRIMARY KEY (career_id, skill_id),
    FOREIGN KEY (career_id) REFERENCES careers(career_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills(skill_id) ON DELETE CASCADE
);

-- 6. Colleges & Institutions
CREATE TABLE IF NOT EXISTS colleges (
    college_id      INT PRIMARY KEY AUTO_INCREMENT,
    name            VARCHAR(180) NOT NULL,
    location        VARCHAR(120) NOT NULL,
    institution_type VARCHAR(40) NOT NULL CHECK (institution_type IN ('Public', 'Private', 'Online / Hybrid')),
    accreditation   VARCHAR(80),
    website_url     VARCHAR(255)
);

-- 7. Courses / Degree Programs
CREATE TABLE IF NOT EXISTS courses (
    course_id       INT PRIMARY KEY AUTO_INCREMENT,
    college_id      INT NOT NULL,
    career_id       INT NOT NULL,
    course_name     VARCHAR(180) NOT NULL,
    degree_level    VARCHAR(60) NOT NULL,
    duration_months INT NOT NULL,
    annual_fee_usd  INT NOT NULL DEFAULT 0,
    FOREIGN KEY (college_id) REFERENCES colleges(college_id) ON DELETE CASCADE,
    FOREIGN KEY (career_id) REFERENCES careers(career_id) ON DELETE CASCADE
);

-- 8. Assessment Quiz Questions & Options
CREATE TABLE IF NOT EXISTS quiz_questions (
    question_id     INT PRIMARY KEY AUTO_INCREMENT,
    question_text   TEXT NOT NULL,
    display_order   INT NOT NULL
);

CREATE TABLE IF NOT EXISTS quiz_options (
    option_id       INT PRIMARY KEY AUTO_INCREMENT,
    question_id     INT NOT NULL,
    option_text     VARCHAR(220) NOT NULL,
    trait_key       VARCHAR(40) NOT NULL,
    weight          INT NOT NULL DEFAULT 2,
    FOREIGN KEY (question_id) REFERENCES quiz_questions(question_id) ON DELETE CASCADE
);

-- 9. Student Quiz Results
CREATE TABLE IF NOT EXISTS quiz_results (
    result_id       INT PRIMARY KEY AUTO_INCREMENT,
    student_id      INT NOT NULL,
    top_trait       VARCHAR(40) NOT NULL,
    recommended_career_id INT NOT NULL,
    match_score     INT NOT NULL CHECK (match_score BETWEEN 0 AND 100),
    trait_scores_json TEXT NOT NULL,
    taken_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (recommended_career_id) REFERENCES careers(career_id) ON DELETE CASCADE
);

-- 10. 1-on-1 Counseling Session Bookings
CREATE TABLE IF NOT EXISTS counseling_sessions (
    session_id      INT PRIMARY KEY AUTO_INCREMENT,
    student_id      INT NOT NULL,
    counselor_id    INT NOT NULL,
    session_date    DATE NOT NULL,
    time_slot       VARCHAR(40) NOT NULL,
    topic           VARCHAR(180) NOT NULL,
    student_notes   TEXT,
    counselor_notes TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (counselor_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE INDEX idx_careers_category ON careers(category);
CREATE INDEX idx_courses_career ON courses(career_id);
CREATE INDEX idx_sessions_student ON counseling_sessions(student_id);
CREATE INDEX idx_sessions_counselor ON counseling_sessions(counselor_id);
