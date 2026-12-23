# AlgoQuest — The Algorithm Realms

**Quick start:** Open the root `index.html` in a modern browser — no dependencies or installation required. The modular source and tests are included below.

A responsive, browser-based fantasy adventure with ten interactive computer science algorithm challenges. No dependencies, API keys, or installation are required.

## Run locally

Open `source.html` in a modern browser, or serve the static directory:

```sh
python -m http.server 8000
```

Visit http://localhost:8000. Use arrow keys, WASD, or adjacent tile clicks in the maze. Other quests use clickable nodes, bridge weights, runes, inventory items, schedule intervals, and routing choices.

## Architecture

- `source.html`: semantic shell and navigation
- `style.css`: responsive visual theme and game components
- `algorithms.js`: modular, deterministic algorithm implementations
- `game.js`: quest content, state machine, puzzle interaction, scoring, algorithm overlays, and local progress persistence
- `algorithms.test.cjs`: automated correctness tests

## Campaign

1. BFS / DFS: randomly carved labyrinth, shortest path, animated search traces
2. Dijkstra: nonnegative weighted route optimization
3. Kruskal: minimum spanning tree using disjoint sets
4. Bellman–Ford: directed route optimization with negative edges
5. Huffman: build a prefix-free dictionary and decode the binary message
6. Rabin–Karp: rolling hash and exact pattern matching
7. 0/1 Knapsack: dynamic programming inventory optimization
8. Greedy scheduling: maximum compatible activities
9. Distance vector: single-router shortest next-hop update
10. A*: weighted maze search using Manhattan distance

Quest progression is unlocked in order. Three stars are awarded for an optimal solution without help or incorrect submissions, two for an optimal solution with assistance, and one for a feasible nonoptimal solution where allowed. Replay to improve your record. Browser local storage retains best scores, XP, and active quest; it is device-local, not a server account.

## Automated tests

```sh
node algorithms.test.cjs
```

Tests cover all algorithm modules, 100 randomized mazes, A* costs against independent Dijkstra computations, prefix-free coding, overlapping string patterns, and exhaustive subset enumeration for knapsack.

## Implementation limits

This is a playable single-player, client-side release. Non-maze challenge scenarios are fixed, and distance-vector routing models a single update, not a distributed live network. A* uses static weighted sentinel zones. No multiplayer, server leaderboard, or live enemy simulation is included. The conceptual complexity labels in the codex describe textbook algorithms; the tiny puzzle implementations may use simpler sorted arrays for readability.
