# NAADIVEDA Care Programme, Booking & Consent — Consolidation Specification

**Status:** Implementation specification; not yet applied to live booking or consent pages  
**Scope:** Booking journey, Single Session / Integrated Care Session / Care Programme, consent architecture, programme tracking and admin status model  
**Primary principle:** Care-led, clear, voluntary, session-specific consent

---

## 1. Executive decision

NAADIVEDA should present one coherent client journey rather than asking clients to navigate multiple overlapping policy pages.

The website should distinguish four separate concepts:

1. **Single Session** — one selected wellness service during one scheduled visit.
2. **Integrated Care Session** — more than one pre-agreed wellness component delivered during one scheduled visit, only where available and suitable.
3. **Care Programme** — an agreed series of separate appointments scheduled on separate dates. A programme is not one continuous visit and is not a medical treatment course.
4. **Product Order** — THEE THYLAM retail oil purchase; separate from service booking and service consent.

A request is not a confirmed booking. A completed online acknowledgement is not final permission for physical contact. Consent must be discussed and reconfirmed before every session and can be changed or withdrawn at any time.

## 2. What the current repository shows

Reviewed current files on the main branch:

- `booking.html` — individual booking form; service and package selection; body-area and concern checklists; health/comfort questions; session consent gate; data-sharing checkbox; WhatsApp submission.
- `session-consent.html` — five-item browser-session checklist; name matching; records acknowledgement timestamp and checklist version in sessionStorage; returns to booking.
- `consent.html` — central policy directory linking to comfort, body boundaries, privacy, health information, safety, client declaration and session consent.
- `client-declaration.html` — explanatory declaration text, not a distinct operational form in the inspected content.
- `client-comfort.html` and `body-contact-boundaries.html` — separate explanatory pages.
- `wellness-services.html` — one-session, duration and multi-session package explanation; lists five-session packages as separate appointments.
- `google-apps-script/Code.gs` — separate POST endpoint that validates booking plus consent and creates a private PDF with expiring download token.

Important integration observation: the inspected `submitAppointment()` in `booking.html` opens WhatsApp with booking information. The inspected code does not call the Google Apps Script PDF endpoint. The PDF endpoint exists separately. Do not represent the two paths as integrated until tested and deliberately connected.

The current selection logic allows multiple service/package checkboxes. This can make one visit, a combination visit and a multi-visit programme appear interchangeable. The redesign must clarify the booking type and validate combinations.

## 3. Proposed information architecture

### Public navigation

- **Wellness Services & Care Programmes** — single sessions, integrated sessions, programme structure, service inclusions, duration and current fees.
- **Book an Appointment** — guided booking wizard.
- **Client Care, Consent & Safety** — one policy hub with short sections:
  1. Service Scope & Limitations
  2. Client Comfort, Privacy & Dignity
  3. Body-Contact Boundaries
  4. Health Information & Suitability
  5. Safety, Postponement & Stop Conditions
  6. Data/Privacy Notice
  7. Consent & Withdrawal Rights
- **THEE THYLAM** — separate external-use product information/order route.

The individual policy pages may remain available for detailed reading and SEO, but should no longer feel like seven separate mandatory forms. The central hub should summarise the rules and link to details. Only the operational consent workflow should collect acknowledgements.

### Booking wizard

Step 1 — Choose booking type:
- Single Session
- Integrated Care Session
- Care Programme

Step 2 — Choose service(s):
- Single Session: exactly one service/package choice.
- Integrated Care Session: choose supported components; show combined duration and total, and require staff confirmation of feasibility.
- Care Programme: choose an available programme/package definition with number of sessions, duration per session, total price and validity/cancellation terms.

Do not allow a multi-session package and unrelated individual items to be silently added together. Define an explicit combination rule and explain it in plain language.

Step 3 — Client and visit details:
- One client per booking record, as the present workflow intends.
- Contact and location details.
- Preferred visit date/time windows (request only; not a confirmed slot).
- Body areas of interest, with explicit explanation that selection is a request, not final permission.
- Optional requirements/preferences.

Step 4 — Health and comfort:
- Collect only information necessary for suitability and safety.
- Offer “prefer to discuss privately”.
- Explain who can access the information and why.
- Avoid presenting symptom selection as diagnosis or implying that the service treats a condition.
- Provide a clear medical-care signpost for urgent or concerning symptoms.

Step 5 — Review:
- Chosen booking type.
- Exact service component(s).
- Duration per visit and, for programmes, number of separate visits.
- Published price, estimated total and separate travel charges if applicable.
- What is included and excluded.
- Availability and confirmation status.

Step 6 — Online acknowledgement:
- Service scope and wellness-only limitation acknowledged.
- Data sharing for booking coordination acknowledged separately.
- Preliminary care preferences acknowledged as preferences only.
- Digital acknowledgement is not an electronic signature, independent identity verification or final physical-contact consent.
- Store acknowledgement version and timestamp, not just a boolean flag.

