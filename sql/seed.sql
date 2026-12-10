-- ============================================================================
-- Career Guidance Portal - Sample Seed Data
-- ============================================================================

INSERT INTO users (user_id, full_name, email, password_hash, role, stream_or_dept, education_level) VALUES
(1, 'Aarav Sharma', 'student@careerguide.edu', 'demo_hash_student123', 'student', 'Computer Science & Math', 'Undergraduate (Year 2)'),
(2, 'Priya Nair', 'priya.nair@careerguide.edu', 'demo_hash_priya123', 'student', 'Biology & Chemistry', 'High School Senior'),
(3, 'Dr. Meera Krishnan', 'counselor@careerguide.edu', 'demo_hash_counselor123', 'counselor', 'STEM & Tech Careers', 'Ph.D. Career Psychology'),
(4, 'Rohan Verma', 'rohan.verma@careerguide.edu', 'demo_hash_rohan123', 'counselor', 'Business, Design & Global Admissions', 'MBA, Certified Career Coach'),
(5, 'Portal Admin', 'admin@careerguide.edu', 'demo_hash_admin123', 'admin', 'Administration', 'System Administrator');

INSERT INTO counselor_profiles (counselor_id, specialization, experience_yrs, bio, available_slots, rating) VALUES
(3, 'Software, Data Science & Engineering Pathways', 11, 'Helps students map technical strengths to high-growth engineering, AI, and research careers.', '09:30 AM, 11:30 AM, 03:00 PM, 05:00 PM', 4.92),
(4, 'Product Design, Finance & International Universities', 8, 'Guides students through portfolio building, business degrees, and scholarship applications.', '10:00 AM, 01:30 PM, 04:00 PM, 06:00 PM', 4.85);

INSERT INTO careers (career_id, title, category, summary, avg_salary_min, avg_salary_max, growth_outlook, education_req, primary_trait, secondary_trait) VALUES
(1, 'Full-Stack Software Engineer', 'Technology', 'Design, build, and maintain end-to-end web platforms, APIs, and scalable cloud services.', 75000, 145000, 'Very High (+22%)', 'B.S. in Computer Science or Bootcamp + Portfolio', 'technical', 'analytical'),
(2, 'Data Scientist & AI Analyst', 'Technology', 'Extract insights from complex datasets using statistical modeling, SQL, and machine learning.', 85000, 160000, 'Very High (+35%)', 'B.S./M.S. in Data Science, Statistics, or CS', 'analytical', 'technical'),
(3, 'UX / Product Designer', 'Design & Media', 'Research user behavior, craft wireframes and prototypes, and shape intuitive digital products.', 68000, 128000, 'High (+16%)', 'B.Des. / HCI Certificate + Design Portfolio', 'creative', 'interpersonal'),
(4, 'Financial & Investment Analyst', 'Business & Finance', 'Evaluate market trends, build valuation models, and advise organizations on capital allocation.', 70000, 138000, 'Steady (+9%)', 'B.Com / BBA / B.S. in Finance + CFA Track', 'analytical', 'leadership'),
(5, 'Clinical Psychologist & Counselor', 'Healthcare', 'Assess mental health needs, provide evidence-based therapy, and guide personal well-being.', 62000, 112000, 'High (+14%)', 'M.A./Psy.D. in Clinical Psychology + Licensure', 'interpersonal', 'analytical'),
(6, 'Biomedical Engineer', 'Engineering', 'Combine engineering principles with medical sciences to create diagnostic devices and prosthetics.', 72000, 132000, 'High (+10%)', 'B.Tech / B.S. in Biomedical Engineering', 'technical', 'interpersonal'),
(7, 'Product Manager', 'Business & Finance', 'Define product strategy, align engineering and design teams, and ship customer-centric features.', 90000, 165000, 'High (+15%)', 'Bachelor in Tech/Business + Product Experience', 'leadership', 'analytical'),
(8, 'Environmental & Sustainability Specialist', 'Science & Policy', 'Analyze ecological impact, design green compliance programs, and lead ESG initiatives.', 58000, 105000, 'High (+13%)', 'B.S./M.S. in Environmental Science or Policy', 'interpersonal', 'creative');

