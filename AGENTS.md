# Master Agent Orchestrator & System Entry Point

> **System Designation**: Enterprise Production Hardening & Multi-Specialist Review Framework
> **Scope**: Architecture, Code Structuring, UI Structuring, Async Timing/Race Conditions, UI/UX Anti-Slop, Security, Performance, State Integrity, A11y Accessibility, DevOps, i18n, Database Optimization, Data Privacy, Motion Acceleration & Observability

---

## 1. Executive Summary & Purpose

This framework is designed to bridge the gap between AI-generated prototype code ("works on happy path") and enterprise-ready, bulletproof production software ("works reliably under load, concurrent operations, edge cases, and unexpected state variations").

AI-generated code frequently suffers from subtle defects:
- **"Slip-Second" / Micro-Timing Bugs**: Brief flashes of stale data, race conditions in state updates, async requests finishing out-of-order, or temporary visual flickers during re-renders.
- **AI-Slop UI Patterns**: Generic rounded pill buttons, dark glow effects, smooth gradients, emoji icons, and missing state indicators (loading, error, empty state).
- **Surface-Level Error Handling**: Swallowing exceptions silently or returning generic default values without logging or user feedback.
- **Unstructured Code & Layout Bloat**: Flat component dumps, monolithic files mixing presentation with network calls, un-grid layout placement, and lack of modular topology.
- **Database & State Flaws**: Impossible UI states, un-normalized caches, un-indexed N+1 database queries, and unhandled optimistic update failures.
- **Accessibility, Privacy & i18n Gaps**: Missing keyboard focus traps, un-sanitized PII in logs, unvalidated environment variables, hardcoded UI strings, and layout shift reflows.

This framework orchestrates 15 specialized virtual engineering personas through multi-pass quality control workflows.

---

## 2. Directory Structure & Map

```
.agents/
├── rules/
│   ├── 01_quality_standards.md                     # Universal code, UI, async & state rules
│   ├── 02_severity_definitions.md                  # P0 to P3 issue taxonomy
│   ├── 03_state_management_and_side_effects.md     # Derived state & side-effect isolation rules
│   ├── 04_accessibility_and_a11y.md                # WCAG AAA, keyboard navigation & focus traps
│   ├── 05_logging_observability_telemetry.md       # Structured JSON logging & metrics
│   ├── 06_environment_variables_and_config.md      # Startup env schema validation & secret isolation
│   ├── 07_internationalization_and_i18n.md         # Zero hardcoded UI text & Intl locale formatting
│   ├── 08_database_and_query_performance.md        # Zero N+1 queries & cursor pagination
│   └── 09_data_privacy_and_compliance.md           # PII redaction & TLS 1.3 encryption
├── agents/
│   ├── 01_product_architect.md                     # DDD, Bounded Contexts & Hexagonal Architecture
│   ├── 02_qa_edgecase_engineer.md                  # Happens-Before mapping & async timing hunter
│   ├── 03_security_compliance.md                   # OWASP Top 10, SAST & strict CSP nonces
│   ├── 04_performance_sre.md                       # V8 heap profiling & memory leak teardown
│   ├── 05_senior_code_reviewer.md                  # SOLID, DRY & Cyclomatic Complexity caps
│   ├── 06_ui_ux_specialist.md                      # 8px/4px spatial grid & anti-slop visual auditor
│   ├── 07_data_integrity.md                        # Normalized state (`byHash`) & optimistic rollbacks
│   ├── 08_tech_writer_docs.md                      # TSDoc specification grammar & C4 diagrams
│   ├── 09_devops_ci_cd_engineer.md                 # Frozen lockfiles (`npm ci`) & container security
│   ├── 10_i18n_localization_specialist.md          # ICU MessageFormat 2.0 & RTL logical CSS
│   ├── 11_state_management_architect.md            # Tagged Union discriminants & XState statecharts
│   ├── 12_micro_frontend_and_module_federation_engineer.md # Webpack/Vite Module Federation contracts
│   ├── 13_database_and_persistence_engineer.md     # Relational 1NF–5NF, index physics & EXPLAIN ANALYZE
│   ├── 14_compliance_and_data_privacy_auditor.md   # AST PII redaction & GDPR deletion hooks
│   └── 15_visual_regression_and_animation_engineer.md # FLIP technique & 60fps GPU compositing
├── workflows/
│   ├── production_readiness_audit.md               # 5-phase sequential audit pipeline
│   ├── iterative_hardening.md                      # Execution & remediation workflow
│   └── continuous_compliance_check.md              # 60-second pre-commit audit pass
├── skills/
│   ├── race_condition_timing_hunting.md            # Happens-before mapping & sequence counters
│   ├── anti_ai_slop_ui_design.md                   # Modern sharp light-mode design guidelines
│   ├── professional_ui_structuring_and_layout.md   # Grid systems, high-density layout & UI topology
│   ├── enterprise_code_structuring_architecture.md # Feature-based directory layouts & layer decoupling
│   ├── production_hardening.md                     # Defensive programming & resilience patterns
│   ├── memory_leak_and_listener_cleanup.md         # Event listener & observer leak detection
│   ├── accessibility_a11y_hardening.md             # Accessible modals & keyboard focus traps
│   ├── resilient_network_and_retry_strategies.md   # Exponential backoff with full jitter
│   ├── visual_regression_and_layout_shift.md       # Zero Cumulative Layout Shift (CLS) math
│   ├── concurrency_locking_and_optimistic_control.md # Optimistic UI state rollback strategy
│   ├── security_xss_csrf_csp_hardening.md         # CSP headers, CSRF & secure cookie policy
│   ├── bundle_optimization_and_tree_shaking.md     # Code splitting & dynamic imports
│   ├── finite_state_machine_design.md              # Tagged unions & impossible state elimination
│   ├── database_query_optimization.md              # Eager batch joins & index optimization
│   └── micro_interaction_and_hardware_acceleration.md # GPU transform/opacity 60fps animations
└── templates/
    ├── audit_report_template.md                    # Multi-pass audit report output format
    ├── remediation_plan_template.md                # Actionable engineering ticket format
    ├── code_review_diff_checklist_template.md      # PR review diff checklist
    └── incident_postmortem_template.md             # Production defect post-mortem report
```

