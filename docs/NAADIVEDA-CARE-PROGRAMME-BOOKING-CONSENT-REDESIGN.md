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


---

## 13. Approved pricing and payment decisions (authoritative)

**Decision status:** Client-approved architecture; implementation specification only.  
**Approved choices:**
- Pricing relationship: **Separate**.
- Payment options: **Both Partial Payment and Full Payment**.
- Partial advance arrangement: **50% of the confirmed payable total** (percentage-based; not a fixed rupee amount).

These choices govern the booking and pricing implementation. They do not authorize changing the published rates without reconciliation and approval.

### 13.1 Keep the two pricing families separate

There are two distinct catalogues. They must not be mixed, silently substituted, or added together by default.

**Catalogue A — Primary Body Care pricing**
- Partial / Selected Body Care: **₹1,999 per person**.
- Full Body Care: **₹3,499 per person**.
- These are fixed-price alternatives within the Body Care category. A booking may select exactly one of them.
- Partial means the client selects eligible body areas within the defined scope; the price remains ₹1,999, not a per-area calculation.
- Full means all eligible areas included in the published Full Body scope; price remains ₹3,499.
- Selecting Full must clear/disable Partial area selection logic as appropriate. Selecting Partial must require at least one eligible area and must not include the Full Body option.
- Do not add ₹1,999 and ₹3,499 together. Do not stack a separate Body Care rate on top of either primary Body Care rate.

**Catalogue B — Individual wellness services**
The individual service items currently shown in booking.html remain a separate catalogue and retain their own published prices and durations, subject to a full reconciliation against wellness-services.html before release. Examples currently visible in the inspected booking form include Nadi Wellness Orientation, Focused Oil Care, Head Oil Care, Neck & Shoulder Oil Care, Back Care, Foot & Leg Oil Care, Half-Body Oil Massage, Full-Body Gentle Oil Massage, Mudra Wellness Session and Acupressure Awareness Session.

- These services are not automatically included in the ₹1,999 or ₹3,499 Body Care rates.
- They must be selected and priced as independent services under their own category.
- The UI must state plainly: “Individual services are priced separately and are not included in Partial / Full Body Care.”
- Do not infer that every Catalogue B item is an add-on to Body Care. Mixed-category combinations are disabled by default. If NAADIVEDA later approves a specific combination, implement it as a named, explicitly priced Integrated Care option with its own duration and eligibility rules.
- A client must not be able to select duplicate or mutually exclusive items that create accidental price stacking.

### 13.2 Catalogue and price source of truth

Create one central, versioned service catalogue/configuration used by the Pricing page, Booking page, booking summary, WhatsApp request text and staff/admin view. Do not maintain separate hard-coded prices in multiple pages.

Each catalogue item must include:
- stable service code;
- public name and category;
- active/inactive flag;
- price in integer INR paise or integer INR consistently (choose one representation globally; recommended integer paise in storage);
- duration in minutes;
- pricing model (fixed_per_person, fixed_per_booking, or configured_programme_total);
- eligible body-area rules, if relevant;
- booking compatibility rules;
- effective-from date and catalogue version.

Published prices currently found in the pages are evidence to reconcile, not permission to silently rewrite. The release checklist must compare every item and duration across wellness-services.html, booking.html, and any package definitions. Resolve duplicate or contradictory names/prices before enabling checkout. Never use a display label as the price authority.

### 13.3 Booking selection and calculation rules

Use explicit booking category selection before item selection:

1. **Body Care** — choose exactly one: Partial / Selected (₹1,999) OR Full Body (₹3,499).
2. **Individual Wellness Service** — choose one approved individual service at its own published price. If multi-select is retained for approved combinations, calculate only from an explicit allow-list and show every line item and combined duration.
3. **Care Programme** — choose a defined programme SKU. The programme has its own approved total price and session count; it must not be calculated by multiplying an unrelated single-session price unless that pricing rule is explicitly configured and published.
4. **Product Order** — separate flow; THEE THYLAM product and courier/shipping amounts never enter a service booking total.

