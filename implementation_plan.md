# Implementation Plan --- Paytm AI Merchant Intelligence Prototype

**Project:** Paytm AI Merchant Growth, Financial Readiness & Records
Intelligence\
**Team:** The Auras\
**Prototype type:** Frontend-only functional demo\
**Status:** Planned\
**Primary constraint:** No backend, database, external API, real LLM, or
Paytm integration in this phase.

------------------------------------------------------------------------

## 1. Objective

Build a polished, functional merchant-fintech dashboard prototype that
demonstrates how a small merchant could:

1.  Understand payment collection performance.
2.  Discover practical growth opportunities.
3.  review financial-record completeness and explore illustrative
    business scenarios.
4.  Organise transaction records and understand GST-related
    recordkeeping signals.
5.  Ask a simulated assistant questions that are answered using the
    prototype's actual demo data.
6.  Track recommendations and export useful reports.

The prototype must feel like mature merchant operations software---not a
generic AI SaaS landing page or a ChatGPT clone.

All data and AI-like outputs must be clearly identified as
**demo/simulated**. The prototype must not imply that it is an official
Paytm product or connected to live Paytm systems.

## 2. Scope and Non-Goals

### In scope

-   React + TypeScript + Vite.
-   Tailwind CSS and a consistent accessible component system (shadcn/ui
    or equivalent).
-   React Router for navigation.
-   Zustand or React Context for shared application state.
-   Zod for input and data validation.
-   Recharts for charts.
-   Papa Parse (or equivalent) for browser-side CSV parsing.
-   Browser `localStorage` for demo persistence.
-   Client-side CSV and PDF report generation.
-   Deterministic calculations using a shared synthetic dataset.
-   Simulated assistant using local intent matching and application
    services.
-   Responsive desktop, tablet, and mobile layouts.

### Explicitly out of scope

-   FastAPI or any other backend.
-   PostgreSQL, Redis, vector databases, or server-side storage.
-   Docker or deployment infrastructure.
-   Real Paytm APIs, merchant accounts, bank feeds, or competitor PSP
    integrations.
-   Real LLM calls, LangGraph, RAG, or autonomous agents.
-   Actual credit underwriting, loan eligibility, GST determination, GST
    filing, or tax advice.
-   Real CA/lender integrations or external data sharing.

Do not add infrastructure for future phases unless it is necessary to
keep the frontend code cleanly modular.

## 3. Product Principles

1.  **One source of truth:** All pages must use the same central dataset
    and shared calculation services.
2.  **Explainability:** Show the data and assumptions behind metrics,
    forecasts, classifications, and recommendations.
3.  **Data provenance:** Label values as `Observed`,
    `Merchant-declared`, `Estimated`, or `Unknown`.
4.  **Financial accuracy:** Payment collections are not necessarily
    total sales, revenue, or profit.
5.  **No unsupported conclusions:** Paytm-observed UPI data alone cannot
    establish GST liability or loan eligibility.
6.  **Useful interactions:** Every visible control must work. Avoid
    decorative buttons and fake integrations.
7.  **Honest AI representation:** The assistant is a deterministic
    simulation, not a live AI model.
8.  **Merchant-first design:** Prioritise operational clarity, compact
    information density, and readable tables.

## 4. Target Demo User and Synthetic Dataset

Use one consistent synthetic merchant profile:

-   **Business:** Sharma General Store
-   **Category:** Grocery & Retail
-   **Location:** Mumbai, Maharashtra
-   **Currency:** INR
-   **Environment label:** Demo merchant

Create approximately six months of internally consistent synthetic data.
Include:

-   Successful and failed payment transactions.
-   Refunds and reversals.
-   Repeat and new customer activity.
-   Merchant-declared cash sales.
-   Business expenses.
-   Personal transfers.
-   Loan inflows.
-   Outstanding liabilities.
-   Missing or incomplete records.
-   Dates, transaction references, payment status, and source labels.

