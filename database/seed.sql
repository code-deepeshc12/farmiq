INSERT INTO users (id, full_name, email, phone, role, password_hash)
VALUES (
    '00000000-0000-4000-8000-000000000001',
    'Demo Farmer',
    'farmer@farmiq.example',
    '+9779800000000',
    'farmer',
    '$2a$12$replace.this.with.a.real.bcrypt.hash'
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO crops (id, user_id, name, variety, area, area_unit, planting_date, expected_harvest_date, status, notes)
VALUES
    ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'Tomato', 'Local red', 2.00, 'ropani', '2026-12-20', '2027-03-20', 'planned', 'Use compost before transplanting'),
    ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', 'Rice', 'Local paddy', 1.50, 'hectare', '2026-06-15', '2026-10-20', 'growing', 'Monitor standing water')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tasks (id, user_id, title, description, category, priority, status, due_date)
VALUES
    ('20000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'Check tomato leaf health', 'Inspect leaves for discoloration or pest damage.', 'pest-control', 'high', 'pending', '2026-12-21'),
    ('20000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', 'Apply mature compost', 'Apply compost to the prepared tomato beds.', 'fertilizing', 'medium', 'pending', '2026-12-23')
ON CONFLICT (id) DO NOTHING;