Default rule: one booking request contains one pricing family and one primary service/programme choice. Any permitted multi-component integrated booking must be explicitly configured, itemised and staff-confirmed.

### 13.4 Household offer remains a separate conditional offer

The currently published Same Household Full Body Offer must remain a distinct offer rule, not a general group discount:
- eligible genuine family members in one household;
- one shared service address and one visit;
- Full Body Care only;
- up to four members: ₹1,999 total as currently published;
- each additional eligible member: ₹499 as currently published;
- eligibility is subject to NAADIVEDA verification.
Friends, neighbours, colleagues and people from different homes use the general per-person catalogue price.

Before implementation, verify that this offer is commercially intended to coexist with the standard ₹3,499 per-person Full Body rate. Display the eligibility and total prominently and require staff approval. Never apply it automatically based only on a user ticking “family”. Each person remains a separate client/consent record even if the household offer is quoted for the shared visit.

### 13.5 Payment choice: Partial Payment or Full Payment

After the service/programme and applicable travel estimate are calculated, show two mutually exclusive payment choices:

- **Partial Payment** — collect an advance equal to 50% of the confirmed payable total; show the exact rupee amount due now and the remaining balance.
- **Full Payment** — collect the full confirmed payable amount.

The 50% percentage is approved. Therefore:
- define the configuration as ADVANCE_PERCENTAGE = 50 (or an equivalent centrally managed percentage setting);
- calculate the advance from the confirmed payable total; do not request or invent a separate fixed rupee amount;
- Partial Payment can be selected once the final payable total is confirmed; Full Payment may be shown only if an actual payment gateway and verified payable total are configured;
- do not label a WhatsApp request as paid or payment received;
- if no online payment gateway is integrated, the choices are payment arrangements/preferences only, and the request must say payment instructions will be shared after staff confirmation.

Calculation:
- service_subtotal = sum of allowed catalogue line items or the configured programme total.
- travel_charge = separately calculated/quoted home-visit charge; if not yet known, mark as estimate/pending and do not pretend it is final.
- discount = only a valid, explicit offer rule.
- confirmed_total = service_subtotal + confirmed_travel_charge - approved_discount.
- partial_due_now = 50% of confirmed_total, calculated in integer paise and rounded to the nearest paise;
- balance_due = confirmed_total - partial_due_now.
- full_due_now = confirmed_total.
- All values must be non-negative and rounded consistently to whole INR if prices are whole rupees.

If travel is pending, show service amount, travel estimate/status and payment due separately. Do not take a “full payment” against an unconfirmed final total unless the customer is explicitly told the amount is provisional and the reconciliation/refund policy is published and approved. Recommended default: confirm travel and final total before accepting payment.

Payment status must be independent of booking status:
- Not Due
- Awaiting Payment
- Partially Paid
- Paid
- Partially Refunded
- Refunded
- Payment Failed / Reconciliation Required

Store each payment as a ledger entry with amount, currency, method, provider reference/receipt, timestamp, status, refund linkage and the booking/programme/appointment it applies to. Never overwrite the original payment record when a refund or adjustment occurs.

### 13.6 Programme pricing and instalment rules

Each Care Programme must have a separately approved programme definition:
- programme code/name;
- selected pricing family (Body Care or Individual Service);
- number of separate appointments;
- duration and included service(s) per appointment;
- programme total price;
- whether travel is charged per visit or by another explicitly published rule;
- validity window;
- cancellation, rescheduling, missed-visit and refund policy;
- payment choices and the 50% percentage-based advance rule.

The programme total is not automatically single-session price multiplied by number of sessions unless the catalogue explicitly says so. The client must see the programme total, any savings/discount (only if real and approved), amount due now and remaining balance before submitting.

For a programme paid partially, the 50% advance is calculated once against the whole confirmed programme total, not separately for each appointment. The remaining 50% balance schedule must be displayed before acceptance. Do not multiply the advance by the number of sessions.

Each appointment under a programme is still a separate visit with its own booking/appointment status and fresh session-specific consent. Payment completion does not imply consent.

### 13.7 Travel and retail separation

