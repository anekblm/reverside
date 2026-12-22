# ReverSide releases

## Current version — 2026-12-22

The workspace previously published as V2 is now the main application:
https://anekblm.github.io/reverside/

The previous calculator is archived at:
https://anekblm.github.io/reverside/previous-version/

Its original source baseline is `f452f243eddc4e712d146987c48e63946fa53172`.
Only the archive HTML title/banner are changed to identify it as a previous
version and link the current application. Its JavaScript, styles and financial
model are unchanged. Git history retains the exact original HTML as well.

The promoted workspace source tree was
`ece03fc348b51a005ed6304096cb46ef17c30597`, published in main at
`605e073034cfebbfd1c05c5766e421970fd04a84` under workspace-v2/.
Promotion changes deployment paths, release labels and navigation only.
The old workspace-v2 URL redirects to the main application. Existing cached
workspace assets are retained there to avoid breaking open browser pages.

The promoted application retains the 97-test suite, including billing,
recognition, CARR/CAC, period cash reconciliation and S&M matrix checks.