Step 7 — Request:
- Send the request.
- Display a unique request reference and state: **Request Submitted — Awaiting NAADIVEDA Confirmation**.
- Do not display “Booked” or “Confirmed” until staff confirms date/time, service, duration, location and charges.

Step 8 — Before each appointment:
- Staff reviews suitability and agreed service.
- Client confirms current comfort and health changes.
- Practitioner explains exact actions, body areas, pressure/technique, covering/draping, duration and fee.
- Obtain fresh session-specific consent.
- Any declined area or technique is excluded without pressure.
- Pause or stop immediately on request or distress/discomfort.

## 4. Care Programme model

Use this definition consistently:

> A NAADIVEDA Care Programme is a planned series of separate wellness appointments agreed with the client. Each visit has its own date, duration, service details and session-specific consent. The programme is voluntary and may be reviewed, changed or discontinued by the client. It is not a medical diagnosis or treatment plan, and no health outcome is guaranteed.

Each programme definition must state:
- Programme name and purpose in non-medical wellness language.
- Number of sessions.
- Duration of each session.
- Included service component(s).
- Total programme price and any separately chargeable travel.
- Scheduling and validity window.
- Rescheduling, cancellation, missed-visit and refund rules before payment.
- Whether unused sessions can be transferred (default: do not promise transfer unless formally approved).
- Confirmation that each appointment is separate and separately consented.

The existing five-session packages should be labelled as five separate visits, with the per-visit duration displayed prominently. Do not imply one continuous block of treatment.

## 5. Consent architecture — four separate records

Do not combine the following into a single “I agree to everything” checkbox.

### A. Privacy / Data-Sharing Acknowledgement
Purpose: process the enquiry, coordinate the appointment, communicate through WhatsApp and maintain the booking record. Identify the data categories, purpose, access, retention and contact route for privacy questions. Make non-essential analytics consent separate.

### B. Online Service-Scope Acknowledgement
Purpose: confirm that the client has read the service description, duration, fee, wellness-only scope and limitations. Clarify that the booking request is not a confirmed appointment and the acknowledgement does not authorise physical contact.

### C. Session-Specific Consent Record
Required before every visit, including each visit in a programme. Record:
- Client and booking/programme/session reference.
- Date and actual session start time with timezone.
- Exact service components.
- Exact agreed body areas and explicitly excluded areas.
- Technique/pressure explanation and any requested limits.
- Covering/privacy arrangement.
- Client questions, declined actions and preferences.
- Confirmation given voluntarily by the client.
- Practitioner/staff confirmation.
- Whether consent was paused, changed or withdrawn and what action followed.

### D. Client Declaration
Keep the declaration as a concise explanatory summary, not a duplicate standalone consent checklist. Any operational acknowledgement it requires should be part of the relevant A, B or C record.

Consent rules:
- Specific, informed, voluntary, ongoing and revocable.
- A client can refuse any action or area without losing the right to respectful treatment.
- Silence, form submission or a previously selected checkbox is not consent to physical contact.
- Consent to one appointment does not carry over automatically to the next.
- Excluded intimate areas remain excluded, covered and untouched, as current policy states.
- Staff must never pressure the client to consent.

## 6. Booking and programme statuses

Use distinct status fields; do not overload a single “booking status”.

### Booking status
- Draft
- Request Submitted
- Under Review
- Awaiting Client Response
- Confirmed
- Reschedule Requested
- Cancelled
- Completed
- No-show

### Consent status
- Not Started
- Online Acknowledgement Complete
- Session Consent Pending
- Session Consent Confirmed
- Modified
- Withdrawn

### Programme status
- Not Applicable
- Proposed
- Active
- Paused
- Completed
- Discontinued

### Payment status
- Not Due
- Pending
- Partially Paid
- Paid
- Refunded
- Partially Refunded

A booking can be confirmed while session consent remains pending. A session must not start until its session-specific consent status is confirmed.

## 7. Admin dashboard requirements

One client may have one or more bookings; a programme may have several sessions; each session must be a separate appointment record.

Recommended entities:
- **Client** — client ID and minimum contact/profile details.
- **Booking** — booking ID, client ID, booking type, requested services, location, request and confirmation states.
- **Programme** — programme ID, booking/client linkage, programme definition, number of visits, completed visits, remaining visits, validity and programme status.
- **Appointment** — appointment/session ID, booking/programme linkage, scheduled date/time, actual date/time, duration, service components, areas, fee, travel charge and completion state.
- **Consent Record** — immutable versioned record linked to the appointment; record type, text version, acknowledgement items, timestamp, client acknowledgement and staff confirmation.
- **Payment** — payment ID, booking/session linkage, amount, method, state, receipt reference and refund details.

Admin overview should show:
- Client ID and Booking ID.
- Programme name and status.
- Total / completed / remaining sessions.
- Next appointment.
- Booking confirmation.
- Session consent state for the next visit.
- Payment state.
- Reschedule/cancellation notes.
- Private-record/PDF availability (not a public URL).

Use role-based access. Health information and consent records must not be placed in public pages, public URLs, WhatsApp groups or unrestricted spreadsheets. Keep private files private and log administrative access where feasible.