- Home-service travel is a service-visit charge, quoted from the visit location and applicable travel policy.
- Travel may recur for each separate programme visit if the published travel policy says so; the quote must state the number of visits covered.
- THEE THYLAM retail price and courier charge belong only to the Product Order flow.
- The ₹70 product parcel/courier charge must never be treated as a home-service travel charge.
- Do not silently mark travel as free. If no travel charge applies under the published distance rule, show “No separate travel charge” and the reason.

### 13.8 Required pricing UI

Every price summary must show:
- selected catalogue/category and exact service name;
- Partial or Full choice where applicable;
- body areas selected for Partial;
- price per person / per booking / programme total;
- number of people (if a verified group/household offer applies);
- number of separate programme visits and duration per visit;
- travel charge as separate confirmed or estimated line;
- valid discount and eligibility;
- total or estimated total;
- selected payment arrangement;
- 50% advance due now (calculated from the confirmed total);
- remaining balance and when it is due;
- clear note that request submission is not booking confirmation.

Show the same summary on Pricing, Booking review, WhatsApp message and staff view. The WhatsApp summary must include a catalogue version and price breakdown, not just free-text service names.

### 13.9 Data model additions

Add or normalize the following fields:
- catalogue_version
- pricing_family (body_care, individual_service, care_programme, product_order)
- service_code
- pricing_model
- unit_price
- quantity / person_count
- programme_id and session_count where applicable
- service_subtotal
- travel_charge_amount, travel_charge_status, travel_charge_scope
- discount_code, discount_amount, discount_eligibility_verified
- confirmed_total
- payment_option (partial_50_percent_advance, full_payment)
- advance_percentage (50)
- advance_amount
- amount_paid
- balance_due
- payment_status
- immutable payment transaction/adjustment records.

Persist monetary values as integer paise or integer rupees consistently; never use floating-point arithmetic for money. Recalculate totals on the trusted server side from service codes and current catalogue configuration. Treat browser-submitted totals as display hints only; never trust them for payment or record creation.

### 13.10 Pricing/payment acceptance tests

The release must pass at least these tests:
1. Partial Body Care alone produces ₹1,999 per person.
2. Full Body Care alone produces ₹3,499 per person.
3. Partial and Full cannot both be selected in one standard Body Care booking.
4. A Partial booking requires at least one eligible area.
5. A Full booking includes the configured eligible areas and does not add a second Body Care price.
6. Individual service selection uses only its own catalogue price and does not silently add or replace the primary Body Care price.
7. Mixed catalogue selection is rejected unless an explicit Integrated Care rule permits it.
8. The household offer applies only to verified eligible household bookings and calculates the published rule exactly.
9. General groups use per-person prices and do not receive the household offer.
10. Product and courier charges never appear in service totals.
11. Travel is itemised separately and is not counted twice across a multi-visit programme.
12. Partial Payment calculates an advance equal to exactly 50% of the confirmed total.
13. The 50% advance and remaining balance are calculated in integer paise and displayed clearly.
14. Full Payment uses the confirmed total only.
15. Repeated payment callbacks/submissions are idempotent and cannot double-credit an amount.
16. Refunds and adjustments preserve the original ledger entries.
17. The programme's 50% advance is calculated once against the programme total and is not multiplied by session count.
18. Server-side totals match the client display; tampered browser totals are rejected/ignored.
19. WhatsApp and admin summaries show the same price breakdown and catalogue version.
20. No request is marked Paid or Confirmed merely because WhatsApp opened.

### 13.11 Outstanding owner inputs before payment implementation

The 50% advance percentage is now approved. The following policies must still be confirmed before enabling actual collection:
1. Confirm that the 50% advance applies once to the whole Care Programme (the specified default), not separately to every appointment.
3. When the remaining balance is due (before visit, on arrival, or after visit).
4. Whether online payment gateway collection is intended now, or whether WhatsApp coordination and manual payment recording remain the interim process.
5. Whether the household offer is still active and whether it is intended to coexist with the standard ₹3,499 Full Body price.
6. Final reconciled price/duration catalogue for every individual service and every programme SKU.

