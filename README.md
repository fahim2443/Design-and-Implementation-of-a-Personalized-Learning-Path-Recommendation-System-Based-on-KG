# Personalized Learning Path Recommendation System Based on Knowledge Graphs

A bachelor thesis project (Computer Science and Technology, NJUPT). The system takes a cloud computing course knowledge graph, asks a student a few adaptive quiz questions, and returns a shorter, personalized study order for a chosen target topic. It re-plans when the student fails an item.

> **Status:** working demo (graph, path engine, adaptive quiz, re-planning, API, website, PostgreSQL logging). Not yet done: classmate pilot, expert review of the graph, written thesis.

---

## 1. What the system does

1. The student picks a **target topic** (for example "Hadoop architecture").
2. A short **adaptive quiz** guesses what the student already knows.
3. The **path engine** walks backwards from the target through prerequisite arrows, skips known items, and orders the rest.
4. If the student **fails an item**, the system distrusts the quiz guesses under it and **re-plans**.
5. A website shows the quiz, the path, and the course graph.

![Website screenshot](docs/figures/fig_web_result.png)
<!-- PLACEHOLDER: website result screen with the path in green on the graph -->

---

## 2. Architecture

```
teacher JSON  ->  Neo4j (graph)  ->  path engine (Python)  ->  FastAPI  ->  React + ECharts
                                          |                        |
                                   quiz / re-planning       PostgreSQL (event log)
                                          |
                               simulator + experiments
```

| Part | Tool | Files |
|---|---|---|
| Graph database | Neo4j 5 (Docker) | `load_kg.py` |
| Relational database | PostgreSQL 16 (Docker) | `db.py` |
| Path algorithm | Python, NetworkX | `path_engine.py`, `pathv.py` |
| Student model | adaptive quiz | `quiz.py` |
| Experiments | simulator | `simulate.py`, `sensitivity.py`, `strict.py`, `compare_graphs.py`, `replan.py`, `compare_variants.py` |
| Graph review | edge labeling | `make_sample.py`, `validate_edges.py`, `make_full_review.py`, `merge_labels.py`, `reviewed.py`, `reviewed2.py` |
| Backend | FastAPI | `api.py` |
| Frontend | React, Vite, ECharts | `frontend/` |

![Architecture](docs/figures/fig_architecture.png)
<!-- PLACEHOLDER: optional architecture diagram -->

---

## 3. Data

The teacher supplied two files in `data/import/`:

- `prerequisite_graph.json`: 165 nodes (41 Topic, 71 Concept, 53 ExtendedConcept) and 703 edges, a DAG.
- `triples_normalized_all_refined.json`: noisy subject-predicate-object triples (not used for paths).

**Key fact:** the edges were generated automatically from slide order ("A appeared before B"), not by an expert. This shaped the whole project.

Vocabulary used throughout:

- **Node / edge:** a dot and an arrow in the graph.
- **DAG:** arrows never loop, so ordering is possible.
- **Prerequisite closure:** everything reachable by walking backwards from a target.
- **Topological sort:** an order where prerequisites come first.
- **Strong edges:** `introduces`, `reverse_introduces`, `extends_to`, `reverse_extends_to`, `contains`, plus a few `reverse_*` types. **Weak edges:** `related_to`, `course_order`.
- **Transitive reduction:** removes shortcut arrows. 703 edges became 213 (all) and 409 strong became 240 (after removing vendor nodes).

---

## 4. Setup and run (macOS)

Requirements: Docker Desktop, Python 3.12, Node 22 (via nvm).

```bash
# 1. databases
docker compose up -d                       # Neo4j :7474/:7687, PostgreSQL :5432

# 2. Python environment
cd backend
/opt/homebrew/bin/python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt            # plus: requests

# 3. load the teacher graph into Neo4j
python load_kg.py

# 4. API (keep this tab open)
uvicorn api:app --reload --port 8000       # docs at http://localhost:8000/docs

# 5. website (new tab)
cd ../frontend
nvm use 22
npm install
npm run dev                                # http://localhost:5173
```

Rules that avoided most errors: every `.py` file lives in `backend/` and is run from there; the prompt must show `(.venv)`; Docker must show "Engine running".

---

## 5. The algorithm

`plan()` in `path_engine.py`:

1. Start at the target.
2. Walk backwards along arrows and collect prerequisites.
3. Stop at anything the student already knows.
4. Topologically sort what is left.
5. Break ties by chapter, section, topic before detail term, then easier first.

Difficulty and minutes are **estimates** from node type and chapter (no real data exist). Vendor and standards nodes (categories 商用平台, 企业, 标准组织) are not study items.

**Student model (`quiz.py`):** a correct answer marks the item and its prerequisites as known; a wrong answer marks the item and its dependents as unknown. The next question is the item that settles the most others. Assumed slip 10%, guess 20%.

