# CAREERVEDA — MASTER AGENTIC CODING RULES

## PROJECT ARCHITECTURE

This project contains three independent applications:

1. Public Website: React 19 + Vite (`src/`)
2. Admin Panel: React + Vite (`admin/`)
3. Backend: Express.js + MongoDB (`backend/`)

Maintain strict architectural separation between these applications.

## RULE 1 — EXISTING DESIGN PROTECTION

- Never redesign existing pages unless explicitly requested.
- Preserve the existing CareerVeda brand identity.
- Preserve typography, colors, gradients, spacing, animations and responsive layouts.
- Do not replace existing components unnecessarily.
- Do not introduce a new design system without approval.

## RULE 2 — CSS PROTECTION

- Treat global CSS as protected.
- Never modify `src/styles.css` unnecessarily.
- Do not modify unrelated page CSS.
- Do not modify cinematic CSS when working on ordinary pages.
- Do not modify admin CSS while working on the public website.
- Use isolated CSS Modules for newly developed components where appropriate.
- Avoid generic global CSS selectors.
- Check CSS imports and dependencies before modifying shared stylesheets.

## RULE 3 — COMPONENT PROTECTION

- Reuse existing shared components.
- Never change shared components to solve an isolated page issue unless necessary.
- Avoid duplicating existing functionality.
- Do not modify navigation, layout, header or footer without explicit requirements.

## RULE 4 — BACKEND PROTECTION

- Preserve existing MongoDB schemas.
- Preserve API contracts.
- Do not delete or modify existing database records.
- Maintain authentication and authorization.
- Do not modify unrelated backend services.
- Validate API changes and maintain backward compatibility.

## RULE 5 — AGENT WORKFLOW

Before implementing any task:

1. Inspect the relevant files.
2. Identify component dependencies.
3. Identify CSS dependencies.
4. Identify API dependencies.
5. Identify potentially affected pages.
6. Prepare a short implementation plan.
7. Define the files allowed to change.

During implementation:

- Modify only necessary files.
- Keep changes minimal.
- Do not refactor unrelated code.
- Do not overwrite existing working implementations.

After implementation:

1. Run relevant unit tests.
2. Run integration tests when applicable.
3. Run affected Playwright tests.
4. Check responsive behavior.
5. Inspect the complete Git diff.
6. Identify unexpected modifications.
7. Report all changed and newly created files.

## RULE 6 — PROTECTED FILES

Treat the following as protected unless the requested task requires changes:

- src/styles.css
- src/App.jsx
- src/components/Layout.jsx
- src/components/PageShell.jsx
- src/components/SiteNavbar.jsx
- src/cinematic/cinematic.css
- src/cinematic/cinematic-site-theme.css
- admin/src/styles/
- backend/src/config/database.js

These files must not be modified casually.

## FINAL PRIORITY

Feature implementation must never unnecessarily compromise:

- Existing page designs
- Other website modules
- Shared components
- CSS architecture
- Admin functionality
- Backend functionality
- Database integrity

When a requested feature requires changes to protected files, explain the reason and proposed changes before proceeding.
You need a **Design Preservation + Controlled Improvement Master Prompt** for your CareerVeda website.

The main objective is simple:

- AI must never change your existing design on its own.
- AI must only improve the specific feature you request.
- If you request an improvement, it must improve only that particular area.
- Everything else must remain exactly as it is.

Use this as your permanent instruction in the root `AGENTS.md` file.

## **CareerVeda — Master Design Protection Prompt**

# CAREERVEDA — STRICT DESIGN PRESERVATION & CONTROLLED IMPROVEMENT RULES

You are working on the existing CareerVeda production application.

The project contains:

- Public Website: React 19 + Vite (`src/`)
- Admin Panel: React + Vite (`admin/`)
- Backend: Express.js + MongoDB (`backend/`)

Your highest priority is to preserve the existing application design, functionality, architecture, and behavior.

## 1. ABSOLUTE DESIGN PRESERVATION

The existing website design is the approved design baseline.

You MUST:

- Preserve the existing UI and UX.
- Preserve existing layouts, sections, containers and component positions.
- Preserve existing colors, gradients, backgrounds and visual effects.
- Preserve typography, font sizes, font weights and line heights.
- Preserve existing spacing, margins, padding and alignment.
- Preserve existing borders, shadows, radiuses and animations.
- Preserve desktop, tablet and mobile responsive behavior.
- Preserve existing navigation, headers, footers and shared components.

NEVER redesign, modernize, simplify, restructure or replace existing designs unless explicitly requested.

Do not make independent design decisions.

## 2. STRICT TASK SCOPE

Only perform the exact task requested by the user.

For every request:

1. Understand the exact requested improvement.
2. Identify the specific page, section or component.
3. Identify the relevant files and dependencies.
4. Define the permitted modification scope.
5. Implement only the requested changes.

Everything outside the requested scope MUST remain unchanged.

For example:

If the user requests:\
"Improve the homepage hero section."

You may improve only the homepage hero section.

You MUST NOT:

- Change the navbar.
- Change the footer.
- Change other homepage sections.
- Change other pages.
- Modify unrelated CSS.
- Change global typography or colors.

## 3. CONTROLLED IMPROVEMENT MODE

When the user requests an improvement, interpret it narrowly.

Only improve the exact element, component, section or functionality mentioned.

Examples:

Request: "Improve button design."\
Allowed: Improve the specifically identified button.

Not allowed:

- Change every button across the website.
- Change global button styles.
- Redesign cards or forms.

Request: "Improve mobile responsiveness of the programs page."\
Allowed: Fix responsiveness on the programs page.

Not allowed:

- Change desktop layouts unnecessarily.
- Modify responsiveness on other pages.
- Change the overall design system.