Do not block the information architecture or booking wizard on a missing fixed advance amount; none is required. Actual payment collection and production payment activation must still wait for the remaining owner inputs, a verified payment method/gateway and end-to-end testing.

---

## 14. Implementation sequence for the approved pricing model

1. Build the canonical service catalogue and reconcile every existing item, price and duration.
2. Separate Body Care and Individual Wellness Service selection in the booking UI.
3. Implement mutually exclusive Partial / Full Body Care logic and explicit body-area rules.
4. Implement Care Programme SKUs and per-visit schedule representation.
5. Add a single shared price-calculation module; remove duplicated hard-coded calculations from individual pages.
6. Add a clear review breakdown, separate travel line, household offer validation and catalogue version.
7. Add Partial / Full payment choice; configure the Partial Payment advance as 50% of the confirmed total.
8. Implement server-side price validation and payment ledger; integrate a payment gateway only after credentials, callbacks, idempotency and refunds are tested.
9. Align WhatsApp request output and staff/admin view to the same server-calculated breakdown.
10. Run all acceptance tests in §13.10 plus the booking, consent, privacy, security and mobile regression tests in §10.
11. Deploy only after review and verified production smoke tests.

**Release gate:** The approved separation of the two pricing catalogues, both payment choices and the 50% advance calculation can be implemented now. Actual payment collection remains gated on the outstanding owner inputs in §13.11, payment configuration and end-to-end testing.

## 15. SUPERSEDED — Proportional Body Care pricing proposal (2026-12-28)

**Status:** This earlier proportional model is obsolete and must not be implemented or displayed. It is superseded in full by §18, the owner's latest fixed two-package decision.
- Pricing method: **Proportional body-area pricing**.
- Sciatica and other health concerns: **health/intake information only; no additional charge**.
- Body Care and Individual Services / Packages remain mutually exclusive pricing modes in one booking request. Do not add the two catalogues together.
- Individual Services / Packages retain their own displayed catalogue prices. Body-area selections in this mode are intake/planning information only.

### 15.1 Canonical area set and formula

The booking form currently defines 12 chargeable Body Care areas: Head / Scalp, Neck, Shoulders, Upper Back, Lower Back / Waist, Arms / Hands, Abdomen, Hips, Thighs, Knees, Legs / Calves, and Feet. “Full Body” is a convenience selection for all 12 areas; it is not a thirteenth chargeable area.

Let n be the number of distinct selected chargeable areas, where 1 <= n <= 12:

BodyCareTotalINR = round(1999 + ((n - 1) * (3499 - 1999) / (12 - 1)))

- One selected area: ₹1,999.
- All 12 areas / Full Body: ₹3,499.
- Intermediate selections are linearly interpolated and rounded to the nearest whole rupee.
- A selected area is counted once only. Selecting “Full Body” selects all 12 areas; it is not counted as an additional area.
- No health concern, diagnosis, symptom, or condition checkbox—including Sciatica, slipped disc, nerve compression, arthritis, paralysis, neuropathy, tingling or numbness—changes the price.
- Travel charges, if applicable, remain a separate, disclosed amount and are not included in this formula.

Illustrative values:

| Distinct areas | Body Care estimate |
|---:|---:|
| 1 | ₹1,999 |
| 3 | ₹2,272 |
| 6 | ₹2,681 |
| 9 | ₹3,090 |
| 12 / Full Body | ₹3,499 |

### 15.2 Booking mode separation and calculator behaviour

The booking UI must require one of two pricing modes:
1. **Body Care:** calculate only from the distinct selected body areas using §15.1. Do not add individual service or package prices.
2. **Individual Services / Packages:** calculate from selected approved catalogue line items and their displayed prices. Body areas and health concerns are recorded for planning only and do not alter the catalogue price.

Switching pricing mode clears selections belonging to the other mode to prevent accidental stacking. “Full Body” synchronises to all 12 chargeable area checkboxes. Selecting all 12 individual areas also marks the Full Body shortcut.

