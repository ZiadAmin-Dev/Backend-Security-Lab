# Exercise Template

Use one copy of this file as `exercises/README.md` inside a topic directory. Relative links are written for that **copied location** (`learning-path/<stage>/<topic>/exercises/README.md`). Exercise rules come from [Section 9 of the curriculum](../../../../docs/roadmap/Backend-Security-Lab-Curriculum.md#9-exercises-and-solutions).

---

# Exercises: <Topic name>

**Stage:** <NN>
**Related lesson:** [../README.md](../README.md)
**Full solutions:** [`solutions/`](../../../../solutions/README.md)

State the task clearly. Give the expected behavior, not the full implementation. Every exercise must be runnable locally and must not require an external target.

## Beginner — Recognize the issue

**Task:** Find the unsafe line or the missing security check in <file or snippet>.

**Expected behavior:** Describe what correct behavior looks like.

**Acceptance criteria:**

- [ ] The learner identifies the exact line or decision.
- [ ] The learner explains the root cause in one or two sentences.

**Hint 1:** <small nudge>
**Hint 2:** <more direct, still not the answer>

## Intermediate — Fix and verify

**Task:** Implement the secure version and add a regression test.

**Expected behavior:** Describe the observable behavior after the fix.

**Acceptance criteria:**

- [ ] The vulnerable behavior no longer occurs.
- [ ] Expected success and expected failure cases are tested.
- [ ] Tests run locally and the result is recorded honestly.

**Hint 1:** <why the fix works>
**Hint 2:** <which control to apply>

## Challenge — Apply the idea elsewhere

**Task:** Review a larger flow, identify several weaknesses, and explain the trade-offs of each fix.

**Expected behavior:** Describe the secure end state.

**Acceptance criteria:**

- [ ] All relevant weaknesses are identified.
- [ ] Each fix is linked to a root cause.
- [ ] Limitations and residual risk are stated.

**Hint 1:** <where to look>
**Hint 2:** <which boundary matters most>

## Safety

These exercises use fake data and a local lab. Do not use real credentials or target any system you do not own or have explicit authorization to assess. See [security lab rules](../../../../docs/overview/security-lab-rules.md).

## Solution access

Full answers with the complete corrected code, tests, reasoning, and limitations belong in [`solutions/`](../../../../solutions/README.md). Do not paste them into the exercise text. A solution must actually solve the task, not only describe the problem.