Keep the data in a central fixture/service layer. Do not create separate
hard-coded datasets inside individual pages.

Persist user changes in `localStorage`, including:

-   Merchant profile edits.
-   Imported CSV records.
-   Classification corrections.
-   Financial checklist completion.
-   Scenario inputs.
-   Recommendation status and feedback.
-   Assistant conversation history, if implemented.

Provide a **Reset Demo Data** action that restores the original demo
state after confirmation.

## 5. Application Structure

Suggested source structure (adapt to the existing repository rather than
overwriting it):

``` text
src/
  app/
    App.tsx
    router.tsx
    providers.tsx
  components/
    layout/
      AppShell.tsx
      Sidebar.tsx
      Topbar.tsx
      MobileNavigation.tsx
    common/
      MetricCard.tsx
      StatusBadge.tsx
      ProvenanceLabel.tsx
      EmptyState.tsx
      ConfirmDialog.tsx
      PageHeader.tsx
  features/
    overview/
    growth/
    readiness/
    records/
    assistant/
    recommendations/
    reports/
    settings/
  data/
    demoMerchant.ts
    demoTransactions.ts
    demoCustomers.ts
    demoExpenses.ts
    demoLiabilities.ts
    demoRecommendations.ts
  services/
    analyticsService.ts
    forecastService.ts
    readinessService.ts
    classificationService.ts
    reconciliationService.ts
    recommendationService.ts
    assistantService.ts
    reportService.ts
  store/
    appStore.ts
    persistence.ts
  schemas/
    transactionSchema.ts
    merchantSchema.ts
    importSchema.ts
  utils/
    currency.ts
    date.ts
    csv.ts
    calculations.ts
  styles/
    globals.css
```

This is a suggested modular structure, not a requirement to create empty
files. Create files only when they are needed.

### Architecture flow

``` text
React pages and components
          |
          v
Shared application state
          |
          v
Frontend domain services
          |
          v
Central demo data + imported merchant data
          |
          v
localStorage persistence
```

Keep business calculations out of presentation components. Components
should display service results and emit user actions.

## 6. Visual Design System

Use a Paytm-inspired merchant-fintech visual language without copying or
implying official branding.

### Suggested palette

  Purpose           Colour
  ----------------- -----------
  Primary blue      `#00B9F1`
  Deep navy         `#002970`
  Main text         `#172B4D`
  Secondary text    `#64748B`
  Page background   `#F4F7FA`
  Surface           `#FFFFFF`
  Border            `#E5EAF1`
  Success           `#16A34A`
  Warning           `#F59E0B`
  Danger            `#DC2626`

### Design rules

-   Use Inter or a similar highly readable sans-serif font.
-   Page titles around 24px; section titles around 17--19px; body text
    around 13--14px.
-   Prefer compact cards, clear tables, restrained icons, and subtle
    borders.
-   Use modest 8--12px corner radii and minimal shadows.
-   Avoid purple gradients, oversized hero sections, floating AI orbs,
    excessive whitespace, and generic marketing-page patterns.
-   Display a persistent **Demo Prototype** label.
-   Do not use the Paytm logo unless its use is authorised.

## 7. Navigation and Shared Shell

### Sidebar pages

1.  Overview
2.  Growth Intelligence
3.  Financial Readiness
4.  Tax & Records
5.  AI Assistant
6.  Recommendations
7.  Reports
8.  Settings

### Top navigation

-   Merchant/shop selector.
-   Date-range filter.
-   Notifications control.
-   Profile/menu.

Implement a responsive mobile drawer or compact bottom navigation.
Preserve the active route and make all navigation links functional.

## 8. Feature Implementation Plan

### Phase 1 --- Repository inspection and foundation

**Tasks** - Inspect the existing repository, package manager, scripts,
dependencies, and current implementation. - Identify reusable components
and preserve working code. - Confirm the application starts before
making major changes. - Establish design tokens, typography, routing,
global styles, and the responsive app shell. - Add only the dependencies
required by the agreed scope.