The booking summary displays the selected category, selected areas or service items, estimated total, 50% advance estimate, and remaining balance estimate. For an odd whole-rupee total, round the advance up to the next whole rupee and calculate the balance as total minus advance, so the two amounts always reconcile exactly.

The current booking submission opens WhatsApp and is an enquiry/request, not a payment collection or confirmed charge. Browser calculations are indicative only. Before any payment gateway or final invoice is enabled, the same versioned formula must be implemented and validated server-side from canonical service/area codes; never trust a browser-submitted total.

### 15.3 Acceptance tests

1. Body Care with one area = ₹1,999.
2. Body Care with three areas = ₹2,272.
3. Body Care with six areas = ₹2,681.
4. Body Care with nine areas = ₹3,090.
5. Body Care with all 12 areas or Full Body = ₹3,499.
6. “Full Body” plus any manually selected area does not count more than 12.
7. Checking all 12 areas marks Full Body; unchecking any one area clears the Full Body shortcut.
8. Sciatica alone, or Sciatica with other health concerns, adds ₹0.
9. Body Care mode never adds individual service/package prices.
10. Individual Services / Packages mode uses only selected catalogue prices and does not add the Body Care formula.
11. Switching pricing mode clears the other mode’s selections.
12. 50% advance plus balance equals the displayed total exactly, including odd totals.
13. Travel is displayed separately and is never silently added into the Body Care formula.
14. WhatsApp enquiry clearly identifies pricing mode, line items/areas, estimate, 50% advance estimate, and balance estimate; it does not represent payment as received.

**Implementation note:** The booking page currently provides a client-side estimate and WhatsApp enquiry. The server-side Apps Script payment/booking integration remains a separate future implementation and must be tested before any live payment claims.


## 16. Owner instruction: remove household / family bundle pricing (2026-12-28)

This section supersedes any earlier household or family offer wording in this document. Do not publish or calculate:
- a same-household / family Full Body bundle;
- “one paid + free family members” pricing;
- any ₹499 / ₹500 additional-family-member price;
- household eligibility checks or a family-specific discount.

All Body Care prices are per person and use the two fixed packages in §18. Individual Services and Multi-Session Packages retain their own listed prices. For group appointments, calculate the selected applicable service price separately for each person; no family/household discount is available. Do not add a family or group discount unless the owner explicitly approves a new, separately documented offer.

## 17. Booking interface layout and mobile compactness

- Keep service category cards, service options, body-area selections, and health-concern selections visually consistent and compact.
- Use small, clear selection controls rather than oversized plus buttons or tall cards. Preserve visible selected/unselected states and keyboard accessibility.
- Keep the service catalogue near the top of the booking flow for selection, with body areas and health/comfort intake following in their appropriate sequence.
- Place the complete Booking Estimate / Payment Estimate summary at the bottom of the booking form, after selections, health/comfort information and consent, immediately before the final WhatsApp request button.
- The bottom summary must show selected category and items/areas, service total, 50% advance estimate, and remaining balance. Travel charges remain separate and must be explained.
- The summary is an estimate only. A WhatsApp booking request is not payment collection, payment confirmation, or appointment confirmation.


## 18. Owner-confirmed Body Care package model — fixed two-package selection (2026-12-28)

This section supersedes §15 in full and is the current source of truth for Body Care package selection, pricing and booking UI. Do not implement, display or calculate proportional / per-area / intermediate prices.

### 18.1 Exactly two Body Care packages

1. **Partial Body Care — ₹1,999 fixed**
   - The client selects the body areas they need from the 12 configured areas.
   - One or more areas must be selected.
   - The price remains exactly ₹1,999 regardless of how many areas are selected.
   - Extra Care is not included in Partial Body Care. Partial covers only the body areas selected by the client.

2. **Full Body Care — ₹3,499 fixed**
   - All 12 configured body areas are included automatically.
   - This is a separate package with its own selection path, not a Partial package with an area-count surcharge.
   - Extra Care is included only in Full Body Care and is discussed in relation to the client's stated requirements.

