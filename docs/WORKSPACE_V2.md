# ReverSide · Current workspace

This workspace was developed from the published baseline commit
`f452f243eddc4e712d146987c48e63946fa53172`.

- Canonical source and publication branch: `main`.
- Current application: https://anekblm.github.io/reverside/
- Previous application: https://anekblm.github.io/reverside/previous-version/
- Legacy V2 link: https://anekblm.github.io/reverside/workspace-v2/ (redirects to current).
- Original source restore point: `backup/plan-before-sidebar-2026-12-07`.

On 2026-12-22 the user adopted the workspace as the current main version.
Publish future application updates at the repository root on main. Keep
`previous-version/` as an archive; its calculator and assets retain the original
baseline content, with an archival label added to its HTML. The original source
is also preserved in Git history. Do not copy future changes over that archive.
The legacy `workspace-v2/` index redirects to the root; its old assets are retained
to support browser caches. It is not a second application to update.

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
period S&M allocations, cash results and conversion funnel. Annual allocation
inputs stay in the sidebar; the old standalone cost table is replaced by a
collapsed annual staffing reference. The strategy summary is also collapsed.

The layout preserves cohort, LTV/CAC and profile calculations. The billing
extension below changes invoice scheduling and cash collections only.
The baseline financial tests remain in place. Added UI tests check that
sidebar toggles preserve the forecast and that sidebar budget edits feed the
same annual amounts. Browser verification covers direct navigation, panel
visibility, grouped edits and retained information on desktop. Responsive
styles are included for small screens. Existing financial-model limitations still apply.


## Integrated cash bridge and collapsible planning areas

All four colored sidebar areas now use native details/summary controls. Closing
an area keeps its nested sections, values and scenario intact. The matrix uses
matching pale section backgrounds with a shared CSS subgrid, preserving column
alignment and the existing backgrounds of every value cell.

Cash flow is shown after contribution/S&M and before efficiency, using the same
visible periods as CARR. It has its own persistent collapse control and is
available without a selected strategy, with an explicit note that S&M is then
zero. The eight rows are opening cash, collections, COGS payments, S&M payments,
other operating payments, net operating cash flow, closing cash and minimum
monthly cash in the period. Flows sum the monthly ledger; boundary balances and
minimum cash do not sum. Full-year/period CARR display modes do not scale cash.
The former standalone readout is retained as collapsed supporting detail.

Revenue recognition remains separate from payment timing. For example, a 12,000
annual subscription starting on 1 July earns 6,000 by year-end and has 12,000
closing CARR, absent retention changes. An upfront payment would not accelerate
that earned revenue. The billing selector now supports monthly and annual
upfront invoices plus whole-month collection delay. Opening receivables,
financing, tax and capex remain excluded.

Sidebar explanations describe opening cash (entered once), other operating
payments (excluding COGS/S&M), collection delay and quarterly S&M scheduling.
Quarter shares are now staged as drafts until they total 100%, preventing
partial edits from corrupting subsequent forecast recalculations. Cohort and
revenue calculations are unchanged. Integration tests check all cash rows in
year, quarter and month views, minimum cash despite positive year-end cash,
independence from CARR scaling, and staged quarterly payment edits.


## Monthly or annual upfront billing

Cash & payment timing now has a Customer billing selector. Monthly billing is
the default and preserves previous calculations. Annual upfront payment bills
a full year of new CARR at acquisition and active opening CARR at each cohort's
12-month anniversary. Churn, expansion, first-month revenue phasing, customer
needs, CARR and recognized revenue are identical under both billing choices.
No first-month discount, mid-term refund or extra expansion invoice is assumed;
retention/pricing changes affect the next renewal's invoice.

For customers already present at the original plan start, renewal timing must
be assumed: the default spreads renewals evenly over 12 months, or the user
can select a renewal month repeated each year. This does not reset anniversaries
for new customers when they join the opening A cohort in subsequent years.
Cash received before the plan belongs in Opening cash. Opening receivables and
prior-period invoices awaiting payment are not included.

Collection delay shifts invoice payments in both modes. Same month gives
immediate prepayment; longer terms intentionally delay the annual receipt too.
`invoicedAmount` is stored monthly and aggregated to quarters/years, while the
cash bridge continues to show actual collections. The supporting audit includes
invoices beside receipts. Billing assumptions are visible in the sidebar and
matrix help. Tests compare both modes and their cash reconciliation.


## S&M in the shared period matrix

The primary S&M view now shares the forecast's visible year, quarter and month
columns, including nested expansion and Months + years. Its independent collapse
control preserves the scenario and remains accessible in the compact forecast.
It shows new customers, share of the whole customer plan, annual CAC target,
reference maximum acquisition budget, personnel, sales activities, marketing
and the total S&M spend row. Cells retain the existing backgrounds and sizing.

Each forecast stores an immutable copy of its effective annual category
allocations. A period's category cost is period smPaid × category percentage /
sum of active percentages. This matches the former annual amounts and cash
payments, including non-100% allocation. Within each year, the category mix is
constant and costs follow the quarterly S&M schedule, evenly within quarters.
Displayed costs and expected fractional customer counts are rounded afterwards.
Customer share uses period new customers / whole-plan new customers. CAC target
repeats the annual strategy target. Max acquisition budget is period new
customers × that year's Max CAC, preserving additive annual reference limits;
it is not a spending guard when payments precede customer acquisition.

The former separate annual cost grid is removed. Annual personnel budget and
budget-equivalent AE capacity remain under collapsed Annual staffing · budget
reference, with the salary assumption shown. It does not model actual hiring,
ramp time, quotas or sales-cycle capacity. The conversion funnel remains a
separate planning aid. Allocation warnings appear beside the sidebar inputs.
Sidebar lock buttons now use the same per-year cell keys as redistribution,
so locks are honored when other categories are disabled or enabled.

No cohort, revenue, billing or cash engine formulas change. Tests compare all
S&M period cells to the priced forecast, reconcile categories to spending,
verify unchanged amounts under CARR display modes and check per-year locks.