**Acceptance criteria** - Application starts using the existing project
workflow. - All eight routes load. - Sidebar, topbar, active navigation,
and mobile navigation work. - No unnecessary backend or infrastructure
is introduced.

### Phase 2 --- Central data model and state

**Tasks** - Define typed merchant, transaction, customer, expense,
liability, recommendation, and import models. - Create the six-month
synthetic dataset. - Add provenance and source metadata to relevant
records. - Implement shared state and `localStorage`
hydration/persistence. - Add reset-to-demo functionality. - Add reusable
currency, date, and calculation utilities.

**Acceptance criteria** - All pages read from the same source of
truth. - Reloading preserves user changes. - Reset restores the original
dataset. - INR and date formatting are consistent. - Missing values are
represented as unknown rather than silently treated as zero.

### Phase 3 --- Overview dashboard

**Display** - Paytm-observed collections. - Successful transaction
count. - Average transaction value. - Repeat customer rate. - Collection
growth over the selected period. - Daily collection trend. - Successful
versus failed payments. - Monthly comparison. - Customer activity. -
Evidence-backed business insights and quick actions.

**Interactions** - Date-range filter updates every relevant metric and
chart. - Chart tooltips show useful values and dates. - Quick actions
navigate to the correct feature.

**Acceptance criteria** - Metrics are calculated from the shared
dataset. - Date filtering is consistent across the page. - Labels
distinguish Paytm-observed collections from total business sales.

### Phase 4 --- Growth Intelligence

**Display** - Collection trends and comparisons. - Forecast with
conservative, expected, and optimistic ranges. - Forecast assumptions
and historical basis. - Recommendations such as repeat-customer
engagement, collection timing, weekend opportunities, and
payment-failure reduction.

**Interactions** - Accept, dismiss, start, and complete
recommendations. - Persist recommendation state. - Show evidence and a
clear suggested next action.

**Acceptance criteria** - Forecasts are deterministic and derived from
available historical data. - No random forecast values. - Forecasts are
labelled estimates, not guarantees. - Recommendation status remains
correct after reload.

### Phase 5 --- Financial Readiness

**Display** - Paytm-observed collections. - Merchant-declared sales. -
Recorded expenses. - Known liabilities. - Record completeness. - A
checklist for supplier costs, rent, utilities, loan liabilities, and
sales records.

**Scenario simulator** - Default example: ₹50,000 inventory purchase. -
Editable investment amount. - Expected additional collections. -
Estimated costs. - Scenario duration. - Conservative, expected, and
optimistic outcomes. - Sensitivity to key assumptions.

**Interactions** - Update checklist items. - Edit scenario inputs. -
Recalculate outcomes immediately. - Persist user-entered information.

**Acceptance criteria** - All formulas and assumptions are visible or
discoverable. - Readiness is an illustrative information-completeness
indicator only. - Never display a loan approval, credit score, or
guaranteed affordability claim.

### Phase 6 --- Tax & Records Intelligence

**CSV workflow** 1. Download a sample CSV. 2. Upload or drag-and-drop a
CSV. 3. Parse it in the browser. 4. Preview rows. 5. Map columns. 6.
Validate required fields and data types. 7. Import valid records. 8.
Classify records. 9. Allow merchant corrections. 10. Reconcile records
and export a summary.

**Classification categories** - Business sale. - Personal transfer. -
Refund. - Loan inflow. - Expense. - Other. - Needs review.

For each classification, display the predicted category, confidence or
uncertainty, and review status. Do not imply that a confidence score is
a legally reliable determination.

**Reconciliation** - Matched records. - Possible duplicates. - Unmatched
records. - Missing details. - Records requiring merchant review.