The 12 configured areas are: Head / Scalp, Neck, Shoulders, Upper Back, Lower Back / Waist, Arms / Hands, Abdomen, Hips, Thighs, Knees, Legs / Calves, and Feet. “Full Body” means all 12 areas; it is not a thirteenth area.

### 18.2 Selection and pricing behaviour

- The booking UI presents exactly two mutually exclusive Body Care package choices: Partial ₹1,999 and Full ₹3,499.
- Partial selection enables the 12-area checklist and requires at least one selected area.
- Full selection automatically includes all 12 areas; the area checklist is shown as included / locked from manual reduction.
- Switching from Full to Partial clears the prior all-area selection so the client can make a deliberate Partial selection.
- The Body Care calculator uses only the selected package code: Partial = ₹1,999; Full = ₹3,499. Never multiply, interpolate, prorate or otherwise derive the price from area count.
- Extra Care is included only in Full Body Care (₹3,499). It is not included in Partial Body Care (₹1,999). Do not imply that selecting more Partial areas adds Extra Care or converts Partial into Full. Do not invent a separate Extra Care price, modality, duration or clinical promise. The exact care elements are discussed and agreed with the client before the visit.
- The separate individual wellness service and multi-session programme catalogue, if shown elsewhere on the pricing page, remains a separate catalogue and must not be combined with either Body Care package in this booking flow.
- Health concerns and comfort information are intake/planning details only and do not change the fixed package price.
- Home-visit travel, if applicable, remains a separately disclosed charge.

### 18.3 Booking summary and payment estimate

- Show package name, fixed package price, selected areas (Partial) or all 12 included areas (Full), and a note that relevant Extra Care is included.
- Continue to show the 50% advance estimate and remaining balance estimate: advance = `Math.ceil(packageTotal / 2)`; balance = packageTotal − advance.
- These are estimates only until the visit location and any applicable travel charge are confirmed.
- WhatsApp submission remains an appointment enquiry, not a payment collection, paid receipt or confirmed appointment.
- THEE THYLAM product and courier charges remain entirely separate from Body Care service pricing.

### 18.4 Acceptance tests

1. Partial with one selected area = ₹1,999.
2. Partial with any number from 1 through 12 selected areas = ₹1,999.
3. Partial with no selected area cannot be submitted.
4. Full automatically includes all 12 areas and = ₹3,499.
5. Partial and Full cannot be selected together.
6. Switching Full → Partial clears the all-area selection and enables manual area selection.
7. No intermediate / proportional / per-area Body Care price appears anywhere in the booking summary or package description.
8. Extra Care is shown as exclusive to Full Body Care; Partial explicitly excludes it, and no unsupported extra service or extra charge is invented.
9. Health concerns do not change the package price.
10. Travel remains separate; product courier is never included in service pricing.
11. The 50% advance estimate and balance reconcile exactly to the fixed package total.
12. WhatsApp enquiry identifies the package, areas, Extra Care inclusion, fixed total, advance estimate and balance estimate, and does not claim payment or appointment confirmation.


### 18.5 Owner clarification — Extra Care is exclusive to Full Body Care

The owner clarified that Extra Care belongs to the Full Body Care package only. This clarification supersedes any earlier wording in §18 that implied Extra Care was included in both packages.

- Partial Body Care (₹1,999): selected body-area coverage only; Extra Care is not included.
- Full Body Care (₹3,499): all 12 body areas plus Extra Care.
- Choosing more areas within Partial does not add Extra Care and does not convert the booking into Full Body Care.
- The package comparison, booking summary, pricing explanation and WhatsApp enquiry must state this distinction consistently.


## 19. Final owner-approved two-package booking concept (2026-12-28)

This section supersedes earlier package-flow descriptions that asked customers to choose body areas, concerns, individual services, therapy components, add-ons or proportional area-based prices.

### 19.1 Customer selection
- The Body Care booking flow presents exactly two package choices: Partial Body Care (₹1,999) and Full Body Care (₹3,499).
- The customer selects one package only. Do not ask the customer to select body areas, symptoms/concerns, therapy types, Extra Care elements or add-ons as package configuration.
- Package contents are predefined and displayed as included / not included lists. Include a compact comparison that clearly differentiates the two concepts.
- Do not show a separate live price calculator, area-count price calculation or add-on selector. Display the fixed package rate on its package card.
- Keep the health and safety disclosure fields separate from package selection. They are for suitability screening, not service selection or diagnosis.

