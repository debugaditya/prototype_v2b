# Graph Report - impactmatrix-prototype-v2-b  (2026-12-15)

## Corpus Check
- 3 files · ~13,316 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 42 nodes · 66 edges · 8 communities (4 shown, 4 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6dedcce4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- toast
- render
- V
- app.js
- story
- Impact Matrix prototype v2-B: Map + Workspaces
- actionCard
- buildDeck

## God Nodes (most connected - your core abstractions)
1. `V` - 9 edges
2. `render()` - 8 edges
3. `story()` - 6 edges
4. `whWizard()` - 6 edges
5. `toast()` - 6 edges
6. `postWizard()` - 5 edges
7. `openWizard()` - 4 edges
8. `go()` - 4 edges
9. `Impact Matrix prototype v2-B: Map + Workspaces` - 4 edges
10. `claim()` - 3 edges

## Surprising Connections (you probably didn't know these)
- `story()` --calls--> `storyCta()`  [EXTRACTED]
  app.js → app.js  _Bridges community 4 → community 3_
- `whWizard()` --calls--> `openWizard()`  [EXTRACTED]
  app.js → app.js  _Bridges community 0 → community 1_
- `render()` --calls--> `drawOverlay()`  [EXTRACTED]
  app.js → app.js  _Bridges community 4 → community 1_

## Import Cycles
- None detected.

## Communities (8 total, 4 thin omitted)

### Community 0 - "toast"
Cohesion: 0.29
Nodes (8): acceptMatch(), approveReq(), claim(), drawWizard(), go(), openWizard(), postWizard(), toast()

### Community 1 - "render"
Cohesion: 0.29
Nodes (7): addStock(), markInbox(), navigate(), parse(), render(), shell(), whWizard()

### Community 4 - "story"
Cohesion: 0.40
Nodes (5): closedBody(), doneBody(), drawOverlay(), nowBody(), story()

### Community 5 - "Impact Matrix prototype v2-B: Map + Workspaces"
Cohesion: 0.40
Nodes (4): Click-through, Concept, Files, Impact Matrix prototype v2-B: Map + Workspaces

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `V` connect `V` to `app.js`, `actionCard`, `buildDeck`?**
  _High betweenness centrality (0.272) - this node is a cross-community bridge._
- **Why does `buildDeck()` connect `buildDeck` to `app.js`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Why does `actionCard()` connect `actionCard` to `app.js`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._