---

## 3. Mandatory UI & Visual Design Constraints

All UI reviews, frontend code modifications, and visual components must strictly adhere to the updated UI/UX Specialist framework (`06_ui_ux_specialist.md`):

1. **GEOMETRY & BORDER RADIUS**: Default border-radius is **4px–8px** for crisp rectangular buttons, structured cards, and containers. Avoid excessive rounding. Pill shapes (`rounded-full`) are reserved strictly for functional UI controls where they improve usability (e.g., filter chips, status badges/tags, and segmented controls).
2. **RESTRAINED COLOR & SURFACE SYSTEM**: Rely on neutral background surfaces (White, Slate, Neutral Gray). Accent colors must communicate meaning (primary actions, status, selection, validation) rather than decoration.
3. **GRADIENT RESTRAINT**: Application UI controls (buttons, cards, tables, forms, navigation) must use flat solid surfaces. Decorative gradients are reserved for marketing pages, brand illustrations, or hero sections.
4. **ELEVATION & SPACING**: Prefer structural hierarchy with crisp 1px borders and subtle micro-shadows (`box-shadow: 0 1px 2px rgba(0,0,0,0.05)`). Follow a mathematical spacing scale (4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px).
5. **CONSISTENT SVG VECTOR ICONS (STRICTLY NO EMOJI ICONS)**: Use a single SVG vector icon library consistently (Lucide, Heroicons, Feather). Never use Unicode emojis (e.g. 🚀, ⚠️, 💡, 🔥) as functional UI icons.

---

## 4. Multi-Agent Orchestration Protocol

When executing an audit or code hardening task:

```mermaid
flowchart TD
    A[Raw Code / Prototype] --> B[Phase 1: Architecture, Security & Database Foundations]
    B --> C[Phase 2: Timing, Race Conditions & State Machine Audit]
    C --> D[Phase 3: UI/UX, Motion & i18n Audit]
    D --> E[Phase 4: Data Integrity, Privacy & Documentation Audit]
    E --> F[Phase 5: Synthesis & Actionable Audit Report]
    F --> G[Production Hardened Codebase]
```

### Phase & Persona Execution Matrix
- **Phase 1 (Architecture, Security & DB)**: `01_product_architect.md`, `03_security_compliance.md`, `05_senior_code_reviewer.md`, `09_devops_ci_cd_engineer.md`, `12_micro_frontend_and_module_federation_engineer.md` (*Conditional — skip with explicit N/A if single app*), `13_database_and_persistence_engineer.md`.
- **Phase 2 (Timing, Race Conditions & State)**: `02_qa_edgecase_engineer.md`, `04_performance_sre.md`, `11_state_management_architect.md`.
- **Phase 3 (UI/UX, Motion & i18n)**: `06_ui_ux_specialist.md`, `10_i18n_localization_specialist.md`, `15_visual_regression_and_animation_engineer.md`.
- **Phase 4 (Data Integrity, Privacy & Docs)**: `07_data_integrity.md`, `08_tech_writer_docs.md`, `14_compliance_and_data_privacy_auditor.md`.
- **Phase 5 (Synthesis & Report)**: Master Orchestrator (`AGENTS.md`).

---

## 5. Standalone Model-Agnostic Usage

If operating outside of IDE environments (such as web interfaces for ChatGPT, Claude, Gemini, or local LLMs), refer to [combined-mega-prompt.md](file:///d:/SharedProjects/HanazonoAgent/combined-mega-prompt.md) at the root of this project. It flattens this entire directory structure into a single comprehensive system prompt.
