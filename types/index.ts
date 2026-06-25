export type Role = "resident" | "security" | "admin";

export type VisitorStatus = "pending" | "approved" | "rejected" | "checked-in" | "checked-out";
export interface Visitor {
  id: string;
  name: string;
  phone: string;
  purpose: string;
  vehicle?: string;
  flat: string;
  hostName: string;
  arrival: string; // ISO
  status: VisitorStatus;
  avatar?: string;
  createdAt: string;
}

export type DeliveryStatus = "incoming" | "collected";
export interface Delivery {
  id: string;
  courier: string;
  parcel: string;
  flat: string;
  recipient: string;
  loggedAt: string;
  status: DeliveryStatus;
}

export type ComplaintStatus = "open" | "in-progress" | "resolved";
export type ComplaintPriority = "low" | "medium" | "high";
export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  flat: string;
  resident: string;
  createdAt: string;
  timeline: { at: string; label: string; by: string }[];
  assignee?: string;
}

export interface Invoice {
  id: string;
  title: string;
  amount: number;
  dueOn: string;
  status: "due" | "paid";
  flat: string;
  paidAt?: string;
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  category: "Maintenance" | "Event" | "Security" | "General";
  publishedAt: string;
  read: boolean;
}

export type AmenityKey = "Clubhouse" | "Pool" | "Tennis" | "Gym" | "Banquet";
export interface Booking {
  id: string;
  amenity: AmenityKey;
  slot: string;
  date: string;
  resident: string;
  flat: string;
}

export interface PostComment {
  id: string;
  author: string;
  flat: string;
  body: string;
  at: string;
}

export interface Post {
  id: string;
  author: string;
  flat: string;
  body: string;
  likes: number;
  likedBy: string[];
  commentsCount: number;
  comments: PostComment[];
  at: string;
  tag: string;
}

export interface MarketplaceItem {
  id: string;
  title: string;
  price: number;
  description: string;
  image: string;
  seller: string;
  flat: string;
  status: "available" | "sold";
  createdAt: string;
}

export interface LostFoundItem {
  id: string;
  title: string;
  description: string;
  location: string;
  status: "lost" | "found";
  date: string;
  reportedBy: string;
  flat: string;
  claimedBy?: string;
}

export interface SupportMessage {
  id: string;
  sender: "resident" | "admin";
  body: string;
  at: string;
}

export interface HelpArticle {
  id: string;
  title: string;
  category: string;
  content: string;
}

export interface Vehicle {
  id: string;
  owner: string;
  flat: string;
  plateNumber: string;
  model: string;
  type: "Car" | "Bike";
}

export interface EventItem {
  id: string;
  title: string;
  when: string;
  location: string;
  rsvps: number;
  cover: string;
}

export interface AppNotification {
  id: string;
  role: Role | "all";
  title: string;
  body: string;
  at: string;
  read: boolean;
  kind: "visitor" | "delivery" | "payment" | "notice" | "complaint" | "emergency" | "system";
}

export interface ActivityEntry {
  id: string;
  at: string;
  role: Role;
  message: string;
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  role: Role;
  action: string;
  target?: string;
  result: "ok" | "fail";
}