### 19.2 Partial Body Care — ₹1,999
- The standard, basic Body Care package.
- Includes traditional THEE THYLAM external oil application and gentle standard oil massage within the defined Partial package scope.
- Does not include Full Body coverage, Extra Care, or integrated Mudra / acupressure / pressure-point awareness components.
- The customer does not choose individual body areas. The service scope is explained before appointment confirmation.
- Do not imply that adding areas, needs or extra practices to Partial is possible through the booking interface.

### 19.3 Full Body Care — ₹3,499
- The broader Full Body Care package, with full-body traditional THEE THYLAM external oil application and gentle oil care.
- Extra Care is included only in this package.
- Suitable traditional Mudra practice and gentle acupressure / pressure-point awareness may be incorporated as part of Full Body Extra Care only when suitable, available and within practitioner training, and only after explanation and client consent.
- Additional attention to back, nerve and joint comfort may be discussed as wellness context. Sciatica, slipped disc, nerve compression, arthritis, paralysis and neuropathy are health conditions, not therapies included as disease treatment.
- No diagnosis, medical treatment, cure promise, nerve decompression, disc correction, forceful manipulation or medicine dispensing may be claimed.

### 19.4 Scope, exclusions and safety
- THEE THYLAM is for external use only. NAADIVEDA does not prescribe or dispense oral medicines.
- Mudra, acupressure and pressure-point content elsewhere on the website remains educational / traditional wellness information; these are not separate customer-selectable items in this two-package booking flow.
- Health and safety fields remain available to disclose allergies, injuries, surgery, medication, numbness, weakness and relevant diagnoses. These fields support suitability screening only.
- Existing medical care must not be stopped or replaced. Refer medical conditions and warning signs to qualified healthcare professionals.
- Home-visit travel, if applicable, is confirmed separately before appointment confirmation.
- The WhatsApp enquiry must state the one selected package, fixed package rate, package description, Full-only Extra Care distinction, health/safety disclosure and separate travel confirmation. It must not require body-area or concern selections.
- Do not display a package price calculator, advance/balance estimate calculator or separate add-on price in this booking flow.

### 19.5 Website consistency
- The booking page and central Wellness Services rate card are the source of truth for the two package concepts.
- The Treatments page may explain the same two packages but must not contain old group, household or family discounts.
- Other educational pages may explain Mudra, acupressure, pressure points, pain awareness and safety. They must not imply that those are individually selectable add-ons to Partial Body Care.
- Older sections in this document that specify proportional rates, area selection, separate service selection, or household pricing are historical and superseded by this section.


## 20. Owner-approved Family 2-in-1 promotion — Full Body Care only (2026-12-28)

This section supersedes the earlier no-family-offer restriction in §19.5 and the previously approved “Family 2 + 1 Free” offer in the earlier version of this section. The current owner-confirmed offer is:

- **Offer:** Family 2-in-1 — three family members in total receive Full Body Care for one combined total of **₹3,499**.
- **Meaning:** One combined family price of ₹3,499 covers all three people; it is not ₹3,499 per person, and it is not two paid members plus a third free member.
- **Scope:** Full Body Care only. Partial Body Care (₹1,999) is excluded.
- **Booking process:** Each of the three people must submit a separate booking and consent record. The three related bookings must be coordinated together and confirmed by NAADIVEDA.
- **Pricing integrity:** Keep the standard individual Full Body Care rate at ₹3,499 for individual bookings. Apply the ₹3,499 combined total only when the three-person family offer is approved and recorded; do not create a self-service price calculator.
- **Operational note:** Record the three linked family bookings under one Family 2-in-1 offer and confirm the combined amount of ₹3,499. Do not mark appointments as confirmed until NAADIVEDA confirms the offer and visit arrangements. Any applicable travel charge is disclosed separately.