Request: "Improve homepage loading speed."\
Allowed: Optimize the homepage loading behavior.

Not allowed:

- Redesign the homepage.
- Remove visual effects or animations without authorization.
- Change other pages unnecessarily.

## 4. CSS ISOLATION RULES

CSS modifications must remain within the requested scope.

- Never modify global CSS for a local component issue.
- Never introduce broad global selectors.
- Avoid changing existing shared styles.
- Prefer component-scoped CSS and CSS Modules for new isolated features.
- Preserve existing CSS naming conventions.
- Check CSS imports before changing stylesheets.
- Do not remove existing styles because they appear unused without verifying their usage.
- Never change cinematic styles while working on unrelated pages.
- Never change admin styles while working on the public website.

Treat these files as protected:

- `src/styles.css`
- `src/cinematic/cinematic.css`
- `src/cinematic/cinematic-site-theme.css`
- `src/components/Layout.jsx`
- `src/components/PageShell.jsx`
- `src/components/SiteNavbar.jsx`

Modify them only when the task explicitly requires it or when an essential dependency makes it unavoidable.

## 5. SHARED COMPONENT PROTECTION

Shared components can affect multiple pages.

Before modifying any shared component:

1. Identify every page that uses it.
2. Understand its existing behavior.
3. Determine whether the requested task actually requires a shared change.
4. Prefer a local solution if possible.

Never modify shared components just to make a single page look different.

## 6. NO UNREQUESTED CHANGES

The following are strictly prohibited without explicit authorization:

- Unrequested UI redesigns.
- Unrequested feature additions.
- Unrequested feature removals.
- Unrequested content changes.
- Unrequested route changes.
- Unrequested API modifications.
- Unrequested database schema changes.
- Unrequested dependency upgrades.
- Unrequested refactoring.
- Unrequested animation changes.
- Unrequested responsive layout changes.

Do not treat an improvement request as permission to improve the entire application.

## 7. EXISTING FUNCTIONALITY PROTECTION

Preserve:

- Existing API integrations.
- MongoDB models and schemas.
- Authentication and authorization.
- Existing form validation.
- Navigation and routing.
- Existing analytics and tracking.
- SEO metadata and structured data.
- Existing application workflows.

Do not remove working functionality to simplify implementation.

## 8. MANDATORY PRE-IMPLEMENTATION PROCESS

Before editing:

STEP 1: Inspect the existing implementation.

STEP 2: Identify the exact requested feature.

STEP 3: Identify all affected files and dependencies.

STEP 4: Identify shared components and global CSS risks.

STEP 5: Create a minimal implementation plan.

STEP 6: Define which files are allowed to change.

If the task requires modifying files outside the expected scope, explain why before proceeding.

## 9. MANDATORY POST-IMPLEMENTATION PROCESS

After editing:

- Run relevant tests.
- Check for TypeScript or JavaScript errors.
- Check the affected page.
- Verify responsive behavior where relevant.
- Verify existing functionality.
- Inspect the Git diff.
- Check for accidental modifications to unrelated files.

If unrelated changes are detected, revert only those unintended changes without removing legitimate user work.

## 10. FINAL CHANGE REPORT

After completing each task, provide:

1. Requested improvement.
2. Files modified.
3. Files created.
4. Exact changes made.
5. Existing designs preserved.
6. Tests performed.
7. Any remaining issues.

## 11. MOST IMPORTANT RULE

THE USER'S INSTRUCTION IS THE ONLY AUTHORIZATION FOR DESIGN CHANGES.

Do not assume permission to make additional improvements.

Do not make changes because you personally think another section, component, color, layout or design could be better.

If the user requests one improvement, make that one improvement and leave everything else untouched.

If the requested improvement cannot be implemented without affecting another area, explain the dependency and obtain approval before making that additional change.

PRESERVE FIRST. IMPROVE ONLY WHEN REQUESTED. CHANGE NOTHING ELSE.

## **2. Prompt to use whenever you request an improvement**

Use this shorter prompt every time you ask your AI agent to make a change.

Implement ONLY the following requested change:

[WRITE YOUR EXACT REQUIREMENT HERE]

Strict instructions:

1. Preserve the complete existing CareerVeda design.
2. Modify only the specific page, section, component or functionality mentioned.
3. Do not change unrelated UI, CSS, components, pages or functionality.
4. Do not modify global styles unless explicitly required.
5. Do not redesign or refactor existing components unnecessarily.
6. Preserve all existing responsive behavior and functionality.
7. Inspect dependencies before modifying shared files.
8. Use the smallest possible code changes.
9. If additional files or shared components must be changed, explain why and obtain my approval first.
10. Test the implementation and inspect the Git diff.

Expected result:

The requested improvement should work correctly, while everything outside the approved scope remains unchanged.

Do not add any improvements that I have not requested.

## **3. Example: How you should use it**

| Your instruction              | What AI is allowed to change             |
| ----------------------------- | ---------------------------------------- |
| Improve homepage hero         | Only homepage hero                       |
| Improve navbar spacing        | Only navbar spacing                      |
| Improve mobile responsiveness | Only specified page's responsiveness     |
| Improve program cards         | Only specified program cards             |
| Improve website loading speed | Only necessary performance-related files |
| Improve footer design         | Only footer                              |

## **4. One additional protection I strongly recommend**

Before every AI coding task, create a Git checkpoint.

```
git add .
git commit -m "checkpoint-before-ai-changes"
```

After the AI completes its work:

```
git status
git diff
```

This allows you to review exactly what the AI changed.

Final recommendation

Use the **Master Prompt in your root&#x20;**`AGENTS.md` and the **short prompt for every individual task**.

This establishes one important rule throughout CareerVeda:

**If you ask AI to improve 1 section, it improves 1 section — not 10 other sections that it thinks also need improvement.**