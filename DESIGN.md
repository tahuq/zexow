# zexow: design

Goal: xpath probe for XML documents. Non-goals: anything beyond that.

- Results sorted before printing.
- Works offline; nothing to install.
- External entities can read local files if the parser resolves them (XXE), so this case is handled explicitly.