**GST awareness** - Provide cautious, informational recordkeeping
signals only. - Explain that GST aggregate turnover is not equivalent to
UPI collections. - Do not infer taxable turnover or legal liability from
Paytm-observed transactions alone. - Account for missing cash sales,
other payment providers, refunds, transfers, and other relevant records
as limitations. - Display a clear notice that the prototype does not
provide tax advice or GST filing. - Generate a CA-ready summary for
review by a qualified professional.

**Acceptance criteria** - Invalid files and rows show understandable
errors. - Merchant corrections persist. - Duplicate and unmatched
records are handled transparently. - CSV and PDF summaries use the same
underlying records as the page. - No feature suggests hiding income or
evading tax.

### Phase 7 --- AI Merchant Assistant

**Purpose**

Provide a focused business assistant that answers questions about the
merchant's demo data. It should not imitate a generic ChatGPT interface.

**Suggested prompts** - Why did my collections decrease? - Which days
have the highest collections? - What is my collection forecast? - How
many repeat customers do I have? - Which financial records are
missing? - Help me review these CSV classifications. - What assumptions
affect my ₹50,000 inventory scenario?

**Implementation** - Use deterministic local intent matching. - Route
supported intents to the relevant frontend domain service. - Build
responses from actual service results. - Include relevant values, date
ranges, assumptions, and provenance. - Provide a useful fallback for
unsupported questions. - Support new conversation and conversation
history if time permits.

**Acceptance criteria** - Answers change when the underlying demo data
or date filter changes. - Responses do not repeat generic hard-coded
advice regardless of the question. - The interface clearly labels the
assistant as simulated and not powered by a live LLM.

### Phase 8 --- Recommendations

**Views** - All. - New. - Accepted. - In Progress. - Completed. -
Dismissed.

**Interactions** - Accept or dismiss. - Move to in progress or
completed. - Add feedback. - View recommendation evidence and timeline.

**Acceptance criteria** - Filters and status changes work. - State
persists after reload. - Recommendation counts agree with the underlying
records.

### Phase 9 --- Reports

Support reports for:

-   Payment performance.
-   Collection forecast.
-   Financial readiness.
-   Transaction classification.
-   Reconciliation.
-   CA-ready records summary.

**Interactions** - Select report type and date range. - Preview report
data. - Export CSV. - Export PDF using client-side generation.

**Acceptance criteria** - Exported values match the displayed data and
selected filters. - Empty reports show a helpful message. - Downloads
work without a backend.

### Phase 10 --- Settings and final integration

**Settings** - Merchant profile and business category. - Location and
currency. - Notification preferences (demo only). - Data-source status
(clearly labelled demo). - Consent and privacy information for the
prototype. - Reset demo data. - Demo exit/logout interaction.

**Acceptance criteria** - Profile edits persist. - Settings controls
have real local effects or are clearly disabled with an explanation. -
Reset requires confirmation. - No fake connection or permission grant is
presented as real.

## 9. Domain Calculation Rules

Implement calculations in typed service functions and cover important
cases.

-   **Collections:** Sum eligible successful payment records for the
    selected period; define treatment of refunds and reversals
    explicitly.
-   **Average transaction value:** Use the documented eligible
    transaction set and avoid dividing by zero.
-   **Repeat customer rate:** Define repeat customers and the
    denominator clearly.
-   **Forecast:** Use a simple explainable baseline, such as a moving
    average or day-of-week weighted average. Show the method and
    limitations.
-   **Record completeness:** Calculate from checklist/data availability,
    not from an opaque AI score.
-   **Classification:** Use transparent deterministic demo rules and
    allow merchant correction.
-   **Reconciliation:** Normalise references, dates, amounts, and
    sources; flag possible duplicates instead of silently deleting them.
-   **Scenario simulation:** Show formulas and assumptions. Separate
    additional collections from profit and cash available.
-   **GST awareness:** Use informational prompts only. Do not calculate
    definitive legal liability from incomplete payment records.