## 8. PDF / record generation integration

The present Apps Script endpoint expects `{secret, booking, consent}`, requires `consent.completed === true`, matching client names and five true acknowledgement items, and writes a private PDF to Drive with an expiring download token.

Before connecting it to the booking form:
1. Confirm the endpoint URL is configured outside public source where possible.
2. Do not expose a long-lived API secret in client-side JavaScript. A secret embedded in `booking.html` is visible to every visitor and is not a secure authentication boundary.
3. Prefer a trusted server-side proxy or a hardened endpoint with abuse controls and appropriate authentication.
4. Add request schema/version validation and strict field allow-lists.
5. Generate a unique booking reference and idempotency key; prevent duplicate PDF creation on repeated submissions.
6. Record privacy acknowledgement separately from session consent.
7. Do not create a final session-consent PDF at enquiry stage as if the actual session had occurred.
8. Create a booking enquiry record at request stage; create or append the actual session consent record only when staff confirms the pre-session discussion.
9. Keep Drive folder private; test file permissions and expiry.
10. Test failed, repeated, partial, mismatched-name, expired-token and withdrawn-consent cases.

The current PDF note correctly says the generated digital acknowledgement is not a handwritten signature, certified electronic signature or independent identity verification. Preserve that clarity.

## 9. UI language / terminology

Use these labels consistently:
- “Appointment Request” / “അപ്പോയിന്റ്മെന്റ് അപേക്ഷ”
- “Awaiting Confirmation” / “സ്ഥിരീകരണം കാത്തിരിക്കുന്നു”
- “Single Session” / “ഒറ്റ സെഷൻ”
- “Integrated Care Session” / “സംയോജിത വെൽനെസ് സെഷൻ”
- “Care Programme” / “പരിചരണ പരിപാടി”
- “Separate Appointments” / “വ്യത്യസ്ത സന്ദർശനങ്ങൾ”
- “Session-specific Consent” / “ഓരോ സെഷനുമുള്ള പ്രത്യേക സമ്മതം”
- “Client Comfort & Choice” / “ക്ലയന്റിന്റെ സൗകര്യവും തിരഞ്ഞെടുപ്പും”
- “Wellness service — not medical diagnosis or treatment” / “വെൽനെസ് സേവനം; രോഗനിർണയമോ രോഗചികിത്സയോ അല്ല”

Avoid using “treatment plan”, “cure”, “guaranteed relief”, “patient” and medical outcome claims in programme marketing. “Client” and “care programme” are clearer for the stated wellness-only scope.

## 10. Acceptance criteria

The redesign is ready only when all items below pass:

### Booking clarity
- A client can distinguish a single appointment, a combined appointment and a multi-visit programme without staff explanation.
- A five-session package visibly means five separate visits.
- Service selection rules prevent accidental mixed packages and unexplained stacking.
- Price, duration, travel fee and confirmation state are visible before submission.
- A request is never described as confirmed before staff confirms it.

### Consent integrity
- Privacy/data consent is separate from service acknowledgement and physical-contact consent.
- The online checkbox is explicitly preliminary.
- Every appointment in a programme requires a new session consent record.
- The agreed body areas and excluded areas are recorded for that session.
- Name, date/time, version and acknowledgement data are connected to the correct booking/session.
- Withdrawal or change is recorded without deleting the historical audit trail.
- The workflow does not allow staff to proceed when consent is absent, unclear or withdrawn.

### Admin and records
- Staff can track booking, programme, appointment, consent and payment statuses independently.
- Programme counters are derived from completed appointment records.
- Duplicate submissions do not create duplicate bookings or records.
- PDF links are private, expiring and not treated as authentication.
- Health data is minimised and access-controlled.

### Regression and publishing
- Existing published service names, prices and durations are reconciled against the central rate card before release; do not invent or silently change prices.
- THEE THYLAM product order and its product/shipping charges remain separate from home-visit travel charges.
- Existing WhatsApp coordination remains available during migration.
- Test on mobile and desktop, including returning from the consent page with the booking draft intact.
- Validate keyboard accessibility, required-field messaging, screen-reader status, network failure and repeat taps.
- Verify deployment source/branch before claiming the live site has changed.

## 11. Recommended implementation order

1. Approve the service/package catalogue and booking-type definitions; reconcile any duplicated prices and durations.
2. Create shared terminology and a central session/programme definition used by booking, service and consent pages.
3. Implement the guided booking type and selection validation.
4. Consolidate policy navigation while retaining detailed policy pages.
5. Implement versioned online acknowledgements and a separate per-appointment session consent workflow.
6. Update backend data model and Apps Script/PDF integration securely.
7. Update admin dashboard and programme/session tracking.
8. Run acceptance tests and verify production deployment.

## 12. Rollout safety

This document is a design and implementation brief only. It does not itself modify the live booking form, current service fees, consent handling, Google Apps Script deployment or hosting configuration. Apply code changes in a separate reviewed branch, test them end-to-end, then deploy through the verified publishing pipeline.
