# tests

- run*.js: Node unit tests for the eligibility engines (npm test)
- - cases.json, army_cases.json: worked eligibility cases checked by hand against the notices
  - - ui_*.py, browsertest.py: Playwright browser tests at phone and desktop widths; date-dependent checks run on a fixed clock
    - - ui_a11y.py: axe-core accessibility checks on every page and panel
      - - audit.py: overflow, contrast and console-error audit at ten screen widths
       
        - Run the browser tests with npm run test:ui after npm run build.
        - 
