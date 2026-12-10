# ReverSide Workspace V2

This layout experiment starts from the published baseline commit
`f452f243eddc4e712d146987c48e63946fa53172`.

- Source branch: `feat/plan-sidebar-v2`.
- Original site: https://anekblm.github.io/reverside/
- Separate V2 site: https://anekblm.github.io/reverside/workspace-v2/
- Restore point: `backup/plan-before-sidebar-2026-12-07`.

Do not replace the original root application when publishing this experiment.
Publish this branch's tree under `workspace-v2/` on the Pages branch. Existing
root files must retain their original blob hashes. Future V2 updates follow
the same rule until an explicit decision to adopt the layout is made.

The user-facing flow is Business setup → Plan workspace. The former Step 2
is removed from navigation. Animal classification, characteristics, glossary,
benchmarks and GTM guidance move into independently expandable sidebar groups.
Legacy illustration fields remain hidden to support the original initialization
and classification helpers; they are not a second user-facing planning step.

The sidebar contains business/targets, retention, new customer pricing and
signing, CAC strategy, budget allocations, cash assumptions and reference
information. Four numbered sections provide the working order: Sales forecast
(business, retention and acquisition), Sales & marketing costs (CAC strategy and
allocation), Cash planning, then Reference & guidance (profiles and definitions).
Pale blue, lavender, green and sand backgrounds distinguish these areas; visible
headings and numbers keep the grouping understandable without color.
The sidebar scrolls independently of the results. Collapsing it releases
its width to the forecast without recreating the model or losing open periods.
On small screens it becomes a dismissible drawer. Escape also closes it.

The main area pins a collapsible summary above an independently scrolling results
pane. A permanently visible horizontal position slider mirrors the forecast
matrix whenever it overflows, and stays accessible while scrolling the results.
It works with dragging and keyboard input without depending on OS scrollbar
auto-hide preferences. Resize observation
keeps its range in sync after sidebar, window or period changes.

Expansion defaults to the same percentage as annual churn on initialization and
retention reset (annual NRR 100%). It is no longer inferred from the hidden
legacy Step 2 acquisition share or target; edits remain independent thereafter.

The main area contains live summary values, the existing forecast matrix,
read-only annual allocation outputs, cash results and conversion funnel.
Annual allocation inputs use the original handlers and now render in the
sidebar; the annual result table has no editable inputs.

This change does not edit the cohort, LTV/CAC, profile or cash engines.
The baseline financial tests remain in place. Added UI tests check that
sidebar toggles preserve the forecast and that sidebar budget edits feed the
same annual amounts. Browser verification covers direct navigation, panel
visibility, grouped edits and retained information on desktop. Responsive
styles are included for small screens. Existing financial-model limitations still apply.
