# OnBill · Runout Planner

Prototype (0.266). The player selects solids or stripes on a manually arranged
9-foot table and keeps the eight until the end. A complete series is a proof
within the nominal simulator, not a claim of global optimality or a prediction
of match success. A partial plan is not represented as a completed series.

- The search ranks legal one-ball pots into geometrically plausible mouths
  by degree of cut, available lanes, power, and cue position. It uses a bounded
  beam and asks the same headless physics used by table playback to validate each
  transition: first contact with the chosen ball, exactly that ball in the
  chosen pocket, no scratch, and a stable resulting layout. The opponent's
  balls remain as obstructions. This is not complete eight-ball adjudication.
- The worker and solver are independent of the DOM. The solver can accept a
  substitute synchronous evaluator for tests/future calibrated pool physics.
  The prototype evaluates direct pots with the center of the cue ball; the
  cue may rebound from a cushion in the current planar physics. The three
  presets change limits, beam size and cost, not the available physics.
- Training shows one selected step's cue route at a time. A dotted zone encloses
  the nominal endpoint and observed endpoints from small successful one-factor
  perturbations (angle ±0.2°, power ±6%). The points are not a statistical
  sample or a guarantee that the next shot is open. No probability is shown.
- Only the immediate shot can be applied. It is never fired automatically;
  once the player shoots, compare the actual pot and leave and search the
  remaining sequence from the new position.
- Next: calibrate cushion, cloth, cue-tip and jaws for pool; measure a player's
  error distributions; use sampled transitions for ranking and a separate,
  seeded roll-out to estimate series completion with uncertainty. Then add
  rail-pot, spin and cluster-opening candidates, and a local photo-to-layout
  adapter with manual ball correction before the solver is called. Keep rules,
  candidate generation, evaluation and rendering separate for other disciplines.