**Dynamic re-planning (`/study/start`, `/study/report`):** quiz guesses are *believed*, successes are *verified*. On a failure, guessed direct prerequisites of the failed item are put back into the plan. After 3 failures an item is given up.

---

## 6. Results

All experiments use simulated students (300 to 500 per target) with assumed learning probabilities: p_ok = 0.9, p_missing = 0.35, 3 attempts, 50% re-study penalty. Targets: Hadoop architecture, task scheduling, OpenStack architecture, Spark architecture.

### 6.1 Raw teacher graph is too long

Raw ancestors with all arrows: Hadoop 51, task scheduling 59, OpenStack 61, Spark 61.

![Spark raw prerequisites](docs/figures/fig_spark_raw_prereqs.png)
<!-- PLACEHOLDER: table of the 61 raw prerequisites -->

### 6.2 Graph path vs slide order (items to study)

| Target | Slide order | Graph (all edges) | Graph (strong edges) |
|---|---|---|---|
| Hadoop architecture | 65 | 46 | 25 |
| Task scheduling | 91 | 54 | 28 |
| OpenStack architecture | 115 | 56 | 35 |

![Path comparison](docs/figures/fig_path_comparison.png)
<!-- PLACEHOLDER: bar chart -->

### 6.3 Simulator (3 attempts, strong edges)

| Target | Slide min | Graph min | Time saved | Fails | Reached target |
|---|---|---|---|---|---|
| Hadoop | 1418 | 674 | 52% | 11.6 to 6.0 | 85.2% to 84.6% |
| Task scheduling | 2403 | 792 | 67% | 16.7 to 6.9 | 95.0% to 94.2% |
| OpenStack | 4013 | 992 | 75% | 28.0 to 8.4 | 81.4% to 84.8% |

Same final outcome in far less time. Strong edges beat all edges (for example 792 vs 1343 minutes for task scheduling).

### 6.4 Sensitivity test

27 settings (p_ok 0.8/0.9/0.95, p_missing 0.2/0.35/0.5, tries 2/3/4): time saved 64.2% to 66.2% (mean 65.3%); success gap between graph and slide order -2.3 to +2.6 points (mean +0.2).

![Sensitivity](docs/figures/fig_sensitivity.png)
<!-- PLACEHOLDER: two histograms -->

Limit: this shows the saving is robust to the learning assumptions. It does not validate the graph edges.

### 6.5 Adaptive quiz (200 simulated students per target)

| Questions | Accuracy (graph / random) | Path length vs ideal (graph / random) |
|---|---|---|
| 0 | 67.8% | 1.76x |
| 4 | 74.8 / 71.0 | 1.27 / 1.41 |
| 8 | 78.6 / 74.9 | 1.16 / 1.20 |
| 12 | 81.9 / 78.1 | 1.07 / 1.06 |

Graph-chosen questions help most when few questions are asked. About 3 items are wrongly skipped regardless of budget, caused by lucky guesses.

### 6.6 PageRank variants (negative result)

With only 50% of the study time, share of items mastered: course order 50.2%, global PageRank 46.2%, personalized PageRank 48.3%. PageRank ordering did not help, so course order is kept.

### 6.7 Dynamic re-planning

| Quiz questions | Static: reached target | Dynamic: reached target | Extra minutes |
|---|---|---|---|
| 4 | 92.7% | 100.0% | +36 |
| 8 | 93.3% | 99.8% | +44 |

Re-planning repairs the quiz's wrong guesses for about 5% extra time. API demo: a student claiming 7 known items had 17 items left; after failing Hadoop简介 the system distrusted 云计算 and MapReduce and the list grew to 19.

![Re-planning demo](docs/figures/fig_replan_demo.png)
<!-- PLACEHOLDER: terminal output of the re-planning demo -->

### 6.8 Edge validation

60 random edges (from 240 after reduction) were labeled "is A really needed before B?":

- 37 of 60 real prerequisites (62%, 95% CI 49% to 73%); excluding containment edges 25 of 47 (53%, CI 39% to 67%).
- By type: `introduces` 12/13, `extends_to` 13/15, `reverse_introduces` only 11/29 (38%).

All 240 edges were then labeled the same way. **Labels are an AI first pass from topic names, with no domain-expert check.**

### 6.9 Reviewed graph and the strict-judge test

The graph rebuilt from label-1 edges (`reviewed.py`), plus reconnection of isolated topics (`reviewed2.py`), gives 165 edges and much shorter paths: Hadoop 14, task scheduling 10, OpenStack 10, Spark 15 items (strong: 25/28/35/31).

When each graph was judged by its own arrows, the reviewed graph looked perfect (about 100% reached). That was circular. With the **original strong graph as a fixed judge**:

