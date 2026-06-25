-- DDL Schema Migration for NBHD Luxury Residential OS
-- Created: 2026-06-25

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. ENUMS
-- ============================================================================
CREATE TYPE visitor_status AS ENUM ('pending', 'approved', 'rejected', 'checked-in', 'checked-out', 'cancelled', 'expired');
CREATE TYPE delivery_status AS ENUM ('incoming', 'received', 'assigned', 'ready', 'collected', 'returned');
CREATE TYPE complaint_priority AS ENUM ('low', 'medium', 'high');
CREATE TYPE complaint_status AS ENUM ('open', 'assigned', 'accepted', 'in-progress', 'waiting', 'resolved', 'closed', 'reopened');
CREATE TYPE invoice_status AS ENUM ('due', 'paid', 'overdue');
CREATE TYPE payment_status AS ENUM ('created', 'pending', 'paid', 'failed', 'refunded');
CREATE TYPE amenity_key AS ENUM ('Clubhouse', 'Pool', 'Tennis', 'Gym', 'Banquet');
CREATE TYPE booking_status AS ENUM ('requested', 'pending', 'approved', 'confirmed', 'cancelled', 'completed', 'expired');
CREATE TYPE lost_found_status AS ENUM ('lost', 'found');
CREATE TYPE notification_kind AS ENUM ('visitor', 'delivery', 'payment', 'notice', 'complaint', 'emergency', 'system');
CREATE TYPE emergency_status AS ENUM ('triggered', 'acknowledged', 'resolved', 'archived');
CREATE TYPE rbac_role AS ENUM ('resident', 'security', 'admin', 'super_admin', 'vendor', 'staff');

-- ============================================================================
-- 2. CORE INFRASTRUCTURE
-- ============================================================================
CREATE TABLE societies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE blocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    society_id UUID NOT NULL REFERENCES societies(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE towers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    block_id UUID NOT NULL REFERENCES blocks(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE apartments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tower_id UUID NOT NULL REFERENCES towers(id) ON DELETE CASCADE,
    number VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 3. IDENTITY & RBAC
-- ============================================================================
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), -- Maps to auth.users.id in Supabase
    apartment_id UUID REFERENCES apartments(id) ON DELETE SET NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20) UNIQUE,
    avatar_url TEXT,
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name rbac_role UNIQUE NOT NULL,
    description TEXT
);

CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT
);

CREATE TABLE profile_roles (
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (profile_id, role_id)
);

