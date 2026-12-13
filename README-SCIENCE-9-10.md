# Class 9 & 10 Science upgrade (CBSE 2026–27, 2027 board batch)

## What's new
- **Subjects in the Library.** Class 9 and Class 10 now have Biology, Chemistry and Physics tabs. Locks work per subject, so each subject is its own path.
- **Class 9 follows the new NCERT "Exploration" book (2026–27).** All the Biology chapters are covered: Cell, Tissues in Action, Reproduction, Diversity and Classification, and Earth as a System.
- **30 new premium 3D topics,** 5 per subject per class, marked "★ Premium 3D":
  - Class 9 Biology: prokaryote vs eukaryote, osmosis & plasmolysis, xylem & phloem, muscles & joints, five kingdoms, water & carbon cycles
  - Class 9 Chemistry: atomic models (Thomson, Rutherford gold foil, Bohr), atom builder (valency, isotopes, ions), molecule builder, solution/colloid/suspension + Tyndall, separation lab
  - Class 9 Physics: live motion graphs, circular motion, collisions & momentum, levers/pulleys/ramps, sound compressions
  - Class 10 Biology: leaf & stomata, aerobic/anaerobic respiration, reflex arc, sex determination, food pyramid & biomagnification
  - Class 10 Chemistry: electrolysis of water, pH & neutralisation, ionic bond & NaCl lattice, rusting experiment, carbon compounds & isomers
  - Class 10 Physics: mirror & lens ray bench, glass slab & prism, eye defects & correction, series vs parallel circuits, magnetic fields (computed with Biot–Savart)
- Every new topic has notes, key points and a 4-question quiz. The Class boss battle mixes all subjects.
- **Formula Games** (`#/formulas`): 87 formulas and equations from Class 9–10 Physics, Chemistry and Biology. There are 3 games: Fill the gaps, Match pairs and Balance the equation. Each game awards stars and XP.

## Student account: Sanvi
- Open **`/#/student/sanvi`** to sign in as Sanvi. She sees only Class 9 and Class 10, with every topic, quiz, boss battle and formula game unlocked.
- To add more students, edit `CONFIG.students` in `src/config.js`.
- The Dashboard has a "Student accounts" card for signing in and out.

## Files
- `src/three/models/{bio9,chem9,phys9,bio10,chem10,phys10,scikit}.js`: the new 3D models
- `src/data/science910.js`: the new topics (notes and quizzes)
- `src/data/formulas.js`: the formula bank
- `src/components/Formulas.jsx`: the formula games
- `harness.html` + `src/harness.js`: a dev-only page that renders any model, e.g. `harness.html?m=opticsBench&p.d=3`
