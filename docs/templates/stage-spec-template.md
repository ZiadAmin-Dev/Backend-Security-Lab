# Stage Specification Template

Use this structure for every `learning-path/<stage>/README.md`. A stage README is a learning specification for a future AI agent, not a list of topic names and not a full lesson. Keep it focused and concrete.

Stage documentation has two layers (see `docs/overview/authoring-toolkit.md`): this README is the map and shared theory — including why a vulnerable and a secure version both exist — and `topics/NN-topic.md` holds the detailed explanation for each subtopic. Keep this file bounded (roughly 150–250 lines); put depth in the topic notes. Every topic note follows the five-part Topic Explanation Guidelines in `AGENTS.md`: The Problem, The Concept, Vulnerable Code, Secure Solution, Verification. A beginner must finish it understanding the problem, the concept, the vulnerability and why the fix works.

## 1. Stage Overview

- What the stage teaches and why a backend engineer needs it.
- The real-world systems and security boundaries it relates to.
- What the learner can do after completing it.

## 2. Prerequisites

- Knowledge required before starting.
- Stages that should be completed first, with links.
- Any external concepts that need a short introduction here.
- Do not invent dependencies between stages that are not real.

## 3. Learning Objectives

Write capabilities, not vague intentions. Each objective must be verifiable.

- Weak: "Understand database security."
- Good: "Explain how PostgreSQL roles and privileges affect application security." / "Identify conditions that bypass RLS policies." / "Design a least-privilege database access model."

## 4. Topics and Subtopics

For each topic group, explain:

- what the concept means;
- why it matters;
- the vulnerability or security failure it relates to;
- the technical mechanism involved;
- what an attacker can achieve;
- how to prevent or mitigate it;
- trade-offs and limitations.

Define required depth. Do not write the full lesson here.

## 5. Practical Backend Context

List realistic examples relevant to backend engineering: Node.js/TypeScript, Express or Fastify, PostgreSQL, Redis, message brokers, multi-tenant SaaS, auth services, background workers, modular monoliths, microservices, distributed systems. Examples must teach transferable concepts rather than lock the learner into one framework.

## 6. Practical Labs and Implementation Plan

Define the intended practical work without implementing it:

- vulnerable example;
- attack or exploitation exercise;
- secure implementation;
- tests demonstrating the vulnerability and verifying the fix;
- security configuration;
- architecture or design exercise;
- verification commands or tools.

Group related exercises into meaningful labs. Not every topic needs its own application.

## 7. Testing and Verification

Explain how to verify both that the vulnerability exists and that the mitigation works: unit, integration, authorization, negative, database-level, configuration, manual, and security tooling as relevant. Define what each test must prove. Avoid tests that prove nothing about security.

## 8. Common Mistakes and Misconceptions

List the mistakes developers actually make in this area, with the reason each is wrong. Use examples appropriate to the stage.

## 9. References

A small number of high-value official sources with direct URLs and a one-line explanation of what each supports. Include versions or dates where guidance changes over time.

---

After filling this template, check that the stage README links back to the [learning path](../../learning-path/README.md), the [curriculum](../roadmap/Backend-Security-Lab-Curriculum.md), and the [progress tracker](../progress/progress.md), and that its status matches the progress table.
