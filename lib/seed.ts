import type {
  Visitor,
  Delivery,
  Complaint,
  Invoice,
  Notice,
  Booking,
  EventItem,
  AppNotification,
  ActivityEntry,
  AuditEntry,
  Post,
  MarketplaceItem,
  LostFoundItem,
  SupportMessage,
  HelpArticle,
  Vehicle,
} from "@/types";

const iso = (mins: number) => new Date(Date.now() - mins * 60_000).toISOString();

const visitors: Visitor[] = [
  {
    id: "v1",
    name: "Rahul Sharma",
    phone: "+91 98765 43210",
    purpose: "Personal",
    vehicle: "MH 02 AB 1234",
    flat: "A-1003",
    hostName: "Aarav Mehta",
    arrival: iso(-30),
    status: "pending",
    createdAt: iso(8),
  },
  {
    id: "v2",
    name: "Vikram Malhotra",
    phone: "+91 98123 45678",
    purpose: "Delivery",
    vehicle: "—",
    flat: "A-1003",
    hostName: "Aarav Mehta",
    arrival: iso(-90),
    status: "approved",
    createdAt: iso(45),
  },
  {
    id: "v3",
    name: "Arjun Mehta",
    phone: "+91 99888 11122",
    purpose: "Family",
    flat: "A-1003",
    hostName: "Aarav Mehta",
    arrival: iso(120),
    status: "checked-in",
    createdAt: iso(150),
  },
  {
    id: "v4",
    name: "Priya Iyer",
    phone: "+91 90123 33445",
    purpose: "Personal",
    flat: "B-905",
    hostName: "Karan Mehrotra",
    arrival: iso(-15),
    status: "pending",
    createdAt: iso(3),
  },
];

const deliveries: Delivery[] = [
  {
    id: "d1",
    courier: "Amazon",
    parcel: "Small box",
    flat: "A-1003",
    recipient: "Aarav Mehta",
    loggedAt: iso(20),
    status: "incoming",
  },
  {
    id: "d2",
    courier: "Flipkart",
    parcel: "Medium box",
    flat: "A-1003",
    recipient: "Aarav Mehta",
    loggedAt: iso(180),
    status: "incoming",
  },
  {
    id: "d3",
    courier: "Blue Dart",
    parcel: "Document",
    flat: "C-1102",
    recipient: "Neha Sharma",
    loggedAt: iso(420),
    status: "collected",
  },
];

const complaints: Complaint[] = [
  {
    id: "c1",
    title: "Water leakage in master bathroom",
    description: "Leak from ceiling, getting worse overnight.",
    category: "Plumbing",
    priority: "high",
    status: "in-progress",
    flat: "A-1003",
    resident: "Aarav Mehta",
    createdAt: iso(60 * 26),
    assignee: "Ramesh (Plumbing)",
    timeline: [
      { at: iso(60 * 26), label: "Complaint raised", by: "Aarav Mehta" },
      { at: iso(60 * 22), label: "Acknowledged by admin", by: "Priya Sundaram" },
      { at: iso(60 * 18), label: "Assigned to Ramesh (Plumbing)", by: "Priya Sundaram" },
    ],
  },
  {
    id: "c2",
    title: "Elevator-B not working",
    description: "Stuck on 7th floor since morning.",
    category: "Electrical",
    priority: "medium",
    status: "open",
    flat: "B-905",
    resident: "Karan Mehrotra",
    createdAt: iso(60 * 3),
    timeline: [{ at: iso(60 * 3), label: "Complaint raised", by: "Karan Mehrotra" }],
  },
  {
    id: "c3",
    title: "Parking issue near gate 2",
    description: "Unauthorized vehicle blocking driveway.",
    category: "Security",
    priority: "low",
    status: "resolved",
    flat: "C-1102",
    resident: "Neha Sharma",
    createdAt: iso(60 * 48),
    assignee: "Security Team",
    timeline: [
      { at: iso(60 * 48), label: "Complaint raised", by: "Neha Sharma" },
      { at: iso(60 * 47), label: "Vehicle removed", by: "Ramesh Yadav" },
      { at: iso(60 * 46), label: "Resolved", by: "Priya Sundaram" },
    ],
  },
];

const invoices: Invoice[] = [
  {
    id: "i1",
    title: "Maintenance — May 2026",
    amount: 12450,
    dueOn: iso(-60 * 24 * 5),
    status: "due",
    flat: "A-1003",
  },
  {
    id: "i2",
    title: "Maintenance — Apr 2026",
    amount: 12450,
    dueOn: iso(60 * 24 * 25),
    status: "paid",
    flat: "A-1003",
    paidAt: iso(60 * 24 * 26),
  },
  {
    id: "i3",
    title: "Maintenance — Mar 2026",
    amount: 12450,
    dueOn: iso(60 * 24 * 55),
    status: "paid",
    flat: "A-1003",
    paidAt: iso(60 * 24 * 56),
  },
];

