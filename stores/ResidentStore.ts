import { create } from "zustand";
import {
  Delivery,
  Complaint,
  Invoice,
  Notice,
  Booking,
  EventItem,
  Post,
  PostComment,
  MarketplaceItem,
  LostFoundItem,
  SupportMessage,
  HelpArticle,
  Vehicle,
  AppNotification,
  Role,
} from "@/types";
import { getCachedData, setCachedData } from "@/repositories/cache/offline.cache";
import {
  DeliveryService,
  ComplaintService,
  BookingService,
  CommunityService,
} from "@/services";
import { supabase } from "@/lib/db/supabase";

interface ResidentState {
  deliveries: Delivery[];
  complaints: Complaint[];
  invoices: Invoice[];
  notices: Notice[];
  bookings: Booking[];
  events: EventItem[];
  posts: Post[];
  marketplace: MarketplaceItem[];
  lostFound: LostFoundItem[];
  supportMessages: SupportMessage[];
  helpArticles: HelpArticle[];
  vehicles: Vehicle[];
  notifications: AppNotification[];

  addDelivery: (d: Omit<Delivery, "id" | "status" | "loggedAt">) => string;
  collectDelivery: (id: string) => void;
  addComplaint: (c: Omit<Complaint, "id" | "status" | "createdAt" | "timeline">) => string;
  updateComplaint: (id: string, patch: Partial<Complaint>, note?: string, by?: string) => void;
  deleteComplaint: (id: string) => void;
  payInvoice: (id: string) => void;
  publishNotice: (n: Omit<Notice, "id" | "publishedAt" | "read">) => void;
  bookAmenity: (b: Omit<Booking, "id">) => void;
  rsvp: (id: string) => void;
  markAllRead: (role: Role) => void;
  deleteNotification: (id: string) => void;
  likePost: (id: string, username: string) => void;
  addComment: (postId: string, comment: Omit<PostComment, "id" | "at">) => void;
  deletePost: (id: string) => void;
  addPost: (
    post: Omit<Post, "id" | "likes" | "likedBy" | "commentsCount" | "comments" | "at">,
  ) => void;
  addMarketplaceItem: (item: Omit<MarketplaceItem, "id" | "status" | "createdAt">) => void;
  buyMarketplaceItem: (id: string) => void;
  addLostFoundItem: (item: Omit<LostFoundItem, "id" | "claimedBy">) => void;
  claimLostFoundItem: (id: string, name: string) => void;
  sendSupportMessage: (body: string, sender: "resident" | "admin") => void;
  refreshResidentData: () => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toISOString();

// Import refreshAllStores lazily to avoid circular dependency
let refreshAll: (() => void) | null = null;
const getRefreshAll = () => {
  if (!refreshAll) {
    try {
      const { refreshAllStores } = require("./store");
      refreshAll = refreshAllStores;
    } catch {
      refreshAll = () => {};
    }
  }
  return refreshAll;
};

export const useResidentStore = create<ResidentState>((set, get) => ({
  deliveries: [],
  complaints: [],
  invoices: [],
  notices: [],
  bookings: [],
  events: [],
  posts: [],
  marketplace: [],
  lostFound: [],
  supportMessages: [],
  helpArticles: [],
  vehicles: [],
  notifications: [],

  refreshResidentData: () => {
    set({
      deliveries: getCachedData("deliveries"),
      complaints: getCachedData("complaints"),
      invoices: getCachedData("invoices"),
      notices: getCachedData("notices"),
      bookings: getCachedData("bookings"),
      events: getCachedData("events"),
      posts: getCachedData("posts"),
      marketplace: getCachedData("marketplace"),
      lostFound: getCachedData("lostFound"),
      supportMessages: getCachedData("supportMessages"),
      helpArticles: getCachedData("helpArticles"),
      vehicles: getCachedData("vehicles"),
      notifications: getCachedData("notifications"),
    });
  },

  addDelivery: (d) => {
    const id = uid();
    const delivery: Delivery = { ...d, id, status: "incoming", loggedAt: now() };
    setCachedData("deliveries", [delivery, ...getCachedData("deliveries")]);
    set({ deliveries: getCachedData("deliveries") });

    DeliveryService.addDelivery(d).then(() => {
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
    return id;
  },

  collectDelivery: (id) => {
    DeliveryService.collectDelivery(id).then(() => {
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
  },

  addComplaint: (c) => {
    const id = uid();
    const complaint: Complaint = {
      ...c,
      id,
      status: "open",
      createdAt: now(),
      timeline: [{ at: now(), label: "Complaint raised", by: c.resident }],
    };
    setCachedData("complaints", [complaint, ...getCachedData("complaints")]);
    set({ complaints: getCachedData("complaints") });

    ComplaintService.addComplaint(c).then(() => {
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
    return id;
  },

  updateComplaint: (id, patch, note, by) => {
    const complaints = getCachedData<Complaint>("complaints");
    const updated = complaints.map((c) =>
      c.id === id
        ? {
            ...c,
            ...patch,
            timeline: note
              ? [...c.timeline, { at: now(), label: note, by: by || "Admin" }]
              : c.timeline,
          }
        : c,
    );
    setCachedData("complaints", updated);
    set({ complaints: updated });

    supabase.from("complaints").update({ status: patch.status }).eq("id", id).then(() => {
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
  },

  deleteComplaint: (id) => {
    ComplaintService.deleteComplaint(id).then(() => {
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
  },

  payInvoice: (id) => {
    const invoices = getCachedData<Invoice>("invoices");
    const updated = invoices.map((i) =>
      i.id === id ? { ...i, status: "paid" as const, paidAt: now() } : i,
    );
    setCachedData("invoices", updated);
    set({ invoices: updated });

    const inv = invoices.find((x) => x.id === id);
    if (inv) {
      // Log audit & activity logs synchronously
      const audits = getCachedData<any>("audit");
      const logAudit = { id: uid(), at: now(), actor: inv.flat, role: "resident" as Role, action: "invoice.pay", target: inv.id, result: "ok" as const };
      setCachedData("audit", [logAudit, ...audits]);

      const activities = getCachedData<any>("activity");
      const logAct = { id: uid(), at: now(), role: "resident", message: `Paid ${inv.title} (₹${inv.amount.toLocaleString("en-IN")})` };
      setCachedData("activity", [logAct, ...activities]);
    }

    supabase
      .from("invoices")
      .update({ status: "paid" })
      .eq("id", id)
      .then(() => {
        const refresh = getRefreshAll();
        if (refresh) refresh();
      });
  },

  publishNotice: (n) => {
    const id = uid();
    const notice: Notice = { ...n, id, publishedAt: now(), read: false };
    setCachedData("notices", [notice, ...getCachedData("notices")]);
    set({ notices: getCachedData("notices") });

    supabase
      .from("announcements")
      .insert({
        id,
        title: n.title,
        body: n.body,
        category: n.category,
      })
      .then(() => {
        const refresh = getRefreshAll();
        if (refresh) refresh();
      });
  },

  bookAmenity: (b) => {
    BookingService.bookAmenity(b).then(() => {
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
  },

  rsvp: (id) => {
    const events = getCachedData<EventItem>("events");
    const updated = events.map((e) => (e.id === id ? { ...e, rsvps: e.rsvps + 1 } : e));
    setCachedData("events", updated);
    set({ events: updated });

    supabase
      .from("event_registrations")
      .insert({
        event_id: id,
        profile_id: "d0000000-0000-0000-0000-000000000001",
      })
      .then(() => {
        const refresh = getRefreshAll();
        if (refresh) refresh();
      });
  },

  markAllRead: (role) => {
    const notifs = getCachedData<AppNotification>("notifications");
    const updated = notifs.map((n) =>
      n.role === role || n.role === "all" ? { ...n, read: true } : n,
    );
    setCachedData("notifications", updated);
    set({ notifications: updated });
  },

  deleteNotification: (id) => {
    const notifs = getCachedData<AppNotification>("notifications");
    const updated = notifs.filter((n) => n.id !== id);
    setCachedData("notifications", updated);
    set({ notifications: updated });
  },

  likePost: (id, username) => {
    const posts = getCachedData<Post>("posts");
    const updated = posts.map((p) => {
      if (p.id === id) {
        const liked = p.likedBy.includes(username);
        return {
          ...p,
          likes: liked ? p.likes - 1 : p.likes + 1,
          likedBy: liked ? p.likedBy.filter((u) => u !== username) : [...p.likedBy, username],
        };
      }
      return p;
    });
    setCachedData("posts", updated);
    set({ posts: updated });

    const p = updated.find((x) => x.id === id);
    if (p) {
      supabase
        .from("community_posts")
        .update({ likes: p.likes, liked_by: p.likedBy })
        .eq("id", id)
        .then(() => {
          const refresh = getRefreshAll();
          if (refresh) refresh();
        });
    }
  },

  addComment: (postId, comment) => {
    const posts = getCachedData<Post>("posts");
    const c = { ...comment, id: uid(), at: now() };
    const updated = posts.map((p) =>
      p.id === postId
        ? {
            ...p,
            commentsCount: p.commentsCount + 1,
            comments: [...p.comments, c],
          }
        : p,
    );
    setCachedData("posts", updated);
    set({ posts: updated });

    supabase
      .from("post_comments")
      .insert({
        id: c.id,
        post_id: postId,
        profile_id: "d0000000-0000-0000-0000-000000000001",
        body: comment.body,
      })
      .then(() => {
        const refresh = getRefreshAll();
        if (refresh) refresh();
      });
  },

  deletePost: (id) => {
    const posts = getCachedData<Post>("posts");
    const updated = posts.filter((p) => p.id !== id);
    setCachedData("posts", updated);
    set({ posts: updated });

    supabase.from("community_posts").delete().eq("id", id).then(() => {
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
  },

  addPost: (post) => {
    const p: Post = {
      ...post,
      id: uid(),
      likes: 0,
      likedBy: [],
      commentsCount: 0,
      comments: [],
      at: now(),
    };
    const cached = getCachedData<Post>("posts");
    setCachedData("posts", [p, ...cached]);
    set({ posts: getCachedData("posts") });

    CommunityService.addPost(post).then(() => {
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
  },

  addMarketplaceItem: (item) => {
    const m: MarketplaceItem = { ...item, id: uid(), status: "available", createdAt: now() };
    const cached = getCachedData<MarketplaceItem>("marketplace");
    setCachedData("marketplace", [m, ...cached]);
    set({ marketplace: getCachedData("marketplace") });

    CommunityService.addMarketplaceItem(item).then(() => {
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
  },

  buyMarketplaceItem: (id) => {
    CommunityService.buyMarketplaceItem(id).then(() => {
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
  },

  addLostFoundItem: (item) => {
    const lf: LostFoundItem = { ...item, id: uid() };
    const cached = getCachedData<LostFoundItem>("lostFound");
    setCachedData("lostFound", [lf, ...cached]);
    set({ lostFound: getCachedData("lostFound") });

    supabase
      .from("lost_found")
      .insert({
        id: lf.id,
        title: lf.title,
        description: lf.description,
        location: lf.location,
        status: lf.status,
        item_date: lf.date,
        reported_by: lf.reportedBy,
        apartment_number: lf.flat,
      })
      .then(() => {
        const refresh = getRefreshAll();
        if (refresh) refresh();
      });
  },

  claimLostFoundItem: (id, name) => {
    const cached = getCachedData<LostFoundItem>("lostFound");
    const updated = cached.map((lf) => (lf.id === id ? { ...lf, claimedBy: name } : lf));
    setCachedData("lostFound", updated);
    set({ lostFound: updated });

    supabase.from("lost_found").update({ claimed_by: name }).eq("id", id).then(() => {
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
  },

  sendSupportMessage: (body, sender) => {
    const msg: SupportMessage = { id: uid(), sender, body, at: now() };
    const messages = getCachedData<SupportMessage>("supportMessages");
    setCachedData("supportMessages", [...messages, msg]);
    set({ supportMessages: getCachedData("supportMessages") });

    CommunityService.sendSupportMessage(body, sender).then(() => {
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
  },
}));
