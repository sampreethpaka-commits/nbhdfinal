# NBHD — Premium Residential OS Prototype

A massive scope (3 roles, ~60+ screens, connected state, cinematic intro). To keep quality high and avoid a shallow placeholder build, I'll deliver in phases. This plan covers **Phase 1** — the foundation + most-impressive vertical slice. Subsequent phases expand breadth.

## Phase 1 (this build)

**Foundation**

- Design system in `src/styles.css`: NBHD palette (Lynx White, Champagne Gold, Indigo, etc.), SF Pro / Inter fonts via Google Fonts link in `__root.tsx`, 8pt spacing, 28/18/36 radii, ultra-soft shadows, fade/scale/spring animation tokens.
- Mobile-only frame: every route rendered inside a centered 390×844 Android-style viewport (with status bar + bottom nav) so it feels native on desktop preview.
- Shared app state via Zustand: `visitors`, `deliveries`, `complaints`, `payments`, `notices`, `bookings`, `notifications`, `activity`, `audit`, `currentRole`. One action → cross-module updates.
- Demo Mode engine: setInterval that injects realistic events every 25s (new visitor request, delivery arrives, complaint progresses, payment completes, RSVP ticks).

**Opening experience**

- Light-theme cinematic intro (~6s): sunrise gradient → window light → building silhouette → particles morph into NBHD monogram → "Welcome Home" → dissolve into Home. Pure CSS/Framer Motion, plays once per session.

**Role selection**

- Three luxury cards: Resident (Aarav), Security (Ramesh), Admin (Priya). Switch role at any time from Profile.

**Resident module (full)**

- Home, Visitors (list + invite + detail + QR), Deliveries (list + detail), Complaints (list + create + detail timeline), Payments (invoices + pay flow with gold success animation), Community Feed, Events (RSVP), Amenities (book), Notices, Notification Center, Profile, Settings.

**Security module (full)**

- Dashboard, Visitor Queue (pending/approved/checked-in), Visitor Detail (approve/reject/check-in/out), QR Scanner (animated frame), Deliveries (log + handover), SOS Emergency panel, Patrol log, Profile.

**Admin module (full)**

- Executive Dashboard, Residents directory, Approvals, Complaints management, Finance (revenue chart), Notices (create + publish), Analytics, Settings, Audit Logs.

**Shared workflows wired end-to-end**

- Resident invites visitor → Security queue updates → Security approves → Resident gets notification → Admin visitor count rises → audit log entry.
- Resident raises complaint → Admin sees it → assigns → status updates → Resident notified.
- Admin publishes notice → Resident + Security receive it → unread badge.
- Resident pays invoice → Finance totals update → receipt + activity entry.
- Security triggers SOS → Admin alert banner + everyone notified.

**Components**

- Bottom nav (per role), top app bar, status bar mock, soft cards, segmented tabs, chips, bottom sheets, animated empty states, skeleton loaders, success check animation, QR generator (SVG), avatar groups.
- All buttons: scale 0.96 active, soft shadow lift on cards.

## Technical notes

- Stack: TanStack Start (already set up), Framer Motion for animation, Zustand for state, lucide-react for icons, recharts for admin charts, qrcode.react for QR.
- All routes under `src/routes/` flat file convention. Role gating handled in `__root.tsx` shell (no auth backend — just role switcher).
- No backend / no Lovable Cloud — pure frontend prototype with in-memory state + Demo Mode for the "live" feel.
- Imagery: generate 4–6 hero images (luxury building exterior, clubhouse, amenities, resident avatars) via image gen, store in `src/assets/`.

## Out of scope for Phase 1 (deferrable)

- Marketplace, Lost & Found, Groups/Chats, Polls, Directory search-all, Staff/Vendors/Documents admin modules, full Patrol checkpoints, Reports export, Permissions/Role Management screens. These get stubs with "Coming soon" empty states wired into nav, expanded in Phase 2 on request.

## Deliverable

A convincing investor-demo Android prototype rendered in a phone frame, with the three roles fully connected, cinematic intro, and Demo Mode pulsing realistic activity. Phase 2 fills out the remaining secondary screens once Phase 1 is approved.
