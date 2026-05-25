-- ============================================
-- Asset Complaint Hub - Seed Data
-- Run AFTER schema.sql
-- Passwords are BCrypt hashes of "Password123!"
-- ============================================

USE HarmonyProjectDB;
GO

-- Insert Departments (no responsible yet)
INSERT INTO Department (name, responsible_empl_id) VALUES
('IT', NULL),
('HR', NULL),
('Finance', NULL),
('Logistica', NULL),
('Productie', NULL),
('QA', NULL);
GO

-- Insert Employees
-- role: ADMIN
INSERT INTO Employee (name, email, password_hash, role, dept_id) VALUES
('Popescu Alexandru', 'admin@company.com',
 '$2a$11$rBnqMvOgGkBH3e.UWqFfPuNRqxKmDxLz7zQkG5mC2fGJxO8Y6QZWK', 'ADMIN', 1);
GO

-- role: DEPT_RESPONSIBLE
INSERT INTO Employee (name, email, password_hash, role, dept_id) VALUES
('Diana Popa',    'diana.popa@company.com',
 '$2a$11$rBnqMvOgGkBH3e.UWqFfPuNRqxKmDxLz7zQkG5mC2fGJxO8Y6QZWK', 'DEPT_RESPONSIBLE', 2),
('Mihai Ionescu', 'mihai.ionescu@company.com',
 '$2a$11$rBnqMvOgGkBH3e.UWqFfPuNRqxKmDxLz7zQkG5mC2fGJxO8Y6QZWK', 'DEPT_RESPONSIBLE', 1);
GO

-- role: USER
INSERT INTO Employee (name, email, password_hash, role, dept_id) VALUES
('Maria Ionescu',    'maria.ionescu@company.com',
 '$2a$11$rBnqMvOgGkBH3e.UWqFfPuNRqxKmDxLz7zQkG5mC2fGJxO8Y6QZWK', 'USER', 2),
('Ion Popescu',      'ion.popescu@company.com',
 '$2a$11$rBnqMvOgGkBH3e.UWqFfPuNRqxKmDxLz7zQkG5mC2fGJxO8Y6QZWK', 'USER', 1),
('Andrei Vasilescu', 'andrei.vasilescu@company.com',
 '$2a$11$rBnqMvOgGkBH3e.UWqFfPuNRqxKmDxLz7zQkG5mC2fGJxO8Y6QZWK', 'USER', 3),
('Elena Dumitrescu', 'elena.dumitrescu@company.com',
 '$2a$11$rBnqMvOgGkBH3e.UWqFfPuNRqxKmDxLz7zQkG5mC2fGJxO8Y6QZWK', 'USER', 1),
('Cristian Radu',    'cristian.radu@company.com',
 '$2a$11$rBnqMvOgGkBH3e.UWqFfPuNRqxKmDxLz7zQkG5mC2fGJxO8Y6QZWK', 'USER', 4),
('Dan Marin',        'dan.marin@company.com',
 '$2a$11$rBnqMvOgGkBH3e.UWqFfPuNRqxKmDxLz7zQkG5mC2fGJxO8Y6QZWK', 'USER', 5),
('Ana Pavel',        'ana.pavel@company.com',
 '$2a$11$rBnqMvOgGkBH3e.UWqFfPuNRqxKmDxLz7zQkG5mC2fGJxO8Y6QZWK', 'USER', 2),
('Victor Stan',      'victor.stan@company.com',
 '$2a$11$rBnqMvOgGkBH3e.UWqFfPuNRqxKmDxLz7zQkG5mC2fGJxO8Y6QZWK', 'USER', 6);
GO

-- Update Department responsibles
UPDATE Department SET responsible_empl_id = 3 WHERE dept_id = 1; -- Mihai IT
UPDATE Department SET responsible_empl_id = 2 WHERE dept_id = 2; -- Diana HR
UPDATE Department SET responsible_empl_id = 6 WHERE dept_id = 3; -- Andrei Finance
UPDATE Department SET responsible_empl_id = 8 WHERE dept_id = 4; -- Cristian Logistica
UPDATE Department SET responsible_empl_id = 9 WHERE dept_id = 5; -- Dan Productie
UPDATE Department SET responsible_empl_id = 11 WHERE dept_id = 6; -- Victor QA
GO

