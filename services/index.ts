import {
  VisitorRepository,
  DeliveryRepository,
  ComplaintRepository,
  BookingRepository,
  CommunityRepository,
} from "@/repositories";
import type {
  Visitor,
  Delivery,
  Complaint,
  Booking,
  Post,
  MarketplaceItem,
  SupportMessage,
  AuditEntry,
  ActivityEntry,
  AppNotification,
  VisitorStatus,
} from "@/types";
import {
  enqueueSyncAction,
  getCachedData,
  setCachedData,
} from "@/repositories/cache/offline.cache";

const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toISOString();

// Simulated Audit Logging utility helper
function writeAuditLog(actor: string, action: string, target: string, result: "ok" | "fail") {
  const cached = getCachedData<AuditEntry>("audit");
  const log = { id: uid(), at: now(), actor, role: "resident", action, target, result };
  setCachedData("audit", [log, ...cached]);
}

// Simulated Activity Logging helper
function writeActivityLog(role: string, message: string) {
  const cached = getCachedData<ActivityEntry>("activity");
  const act = { id: uid(), at: now(), role, message };
  setCachedData("activity", [act, ...cached]);
}

// Simulated System notification pusher
function pushSystemNotification(
  title: string,
  body: string,
  kind: string,
  role: string = "resident",
) {
  const cached = getCachedData<AppNotification>("notifications");
  const notif = { id: uid(), title, body, kind, role, at: now(), read: false };
  setCachedData("notifications", [notif, ...cached]);
}

export const VisitorService = {
  async addVisitor(v: Omit<Visitor, "id" | "status" | "createdAt">): Promise<string> {
    const id = uid();
    // Validate arrival time is present
    if (!v.arrival) {
      throw new Error("Visitor arrival time is mandatory.");
    }

    const visitor: Visitor = {
      ...v,
      id,
      status: "pending",
      createdAt: now(),
    };

    await VisitorRepository.add(visitor);
    writeAuditLog(v.hostName, "visitor.invite", v.name, "ok");
    writeActivityLog("resident", `Invited ${v.name} (${v.flat})`);
    pushSystemNotification("New visitor request", `${v.name} for ${v.flat}`, "visitor", "security");

    return id;
  },

  async setVisitorStatus(id: string, status: VisitorStatus, by: string): Promise<void> {
    const visitors = await VisitorRepository.getAll();
    const visitor = visitors.find((v) => v.id === id);
    if (!visitor) {
      throw new Error("Visitor record not found.");
    }

    // FSM State Transition Validation
    const allowedTransitions: Record<string, string[]> = {
      pending: ["approved", "rejected", "cancelled"],
      approved: ["checked-in", "cancelled"],
      rejected: [],
      "checked-in": ["checked-out"],
      "checked-out": [],
      cancelled: [],
    };

    const current = visitor.status;
    const allowed = allowedTransitions[current] || [];
    if (!allowed.includes(status)) {
      writeAuditLog(by, `visitor.${status}`, visitor.name, "fail");
      throw new Error(
        `Invalid state transition: Cannot change status from ${current} to ${status}`,
      );
    }

    await VisitorRepository.setStatus(id, status);
    writeAuditLog(by, `visitor.${status}`, visitor.name, "ok");
    writeActivityLog("security", `${by} marked ${visitor.name} as ${status}`);

    pushSystemNotification(
      `Visitor status updated`,
      `${visitor.name} has been ${status}`,
      "visitor",
      "resident",
    );
  },
};

export const DeliveryService = {
  async addDelivery(d: Omit<Delivery, "id" | "status" | "loggedAt">): Promise<string> {
    const id = uid();
    const delivery: Delivery = {
      ...d,
      id,
      status: "incoming",
      loggedAt: now(),
    };

    await DeliveryRepository.add(delivery);
    writeActivityLog("security", `Logged parcel for ${d.flat}`);
    pushSystemNotification("Parcel arrived", `${d.courier} • ${d.parcel}`, "delivery", "resident");

    return id;
  },

  async collectDelivery(id: string): Promise<void> {
    const deliveries = await DeliveryRepository.getAll();
    const d = deliveries.find((x) => x.id === id);
    if (!d) throw new Error("Delivery package not found.");

    if (d.status === "collected") {
      throw new Error("Parcel has already been collected.");
    }

    await DeliveryRepository.collect(id);
    writeAuditLog(d.recipient, "delivery.collect", d.parcel, "ok");
    writeActivityLog("resident", `Collected ${d.parcel}`);
  },
};