const notices: Notice[] = [
  {
    id: "n1",
    title: "Water supply maintenance",
    body: "Water supply will be interrupted from 10:00 AM to 1:00 PM on Saturday for tank cleaning.",
    category: "Maintenance",
    publishedAt: iso(60 * 6),
    read: false,
  },
  {
    id: "n2",
    title: "Summer pool gala",
    body: "Join us at the rooftop pool, Saturday 7 PM. RSVP at the Events page.",
    category: "Event",
    publishedAt: iso(60 * 22),
    read: true,
  },
  {
    id: "n3",
    title: "New patrol schedule",
    body: "Updated security patrol schedule is now active.",
    category: "Security",
    publishedAt: iso(60 * 48),
    read: true,
  },
];

const bookings: Booking[] = [
  {
    id: "b1",
    amenity: "Clubhouse",
    slot: "18:00 – 20:00",
    date: "26 Jun 2026",
    resident: "Aarav Mehta",
    flat: "A-1003",
  },
];

const events: EventItem[] = [
  {
    id: "e1",
    title: "Rooftop Summer Gala",
    when: "Sat 28 Jun · 7:00 PM",
    location: "Rooftop Pool Deck",
    rsvps: 42,
    cover: "gala",
  },
  {
    id: "e2",
    title: "Yoga at Sunrise",
    when: "Every Sun · 6:30 AM",
    location: "Zen Garden",
    rsvps: 18,
    cover: "yoga",
  },
  {
    id: "e3",
    title: "Kids' Movie Night",
    when: "Fri 4 Jul · 6:00 PM",
    location: "Clubhouse Lounge",
    rsvps: 27,
    cover: "movie",
  },
];

const notifications: AppNotification[] = [
  {
    id: "nt1",
    role: "resident",
    kind: "visitor",
    title: "Visitor approved",
    body: "Vikram Malhotra approved at gate.",
    at: iso(40),
    read: false,
  },
  {
    id: "nt2",
    role: "resident",
    kind: "delivery",
    title: "Parcel arrived",
    body: "Amazon · A-1003",
    at: iso(20),
    read: false,
  },
  {
    id: "nt3",
    role: "all",
    kind: "notice",
    title: "Water supply maintenance",
    body: "Saturday 10 AM – 1 PM",
    at: iso(60 * 6),
    read: true,
  },
  {
    id: "nt4",
    role: "security",
    kind: "visitor",
    title: "Visitor pending",
    body: "Rahul Sharma — A-1003",
    at: iso(8),
    read: false,
  },
  {
    id: "nt5",
    role: "admin",
    kind: "complaint",
    title: "New complaint",
    body: "Elevator-B not working",
    at: iso(60 * 3),
    read: false,
  },
];

const activity: ActivityEntry[] = [
  { id: "a1", at: iso(8), role: "resident", message: "Invited Rahul Sharma (A-1003)" },
  { id: "a2", at: iso(40), role: "security", message: "Ramesh approved Vikram Malhotra" },
  { id: "a3", at: iso(60 * 3), role: "resident", message: "Karan raised: Elevator-B not working" },
];

const audit: AuditEntry[] = [
  {
    id: "u1",
    at: iso(8),
    actor: "Aarav Mehta",
    role: "resident",
    action: "visitor.invite",
    target: "Rahul Sharma",
    result: "ok",
  },
  {
    id: "u2",
    at: iso(40),
    actor: "Ramesh Yadav",
    role: "security",
    action: "visitor.approved",
    target: "Vikram Malhotra",
    result: "ok",
  },
  {
    id: "u3",
    at: iso(60 * 26),
    actor: "Aarav Mehta",
    role: "resident",
    action: "complaint.create",
    target: "Water leakage",
    result: "ok",
  },
];

const posts: Post[] = [
  {
    id: "p1",
    author: "Neha Sharma",
    flat: "C-1102",
    body: "Anyone up for morning yoga at the zen garden? Bringing extra mats 🧘‍♀️",
    likes: 14,
    likedBy: [],
    commentsCount: 2,
    comments: [
      { id: "pc1", author: "Anika Bose", flat: "A-501", body: "I am in! What time?", at: iso(90) },
      { id: "pc2", author: "Neha Sharma", flat: "C-1102", body: "Sunrise, 6:30 AM!", at: iso(80) },
    ],
    at: iso(120),
    tag: "Wellness",
  },
  {
    id: "p2",
    author: "Karan Mehrotra",
    flat: "B-905",
    body: "Lost: blue Hot Wheels box near elevator B. My son is heartbroken 😅",
    likes: 8,
    likedBy: [],
    commentsCount: 1,
    comments: [
      { id: "pc3", author: "Sahil Verma", flat: "B-1204", body: "I think I saw it near Gate 2 security desk yesterday evening.", at: iso(180) },
    ],
    at: iso(300),
    tag: "Lost & Found",
  },
  {
    id: "p3",
    author: "Rohit Khanna",
    flat: "D-707",
    body: "Selling barely-used Dyson V11 vacuum cleaner. Moving out sale, DM if interested.",
    likes: 21,
    likedBy: [],
    commentsCount: 0,
    comments: [],
    at: iso(1440),
    tag: "Marketplace",
  },
];

