import { getCachedData, setCachedData, enqueueSyncAction } from "./cache/offline.cache";
import { supabase } from "@/lib/db/supabase";
import type {
  Visitor,
  Delivery,
  Complaint,
  Booking,
  Post,
  MarketplaceItem,
  SupportMessage,
  Vehicle,
} from "@/types";

export const VisitorRepository = {
  async getAll(): Promise<Visitor[]> {
    const cached = getCachedData<Visitor>("visitors");
    // Asynchronously fetch fresh data in background to sync cache
    supabase
      .from("visitors")
      .select("*")
      .then(({ data }) => {
        if (data) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mapped: Visitor[] = data.map((v: any) => ({
            id: v.id,
            name: v.name,
            phone: v.phone,
            purpose: v.purpose,
            vehicle: v.vehicle_plate || undefined,
            flat: "A-1003",
            hostName: "Aarav Mehta",
            arrival: v.arrival_time,
            status: v.status,
            createdAt: v.created_at,
          }));
          setCachedData("visitors", mapped);
        }
      });
    return cached;
  },

  async add(v: Visitor): Promise<void> {
    const cached = getCachedData<Visitor>("visitors");
    setCachedData("visitors", [v, ...cached]);
    enqueueSyncAction("visitor.add", v);
  },

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async setStatus(id: string, status: any): Promise<void> {
    const cached = getCachedData<Visitor>("visitors");
    const updated = cached.map((v) => (v.id === id ? { ...v, status } : v));
    setCachedData("visitors", updated);
    enqueueSyncAction("visitor.status", { id, status });
  },
};

export const DeliveryRepository = {
  async getAll(): Promise<Delivery[]> {
    const cached = getCachedData<Delivery>("deliveries");
    supabase
      .from("deliveries")
      .select("*")
      .then(({ data }) => {
        if (data) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mapped: Delivery[] = data.map((d: any) => ({
            id: d.id,
            courier: d.courier,
            parcel: d.parcel_description,
            flat: "A-1003",
            recipient: d.recipient_name,
            loggedAt: d.logged_at,
            status: d.status,
          }));
          setCachedData("deliveries", mapped);
        }
      });
    return cached;
  },

  async add(d: Delivery): Promise<void> {
    const cached = getCachedData<Delivery>("deliveries");
    setCachedData("deliveries", [d, ...cached]);
    enqueueSyncAction("delivery.add", d);
  },

  async collect(id: string): Promise<void> {
    const cached = getCachedData<Delivery>("deliveries");
    const updated = cached.map((d) => (d.id === id ? { ...d, status: "collected" as const } : d));
    setCachedData("deliveries", updated);
    enqueueSyncAction("delivery.collect", { id });
  },
};

export const ComplaintRepository = {
  async getAll(): Promise<Complaint[]> {
    const cached = getCachedData<Complaint>("complaints");
    supabase
      .from("complaints")
      .select("*")
      .then(({ data }) => {
        if (data) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mapped: Complaint[] = data.map((c: any) => ({
            id: c.id,
            title: c.title,
            description: c.description,
            category: "Plumbing",
            priority: c.priority,
            status: c.status,
            flat: "A-1003",
            resident: "Aarav Mehta",
            createdAt: c.created_at,
            timeline: [{ at: c.created_at, label: "Complaint raised", by: "Aarav Mehta" }],
          }));
          setCachedData("complaints", mapped);
        }
      });
    return cached;
  },

  async add(c: Complaint): Promise<void> {
    const cached = getCachedData<Complaint>("complaints");
    setCachedData("complaints", [c, ...cached]);
    enqueueSyncAction("complaint.add", c);
  },

  async delete(id: string): Promise<void> {
    const cached = getCachedData<Complaint>("complaints");
    const updated = cached.filter((c) => c.id !== id);
    setCachedData("complaints", updated);

    // Attempt delete directly
    supabase.from("complaints").delete().eq("id", id).then();
  },
};

export const BookingRepository = {
  async getAll(): Promise<Booking[]> {
    const cached = getCachedData<Booking>("bookings");
    supabase
      .from("bookings")
      .select("*")
      .then(({ data }) => {
        if (data) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mapped: Booking[] = data.map((b: any) => ({
            id: b.id,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            amenity: b.slot_time as any,
            slot: b.slot_time,
            date: b.booking_date,
            resident: "Aarav Mehta",
            flat: "A-1003",
          }));
          setCachedData("bookings", mapped);
        }
      });
    return cached;
  },

  async add(b: Booking): Promise<void> {
    const cached = getCachedData<Booking>("bookings");
    setCachedData("bookings", [b, ...cached]);

    supabase
      .from("bookings")
      .insert({
        id: b.id,
        amenity_id: "00000000-0000-0000-0000-000000000001",
        slot_time: b.slot,
        booking_date: b.date,
        profile_id: "d0000000-0000-0000-0000-000000000001",
        apartment_id: "a0000000-0000-0000-0000-000000000001",
      })
      .then();
  },
};

export const CommunityRepository = {
  async getPosts(): Promise<Post[]> {
    const cached = getCachedData<Post>("posts");
    supabase
      .from("community_posts")
      .select("*")
      .then(({ data }) => {
        if (data) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mapped: Post[] = data.map((p: any) => ({
            id: p.id,
            author: "Aarav Mehta",
            flat: "A-1003",
            body: p.body,
            likes: p.likes,
            likedBy: p.liked_by,
            commentsCount: 0,
            comments: [],
            at: p.created_at,
            tag: p.tag,
          }));
          setCachedData("posts", mapped);
        }
      });
    return cached;
  },

  async addPost(p: Post): Promise<void> {
    const cached = getCachedData<Post>("posts");
    setCachedData("posts", [p, ...cached]);
    enqueueSyncAction("post.add", p);
  },

  async getMarketplace(): Promise<MarketplaceItem[]> {
    const cached = getCachedData<MarketplaceItem>("marketplace");
    supabase
      .from("marketplace_items")
      .select("*")
      .then(({ data }) => {
        if (data) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mapped: MarketplaceItem[] = data.map((m: any) => ({
            id: m.id,
            title: m.title,
            price: Number(m.price),
            description: m.description,
            image: m.image_url || "",
            seller: m.seller_name,
            flat: m.apartment_number,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            status: m.status as any,
            createdAt: m.created_at,
          }));
          setCachedData("marketplace", mapped);
        }
      });
    return cached;
  },

  async addMarketplaceItem(item: MarketplaceItem): Promise<void> {
    const cached = getCachedData<MarketplaceItem>("marketplace");
    setCachedData("marketplace", [item, ...cached]);
    enqueueSyncAction("marketplace.add", item);
  },

  async buyMarketplaceItem(id: string): Promise<void> {
    const cached = getCachedData<MarketplaceItem>("marketplace");
    const updated = cached.map((item) =>
      item.id === id ? { ...item, status: "sold" as const } : item,
    );
    setCachedData("marketplace", updated);
    enqueueSyncAction("marketplace.buy", { id });
  },

  async getSupportMessages(): Promise<SupportMessage[]> {
    return getCachedData<SupportMessage>("supportMessages");
  },

  async addSupportMessage(msg: SupportMessage): Promise<void> {
    const cached = getCachedData<SupportMessage>("supportMessages");
    setCachedData("supportMessages", [...cached, msg]);
  },
};