CREATE TABLE role_permissions (
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- ============================================================================
-- 4. RESIDENT ASSETS & STOCKED ENTITIES
-- ============================================================================
CREATE TABLE family_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    relationship VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE vehicles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    plate_number VARCHAR(50) NOT NULL,
    model VARCHAR(100) NOT NULL,
    vehicle_type VARCHAR(20) NOT NULL CHECK (vehicle_type IN ('Car', 'Bike')),
    rfid_tag VARCHAR(100) UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    apartment_id UUID REFERENCES apartments(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(100) NOT NULL, -- e.g., 'Maid', 'Driver', 'Cook'
    phone VARCHAR(20) NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE security_staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    society_id UUID NOT NULL REFERENCES societies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    badge_number VARCHAR(50) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    shift VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE vendors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    service_type VARCHAR(100) NOT NULL, -- e.g., 'Milk', 'Newspaper'
    phone VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 5. VISITOR MANAGEMENT
-- ============================================================================
CREATE TABLE visitors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    purpose TEXT NOT NULL,
    vehicle_plate VARCHAR(50),
    apartment_id UUID NOT NULL REFERENCES apartments(id) ON DELETE CASCADE,
    host_profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    arrival_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status visitor_status DEFAULT 'pending'::visitor_status NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE visitor_passes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    visitor_id UUID NOT NULL REFERENCES visitors(id) ON DELETE CASCADE,
    pass_code VARCHAR(100) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE visitor_qr (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pass_id UUID NOT NULL REFERENCES visitor_passes(id) ON DELETE CASCADE,
    qr_data TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE visitor_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    visitor_id UUID NOT NULL REFERENCES visitors(id) ON DELETE CASCADE,
    status visitor_status NOT NULL,
    notes TEXT,
    recorded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE visitor_checkins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    visitor_id UUID NOT NULL REFERENCES visitors(id) ON DELETE CASCADE,
    checkin_at TIMESTAMP WITH TIME ZONE NOT NULL,
    checkout_at TIMESTAMP WITH TIME ZONE,
    recorded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 6. DELIVERIES
-- ============================================================================
CREATE TABLE deliveries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    courier VARCHAR(100) NOT NULL, -- e.g., 'Amazon', 'Fedex'
    parcel_description TEXT NOT NULL,
    apartment_id UUID NOT NULL REFERENCES apartments(id) ON DELETE CASCADE,
    recipient_name VARCHAR(255) NOT NULL,
    status delivery_status DEFAULT 'incoming'::delivery_status NOT NULL,
    logged_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    collected_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE parcel_photos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    delivery_id UUID NOT NULL REFERENCES deliveries(id) ON DELETE CASCADE,
    photo_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 7. HELPDESK & COMPLAINTS
-- ============================================================================
CREATE TABLE maintenance_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category_id UUID REFERENCES maintenance_categories(id) ON DELETE SET NULL,
    priority complaint_priority DEFAULT 'low'::complaint_priority NOT NULL,
    status complaint_status DEFAULT 'open'::complaint_status NOT NULL,
    apartment_id UUID NOT NULL REFERENCES apartments(id) ON DELETE CASCADE,
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    assignee_name VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE complaint_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE complaint_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 8. PAYMENTS & FINANCES
-- ============================================================================
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    apartment_id UUID NOT NULL REFERENCES apartments(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    due_on DATE NOT NULL,
    status invoice_status DEFAULT 'due'::invoice_status NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    amount NUMERIC(10, 2) NOT NULL,
    status payment_status DEFAULT 'created'::payment_status NOT NULL,
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    transaction_ref VARCHAR(255) UNIQUE NOT NULL,
    payment_method VARCHAR(50) NOT NULL, -- e.g., 'UPI', 'Card', 'NetBanking'
    amount NUMERIC(10, 2) NOT NULL,
    status VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE receipts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    receipt_url TEXT NOT NULL,
    issued_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 9. AMENITIES & BOOKINGS
-- ============================================================================
CREATE TABLE amenities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name amenity_key UNIQUE NOT NULL,
    description TEXT,
    capacity INT,
    rules TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE booking_slots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    amenity_id UUID NOT NULL REFERENCES amenities(id) ON DELETE CASCADE,
    slot_time VARCHAR(50) NOT NULL, -- e.g. "08:00 - 10:00"
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    amenity_id UUID NOT NULL REFERENCES amenities(id) ON DELETE CASCADE,
    slot_time VARCHAR(50) NOT NULL,
    booking_date DATE NOT NULL,
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    apartment_id UUID NOT NULL REFERENCES apartments(id) ON DELETE CASCADE,
    status booking_status DEFAULT 'pending'::booking_status NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 10. EVENTS & COMMERCE
-- ============================================================================
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    when_time VARCHAR(100) NOT NULL,
    location VARCHAR(255) NOT NULL,
    cover_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE event_registrations (
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    registered_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    PRIMARY KEY (event_id, profile_id)
);

CREATE TABLE community_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    likes INT DEFAULT 0 NOT NULL,
    liked_by TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
    tag VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE post_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE marketplace_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    description TEXT NOT NULL,
    seller_name VARCHAR(100) NOT NULL,
    apartment_number VARCHAR(20) NOT NULL,
    image_url TEXT,
    status VARCHAR(20) DEFAULT 'available' NOT NULL CHECK (status IN ('available', 'sold')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE marketplace_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID NOT NULL REFERENCES marketplace_items(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE lost_found (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(255) NOT NULL,
    status lost_found_status DEFAULT 'lost'::lost_found_status NOT NULL,
    item_date TIMESTAMP WITH TIME ZONE NOT NULL,
    reported_by VARCHAR(100) NOT NULL,
    apartment_number VARCHAR(20) NOT NULL,
    claimed_by VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 11. NOTIFICATIONS & PREFERENCES
-- ============================================================================
CREATE TABLE announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Maintenance', 'Event', 'Security', 'General')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    role_scope VARCHAR(50) NOT NULL, -- 'resident', 'security', 'admin', 'all'
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    kind notification_kind NOT NULL,
    read BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE notification_preferences (
    profile_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    push_enabled BOOLEAN DEFAULT TRUE NOT NULL,
    visitor_alerts BOOLEAN DEFAULT TRUE NOT NULL,
    billing_alerts BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE device_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    token TEXT UNIQUE NOT NULL,
    platform VARCHAR(20) NOT NULL CHECK (platform IN ('android', 'ios', 'web')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 12. EMERGENCY ALERTS
-- ============================================================================
CREATE TABLE emergency_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    kind VARCHAR(50) NOT NULL, -- e.g., 'Fire', 'Medical', 'Security', 'Utility'
    status emergency_status DEFAULT 'triggered'::emergency_status NOT NULL,
    triggered_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE emergency_acknowledgements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alert_id UUID NOT NULL REFERENCES emergency_alerts(id) ON DELETE CASCADE,
    acknowledged_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 13. SYSTEM SETTINGS & METRICS
-- ============================================================================
CREATE TABLE system_settings (
    key VARCHAR(100) PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE analytics_snapshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    metrics JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 14. LOGGING (AUDITING)
-- ============================================================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
    old_data JSONB,
    new_data JSONB,
    actor_id UUID, -- References auth.users or profiles
    actor_role VARCHAR(50),
    client_ip VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    role_scope VARCHAR(50) NOT NULL, -- 'resident', 'security', 'admin'
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 15. AUTOMATIC UPDATE TIMESTAMPS FUNCTION
-- ============================================================================
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply modified column triggers
CREATE TRIGGER update_societies_modtime BEFORE UPDATE ON societies FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_blocks_modtime BEFORE UPDATE ON blocks FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_towers_modtime BEFORE UPDATE ON towers FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_apartments_modtime BEFORE UPDATE ON apartments FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_profiles_modtime BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_family_members_modtime BEFORE UPDATE ON family_members FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_vehicles_modtime BEFORE UPDATE ON vehicles FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_staff_modtime BEFORE UPDATE ON staff FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_security_staff_modtime BEFORE UPDATE ON security_staff FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_visitors_modtime BEFORE UPDATE ON visitors FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_deliveries_modtime BEFORE UPDATE ON deliveries FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_complaints_modtime BEFORE UPDATE ON complaints FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_invoices_modtime BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_payments_modtime BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_bookings_modtime BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_community_posts_modtime BEFORE UPDATE ON community_posts FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_announcements_modtime BEFORE UPDATE ON announcements FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_device_tokens_modtime BEFORE UPDATE ON device_tokens FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_emergency_alerts_modtime BEFORE UPDATE ON emergency_alerts FOR EACH ROW EXECUTE FUNCTION update_modified_column();

-- ============================================================================
-- 16. IMMUTABLE MUTATION AUDITING TRIGGER
-- ============================================================================
CREATE OR REPLACE FUNCTION log_mutation_audit()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_logs (table_name, action, old_data, new_data, actor_id, actor_role)
    VALUES (
        TG_TABLE_NAME,
        TG_OP,
        CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) ELSE NULL END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END,
        auth.uid(),
        coalesce(current_setting('request.jwt.claims', true)::jsonb->>'role', 'system')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Attach auditing to critical mutational entities
CREATE TRIGGER audit_visitor_mutations AFTER INSERT OR UPDATE OR DELETE ON visitors FOR EACH ROW EXECUTE FUNCTION log_mutation_audit();
CREATE TRIGGER audit_delivery_mutations AFTER INSERT OR UPDATE OR DELETE ON deliveries FOR EACH ROW EXECUTE FUNCTION log_mutation_audit();
CREATE TRIGGER audit_complaint_mutations AFTER INSERT OR UPDATE OR DELETE ON complaints FOR EACH ROW EXECUTE FUNCTION log_mutation_audit();
CREATE TRIGGER audit_booking_mutations AFTER INSERT OR UPDATE OR DELETE ON bookings FOR EACH ROW EXECUTE FUNCTION log_mutation_audit();
CREATE TRIGGER audit_payment_mutations AFTER INSERT OR UPDATE OR DELETE ON payments FOR EACH ROW EXECUTE FUNCTION log_mutation_audit();
CREATE TRIGGER audit_emergency_mutations AFTER INSERT OR UPDATE OR DELETE ON emergency_alerts FOR EACH ROW EXECUTE FUNCTION log_mutation_audit();

-- ============================================================================
-- 17. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_alerts ENABLE ROW LEVEL SECURITY;

-- Profiles: Users read all in society, but write only their own
CREATE POLICY select_profiles ON profiles FOR SELECT USING (true);
CREATE POLICY update_profiles ON profiles FOR UPDATE USING (auth.uid() = id);

-- Visitors: Residents view their host visits, security views all, admin views all
CREATE POLICY select_visitors ON visitors FOR SELECT USING (
    (auth.uid() = host_profile_id) OR
    EXISTS (SELECT 1 FROM profile_roles pr JOIN roles r ON pr.role_id = r.id WHERE pr.profile_id = auth.uid() AND r.name IN ('security', 'admin', 'super_admin'))
);
CREATE POLICY insert_visitors ON visitors FOR INSERT WITH CHECK (auth.uid() = host_profile_id);
CREATE POLICY update_visitors ON visitors FOR UPDATE USING (
    (auth.uid() = host_profile_id) OR
    EXISTS (SELECT 1 FROM profile_roles pr JOIN roles r ON pr.role_id = r.id WHERE pr.profile_id = auth.uid() AND r.name IN ('security', 'admin', 'super_admin'))
);

-- Deliveries: Residents view their apartment deliveries, security and admin view all
CREATE POLICY select_deliveries ON deliveries FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.apartment_id = apartment_id) OR
    EXISTS (SELECT 1 FROM profile_roles pr JOIN roles r ON pr.role_id = r.id WHERE pr.profile_id = auth.uid() AND r.name IN ('security', 'admin', 'super_admin'))
);
CREATE POLICY write_deliveries ON deliveries FOR ALL USING (
    EXISTS (SELECT 1 FROM profile_roles pr JOIN roles r ON pr.role_id = r.id WHERE pr.profile_id = auth.uid() AND r.name IN ('security', 'admin', 'super_admin'))
);

-- ============================================================================
-- 18. INITIAL ROLES & SEED DATA
-- ============================================================================
INSERT INTO roles (name, description) VALUES
('resident', 'Resident of an apartment'),
('security', 'Gate and patrol security staff'),
('admin', 'Estate management administrator'),
('super_admin', 'Global system administrator'),
('vendor', 'External delivery or service vendor'),
('staff', 'Maid, driver, cook or plumber');

-- Seed dummy society infrastructure
INSERT INTO societies (id, name, address) VALUES ('d0000000-0000-0000-0000-000000000001', 'Harmony Heights', 'Mumbai, India');
INSERT INTO blocks (id, society_id, name) VALUES ('b0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'Main Block');
INSERT INTO towers (id, block_id, name) VALUES ('t0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'Tower A');
INSERT INTO apartments (id, tower_id, number) VALUES ('a0000000-0000-0000-0000-000000000001', 't0000000-0000-0000-0000-000000000001', 'A-1003');

-- Seed initial maintenance categories
INSERT INTO maintenance_categories (name) VALUES ('Plumbing'), ('Electrical'), ('Security'), ('Carpentry'), ('Housekeeping'), ('General');

-- Seed initial amenities
INSERT INTO amenities (name, description, capacity) VALUES
('Clubhouse', 'Premium clubhouse and lounge', 50),
('Pool', 'Rooftop infinity swimming pool', 20),
('Tennis', 'Outdoor synthetic lawn court', 4),
('Gym', 'Fully equipped fitness center', 15),
('Banquet', 'Air-conditioned banquet and party hall', 150);
