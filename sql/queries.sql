-- ============================================================================
-- Career Guidance Portal - Common Analytical & Application Queries
-- ============================================================================

-- 1. List all careers with their required core & recommended skills
SELECT
    c.career_id,
    c.title,
    c.category,
    c.avg_salary_min,
    c.avg_salary_max,
    s.skill_name,
    cs.importance
FROM careers c
JOIN career_skills cs ON cs.career_id = c.career_id
JOIN skills s ON s.skill_id = cs.skill_id
ORDER BY c.title, cs.importance;

-- 2. Find colleges and courses aligned with a specific career category
SELECT
    c.title AS career_title,
    co.course_name,
    co.degree_level,
    co.duration_months,
    co.annual_fee_usd,
    col.name AS college_name,
    col.location,
    col.institution_type
FROM courses co
JOIN careers c ON c.career_id = co.career_id
JOIN colleges col ON col.college_id = co.college_id
WHERE c.category = 'Technology'
ORDER BY co.annual_fee_usd ASC;

-- 3. Upcoming counseling sessions with student and counselor names
SELECT
    cs.session_id,
    cs.session_date,
    cs.time_slot,
    cs.status,
    cs.topic,
    st.full_name AS student_name,
    cn.full_name AS counselor_name,
    cp.specialization
FROM counseling_sessions cs
JOIN users st ON st.user_id = cs.student_id
JOIN users cn ON cn.user_id = cs.counselor_id
LEFT JOIN counselor_profiles cp ON cp.counselor_id = cn.user_id
ORDER BY cs.session_date ASC, cs.time_slot ASC;

-- 4. Student assessment leaderboard / summary
SELECT
    u.full_name,
    qr.top_trait,
    c.title AS recommended_career,
    qr.match_score,
    qr.taken_at
FROM quiz_results qr
JOIN users u ON u.user_id = qr.student_id
JOIN careers c ON c.career_id = qr.recommended_career_id
ORDER BY qr.taken_at DESC;