const marketplace: MarketplaceItem[] = [
  {
    id: "m1",
    title: "Dyson V11 Vacuum",
    price: 24500,
    description: "Mint condition, sparingly used for 6 months. Box and all accessories included. Moving out sale.",
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=400&q=80",
    seller: "Rohit Khanna",
    flat: "D-707",
    status: "available",
    createdAt: iso(1440),
  },
  {
    id: "m2",
    title: "Kindle Paperwhite (10th Gen)",
    price: 6000,
    description: "8GB memory, waterproof, built-in light. Excellent battery life, no scratches on screen.",
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80",
    seller: "Anika Bose",
    flat: "A-501",
    status: "available",
    createdAt: iso(2880),
  },
  {
    id: "m3",
    title: "Ergonomic Office Chair",
    price: 4500,
    description: "High back mesh chair with lumber support, 3D armrests. Perfect for work from home.",
    image: "https://images.unsplash.com/photo-1580481072645-022f9a6dbf27?w=400&q=80",
    seller: "Sahil Verma",
    flat: "B-1204",
    status: "sold",
    createdAt: iso(4320),
  },
];

const lostFound: LostFoundItem[] = [
  {
    id: "lf1",
    title: "Car keys (Hyundai)",
    description: "Found keychain with 2 keys and a leather case in Zen Garden pathway.",
    location: "Zen Garden",
    status: "found",
    date: "25 Jun 2026",
    reportedBy: "Security Officer Ramesh",
    flat: "Gate 1",
  },
  {
    id: "lf2",
    title: "Blue Hot Wheels Box",
    description: "Left near Elevator B on 7th floor. Contains 5 toy cars.",
    location: "Elevator B, Floor 7",
    status: "lost",
    date: "24 Jun 2026",
    reportedBy: "Karan Mehrotra",
    flat: "B-905",
  },
];

const supportMessages: SupportMessage[] = [
  {
    id: "sm1",
    sender: "resident",
    body: "Hi, I have a query regarding my maintenance invoice for May. The billing seems to have duplicate clubhouse charges.",
    at: iso(120),
  },
  {
    id: "sm2",
    sender: "admin",
    body: "Hello Aarav, let me check that for you. Ah, yes, there was a system error that double-charged the gym fee. I have adjusted it in the invoice.",
    at: iso(90),
  },
  {
    id: "sm3",
    sender: "resident",
    body: "Thank you! I will review and pay the bill now.",
    at: iso(30),
  },
];

const helpArticles: HelpArticle[] = [
  {
    id: "ha1",
    title: "How to invite dynamic visitors?",
    category: "Visitors",
    content: "To generate a visitor pass, navigate to the Home tab and click 'Invite' under Quick Actions. Fill in the guest's name, phone number, vehicle number (if driving), and expected arrival. Tap 'Generate Pass' to create a one-time secure QR code pass that you can share via WhatsApp or SMS.",
  },
  {
    id: "ha2",
    title: "Rules for booking amenities",
    category: "Bookings",
    content: "Amenities like the Clubhouse, Rooftop Pool, and Banquet Hall can be reserved up to 7 days in advance. Standard slots are 2 hours. Banquet Hall bookings require admin approval and a cleaning deposit, whereas pools and gyms are auto-confirmed. Cancellations must be made at least 4 hours before the slot begins.",
  },
  {
    id: "ha3",
    title: "Understanding billing cycle",
    category: "Payments",
    content: "Maintenance bills are generated on the 1st of every month and are due by the 10th. A late fee of 2% per week is levied past the due date. Receipts are generated instantly upon paying via UPI, credit/debit card, or Net Banking.",
  },
];

const vehicles: Vehicle[] = [
  { id: "vh1", owner: "Aarav Mehta", flat: "A-1003", plateNumber: "MH 02 AA 8888", model: "Hyundai Tucson", type: "Car" },
  { id: "vh2", owner: "Aarav Mehta", flat: "A-1003", plateNumber: "MH 02 XX 1234", model: "Vesper Elegante", type: "Bike" },
  { id: "vh3", owner: "Karan Mehrotra", flat: "B-905", plateNumber: "MH 03 AB 9999", model: "Honda City", type: "Car" },
];

export const SEED = {
  visitors,
  deliveries,
  complaints,
  invoices,
  notices,
  bookings,
  events,
  notifications,
  activity,
  audit,
  posts,
  marketplace,
  lostFound,
  supportMessages,
  helpArticles,
  vehicles,
};
