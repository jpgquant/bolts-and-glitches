# Diagrams

Use when a page explains structure, flow, order or layers. Juan reads diagrams faster than prose, so add one wherever it helps, in the page it explains, not on a new page.

## Rules

- Write diagrams as Mermaid fenced blocks (` ```mermaid `). GitHub draws them, the MkDocs site draws them, and they diff like text. No image files unless Mermaid cannot show it.
- One idea per diagram, about 12 boxes at most. Top to bottom (`flowchart TB`) for layers, left to right (`flowchart LR`) for flows and timelines.
- Rounded boxes with a bold title and a short second line: `id("<b>Title</b><br/>detail · detail")`.
- Use the palette below, by meaning, the same in every repo. Paste the `classDef` lines at the end of each diagram. Give a subgraph `style <id> fill:#FFFFFF,stroke:#D0D7DE`.
- A diagram drawn from docs rather than checked against the code, or a platform result only Juan can run, gets a caption under it in italics: *Inferred from the docs, not verified against the code.* Never present a guess as verified architecture.
- Keep the table or prose next to it. The diagram is the overview; the text holds the facts and links.
- A PR that changes what a diagram shows updates the diagram (AGENTS.md section 5).

## Palette

| Class | Meaning | Look |
| --- | --- | --- |
| `core` | The shared core or the main thing the page is about | Blue |
| `host` | Hosts, adapters, tools, ordinary steps | Grey |
| `check` | Tests, checks, evidence, audit, done stages | Green |
| `person` | Juan or another person's step | Yellow |
| `planned` | Not built yet, blocked or switched off | Orange, dashed |

```mermaid
flowchart TB
    M("<b>Inputs</b><br/>what feeds the core") --> C("<b>Shared core</b><br/>the main logic")
    C --> A("<b>Adapter A</b>") & B("<b>Adapter B</b>")
    A & B --> E("<b>Checks</b><br/>tests · audit")
    J("<b>Juan</b><br/>approves") -.-> C
    F("<b>Future part</b><br/>not built yet")
    class M,A,B host
    class C core
    class E check
    class J person
    class F planned
    classDef core fill:#E8EDFC,stroke:#2F5BD8,stroke-width:2px,color:#1F2328
    classDef host fill:#F0F2F5,stroke:#5F6B7A,stroke-width:1.5px,color:#1F2328
    classDef check fill:#EEF6EE,stroke:#3E8E41,stroke-width:2px,color:#1F2328
    classDef person fill:#FFF6D6,stroke:#B58900,stroke-width:1.5px,color:#1F2328
    classDef planned fill:#FBF3EC,stroke:#D9822B,stroke-width:2px,stroke-dasharray:6 4,color:#1F2328
```

The `color` setting keeps text dark on the light fills in GitHub's dark mode.

## Check before the PR

Preview on github.com (the PR's Files tab, "Display the rich diff") or run the local docs site (`sh tools/docs.sh`). A Mermaid syntax error shows as a red box on GitHub; fix it before asking for review.