INSERT INTO skills (skill_id, skill_name, skill_type) VALUES
(1, 'SQL & Relational Databases', 'technical'),
(2, 'JavaScript & HTML/CSS', 'technical'),
(3, 'Python & Machine Learning', 'technical'),
(4, 'Statistical Modeling', 'analytical'),
(5, 'Figma & Wireframing', 'creative'),
(6, 'User Research & Empathy', 'interpersonal'),
(7, 'Financial Modeling', 'analytical'),
(8, 'Strategic Communication', 'interpersonal'),
(9, 'Systems Architecture', 'technical'),
(10, 'Clinical Assessment', 'interpersonal'),
(11, 'Biomechanics & Lab Instrumentation', 'technical'),
(12, 'Roadmap Prioritization', 'analytical');

INSERT INTO career_skills (career_id, skill_id, importance) VALUES
(1, 1, 'core'), (1, 2, 'core'), (1, 9, 'recommended'),
(2, 1, 'core'), (2, 3, 'core'), (2, 4, 'core'),
(3, 5, 'core'), (3, 6, 'core'), (3, 2, 'recommended'),
(4, 7, 'core'), (4, 4, 'core'), (4, 8, 'recommended'),
(5, 10, 'core'), (5, 6, 'core'), (5, 8, 'core'),
(6, 11, 'core'), (6, 4, 'recommended'), (6, 9, 'recommended'),
(7, 12, 'core'), (7, 8, 'core'), (7, 6, 'recommended'),
(8, 4, 'core'), (8, 8, 'core'), (8, 6, 'recommended');

INSERT INTO colleges (college_id, name, location, institution_type, accreditation, website_url) VALUES
(1, 'National Institute of Technology & Computing', 'Bengaluru, IN', 'Public', 'NAAC A++ / ABET', 'https://nitc.example.edu'),
(2, 'Horizon School of Design & Digital Arts', 'Mumbai, IN', 'Private', 'UGC Recognized', 'https://horizondesign.example.edu'),
(3, 'Apex Global Business & Finance Institute', 'Singapore / Online', 'Online / Hybrid', 'AACSB Accredited', 'https://apexfinance.example.edu'),
(4, 'Meridian Health & Life Sciences University', 'Chennai, IN', 'Public', 'MCI / NAAC A+', 'https://meridianhealth.example.edu'),
(5, 'Pacific Valley Engineering & Sustainability Hub', 'Austin, US', 'Private', 'ABET Accredited', 'https://pacificvalley.example.edu');

INSERT INTO courses (course_id, college_id, career_id, course_name, degree_level, duration_months, annual_fee_usd) VALUES
(1, 1, 1, 'B.Tech in Computer Science & Web Systems', 'Bachelor', 48, 4200),
(2, 1, 2, 'M.S. in Applied Data Science & SQL Engineering', 'Master', 24, 6500),
(3, 2, 3, 'B.Des in Human-Computer Interaction & UX', 'Bachelor', 48, 7800),
(4, 3, 4, 'B.B.A. in Quantitative Finance & Markets', 'Bachelor', 36, 8900),
(5, 4, 5, 'M.Sc. in Clinical & Counseling Psychology', 'Master', 24, 5100),
(6, 4, 6, 'B.Tech in Biomedical Devices & Bioinformatics', 'Bachelor', 48, 5600),
(7, 3, 7, 'Executive Certificate in Product Management', 'Certificate', 9, 3400),
(8, 5, 8, 'M.S. in Environmental Systems & ESG Policy', 'Master', 24, 9200);

INSERT INTO counseling_sessions (session_id, student_id, counselor_id, session_date, time_slot, topic, student_notes, counselor_notes, status) VALUES
(1, 1, 3, '2026-12-18', '11:30 AM', 'Transitioning into Data Engineering vs Full-Stack', 'I enjoy SQL and building web apps, unsure which specialization fits best.', 'Strong analytical foundation; review M.S. vs portfolio track.', 'confirmed'),
(2, 2, 4, '2026-12-20', '01:30 PM', 'Undergraduate Biomedical & Healthcare Options', 'Need guidance comparing public vs private universities.', NULL, 'pending');

