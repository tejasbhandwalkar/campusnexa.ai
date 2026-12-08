-- CampusNexa.ai — Seed Data for Institutional Catalogs
-- Populates Departments, Facilities, Single-Building Wing Zones, and Campus Directory.

INSERT INTO public.departments (code, name, building, head_name, contact_email, description)
VALUES
  ('CSE', 'Computer Science & Engineering', 'Main Central Block', 'Dr. Ananya Verma', 'hod.cse@campusnexa.ai', 'Core computing, distributed systems, algorithms, and software engineering.'),
  ('AIML', 'Artificial Intelligence & Machine Learning', 'Academic Core Wing', 'Dr. Vikram Sethi', 'hod.aiml@campusnexa.ai', 'Deep learning, NLP, computer vision, and intelligent campus systems.'),
  ('ECE', 'Electronics & Communication', 'Innovation & Labs Wing', 'Dr. Meera Kulkarni', 'hod.ece@campusnexa.ai', 'VLSI design, embedded IoT, robotics, and signal processing.'),
  ('FE', 'First Year Engineering & Sciences', 'Left Engineering Wing', 'Dr. Rajeshwar Nair', 'hod.fe@campusnexa.ai', 'Engineering Mathematics, Applied Physics, and foundational programming.'),
  ('MECH', 'Mechanical & Smart Manufacturing', 'Innovation & Labs Wing', 'Prof. Arjun Kapoor', 'hod.mech@campusnexa.ai', 'Mechatronics, CAD/CAM, thermal systems, and sustainable energy.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.campus_structures (code, name, zone, floors, description, pos_x, pos_z)
VALUES
  ('MAIN', 'Main Central Block', 'Central Entrance • 3 Floors', 3, 'Main Dr. D. Y. Patil College of Engineering & Innovation entrance, royal-blue board, Principal Office & Seminar Hall.', 2.4, -4.4),
  ('LEFT', 'Left Engineering Wing', 'West Wing • 2 Floors', 2, 'First Year Engineering classrooms, Computer Center CC-04, and Student Helpdesk.', -10.0, 0.2),
  ('CORE', 'Academic Core Wing', 'North-West Connector • 3 Floors', 3, 'CSE & AIML classrooms, Central Digital Library reading pods, and faculty cabins.', -4.4, -4.6),
  ('EAST', 'Innovation & Labs Wing', 'East Wing • 3 Floors', 3, 'AI & Robotics laboratories, Embedded IoT labs, and cafeteria access.', 9.4, -1.2),
  ('COURT', 'Central Courtyard & Podium', 'Ground Lawn Plaza', 1, 'Raised event stage, student lawn courtyard, and perimeter walkway.', 0.4, 1.4)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.facilities (name, category, description, location, building, operating_hours, contact_phone, contact_email, status)
VALUES
  ('Central Digital Library', 'Library', 'Smart library with 95,000+ volumes, collaborative pods, and digital journals.', 'Academic Core Wing, Floor 2', 'Academic Core Wing', '07:00 AM - 11:30 PM (24/7 during Exams)', '+91-80-4100-1101', 'library@campusnexa.ai', 'Open'),
  ('College Cafeteria & Dining Hall', 'Canteen', 'Hygienic multi-cuisine food court with live nutrition menu and QR ordering.', 'Innovation & Labs Wing, Ground Annex', 'Innovation & Labs Wing', '07:30 AM - 11:00 PM', '+91-80-4100-1102', 'dining@campusnexa.ai', 'Open'),
  ('Student Residential Hostel Desk', 'Hostel', 'Biometric-secured student residences with laundry, solar heating, and quiet reading rooms.', 'Campus Gate Residential Annex', 'Main Central Block', '24/7 Wardens & Security', '+91-80-4100-1103', 'hostel@campusnexa.ai', '24/7'),
  ('Courtyard & Sports Ground', 'Sports facilities', 'College lawn arena, volleyball & basketball courts, fitness studio, and evening track.', 'Central Lawn & East Grounds', 'Central Courtyard & Podium', '05:30 AM - 09:30 PM', '+91-80-4100-1104', 'sports@campusnexa.ai', 'Open'),
  ('College Bus & Shuttle Bay', 'Transportation', 'Dedicated college buses connecting Varale, Talegaon station, and Pune routes.', 'Front Gate Entry Bay', 'Central Courtyard & Podium', '06:00 AM - 10:30 PM', '+91-80-4100-1105', 'transit@campusnexa.ai', 'Open'),
  ('AI, Robotics & IoT Labs', 'Laboratories', 'NVIDIA GPU workstations, 3D printers, oscilloscopes, and embedded IoT testbed.', 'Innovation & Labs Wing, Floor 2', 'Innovation & Labs Wing', '08:00 AM - 08:00 PM', '+91-80-4100-1106', 'labs@campusnexa.ai', 'Open'),
  ('Cloud Computing Center CC-04', 'Computer rooms', '180 Linux/Windows dual-boot high-memory terminals with 10 Gbps fiber backbone.', 'Left Engineering Wing, Floor 1', 'Left Engineering Wing', '08:00 AM - 09:00 PM', '+91-80-4100-1107', 'ithelp@campusnexa.ai', 'Open'),
  ('DYPCOEI Seminar Hall & Auditorium', 'Seminar halls', 'Acoustically engineered seminar hall with 4K dual projection and livestream rig.', 'Main Central Block, Floor 1', 'Main Central Block', '08:00 AM - 07:00 PM', '+91-80-4100-1108', 'events@campusnexa.ai', 'Open'),
  ('One-Stop Student Helpdesk', 'Student helpdesk', 'ID cards, bonafide certificates, bus passes, scholarship guidance, and portal onboarding.', 'Left Engineering Wing, Ground Entrance', 'Left Engineering Wing', '09:00 AM - 05:30 PM (Mon-Sat)', '+91-80-4100-1109', 'helpdesk@campusnexa.ai', 'Open'),
  ('Principal & Examination Office', 'Administrative office', 'Official transcripts, semester exam schedules, re-evaluation, and degree verification.', 'Main Central Block, Ground & 1st Floor', 'Main Central Block', '09:30 AM - 05:00 PM (Mon-Fri)', '+91-80-4100-1110', 'registrar@campusnexa.ai', 'Open'),
  ('College Medical & First-Aid Room', 'Medical assistance', 'On-duty physician, first-aid suite, counseling desk, and rapid-response ambulance.', 'Main Central Block, Ground Floor East', 'Main Central Block', '24/7 Emergency Care', '+91-80-4100-1111', 'medical@campusnexa.ai', '24/7'),
  ('College Security & Emergency Desk', 'Emergency contacts', '24/7 command desk for fire, electrical, medical dispatch, and campus safety helpline.', 'Main Entrance Podium & Control Room', 'Main Central Block', '24/7 Rapid Dispatch', '112 / +91-80-4100-9911', 'emergency@campusnexa.ai', '24/7')
ON CONFLICT DO NOTHING;