| Target | Slide order (reached / skipped-needed) | Strong | Reviewed v2 |
|---|---|---|---|
| Hadoop | 100% / 0 | 99.7% / 0.3 | 69.7% / 7.4 |
| Task scheduling | 99.7% / 0 | 100% / 0.3 | 90.7% / 13.6 |
| OpenStack | 100% / 0 | 99.3% / 0.8 | 91.7% / 17.7 |
| Spark | 99.3% / 0 | 99.7% / 0.2 | 77.7% / 11.2 |

**Decision:** the default graph is **strong** (saves 55% to 80% of minutes with almost no loss). **Reviewed** is an aggressive option. Whether reviewed is too aggressive or the strong graph has junk arrows cannot be settled without a human check; the planned classmate pilot is the tiebreaker.

### 6.10 PostgreSQL logging

Quiz starts, answers and study reports are stored in the `events` table:

```bash
docker exec -it kg-postgres psql -U thesis -d learning \
  -c "SELECT ts, kind, target, edge_set, item, value FROM events ORDER BY id DESC LIMIT 10;"
```

![Event log](docs/figures/fig_postgres_events.png)
<!-- PLACEHOLDER: screenshot of the events query output -->

---

## 7. Difficulties and how they were solved

| Problem | Cause | Solution |
|---|---|---|
| Node 20.18 rejected by Vite | new terminal tabs ignored nvm | `nvm use 22` and `nvm alias default 22` |
| Project created in the wrong folder | command used `~/thesis-kg` | stopped containers, moved the folder, added a `kg` alias |
| `ModuleNotFoundError` / file not found | scripts run from the wrong folder, or `.venv` not active | all scripts in `backend/`, check `(.venv)` in the prompt |
| Heredoc patch wrote a literal `\n` into code | escaped newline inside a Python string | replaced the broken line with a one-line fix |
| 61 prerequisites for Spark | edges came from slide order | strong-edge filter, transitive reduction, per-edge review |
| Detail term placed before the first topic | tie-break used difficulty first | sort by chapter, section, then type, then difficulty |
| Companies (Google, VMware) as prerequisites | vendor nodes in the graph | filtered by category |
| Reached-target about 46% for both methods | no retries in simulator v1 | 3 attempts per item; both methods reached 81% to 95% |
| `unknown session` error in the API | sessions kept in memory, wiped on auto-reload | start a fresh session; events logged to PostgreSQL |
| Chinese labels unreadable in Neo4j edges | default Neo4j Browser rendering | hide edge captions, use ECharts for figures |
| Removing all `reverse_introduces` edges gave 1-item paths | those are the only edges pointing into Topics | prune per edge, never per type |
| Chapter-distance rule to clean those edges | real prerequisites are often far away in the slides | rule kept 4 to 5 of 29 edges and lost 8 to 9 of 11 correct; dropped |
| Reviewed graph left 11 of 36 topics isolated | over-pruning | reconnect isolated topics from basic terms; 5 remain |
| Reviewed graph looked perfect | simulator judged each graph by its own arrows (circular) | fixed strict judge; reviewed v2 over-prunes, so strong is the default |

---

## 8. Limitations (be honest in the thesis)

- Graph edges were auto-generated from slide order; edge labels are an AI first pass, **not** expert-validated.
- Difficulty and minutes are estimates, not measured.
- All experiments use **simulated** students; the simulator assumes missing prerequisites hurt learning, so time savings are partly built in.
- The edge audit covers 60 sampled edges (wide confidence interval); one labeler.
- Quiz inference depends on the edges being true prerequisites; about 3 items are wrongly skipped on average.
- Session state is in memory and resets when the API restarts (events are persisted).
- No login, no real learners yet.
- Five non-first topics still have no prerequisites (storage key technologies, security analysis, Amazon, Microsoft and Alibaba platform topics).

---

## 9. Next steps

1. Classmate pilot (8 to 10 people, in person): is the order sensible, were needed items skipped, strong vs reviewed, quiz clarity.
2. Optional: a classmate checks 30 random edge labels to measure agreement.
3. Store full session state in PostgreSQL.
4. Write the thesis (outline: introduction with the ontology-driven decision idea, related work, graph construction and audit, algorithm, system, experiments, limitations).

---

## 10. Repository layout

```
thesis-kg/
├── docker-compose.yml
├── backend/        # Python: loader, engine, quiz, simulator, API
├── frontend/       # React + Vite + ECharts
├── data/import/    # teacher JSON files
└── docs/
    ├── thesis_notes.md
    ├── figures/
    ├── edge_validation.csv, edge_review_all.csv, rejected_edges.csv
    └── *_output.txt, sensitivity_results.csv
```

## 11. Credits

Course knowledge graph provided by the course teacher. Edge labels in `docs/edge_review_all.csv` were produced by an AI first pass and are not expert-reviewed.