export const ComplaintService = {
  async addComplaint(
    c: Omit<Complaint, "id" | "status" | "createdAt" | "timeline">,
  ): Promise<string> {
    const id = uid();
    const complaint: Complaint = {
      ...c,
      id,
      status: "open",
      createdAt: now(),
      timeline: [{ at: now(), label: "Complaint raised", by: c.resident }],
    };

    await ComplaintRepository.add(complaint);
    writeActivityLog("resident", `Raised complaint: ${c.title}`);
    pushSystemNotification("New complaint", c.title, "complaint", "admin");

    return id;
  },

  async deleteComplaint(id: string): Promise<void> {
    const complaints = await ComplaintRepository.getAll();
    const c = complaints.find((x) => x.id === id);
    if (!c) throw new Error("Complaint not found.");

    await ComplaintRepository.delete(id);
    writeAuditLog("Aarav Mehta", "complaint.delete", c.title, "ok");
    writeActivityLog("resident", `Deleted complaint: ${c.title}`);
  },
};

export const BookingService = {
  async bookAmenity(b: Omit<Booking, "id">): Promise<void> {
    const id = uid();
    const bookings = await BookingRepository.getAll();

    // Validate slot availability (no double booking same date + slot)
    const exists = bookings.some(
      (x) => x.date === b.date && x.slot === b.slot && x.amenity === b.amenity,
    );
    if (exists) {
      writeAuditLog(b.resident, "booking.reserve", b.amenity, "fail");
      throw new Error("This slot is already booked by another resident.");
    }

    const booking: Booking = { ...b, id };
    await BookingRepository.add(booking);
    writeActivityLog("resident", `Booked ${b.amenity} (${b.date} ${b.slot})`);
    pushSystemNotification("New booking", `${b.amenity} • ${b.date} ${b.slot}`, "system", "admin");
  },
};

export const CommunityService = {
  async addPost(
    post: Omit<Post, "id" | "likes" | "likedBy" | "commentsCount" | "comments" | "at">,
  ): Promise<void> {
    const p: Post = {
      ...post,
      id: uid(),
      likes: 0,
      likedBy: [],
      commentsCount: 0,
      comments: [],
      at: now(),
    };

    await CommunityRepository.addPost(p);
    writeActivityLog("resident", `Posted in feed: "${post.body.slice(0, 30)}..."`);
  },

  async addMarketplaceItem(
    item: Omit<MarketplaceItem, "id" | "status" | "createdAt">,
  ): Promise<void> {
    const m: MarketplaceItem = {
      ...item,
      id: uid(),
      status: "available",
      createdAt: now(),
    };

    await CommunityRepository.addMarketplaceItem(m);
    writeActivityLog("resident", `Listed item for sale: ${item.title}`);
  },

  async buyMarketplaceItem(id: string): Promise<void> {
    const items = await CommunityRepository.getMarketplace();
    const item = items.find((x) => x.id === id);
    if (!item) throw new Error("Marketplace item not found.");
    if (item.status === "sold") throw new Error("This item has already been sold.");

    await CommunityRepository.buyMarketplaceItem(id);
    writeActivityLog("resident", `Bought item: ${item.title}`);
    pushSystemNotification(
      "Marketplace sale confirmed",
      `${item.title} sold by ${item.seller}`,
      "payment",
      "admin",
    );
  },

  async sendSupportMessage(body: string, sender: "resident" | "admin"): Promise<void> {
    const msg: SupportMessage = { id: uid(), sender, body, at: now() };
    await CommunityRepository.addSupportMessage(msg);
  },
};
