-- Campus Activity Planner: Supabase setup (run in Dashboard > SQL Editor)
-- Fictional sample data only. Safe to re-run.

create table if not exists public.activities (
  id          integer primary key,
  title       text    not null,
  category    text    not null,
  date        date    not null,
  start_time  time    not null,
  end_time    time    not null,
  venue       text    not null,
  constraint activities_time_order check (end_time > start_time)
);

truncate public.activities;

insert into public.activities (id, title, category, date, start_time, end_time, venue) values
  (1, 'AI and Machine Learning Workshop', 'Workshop', '2026-12-10', '10:00', '13:00', 'Computer Science Block'),
  (2, 'Technology Career Seminar', 'Seminar', '2026-12-10', '14:00', '15:30', 'Main Auditorium'),
  (3, 'Inter-Department Coding Contest', 'Competition', '2026-12-10', '12:00', '15:00', 'Computer Lab 2'),
  (4, 'Resume Writing Clinic', 'Career Event', '2026-12-08', '09:30', '11:00', 'Career Services Office'),
  (5, 'Cricket Friendly Match', 'Sports', '2026-12-08', '15:00', '17:30', 'Main Sports Ground'),
  (6, 'Qawwali and Poetry Evening', 'Cultural Event', '2026-12-11', '18:00', '20:00', 'Open Air Theatre'),
  (7, 'Cybersecurity Basics Workshop', 'Workshop', '2026-12-09', '10:00', '12:00', 'Computer Lab 3'),
  (8, 'Aviation Safety Seminar', 'Seminar', '2026-12-09', '11:00', '12:30', 'Main Auditorium'),
  (9, 'Robotics Challenge', 'Competition', '2026-12-12', '09:00', '14:00', 'Engineering Workshop Hall'),
  (10, 'Career Fair', 'Career Event', '2026-12-14', '10:00', '16:00', 'Convention Hall'),
  (11, 'Inter-Class Football Tournament', 'Sports', '2026-12-12', '14:00', '17:00', 'Football Ground'),
  (12, 'Photography Walk', 'Cultural Event', '2026-12-13', '08:30', '10:30', 'Campus Gardens'),
  (13, 'React for Beginners Workshop', 'Workshop', '2026-12-14', '09:00', '11:00', 'Computer Lab 1'),
  (14, 'Research Methods Seminar', 'Seminar', '2026-12-15', '10:00', '11:30', 'Seminar Room B'),
  (15, 'Hackathon Kickoff', 'Competition', '2026-12-15', '11:30', '13:00', 'Innovation Hub'),
  (16, 'Interview Skills Session', 'Career Event', '2026-12-15', '14:00', '15:30', 'Career Services Office'),
  (17, 'Badminton Singles Championship', 'Sports', '2026-12-16', '10:00', '13:00', 'Indoor Sports Hall'),
  (18, 'Cultural Food Festival', 'Cultural Event', '2026-12-16', '12:00', '17:00', 'Cafeteria Lawn'),
  (19, 'Cloud Computing Workshop', 'Workshop', '2026-12-16', '14:00', '16:30', 'Computer Lab 2'),
  (20, 'Entrepreneurship Seminar', 'Seminar', '2026-12-17', '11:00', '12:30', 'Main Auditorium'),
  (21, 'Debate Competition', 'Competition', '2026-12-17', '14:00', '16:30', 'Library Hall'),
  (22, 'Alumni Networking Evening', 'Career Event', '2026-12-17', '17:00', '19:00', 'Faculty Lounge'),
  (23, 'Table Tennis Open', 'Sports', '2026-12-18', '09:00', '12:00', 'Indoor Sports Hall'),
  (24, 'Drama Society Showcase', 'Cultural Event', '2026-12-18', '17:00', '19:30', 'Main Auditorium'),
  (25, 'Git and GitHub Workshop', 'Workshop', '2026-12-07', '10:00', '12:00', 'Computer Lab 1'),
  (26, 'Data Science Seminar', 'Seminar', '2026-12-07', '13:00', '14:30', 'Seminar Room A'),
  (27, 'UI/UX Design Sprint', 'Competition', '2026-12-07', '11:00', '13:00', 'Design Studio'),
  (28, 'Freelancing Career Talk', 'Career Event', '2026-12-11', '11:00', '12:30', 'Seminar Room A'),
  (29, 'Volleyball Trials', 'Sports', '2026-12-09', '16:00', '18:00', 'Main Sports Ground'),
  (30, 'Calligraphy Exhibition', 'Cultural Event', '2026-12-10', '15:30', '17:30', 'Art Gallery');

-- Read-only public access: anyone with the publishable/anon key may SELECT,
-- nobody may INSERT / UPDATE / DELETE through the REST API.
alter table public.activities enable row level security;

drop policy if exists "Public read access" on public.activities;
create policy "Public read access"
  on public.activities for select
  to anon, authenticated
  using (true);