INSERT INTO quiz_questions (question_id, question_text, display_order) VALUES
(1, 'When starting a new group project, which role do you naturally gravitate toward?', 1),
(2, 'Which kind of problem feels most rewarding to solve?', 2),
(3, 'What kind of school or college subject energizes you most?', 3),
(4, 'How do you prefer to spend a typical workday in your future career?', 4),
(5, 'If you had to launch a campus initiative in 30 days, what would you own?', 5),
(6, 'Friends usually come to you for help when they need:', 6),
(7, 'Which achievement would make you proudest 5 years after graduation?', 7),
(8, 'Which toolset sounds most exciting to master next?', 8);

INSERT INTO quiz_options (option_id, question_id, option_text, trait_key, weight) VALUES
(1, 1, 'Building the working prototype, database, or technical system', 'technical', 3),
(2, 1, 'Researching data, spotting patterns, and verifying logic', 'analytical', 3),
(3, 1, 'Sketching the visual concept, layout, or storytelling angle', 'creative', 3),
(4, 1, 'Coordinating teammates, timeline, and final presentation', 'leadership', 3),
(5, 2, 'Debugging a slow query or automating a repetitive workflow', 'technical', 3),
(6, 2, 'Understanding why people behave a certain way and supporting them', 'interpersonal', 3),
(7, 2, 'Evaluating numbers to predict risks and better returns', 'analytical', 3),
(8, 2, 'Redesigning a confusing experience so it feels effortless', 'creative', 3),
(9, 3, 'Computer Science, Coding, or Engineering Labs', 'technical', 3),
(10, 3, 'Mathematics, Statistics, or Economics', 'analytical', 3),
(11, 3, 'Psychology, Biology, or Social Impact Studies', 'interpersonal', 3),
(12, 3, 'Visual Arts, Media, or Design Thinking', 'creative', 3),
(13, 4, 'Deep focus writing code, configuring tools, or testing hardware', 'technical', 2),
(14, 4, 'Meeting clients or patients 1-on-1 to listen and advise', 'interpersonal', 3),
(15, 4, 'Leading strategy discussions and aligning cross-functional goals', 'leadership', 3),
(16, 4, 'Analyzing dashboards, spreadsheets, and market reports', 'analytical', 2),
(17, 5, 'The website, sign-up portal, and SQL database', 'technical', 2),
(18, 5, 'Branding, posters, and user experience flow', 'creative', 3),
(19, 5, 'Budgeting, sponsor ROI, and attendance metrics', 'analytical', 2),
(20, 5, 'Pitching stakeholders and recruiting volunteers', 'leadership', 3),
(21, 6, 'Tech troubleshooting or building something from scratch', 'technical', 2),
(22, 6, 'Empathetic listening and thoughtful personal advice', 'interpersonal', 3),
(23, 6, 'Breaking down a tough decision with pros, cons, and data', 'analytical', 2),
(24, 6, 'Fresh creative ideas or organizing everyone into action', 'leadership', 2),
(25, 7, 'Shipping software or medical tech used by thousands daily', 'technical', 3),
(26, 7, 'Leading a product or business unit to measurable growth', 'leadership', 3),
(27, 7, 'Winning recognition for an intuitive, human-centered design', 'creative', 3),
(28, 7, 'Improving community health, sustainability, or well-being', 'interpersonal', 3),
(29, 8, 'SQL, Python, APIs, and Cloud Architecture', 'technical', 3),
(30, 8, 'Statistical Forecasting & Financial Models', 'analytical', 3),
(31, 8, 'Figma, Design Systems, and Usability Testing', 'creative', 3),
(32, 8, 'Product Roadmaps, Stakeholder Negotiation & Coaching', 'leadership', 3);