Add tests for zero values, missing data, refunds, duplicate records,
invalid dates, and empty datasets.

## 10. Quality, Accessibility, and Error Handling

-   Use semantic HTML and accessible labels.
-   Ensure keyboard navigation and visible focus states.
-   Use readable contrast and responsive layouts.
-   Add loading, empty, validation, success, and error states.
-   Add confirmation before destructive/reset actions.
-   Prevent invalid numeric inputs and malformed CSV imports.
-   Avoid uncaught exceptions and console errors.
-   Ensure charts and tables do not overflow on small screens.
-   Do not display fabricated live status, live integrations, or real
    financial approvals.

## 11. End-to-End Test Checklist

-   [ ] Start the application using the documented Windows command.
-   [ ] Visit all eight routes.
-   [ ] Change the dashboard date filter and verify metrics/charts
    update.
-   [ ] Open Growth Intelligence and inspect forecast assumptions.
-   [ ] Accept a recommendation and verify its status.
-   [ ] Upload the sample CSV.
-   [ ] Correct a transaction classification.
-   [ ] Verify reconciliation counts.
-   [ ] Open Financial Readiness and complete a checklist item.
-   [ ] Change the ₹50,000 scenario inputs and verify recalculation.
-   [ ] Ask the assistant a question about the dataset.
-   [ ] Change the underlying data and verify the assistant reflects it.
-   [ ] Generate a CA-ready summary.
-   [ ] Export CSV and PDF reports.
-   [ ] Reload the page and verify persistence.
-   [ ] Reset demo data and verify the original state returns.
-   [ ] Test mobile navigation and responsive tables/charts.
-   [ ] Check browser console for errors.
-   [ ] Verify that no control is decorative or misleading.

## 12. Suggested Build Order and Milestones

  Milestone   Deliverable
  ----------- -----------------------------------------------------------
  M1          Repository audit, design system, app shell, routing
  M2          Typed demo data, shared state, persistence
  M3          Overview dashboard and Growth Intelligence
  M4          Financial Readiness and scenario simulator
  M5          CSV import, classification, reconciliation, GST awareness
  M6          Simulated assistant and Recommendations
  M7          Reports, exports, Settings
  M8          Integration testing, responsive fixes, demo rehearsal

Prioritise a coherent end-to-end working flow over adding extra
features. If time becomes constrained, preserve the complete core
journey---dashboard → growth insight → records review → readiness
scenario → assistant explanation → report export---rather than polishing
isolated screens.

## 13. Definition of Done

The prototype is ready for demonstration when:

-   All eight pages are implemented and navigable.
-   The visual design is consistent and merchant-fintech focused.
-   All key interactions work.
-   All pages use the shared dataset and calculation services.
-   CSV import, correction, reconciliation, and export work locally.
-   The assistant answers supported questions using current demo data.
-   Scenario calculations are deterministic and explainable.
-   User changes persist and reset correctly.
-   Core workflows pass the end-to-end checklist.
-   No backend or live integration is falsely implied.
-   The README or handover notes include setup instructions, demo
    limitations, and Windows run commands.

## 14. Windows Development Commands

Use the package manager already present in the repository. For a
standard npm-based Vite project, typical commands are:

``` powershell
npm install
npm run dev
```

Before final handover, also run the repository's available checks, for
example:

``` powershell
npm run build
npm run lint
npm run test
```

Only run scripts that actually exist in `package.json`; do not claim a
check passed unless it was executed successfully.

## 15. Final Handover Report

At completion, provide:

1.  Pages and features implemented.
2.  Key interactions tested.
3.  Build, lint, and test results (only those actually run).
4.  Windows commands to install and run the prototype.
5.  Known limitations and simulated behaviour.
6.  Any remaining bugs or incomplete features.

**Non-negotiable:** Do not report planned work as completed. Do not
claim real AI, Paytm connectivity, financial advice, tax compliance, or
credit decisioning in this frontend-only prototype.