-- Assets
INSERT INTO Asset (name, serial_number, empl_id) VALUES
('Laptop Dell XPS 15',       'DXL-2024-0891', 5),
('iPhone 14 Pro',            'APL-2023-4521', 4),
('Casti Sony WH-1000XM5',   'SNY-2024-7823', 4),
('Monitor LG 27UK850',       'LG-2024-1156',  5),
('Tastatura Logitech MX Keys','LOG-2025-0034', 5),
('Mouse Logitech MX Master 3','LOG-2025-0035', 5),
('Tastatura Logitech MX',    'LOG-2024-0010', 6),
('Monitor LG 27UK850',       'LG-2024-1157',  7),
('Webcam Logitech C920',     'LOG-2023-0099', 10),
('Laptop HP EliteBook',      'HP-2024-0022',  11),
('Casti Sony WH-1000',       'SNY-2023-1100', 8),
('Mouse Logitech MX',        'LOG-2023-0050', 9);
GO

-- Complaints
INSERT INTO Complaint (title, description, status, asset_id, empl_id, created_at) VALUES
('Laptop nu porneste dupa update',
 'Dupa ultimul update Windows, laptopul nu mai porneste corect. Ecranul ramane negru.',
 'NEW', 1, 5, '2026-04-21'),
('Bateria telefonului se descarca rapid',
 'Bateria iPhone-ului se descarca in aproximativ 3 ore de la incarcare completa.',
 'IN_PROGRESS', 2, 4, '2026-04-15'),
('Casti noise-cancelling nu functioneaza',
 'Functia de noise cancelling nu mai functioneaza dupa ultima actualizare firmware.',
 'RESOLVED', 3, 4, '2026-04-08'),
('Ecran spart telefon',
 'Telefonul a cazut de pe birou si ecranul s-a spart. Touch-ul nu functioneaza in zona dreapta.',
 'IN_REVIEW', 2, 4, '2026-04-20'),
('Tastatura defecta',
 'Mai multe taste nu functioneaza, in special litera E si spatiul.',
 'IN_PROGRESS', 7, 6, '2026-04-19'),
('Monitor flickering',
 'Monitorul palpaie la fiecare 30 de secunde, afectand munca.',
 'RESOLVED', 8, 7, '2026-04-18'),
('Casti Bluetooth defecte',
 'Castile nu se mai conecteaza la dispozitive Bluetooth.',
 'CLOSED', 11, 8, '2026-04-17'),
('Mouse scroll defect',
 'Rotita mouse-ului nu mai functioneaza corect, scroll-ul este sacadat.',
 'REJECTED', 12, 9, '2026-04-16'),
('Webcam nu functioneaza',
 'Webcam-ul nu este recunoscut de sistem dupa reinstalarea Windows.',
 'NEW', 9, 10, '2026-04-15'),
('Laptop incalzire excesiva',
 'Laptopul se incalzeste foarte tare si se opreste automat dupa 20 minute.',
 'IN_PROGRESS', 10, 11, '2026-04-14');
GO

-- Workflow entries
INSERT INTO ComplaintWorkflow (complaint_id, empl_id, old_status, current_status, changed_at) VALUES
(1, 5, NULL, 'NEW', '2026-04-21 09:00'),
(2, 4, NULL, 'NEW', '2026-04-15 10:00'),
(2, 1, 'NEW', 'IN_REVIEW', '2026-04-15 11:00'),
(2, 1, 'IN_REVIEW', 'IN_PROGRESS', '2026-04-16 09:00'),
(3, 4, NULL, 'NEW', '2026-04-08 08:00'),
(3, 1, 'NEW', 'IN_REVIEW', '2026-04-09 09:00'),
(3, 1, 'IN_REVIEW', 'RESOLVED', '2026-04-10 14:00'),
(4, 4, NULL, 'NEW', '2026-04-20 09:10'),
(4, 1, 'NEW', 'IN_REVIEW', '2026-04-20 11:30');
GO

-- Comments
INSERT INTO ComplaintComment (complaint_id, empl_id, message, created_at) VALUES
(4, 4, 'Am atasat si fotografii cu ecranul spart. Problema afecteaza zona de touch din dreapta sus.', '2026-04-20 09:15'),
(4, 1, 'Am primit plangerea si am mutat-o in IN_REVIEW. Vom verifica disponibilitatea pieselor de schimb.', '2026-04-20 11:30'),
(4, 2, 'Am contactat furnizorul pentru piesa de schimb. Estimare: 3-5 zile lucratoare.', '2026-04-20 14:45'),
(2, 4, 'Problema persista si dupa resetarea bateriei.', '2026-04-16 10:00'),
(2, 1, 'Am trimis telefonul la service. Veti fi notificat cand este gata.', '2026-04-17 09:00');
GO
