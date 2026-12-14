# Backend Security Lab — TypeScript Edition

> **A Practical Curriculum for Secure Backend Engineering and Application Security**
>
> A hands-on learning repository for understanding, implementing, testing, and reviewing backend security concepts using TypeScript and Node.js. Every practical topic should include vulnerable and secure implementations, explanations of the root cause, automated tests, exercises, and trustworthy references.

**Curriculum baseline:** 13 December 2026  
**Primary language:** TypeScript  
**Runtime:** Node.js  
**Primary focus:** Backend Security, Secure Coding, and Web Application Security  
**Learning style:** Guided Learning + Vulnerable/Secure Examples + Security Testing  
**Repository model:** Independent Learning Modules + Reference Library + Case Studies + Solutions

---

## Table of Contents

- [1. Project Identity](#1-project-identity)
- [2. Project Goals](#2-project-goals)
- [3. Scope and Boundaries](#3-scope-and-boundaries)
- [4. Learning Philosophy](#4-learning-philosophy)
- [5. Curriculum Structure](#5-curriculum-structure)
- [6. Complete Learning Roadmap](#6-complete-learning-roadmap)
  - [Stage 00 — Security Orientation and Lab Environment](#stage-00--security-orientation-and-lab-environment)
  - [Stage 01 — Web, HTTP, and Network Security Foundations](#stage-01--web-http-and-network-security-foundations)
  - [Stage 02 — TypeScript and Node.js Security Foundations](#stage-02--typescript-and-nodejs-security-foundations)
  - [Stage 03 — Security Architecture and Threat Modeling](#stage-03--security-architecture-and-threat-modeling)
  - [Stage 04 — Authentication and Identity Security](#stage-04--authentication-and-identity-security)
  - [Stage 05 — Session, Cookie, JWT, and OAuth Security](#stage-05--session-cookie-jwt-and-oauth-security)
  - [Stage 06 — Authorization and Access Control](#stage-06--authorization-and-access-control)
  - [Stage 07 — Input Validation, Data Handling, and Injection](#stage-07--input-validation-data-handling-and-injection)
  - [Stage 08 — Browser-Related Security and Cross-Origin Attacks](#stage-08--browser-related-security-and-cross-origin-attacks)
  - [Stage 09 — REST API Security](#stage-09--rest-api-security)
  - [Stage 10 — Database and Data Security](#stage-10--database-and-data-security)
  - [Stage 11 — File Upload and File Processing Security](#stage-11--file-upload-and-file-processing-security)
  - [Stage 12 — SSRF, Network, and Server-Side Integration Security](#stage-12--ssrf-network-and-server-side-integration-security)
  - [Stage 13 — Business Logic Security and Abuse Prevention](#stage-13--business-logic-security-and-abuse-prevention)
  - [Stage 14 — Error Handling, Reliability, and Availability Security](#stage-14--error-handling-reliability-and-availability-security)
  - [Stage 15 — Configuration, Infrastructure, and Runtime Security](#stage-15--configuration-infrastructure-and-runtime-security)
  - [Stage 16 — Security Logging, Monitoring, and Incident Response](#stage-16--security-logging-monitoring-and-incident-response)
  - [Stage 17 — Software Supply Chain and Dependency Security](#stage-17--software-supply-chain-and-dependency-security)
  - [Stage 18 — Security Testing and Vulnerability Assessment](#stage-18--security-testing-and-vulnerability-assessment)
  - [Stage 19 — Advanced Backend and Distributed Systems Security](#stage-19--advanced-backend-and-distributed-systems-security)
  - [Stage 20 — Final Security Case Studies and Capstone](#stage-20--final-security-case-studies-and-capstone)
- [7. Standard Lesson Structure](#7-standard-lesson-structure)
- [8. Vulnerable vs. Secure Examples](#8-vulnerable-vs-secure-examples)
- [9. Exercises and Solutions](#9-exercises-and-solutions)
- [10. Repository Structure](#10-repository-structure)
- [11. Technical Stack and Tools](#11-technical-stack-and-tools)
- [12. Safe Lab Rules](#12-safe-lab-rules)
- [13. Reference Standards and Learning Sources](#13-reference-standards-and-learning-sources)
- [14. Standards-to-Curriculum Mapping](#14-standards-to-curriculum-mapping)
- [15. Completion Criteria](#15-completion-criteria)
- [16. Case Studies](#16-case-studies)
- [17. Capstone Project](#17-capstone-project)
- [18. Documentation and Maintenance Rules](#18-documentation-and-maintenance-rules)
- [19. Definition of Done](#19-definition-of-done)

---

# 1. Project Identity

## Project Name

**Backend Security Lab — TypeScript Edition**

## Short Description

A practical and structured learning repository for backend developers who want to understand application security, write secure TypeScript code, identify common vulnerabilities, test security controls, and design safer backend systems.

## What This Repository Is Really About

This repository teaches developers how to **build and evaluate secure backend systems**, not how to memorize vulnerability names or copy security snippets without understanding them.

Learners will practice how to:

- Understand the security boundaries of a web application.
- Recognize untrusted input and handle it safely.
- Authenticate users and protect credentials.
- Authorize every protected action and resource access.
- Protect sessions, tokens, APIs, and sensitive data.
- Prevent common implementation vulnerabilities.
- Identify insecure business workflows and abuse cases.
- Design secure integrations and service-to-service communication.
- Test security controls and verify remediations.
- Review dependencies, configuration, deployment, and runtime risks.
- Respond to security failures and maintain security over time.

## Who This Repository Is For

- Backend developers who already know basic programming and want to build security into their work.
- TypeScript and Node.js developers who want to understand the security implications of their implementation choices.
- Students learning practical web application security.
- Developers preparing for secure backend engineering responsibilities.
- Contributors who want to use the repository as a public learning reference.

## What This Repository Is Not

- It is not a TypeScript syntax course.
- It is not an Express-only security tutorial.
- It is not a replacement for professional penetration-testing training.
- It is not a collection of exploit payloads without context.
- It is not one large application where every lesson must fit.
- It is not a compliance certification or a guarantee that an application is secure.
- It is not permission to test systems that the learner does not own or have explicit authorization to assess.

---

# 2. Project Goals

The curriculum has three connected dimensions.

| Dimension | Meaning | Main outcome |
|---|---|---|
| **Secure Coding** | Writing backend code with security requirements in mind. | Safer implementations and fewer preventable vulnerabilities. |
| **Application Security** | Understanding vulnerabilities, their root causes, attack surfaces, and mitigations. | Better security decisions during design and implementation. |
| **Security Testing** | Testing whether controls work and whether vulnerabilities can be reproduced in a controlled lab. | Evidence-based remediation and security regression tests. |

The long-term goal is to develop engineers who can **design, implement, test, review, and maintain secure backend systems**.

## Language and Framework Independence

- TypeScript is the primary language for worked examples.
- Node.js is the primary runtime for backend examples.
- Express and/or Fastify may be used as HTTP frameworks where useful.
- PostgreSQL is the primary relational database for database examples.
- Security concepts must be explained independently of a specific framework whenever possible.
- Framework-specific behavior should be clearly labeled as framework-specific.
- The learner should be able to transfer the core concepts to ASP.NET Core, Spring Boot, or another backend stack.

TypeScript is a teaching and implementation choice. The security model, trust boundaries, authorization rules, and safe design decisions are more important than framework syntax.

---

# 3. Scope and Boundaries

The repository focuses on **web application and backend security**. It includes the web, network, infrastructure, and operational concepts needed to understand backend risk, but it does not attempt to become a complete curriculum for every cybersecurity specialty.

## In Scope

- Web and HTTP security foundations.
- TypeScript and Node.js security pitfalls.
- Threat modeling and secure design.
- Authentication, identity, sessions, cookies, JWT, and OAuth/OIDC.
- Authorization models and access control.
- Input validation, injection, and data handling.
- Browser security concepts that affect backend applications.
- REST API and other API styles.
- Database, file, and data protection.
- SSRF and outbound integration security.
- Business logic abuse, race conditions, and resource exhaustion.
- Runtime, configuration, deployment, and infrastructure security.
- Security logging, monitoring, and incident response.
- Dependency and software supply chain security.
- Security testing and vulnerability assessment in authorized environments.
- Microservices and distributed backend security.

## Out of Scope or Supplemental

The following may appear as optional links or advanced context, but they are not the core learning path:

- Wireless security and radio-frequency attacks.
- Physical security and social engineering operations.
- Malware development.
- Exploit development against operating systems or browsers.
- Advanced reverse engineering.
- Red-team operations against real organizations.
- Cloud-provider certification tracks.
- Deep cryptographic algorithm design.

Cryptography is taught from the application developer's perspective: what properties a primitive provides, how to use trusted libraries, how to manage keys, and what mistakes to avoid. The repository will not encourage learners to invent their own cryptographic algorithms.

---

# 4. Learning Philosophy

## Guided Mode

Every topic should follow a consistent process. The mentor or lesson author explains the problem before presenting a complete implementation.

1. **Problem and motivation** — Introduce a realistic requirement, failure, or security concern.
2. **Concept and fundamentals** — Explain the concept, vocabulary, security properties, and limits.
3. **Root cause** — Explain why the vulnerability or design weakness occurs.
4. **Small TypeScript example** — Show the smallest code example that makes the idea clear.
5. **Vulnerable implementation** — Demonstrate an intentionally weak implementation in a controlled example.
6. **Secure implementation** — Show a safer implementation and explain every important change.
7. **Alternatives and trade-offs** — Compare approaches and explain their costs and limits.
8. **Guided implementation** — Build a slightly larger example in small steps.
9. **Security tests** — Prove observable security behavior and test relevant negative cases.
10. **Design and code review** — Review trust boundaries, responsibilities, dependencies, and failure modes.
11. **Exercises and recall** — Ask the learner to identify, fix, test, and explain the issue.
12. **References and notes** — Link to official guidance and record important decisions.

## Teaching Principles

- Explain before implementing.
- Prefer simple English and standard technical terminology.
- Start from the security problem, not from a tool or library.
- Use small, focused examples.
- Use different domains for different topics.
- Include both vulnerable and secure versions whenever a meaningful code comparison exists.
- Explain why the fix works, not only what code to copy.
- Show common incomplete fixes and false assumptions.
- Add tests that prove relevant behavior.
- Make limitations explicit; no single control guarantees complete security.
- Avoid overengineering and unnecessary dependencies.
- Keep lessons searchable, reviewable, and easy to update.

## Independent Example Domains

Examples should use the domain that makes the security concept easiest to understand.

Examples:

- SQL Injection: user search and database queries.
- Password Security: account registration and login.
- BOLA: order ownership in a multi-tenant API.
- SSRF: URL preview or image-fetching service.
- File Upload: document or image upload service.
- Race Conditions: booking or inventory reservation.
- Webhook Security: payment provider callback.
- Supply Chain Security: a Node.js application with third-party dependencies.

Do not force unrelated lessons into one food-delivery or e-commerce application.

---

# 5. Curriculum Structure

The curriculum has four broad levels and 21 stages (Stage 00 through Stage 20).

| Level | Stages | Focus | Outcome |
|---|---:|---|---|
| **Level 1 — Foundations** | 00–03 | Security concepts, web/network foundations, TypeScript/Node.js risks, and threat modeling. | Understand the security environment and think about risk before coding. |
| **Level 2 — Core Backend Security** | 04–10 | Identity, authentication, sessions, authorization, injection, browser security, APIs, and databases. | Build the core security controls of a backend application. |
| **Level 3 — Advanced Application Security** | 11–17 | Files, SSRF, business logic, availability, infrastructure, monitoring, and software supply chain. | Secure real workflows, integrations, runtime, and delivery process. |
| **Level 4 — Verification and System Security** | 18–20 | Security testing, distributed systems, case studies, and capstone. | Assess and improve a complete backend system using evidence. |

Study stages in order unless a lesson explicitly marks a prerequisite as optional. The curriculum is broad, but the learner should not move forward only because they have read the material.

---

# 6. Complete Learning Roadmap

## Stage 00 — Security Orientation and Lab Environment

**Goal:** Understand the purpose of application security, learn the basic vocabulary, and create a safe environment for hands-on work.

### Topics

#### Security Foundations

- What is Cybersecurity?
- What is Information Security?
- What is Application Security?
- Backend Security vs. Network Security.
- Secure Software Development.
- Vulnerability vs. Threat vs. Exploit vs. Risk.
- Asset, Attack Surface, Attack Vector, and Impact.
- Threat Actors and Security Objectives.
- Confidentiality, Integrity, and Availability (CIA Triad).
- Authentication, Authorization, and Accountability.

#### Core Security Principles

- Least Privilege.
- Defense in Depth.
- Secure by Design.
- Secure by Default.
- Fail Securely.
- Separation of Duties.
- Minimize Attack Surface.
- Complete Mediation.
- Economy of Mechanism.
- Reduce Implicit Trust.

#### Learning and Ethical Boundaries

- Ethical Security Testing.
- Authorization and Scope.
- Responsible Disclosure.
- Safe Vulnerability Demonstration.
- Lab Isolation.
- Evidence Collection.
- Difference Between a Training Lab and a Real Target.

#### Lab Setup

- Node.js and npm.
- TypeScript.
- Git and GitHub.
- A local HTTP testing client.
- A local database when needed.
- Environment files and dummy secrets.
- Optional Burp Suite Community or OWASP ZAP for local interception.
- Test data and disposable local accounts.

### Practical Work

Create a local lab environment that can run intentionally vulnerable and secure examples. The vulnerable examples must not be deployed publicly or connected to real accounts, production systems, or sensitive data.

### Completion Outcome

The learner can explain the core security vocabulary, define an authorized testing scope, and run the repository's examples locally and safely.

---

## Stage 01 — Web, HTTP, and Network Security Foundations

**Goal:** Understand the environment in which backend applications communicate and the browser/server security model.

### Networking Basics

- TCP/IP Model.
- UDP and TCP.
- IP Addresses and Subnets.
- Public and Private IP Addresses.
- Ports and Network Services.
- DNS Resolution.
- DNS Records and Caching.
- Routing Basics.
- Firewalls.
- NAT.
- Reverse Proxies.
- Forward Proxies.
- Network Segmentation.
- Inbound vs. Outbound Connections.

### HTTP Fundamentals

- HTTP Request and Response.
- HTTP Methods and Semantics.
- Status Codes.
- Request and Response Headers.
- Query Parameters.
- Path Parameters.
- Request Bodies.
- Content-Type and Accept.
- Character Encoding.
- Cookies.
- Host and Origin.
- Content-Length and Transfer Encoding.
- Persistent Connections.
- HTTP/1.1 vs. HTTP/2 vs. HTTP/3.
- Idempotent and Safe HTTP Methods.
- Caching and Cache-Control.

### Transport Security

- What TLS Provides.
- Encryption in Transit.
- Certificates and Certificate Authorities.
- Certificate Chain Validation.
- Hostname Validation.
- HTTPS.
- TLS Versions and Secure Configuration.
- HSTS.
- Common TLS Misconfigurations.

### Browser Security Model

- Same-Origin Policy.
- Origin: Scheme, Host, and Port.
- Site vs. Origin.
- CORS.
- Preflight Requests.
- Credentialed Cross-Origin Requests.
- Browser Cookie Behavior.
- Browser Trust Boundaries.
- Browser Storage and Security Considerations.

### Practical Work

Inspect local HTTP requests and responses. Explain which security decisions are made by the browser, which are made by the server, and why CORS is not an authentication or authorization system.

### Completion Outcome

The learner can trace a browser-to-backend request, explain where TLS and browser policies apply, and distinguish browser restrictions from server-side access control.

---

## Stage 02 — TypeScript and Node.js Security Foundations

**Goal:** Understand how JavaScript runtime behavior and TypeScript's compile-time type system affect application security.

### TypeScript Security

- Type Safety vs. Runtime Validation.
- Compile-Time Types vs. Runtime Values.
- `any` vs. `unknown`.
- Type Assertions (`as`).
- Non-Null Assertions (`!`).
- Strict Mode.
- `noUncheckedIndexedAccess`.
- Runtime Schema Validation.
- Trust Boundaries.
- Parsing and Validation of External Data.
- Serialization and Deserialization.
- Validated Types Derived from Schemas.
- Unsafe Type Casting.

### JavaScript Security Pitfalls

- Prototype and Prototype Chain.
- Prototype Pollution.
- Unsafe Object Merging.
- `__proto__`, `constructor`, and `prototype`.
- Dynamic Code Execution.
- `eval()` and `new Function()`.
- Unsafe Dynamic Dispatch.
- Regular Expression Denial of Service (ReDoS).
- Unsafe Property Access.
- Object Inheritance Assumptions.
- Monkey Patching and Mutable Global State.
- Unsafe Deserialization Patterns.

### Node.js Runtime Security

- Process Permissions.
- Environment Variables.
- Child Processes.
- Safe vs. Unsafe Process Execution.
- File System Access.
- Path Handling.
- Event Loop Blocking.
- CPU and Memory Consumption.
- Unhandled Promise Rejections.
- Error Handling.
- Resource Lifecycle.
- Node.js Permission Model.
- Runtime Isolation.
- Native Addons and Their Risk.

### Example: TypeScript Is Not Runtime Validation

**Vulnerable example:**

```ts
interface CreateUserInput {
  email: string;
  role: "user" | "admin";
}

const input = req.body as CreateUserInput;
```

The assertion tells the compiler how the developer wants to treat the value. It does not prove that a network request contains valid data. An untrusted caller can still send unexpected fields or values.

**Safer direction:**

```ts
import { z } from "zod";

const createUserSchema = z.object({
  email: z.string().email(),
  role: z.literal("user").default("user"),
}).strict();

const input = createUserSchema.parse(req.body);
```

The schema validates the runtime value. The exact schema should reflect the endpoint's business requirements; clients must not be allowed to assign privileged fields such as `admin` during ordinary registration.

### Practical Work

Build a small request-validation boundary. Compare unsafe casts with runtime validation and write tests for malformed, missing, unexpected, and maliciously shaped values.

### Completion Outcome

The learner can explain why TypeScript types do not validate network input and can identify dangerous JavaScript and Node.js runtime behaviors.

---

## Stage 03 — Security Architecture and Threat Modeling

**Goal:** Learn to identify security risks before implementing a feature.

### Secure Design Foundations

- Secure Software Development Lifecycle (SSDLC).
- Security Requirements.
- Functional vs. Security Requirements.
- Security Design Principles.
- Trust Boundaries.
- Data Classification.
- Data Flow Diagrams (DFDs).
- Attack Surface Analysis.
- Assets and Security Objectives.
- Abuse Cases and Misuse Cases.

### Threat Modeling

- What Is Threat Modeling?
- When to Threat Model.
- STRIDE.
- Attack Trees.
- Threat Actors.
- Entry Points and Trust Boundaries.
- Data Flow Analysis.
- Risk Assessment.
- Likelihood and Impact.
- Security Assumptions.
- Mitigation Selection.
- Residual Risk.
- Security Design Review.
- Security Acceptance Criteria.

### Practical Work

Threat-model a small SaaS backend containing customers, orders, and administrators. Identify sensitive assets, trust boundaries, entry points, likely abuse cases, and mitigations. Include the case where one customer attempts to access another customer's order and the case where an administrator credential is compromised.

### Completion Outcome

The learner can produce a simple threat model and translate threats into security requirements and testable acceptance criteria.

---

## Stage 04 — Authentication and Identity Security

**Goal:** Understand how a backend establishes and verifies a user's identity.

### Authentication Fundamentals

- Authentication vs. Authorization.
- Identity and Credentials.
- Account Lifecycle.
- Authentication Factors.
- Something You Know, Have, and Are.
- Multi-Factor Authentication (MFA).
- Password-Based Authentication.
- Passwordless Authentication.
- Session-Based Authentication.
- Token-Based Authentication.
- Authentication Assurance.

### Password Security

- Plain-Text Password Storage.
- Hashing vs. Encryption.
- Salting.
- Peppering.
- Password Hashing vs. General-Purpose Hashing.
- Argon2id.
- bcrypt.
- PBKDF2.
- Parameter Selection and Work Factors.
- Password Policy.
- Password Reuse.
- Credential Stuffing.
- Secure Password Reset.

### Authentication Vulnerabilities

- Weak Password Storage.
- Brute Force.
- Credential Stuffing.
- Password Spraying.
- Username Enumeration.
- Weak Account Recovery.
- Weak Password Reset Tokens.
- Account Takeover.
- Authentication Bypass.
- MFA Fatigue and Bypass Concepts.
- Weak Verification Flows.

### Secure Implementation

- Registration.
- Login.
- Logout.
- Email Verification.
- Password Reset.
- Account Recovery.
- MFA Enrollment and Verification.
- Rate Limiting Authentication Endpoints.
- Suspicious Login Detection.
- Secure Credential Lifecycle.

### Practical Work

Build a local authentication module. Demonstrate weak password storage in an isolated example, replace it with a trusted password-hashing library, and write tests for registration, login, reset, and abuse limits.

### Completion Outcome

The learner can implement a basic authentication lifecycle and explain the risks associated with credentials, password storage, recovery, and repeated login attempts.

---

## Stage 05 — Session, Cookie, JWT, and OAuth Security

**Goal:** Understand common ways applications maintain authenticated state and delegate identity or authorization.

### Session Security

- Session Lifecycle.
- Session Identifiers.
- Session Fixation.
- Session Hijacking.
- Session Expiration.
- Idle and Absolute Timeout.
- Session Rotation.
- Session Revocation.
- Concurrent Sessions.
- Logout Semantics.
- Server-Side Session Storage.

### Cookie Security

- `Secure`.
- `HttpOnly`.
- `SameSite`.
- Cookie Domain and Path.
- Cookie Scope.
- Session Cookies vs. Persistent Cookies.
- Cookie Prefixes.
- Cookie Size and Content.
- Cross-Site Cookie Considerations.

### JWT Security

- JWT Structure.
- Header, Payload, and Signature.
- Base64URL Encoding.
- Encoding vs. Encryption.
- Signing Algorithms.
- Algorithm Selection and Allowlisting.
- Signature Verification.
- Issuer Validation.
- Audience Validation.
- Expiration and Not-Before Claims.
- Key Management.
- Key Rotation.
- Access Tokens vs. Refresh Tokens.
- Refresh Token Rotation.
- Token Revocation.
- Token Theft and Leakage.
- Token Storage Decisions.
- Token Replay.
- Common JWT Misconfigurations.

### OAuth 2.0 and OpenID Connect

- OAuth 2.0 Purpose and Roles.
- Resource Owner.
- Client.
- Authorization Server.
- Resource Server.
- Authorization Code Flow.
- PKCE.
- Client Credentials Flow.
- Access Tokens.
- Refresh Tokens.
- Scopes.
- Redirect URI Validation.
- State and Nonce.
- OpenID Connect.
- ID Tokens.
- Third-Party Login.
- OAuth Misconfiguration.
- Consent and Scope Minimization.

### API Keys

- API Key Generation.
- Key Entropy.
- Secure API Key Storage.
- API Key Hashing.
- Scopes and Permissions.
- Key Rotation.
- Revocation.
- Usage Limits.
- Service-to-Service Credentials.
- Key Exposure in URLs, Logs, and Repositories.

### Practical Work

Build and compare a server-side session flow and a signed-token flow. Document the lifecycle, storage, revocation, expiration, and browser implications of each. Add an OAuth/OIDC flow diagram and a secure integration checklist.

### Completion Outcome

The learner can choose an appropriate authentication state mechanism, validate tokens correctly, and explain the separate purposes of OAuth 2.0, OpenID Connect, and JWT.

---

## Stage 06 — Authorization and Access Control

**Goal:** Ensure authenticated users can access only the resources, actions, and data fields they are permitted to use.

### Authorization Models

- Access Control Fundamentals.
- Role-Based Access Control (RBAC).
- Attribute-Based Access Control (ABAC).
- Relationship-Based Access Control (ReBAC).
- Access Control Lists (ACLs).
- Policy-Based Access Control.
- Least Privilege.
- Deny by Default.
- Separation of Duties.
- Permission Inheritance and Its Risks.

### Authorization Vulnerabilities

- Broken Access Control.
- Insecure Direct Object References (IDOR).
- Broken Object Level Authorization (BOLA).
- Broken Function Level Authorization (BFLA).
- Broken Object Property Level Authorization (BOPLA).
- Horizontal Privilege Escalation.
- Vertical Privilege Escalation.
- Missing Ownership Validation.
- Mass Assignment.
- Excessive Data Exposure.
- Inconsistent Authorization Checks.

### Multi-Tenant Authorization

- Tenant Isolation.
- Tenant Context.
- Cross-Tenant Data Leakage.
- Tenant-Aware Database Queries.
- Tenant-Level Roles and Permissions.
- Tenant Boundary Enforcement.
- Background Job Tenant Context.
- Cache Key Tenant Separation.

### Secure Implementation

- Resource Ownership Checks.
- Function-Level Authorization.
- Object-Level Authorization.
- Field-Level Authorization.
- Policy Enforcement.
- Middleware vs. Domain-Level Checks.
- Authorization Services.
- Secure Query Scoping.
- Authorization Testing.
- Consistent Denial Behavior.

### Practical Work

Create an orders API where users can view their own orders and administrators can perform separately authorized actions. Demonstrate IDOR/BOLA in the weak version and enforce ownership and role policies in the secure version.

### Completion Outcome

The learner can distinguish authentication from authorization and can enforce access rules at the appropriate action, object, tenant, and property levels.

---

## Stage 07 — Input Validation, Data Handling, and Injection

**Goal:** Safely process untrusted input and prevent attackers from changing the meaning of commands, queries, templates, or data operations.

### Input Handling

- Untrusted Input.
- Input Validation.
- Allowlist vs. Blocklist.
- Type Validation.
- Schema Validation.
- Normalization.
- Sanitization vs. Validation.
- Request Size Limits.
- DTO Validation.
- Mass Assignment Prevention.
- Strict Object Schemas.
- Safe Parsing.
- Validation at Trust Boundaries.

### Injection Vulnerabilities

- SQL Injection.
- NoSQL Injection.
- Command Injection.
- OS Command Injection.
- LDAP Injection.
- Server-Side Template Injection (SSTI).
- Cross-Site Scripting (XSS) Sources and Sinks.
- HTTP Header Injection.
- Log Injection.
- XML External Entity (XXE).
- XPath Injection.
- Expression Language Injection.

### Database Injection Prevention

- Parameterized Queries.
- Prepared Statements.
- Query Builder Security.
- ORM Security.
- Dynamic SQL Risks.
- Safe Filtering and Sorting.
- Dynamic Identifier Allowlisting.
- Database Parameter Semantics.
- Least-Privilege Database Accounts.

### Secure Implementation

- Runtime Schema Validation with Zod.
- Safe Query Construction.
- Allowlisted Fields.
- Safe Process APIs.
- Safe Template Handling.
- Context-Aware Output Encoding.
- Safe Logging.
- Input Size and Complexity Limits.

### Practical Work

For selected injection types, build a small vulnerable implementation, show the root cause, replace it with a safe implementation, and add regression tests. Explain why parameterized values do not automatically make dynamic SQL identifiers safe.

### Completion Outcome

The learner can identify untrusted input, select the correct validation or encoding strategy, and distinguish data from executable instructions.

---

## Stage 08 — Browser-Related Security and Cross-Origin Attacks

**Goal:** Understand browser security controls and attacks that involve browser behavior, cookies, or cross-origin requests.

### Topics

- Cross-Site Scripting (XSS).
- Stored XSS.
- Reflected XSS.
- DOM-Based XSS Concepts.
- Contextual Output Encoding.
- HTML Sanitization.
- Dangerous HTML Sinks.
- Cross-Site Request Forgery (CSRF).
- CSRF Tokens.
- SameSite Cookie Protection.
- Origin and Referer Validation.
- CORS Misconfiguration.
- Credentialed CORS.
- Clickjacking.
- Content Security Policy (CSP).
- Security Headers.
- MIME Sniffing.
- Content-Type Handling.
- Open Redirects.
- Browser Storage Risks.

### Important Distinctions

- CORS is a browser-enforced cross-origin policy; it is not an API authorization mechanism.
- CSRF is primarily relevant when browsers automatically attach credentials to requests.
- XSS prevention depends on output context and safe rendering, not on a generic input blacklist.
- Security headers are defense-in-depth controls and do not replace correct server-side authorization.

### Practical Work

Use a local browser-based demonstration to inspect CORS, cookies, CSRF protections, and security headers. Keep browser and API responsibilities distinct in the explanation.

### Completion Outcome

The learner can explain how browser security interacts with a backend and choose appropriate controls without relying on CORS as a substitute for server-side security.

---

## Stage 09 — REST API Security

**Goal:** Protect API endpoints, resources, operations, and data exposed to clients or other services.

### API Foundations

- API Security Fundamentals.
- API Attack Surface.
- Endpoint Discovery and Inventory.
- Public vs. Private APIs.
- Internal APIs.
- API Versioning.
- HTTP Method Security.
- Request and Response Validation.
- API Authentication.
- API Authorization.
- API Error Responses.
- Sensitive Data Exposure.
- Pagination and Query Limits.
- API Rate Limiting.
- API Documentation Security.
- OpenAPI Security Documentation.
- Deprecation and Retirement.

### API Security Design

- Resource-Level Authorization.
- Object-Level Authorization.
- Property-Level Authorization.
- Function-Level Authorization.
- Safe Filtering and Sorting.
- Request Body Allowlisting.
- Response Field Selection.
- API Gateway Responsibilities.
- Service-Level Enforcement.
- API Inventory Management.
- Third-Party API Consumption.

### Advanced API Types

- GraphQL Security.
- WebSocket Security.
- gRPC Security.
- Webhook Security.
- API Gateway Security.
- Service-to-Service Authentication.

### Resource Abuse

- Unrestricted Resource Consumption.
- Pagination Abuse.
- Expensive Query Abuse.
- GraphQL Depth and Complexity Limits.
- Upload and Download Quotas.
- Rate Limiting Strategies.
- Cost-Based Limits.

### Practical Work

Build a small REST API with secure authentication, object-level authorization, request and response validation, rate limiting, bounded pagination, and consistent error responses. Add an API inventory and a security test checklist.

### Completion Outcome

The learner can assess API-specific risks and design endpoints that enforce authentication, authorization, validation, and resource limits.

---

## Stage 10 — Database and Data Security

**Goal:** Protect stored information, database access, and data movement through an application.

### Data Protection Foundations

- Data Classification.
- Sensitive Data.
- Personally Identifiable Information (PII).
- Data Minimization.
- Data Retention.
- Data at Rest.
- Data in Transit.
- Encryption vs. Hashing.
- Symmetric Encryption.
- Asymmetric Encryption.
- Key Management.
- Secret Management.

### Database Security

- Database Credentials.
- Database Least Privilege.
- Connection Security.
- Network Isolation.
- Database Roles and Grants.
- SQL Injection Prevention.
- Secure Migrations.
- Query Logging Risks.
- Database Auditing.
- Row-Level Security Concepts.
- Tenant Isolation at the Data Layer.
- Transaction Boundaries.
- Isolation Levels and Security Implications.

### Data Lifecycle

- Data Collection Minimization.
- Secure Data Transfer.
- Data Encryption.
- Backup Encryption.
- Backup Access Control.
- Data Retention Policies.
- Secure Data Deletion.
- Data Export Controls.
- Data Masking and Test Data.
- Auditability.

### Practical Work

Use PostgreSQL examples to demonstrate database least privilege, safe query patterns, tenant-aware access, encryption-related design decisions, and secure backups. Avoid storing real personal information in the lab.

### Completion Outcome

The learner can identify sensitive data, reduce unnecessary collection, protect data at rest and in transit, and constrain database access.

---

## Stage 11 — File Upload and File Processing Security

**Goal:** Safely accept, store, inspect, transform, and serve user-provided files.

### Topics

- Unrestricted File Upload.
- File Extension Validation.
- MIME Type Validation.
- Magic Bytes and Content Inspection.
- File Size Limits.
- Filename Security.
- Randomized Storage Names.
- Path Traversal.
- Directory Traversal.
- Unsafe File Storage.
- Public vs. Private File Storage.
- Temporary File Security.
- Archive Extraction Security.
- Zip Bombs and Decompression Limits.
- Malicious File Processing.
- Image Processing Security.
- PDF Processing Security.
- Antivirus and Malware Scanning.
- Object Storage Security.
- Presigned URLs.
- Download Authorization.
- Content-Disposition and Content-Type.

### Practical Work

Build a local file upload service. Compare trusting the client filename and Content-Type with a safer design using random storage names, size limits, content checks, safe storage boundaries, and authorization on download.

### Completion Outcome

The learner can design a file workflow that does not trust client-supplied names, paths, extensions, or MIME types.

---

## Stage 12 — SSRF, Network, and Server-Side Integration Security

**Goal:** Secure backend systems that make outbound requests or interact with internal and third-party services.

### Network-Related Vulnerabilities

- Server-Side Request Forgery (SSRF).
- URL Parsing and Validation.
- Hostname Validation.
- Private IP Ranges.
- Loopback Addresses.
- Link-Local Addresses.
- Internal Network Access.
- DNS Resolution and Rebinding.
- Redirect Validation.
- Destination IP Validation.
- Outbound HTTP Security.
- Request Timeouts.
- TLS Certificate Validation.
- Proxy Configuration.
- Host Header Attacks.
- HTTP Request Smuggling Concepts.
- XXE and External Resource Loading.
- Unsafe Remote Resource Fetching.

### Integration Security

- Third-Party APIs.
- Payment Gateways.
- External Webhooks.
- Internal Services.
- Cloud Metadata Protection.
- Service-to-Service Communication.
- Egress Filtering.
- Allowlisted Destinations.
- Request and Response Size Limits.
- Safe Redirect Handling.
- Timeout and Retry Policies.

### Practical Work

Build a local URL preview service. Analyze why checking only the URL string is insufficient. Design the control flow to validate schemes and destinations, resolve and check addresses, handle redirects safely, apply egress restrictions where possible, and enforce time and size limits.

### Completion Outcome

The learner can recognize server-side request risks and design outbound integrations with explicit destination and resource controls.

---

## Stage 13 — Business Logic Security and Abuse Prevention

**Goal:** Identify attacks that exploit valid application features, workflows, and assumptions rather than a single technical parser or library flaw.

### Business Logic Vulnerabilities

- Business Logic Vulnerabilities.
- Workflow Bypass.
- State Transition Validation.
- Trusting Client-Supplied Prices.
- Price Manipulation.
- Quantity Manipulation.
- Coupon and Promotion Abuse.
- Payment Flow Abuse.
- Inventory Abuse.
- Reservation and Booking Abuse.
- Account and Referral Abuse.
- Replay Attacks.
- Duplicate Operations.
- Idempotency.

### Concurrency and Consistency

- Race Conditions.
- Time-of-Check to Time-of-Use (TOCTOU).
- Concurrent Requests.
- Double Spending Concepts.
- Inventory Overselling.
- Transaction Integrity.
- Locking and Concurrency Control.
- Atomic State Transitions.
- Distributed Idempotency.
- Exactly-Once Claims and Practical Limits.

### Abuse and Availability Controls

- Resource Exhaustion.
- Denial of Service (DoS) Concepts.
- Distributed Denial of Service (DDoS) Concepts.
- Rate Limiting.
- Quotas and Usage Limits.
- Per-User and Per-Tenant Limits.
- Fraud Signals.
- Abuse Monitoring.

### Practical Work

Use booking, ordering, and payment examples. Demonstrate how two valid requests can violate a business invariant when the application performs a check and update non-atomically. Implement transactional or atomic protections and test concurrent behavior.

### Completion Outcome

The learner can reason about business invariants, workflow abuse, replay, idempotency, and concurrent state changes.

---

## Stage 14 — Error Handling, Reliability, and Availability Security

**Goal:** Prevent failures from leaking sensitive information or allowing attackers to exhaust system resources.

### Error Handling

- Secure Error Handling.
- Information Disclosure.
- Stack Trace Exposure.
- Exception Handling.
- Domain vs. Application vs. Infrastructure Errors.
- Error Translation at Boundaries.
- Generic External Error Messages.
- Detailed Internal Diagnostics.
- Fail-Safe Defaults.
- Fail-Open vs. Fail-Closed.
- Resource Cleanup.

### Availability and Resource Protection

- Request Timeouts.
- Database Timeouts.
- Connection Pool Exhaustion.
- Memory Exhaustion.
- CPU Exhaustion.
- Event Loop Blocking.
- ReDoS.
- Request Size Limits.
- Concurrent Request Limits.
- Retry Storms.
- Exponential Backoff and Jitter.
- Circuit Breakers.
- Backpressure.
- Graceful Degradation.
- Dependency Failure Isolation.

### Practical Work

Create examples of unsafe error responses and unbounded work. Replace them with safe error mapping, timeouts, bounded resource use, and tests for expected failures.

### Completion Outcome

The learner can design safe error boundaries and recognize availability risks caused by ordinary application code.

---

## Stage 15 — Configuration, Infrastructure, and Runtime Security

**Goal:** Secure the environment in which backend applications run and reduce the impact of configuration mistakes or runtime compromise.

### Application Configuration

- Secure Configuration.
- Environment Variables.
- Secret Management.
- Development vs. Production Configuration.
- Debug Mode.
- Default Credentials.
- Configuration Validation.
- Configuration Drift.
- Secret Rotation.

### Server and Runtime Hardening

- Security Headers.
- TLS Configuration.
- Reverse Proxy Security.
- Trusted Proxy Settings.
- Host Validation.
- Linux Permissions.
- Non-Root Processes.
- Process Isolation.
- Node.js Permission Model.
- File System Permissions.
- Network Egress Controls.
- Firewall Rules.
- Network Segmentation.

### Containers and Cloud

- Docker Security.
- Container Images.
- Minimal Base Images.
- Container User and Capabilities.
- Read-Only Filesystems.
- Container Secrets.
- Container Networking.
- Cloud IAM.
- Workload Identity.
- Cloud Secret Managers.
- Object Storage Permissions.
- Database Network Isolation.
- Infrastructure as Code Security.
- Kubernetes Security Basics.
- Runtime Security Monitoring.

### Practical Work

Create a deployment checklist for a simple Node.js service. Compare development and production configuration, remove default credentials, run with least privilege, and document trusted proxy and network assumptions.

### Completion Outcome

The learner can identify deployment and runtime misconfigurations and apply basic hardening controls.

---

## Stage 16 — Security Logging, Monitoring, and Incident Response

**Goal:** Make security-relevant events observable without leaking secrets or sensitive personal data.

### Security Logging

- Application Security Logging.
- Authentication Events.
- Authorization Failures.
- Access Logs.
- Audit Logs.
- Structured Logging.
- Correlation IDs.
- Log Integrity.
- Log Injection.
- Sensitive Data Redaction.
- PII and Secret Exposure Prevention.
- Retention and Access Control.
- Time Synchronization.

### Monitoring and Detection

- Security Metrics.
- Suspicious Activity Detection.
- Brute Force Detection.
- Abnormal API Usage.
- Rate Limit Monitoring.
- Anomaly Detection Concepts.
- Alerting.
- Security Dashboards.
- Alert Fatigue.
- False Positives and False Negatives.

### Incident Response

- Security Incident Lifecycle.
- Vulnerability Reporting.
- Incident Triage.
- Credential Rotation.
- Secret Revocation.
- Containment.
- Recovery.
- Evidence Preservation.
- Post-Incident Review.
- Root Cause Analysis.
- Security Patch Management.
- Lessons Learned.

### Practical Work

Implement structured security events for login attempts, denied access, and sensitive administrative actions. Prove that passwords, access tokens, refresh tokens, and other secrets are not written to logs.

### Completion Outcome

The learner can design useful audit events, avoid sensitive log exposure, and describe a basic incident response process.

---

## Stage 17 — Software Supply Chain and Dependency Security

**Goal:** Reduce the risk introduced by third-party packages, build systems, source control, and deployment pipelines.

### Dependency Security

- npm Dependency Security.
- Direct vs. Transitive Dependencies.
- Lockfiles.
- Dependency Pinning.
- Typosquatting.
- Dependency Confusion.
- Malicious Packages.
- Compromised Maintainers.
- Vulnerable Dependencies.
- Package Lifecycle Scripts.
- Dependency Review.
- Software Composition Analysis (SCA).
- CVE and CWE.
- CVSS.
- Vulnerability Advisories.

### Software Integrity

- Software Bill of Materials (SBOM).
- Package Provenance.
- Build Integrity.
- Artifact Integrity.
- Release Signing Concepts.
- Reproducible Builds Concepts.
- Source Repository Protection.
- Branch Protection.
- Secrets Scanning.

### CI/CD Security

- CI/CD Security Principles.
- GitHub Actions Security.
- Least Privilege in CI.
- Untrusted Pull Request Workflows.
- Secret Exposure in Logs.
- Build and Deploy Separation.
- Protected Environments.
- Dependency Review in Pull Requests.
- Automated Security Checks.

### Practical Work

Use a TypeScript project to inspect dependency changes, lockfile behavior, package scripts, vulnerability reports, and secret scanning. Add selected checks to CI and document their limitations.

### Completion Outcome

The learner can identify common supply-chain risks and apply basic controls to package management, source control, and CI/CD.

---

## Stage 18 — Security Testing and Vulnerability Assessment

**Goal:** Learn a repeatable and authorized process for identifying weaknesses and verifying fixes.

### Security Testing Fundamentals

- Security Testing Methodology.
- Vulnerability Assessment.
- Penetration Testing Fundamentals.
- Scope Definition.
- Rules of Engagement.
- Test Planning.
- Evidence Collection.
- Vulnerability Reporting.
- Risk and Severity Assessment.
- Remediation Verification.
- Retesting.

### Testing Types

- Static Application Security Testing (SAST).
- Dynamic Application Security Testing (DAST).
- Software Composition Analysis (SCA).
- Interactive Application Security Testing (IAST) Concepts.
- Manual Code Review.
- API Security Testing.
- Configuration Testing.
- Fuzz Testing.
- Property-Based Testing.
- Negative Testing.
- Integration Security Testing.
- Security Regression Testing.

### Tools to Learn

- Burp Suite Community Edition.
- OWASP ZAP.
- Postman.
- `curl`.
- Semgrep.
- CodeQL.
- Gitleaks.
- `npm audit`.
- OSV-Scanner.

### Practical Testing Areas

- Authentication Testing.
- Authorization Testing.
- Session Testing.
- Input Validation Testing.
- SQL Injection Testing.
- SSRF Testing.
- File Upload Testing.
- Rate Limiting Testing.
- Business Logic Testing.
- Concurrency Testing.
- Configuration Testing.
- Security Regression Testing.

### Reporting

A security finding should include:

- A clear title.
- Affected component and location.
- Preconditions and scope.
- Impact and risk explanation.
- Safe reproduction steps in the authorized lab.
- Evidence.
- Root cause.
- Recommended remediation.
- Verification steps.
- References, where applicable.

### Practical Work

Assess one local vulnerable application. Record the findings, prioritize them, implement fixes, and rerun the same tests to verify the remediation.

### Completion Outcome

The learner can perform a scoped security review of a local application and produce actionable findings with evidence and retest results.

---

## Stage 19 — Advanced Backend and Distributed Systems Security

**Goal:** Understand how security controls behave across multiple services, message brokers, caches, and data boundaries.

### Microservices Security Architecture

- Microservices Security Architecture.
- Service Identity.
- Mutual TLS (mTLS).
- Service-to-Service Authentication.
- Service-to-Service Authorization.
- Internal Network Trust.
- Zero Trust Concepts.
- API Gateway vs. Service-Level Security.
- Distributed Authentication.
- Distributed Authorization.
- Workload Identity.
- Secret Rotation Across Services.

### Event-Driven Security

- Event-Driven Architecture Security.
- Message Broker Security.
- Queue Authentication and Authorization.
- Message Validation.
- Message Integrity.
- Message Replay.
- Duplicate Message Handling.
- Dead-Letter Queue Security.
- Consumer Authorization.
- Sensitive Data in Events.

### Cache and Data Isolation

- Redis Security.
- Cache Poisoning.
- Cache Key Tenant Separation.
- Cache Authorization Risks.
- Distributed Rate Limiting.
- Multi-Tenant Isolation.
- Regional Data Isolation.
- Cross-Service Data Access.
- Distributed Audit Logging.

### Reliability and Security Boundaries

- Partial Failure.
- Retry and Replay Risks.
- Idempotency Across Services.
- Timeouts and Circuit Breakers.
- Outbox and Event Delivery Security Considerations.
- Secure Inter-Service Contracts.
- Failure Isolation.

### Practical Work

Use a small Core Service and Order Service scenario. Define service identities, authentication between services, regional or tenant data boundaries, queue permissions, message validation, and secret rotation. Explain which controls must be enforced by each service rather than relying only on the network perimeter.

### Completion Outcome

The learner can identify trust and authorization boundaries in a distributed backend and design controls that remain effective when services communicate asynchronously.

---

## Stage 20 — Final Security Case Studies and Capstone

**Goal:** Combine the knowledge from previous stages to assess and build secure backend systems.

This stage is not primarily about introducing new vulnerability names. It is about applying the complete security engineering process:

1. Understand the system and its business requirements.
2. Identify assets and sensitive data.
3. Draw trust boundaries and data flows.
4. Create a threat model.
5. Define security requirements.
6. Design authentication and authorization.
7. Implement secure input, data, and workflow handling.
8. Add logging and monitoring.
9. Test the security controls.
10. Record findings and trade-offs.
11. Verify remediations.
12. Produce a final security review.

The case studies are described in [Section 16](#16-case-studies), and the main capstone is described in [Section 17](#17-capstone-project).

### Completion Outcome

The learner can carry out a structured security review and produce an evidence-based explanation of a system's security posture, assumptions, limitations, and remaining risks.

---

# 7. Standard Lesson Structure

Every practical topic should use the following structure. Authors may adapt sections for conceptual topics, but should not remove the vulnerable/secure comparison where it makes sense.

```text
<topic-name>/
├── README.md
├── examples/
│   ├── vulnerable/
│   │   ├── src/
│   │   └── tests/
│   └── secure/
│       ├── src/
│       └── tests/
├── exercises/
│   └── README.md
├── diagrams/
└── references.md
```

## Required Lesson Sections

### 1. Problem and Motivation

Describe a realistic feature, requirement, or failure that makes the topic relevant. Explain what could go wrong and why a backend developer should care.

### 2. Learning Objectives

List what the learner should be able to explain, implement, or test after completing the lesson.

### 3. Prerequisites

List the knowledge needed before starting. Link to earlier lessons instead of repeating them.

### 4. Concept and Fundamentals

Explain the concept from first principles. Define important terms and show how the relevant component behaves.

### 5. Root Cause

Explain the underlying coding, design, or configuration mistake. Do not stop at naming the vulnerability.

### 6. Vulnerable Implementation

Provide a small and clearly labeled intentionally vulnerable example. Explain the unsafe lines and assumptions.

### 7. Secure Implementation

Provide a corrected implementation. Explain why each important change reduces or prevents the risk.

### 8. Comparison and Trade-Offs

Compare both approaches. Explain alternatives, limitations, and cases where an apparent fix is incomplete.

### 9. Security Testing

Provide tests for the vulnerable behavior and the secure behavior. Tests should verify observable outcomes rather than implementation details wherever possible.

### 10. Common Mistakes and False Assumptions

Show common incomplete fixes, dangerous shortcuts, and misunderstandings.

### 11. Guided Implementation

Build a slightly larger example in small steps. Avoid dumping a full application before the learner understands the decisions.

### 12. Exercises and Challenges

Provide beginner, intermediate, and challenge tasks. Use progressive hints and keep the full solution in the solutions area.

### 13. Real-World Context

Explain where the issue appears in production systems and what a reviewer should look for in a real codebase.

### 14. References

Link to official standards, vendor documentation, and reputable technical references. Include the version or publication date when relevant.

### 15. Knowledge Check

Ask short questions that require the learner to explain the root cause, choose a control, and recognize the limitations of the fix.

---

# 8. Vulnerable vs. Secure Examples

## Core Requirement

Every topic that can be demonstrated through code should include both:

- **Vulnerable implementation:** intentionally weak code that demonstrates the root cause.
- **Secure implementation:** improved code that enforces the relevant security property.

For topics that are primarily architectural or procedural, use a flawed design and an improved design instead of inventing artificial vulnerable code.

## Example A — SQL Injection

### Vulnerable Implementation

```ts
async function findUser(email: string) {
  const query = `
    SELECT * FROM users
    WHERE email = '${email}'
  `;

  return db.query(query);
}
```

**Why it is vulnerable:** The application concatenates untrusted input into SQL text. The input can change the structure or meaning of the query rather than being treated only as a value.

### Secure Implementation

```ts
async function findUser(email: string) {
  const query = `
    SELECT * FROM users
    WHERE email = $1
  `;

  return db.query(query, [email]);
}
```

**Why it is safer:** The SQL statement and parameter values are sent separately. The database driver handles the value as data rather than SQL syntax.

### Questions the Lesson Must Answer

- Why do parameterized queries mitigate this class of SQL injection?
- Does using an ORM automatically make every query safe?
- What risks remain when developers build dynamic SQL?
- Can table names, column names, or sort directions always be passed as ordinary query parameters?
- How should dynamic identifiers be allowlisted?
- What tests demonstrate that input remains data?
- Why should the database account still have least privilege?

## Example B — Broken Object Level Authorization

### Vulnerable Implementation

```ts
async function getOrder(req: Request) {
  const order = await orders.findById(req.params.orderId);
  return order;
}
```

**Why it is vulnerable:** The code retrieves an object using a client-controlled identifier without checking whether the authenticated user is allowed to access that object.

### Secure Implementation

```ts
async function getOrder(req: AuthenticatedRequest) {
  const order = await orders.findOwnedById(
    req.params.orderId,
    req.auth.userId,
  );

  if (!order) {
    throw new NotFoundError();
  }

  return order;
}
```

**Why it is safer:** The lookup is scoped to the authenticated user's identity. The application does not treat possession of an object identifier as proof of permission.

### Questions the Lesson Must Answer

- What is the difference between authentication and authorization?
- Why is a random UUID not an authorization control?
- What is the difference between BOLA, BFLA, and BOPLA?
- Should authorization be checked only in middleware, only in the service, or at multiple relevant boundaries?
- How do tenant-aware queries reduce cross-tenant access risk?
- How should tests cover another user's resource and an administrator-only operation?

## Example Requirements for Every Lesson

- Explain the root cause before showing the fix.
- Use realistic but minimal TypeScript.
- Avoid dangerous payloads that are unrelated to the lesson.
- Keep the vulnerable version local and clearly marked.
- Never use real credentials, personal data, or production endpoints.
- Show tests for expected failure and expected success.
- Explain limitations and any additional controls required.
- Pin or document dependency versions for reproducibility.

---

# 9. Exercises and Solutions

## Exercise Levels

Each topic should provide exercises at three levels.

| Level | Purpose | Typical task |
|---|---|---|
| **Beginner** | Recognize the issue. | Find the unsafe line or missing security check. |
| **Intermediate** | Fix and verify the issue. | Implement the secure version and add regression tests. |
| **Challenge** | Apply the concept in a less obvious situation. | Review a larger flow, identify multiple weaknesses, and explain trade-offs. |

## Exercise Rules

- State the task clearly.
- Provide the expected behavior, not the full implementation.
- Include acceptance criteria.
- Include progressive hints.
- Keep full answers in the solutions directory.
- Avoid requiring access to an external target.
- Keep the exercise runnable locally.

## Solution Rules

- Explain the reasoning, not only the final code.
- Include tests.
- Mention relevant limitations.
- Keep solutions aligned with the lesson's TypeScript and toolchain conventions.
- Do not hide important safety assumptions.

---

# 10. Repository Structure

The repository should preserve the educational organization and independence of the OOP Design Lab while using security-focused modules and examples.

```text
backend-security-lab/
│
├── README.md
├── AGENTS.md
├── CONTRIBUTING.md
├── LICENSE
├── package.json                 # Only if shared tooling is needed
├── tsconfig.base.json           # Shared TypeScript defaults, if useful
├── .gitignore
│
├── docs/
│   ├── roadmap/
│   │   └── curriculum.md
│   ├── overview/
│   │   ├── learning-method.md
│   │   ├── security-lab-rules.md
│   │   └── authoring-toolkit.md
│   ├── templates/
│   │   ├── lesson-template.md
│   │   ├── exercise-template.md
│   │   ├── case-study-template.md
│   │   └── vulnerability-report-template.md
│   ├── progress/
│   │   └── progress.md
│   ├── glossary/
│   │   └── glossary.md
│   └── design-decisions/
│       └── ADR-*.md
│
├── learning-path/
│   ├── README.md
│   ├── 00-security-orientation/
│   ├── 01-web-and-network-foundations/
│   ├── 02-typescript-node-security/
│   ├── 03-threat-modeling/
│   ├── 04-authentication/
│   ├── 05-sessions-and-tokens/
│   ├── 06-authorization/
│   ├── 07-input-validation-and-injection/
│   ├── 08-browser-security/
│   ├── 09-rest-api-security/
│   ├── 10-database-security/
│   ├── 11-file-security/
│   ├── 12-network-and-ssrf-security/
│   ├── 13-business-logic-security/
│   ├── 14-reliability-and-availability/
│   ├── 15-infrastructure-security/
│   ├── 16-logging-and-monitoring/
│   ├── 17-supply-chain-security/
│   ├── 18-security-testing/
│   ├── 19-distributed-systems-security/
│   └── 20-capstone-projects/
│
├── case-studies/
│   ├── README.md
│   ├── 01-authentication-service/
│   ├── 02-multi-tenant-api/
│   ├── 03-secure-file-service/
│   ├── 04-url-preview-service/
│   ├── 05-payment-api/
│   ├── 06-booking-system/
│   └── 07-admin-management-api/
│
├── reference/
│   ├── README.md
│   ├── security-fundamentals/
│   ├── authentication/
│   ├── authorization/
│   ├── web-security/
│   ├── api-security/
│   ├── database-security/
│   ├── cryptography/
│   ├── nodejs-typescript/
│   ├── infrastructure/
│   ├── testing/
│   └── security-checklists/
│
└── solutions/
    ├── README.md
    ├── learning-path/
    └── case-studies/
```

## Example Topic Structure

```text
04-authentication/
│
├── README.md
│
├── 01-password-security/
│   ├── README.md
│   ├── examples/
│   │   ├── vulnerable/
│   │   │   ├── src/
│   │   │   └── tests/
│   │   └── secure/
│   │       ├── src/
│   │       └── tests/
│   ├── exercises/
│   │   └── README.md
│   ├── diagrams/
│   └── references.md
│
└── 02-brute-force-protection/
    └── ...
```

## Repository Folder Responsibilities

| Folder | Responsibility |
|---|---|
| `learning-path/` | Ordered lessons, examples, tests, and exercises. |
| `case-studies/` | Integrated systems that combine multiple security concepts. |
| `reference/` | Concise reusable quick references, checklists, and comparison tables. |
| `docs/` | Roadmap, learning method, templates, glossary, progress, and decisions. |
| `solutions/` | Complete reference solutions for exercises and case studies. |

## Independence Rule

Examples should remain independent unless integration is the actual learning objective. Do not build one root application that forces unrelated vulnerabilities and mitigations into the same codebase.

---

# 11. Technical Stack and Tools

The toolchain should support learning without becoming the subject of the repository.

## Core Development Stack

| Technology | Role | Notes |
|---|---|---|
| TypeScript | Main implementation language | Use strict mode. |
| Node.js | Runtime | Follow current supported LTS guidance where practical. |
| Express or Fastify | HTTP framework | Choose one per example; explain framework-specific behavior. |
| PostgreSQL | Primary relational database | Use for SQL and data-security examples. |
| Vitest | Test runner | Use for unit and integration examples. |
| Zod | Runtime schema validation | Use at untrusted data boundaries where suitable. |
| Supertest or equivalent | HTTP integration testing | Use where testing a local HTTP server is useful. |

## Security Testing Tools

| Tool | Primary use |
|---|---|
| Burp Suite Community Edition | Inspect and modify authorized local HTTP traffic. |
| OWASP ZAP | DAST and local web application assessment. |
| Postman | API requests and repeatable collections. |
| `curl` | Direct HTTP inspection and request reproduction. |
| Semgrep | Static pattern-based code analysis. |
| CodeQL | Semantic code analysis where supported. |
| Gitleaks | Secret scanning. |
| `npm audit` | npm vulnerability advisories. |
| OSV-Scanner | Known vulnerability scanning for dependencies. |

## Optional Infrastructure Tools

- Docker for isolated service environments when needed.
- Redis for cache and distributed rate-limit examples.
- A local message broker for queue-security examples.
- GitHub Actions for CI security checks.
- A local reverse proxy for proxy and deployment lessons.

## Tooling Principles

- Start with the minimum dependencies needed for the lesson.
- Do not add a security tool unless the learner understands the question it answers.
- Explain what each tool can and cannot detect.
- Do not interpret a clean scan as proof of security.
- Pin or lock dependency versions for reproducibility.
- Keep vulnerable examples separate from production-oriented configurations.
- Prefer official documentation for installation and current options.

---

# 12. Safe Lab Rules

The repository contains intentionally vulnerable examples. They must remain controlled, isolated, and clearly labeled.

## Mandatory Rules

- Vulnerable examples are for local learning only.
- Bind local vulnerable web servers to `127.0.0.1` by default.
- Never expose vulnerable examples to a public network.
- Use fake users, fake passwords, dummy tokens, and synthetic data.
- Never use real credentials, production database records, or personal information.
- Do not configure vulnerable examples with real payment providers or production integrations.
- Do not point vulnerable examples at internal corporate networks, cloud metadata endpoints, or third-party systems.
- Do not run tests against systems without explicit authorization and a defined scope.
- Do not publish secrets in source code, screenshots, test output, or logs.
- Make the vulnerable state obvious in the directory name, README, and console output.
- Keep vulnerable and secure implementations separate.
- Do not deploy vulnerable examples automatically.
- Use disposable local databases and clean test fixtures.
- Add cleanup instructions for any local service or test data created by an exercise.

## Safe Defaults

- Localhost-only binding.
- No real external credentials.
- No external network calls in vulnerable labs unless the lesson specifically requires a controlled mock.
- Low request limits and short timeouts.
- Small test payloads.
- Mock third-party services.
- Explicit test environment variables.
- Destructive tests restricted to disposable local resources.

## Lab Warning Template

Every vulnerable example should include a warning similar to:

> **Warning: Intentionally Vulnerable Training Code**  
> This example contains an intentional security weakness. Run it only in the isolated local lab environment. Do not deploy it, expose it to the internet, use real credentials, or connect it to production systems.

---

# 13. Reference Standards and Learning Sources

Use the following sources as the primary reference layer. A lesson should link to the source that directly supports its claims rather than adding a large generic bibliography.

## 13.1 OWASP

**OWASP (Open Worldwide Application Security Project)** is the primary application-security reference family for this curriculum.

### OWASP Top 10:2025

- Official page: https://owasp.org/www-project-top-ten/
- 2025 edition: https://top10.owasp.org/2025/
- Purpose: awareness of major web application security risk categories.
- Use it as a high-level risk map, not as a complete curriculum, testing procedure, or certification checklist.

The OWASP Top 10:2025 categories are:

1. A01:2025 — Broken Access Control.
2. A02:2025 — Security Misconfiguration.
3. A03:2025 — Software Supply Chain Failures.
4. A04:2025 — Cryptographic Failures.
5. A05:2025 — Injection.
6. A06:2025 — Insecure Design.
7. A07:2025 — Authentication Failures.
8. A08:2025 — Software or Data Integrity Failures.
9. A09:2025 — Security Logging and Alerting Failures.
10. A10:2025 — Mishandling of Exceptional Conditions.

### OWASP Application Security Verification Standard (ASVS)

- Official site: https://asvs.owasp.org/
- Downloads and releases: https://asvs.owasp.org/downloads/
- Stable baseline as of 13 December 2026: **ASVS 5.0.0**.
- Purpose: structured security requirements for designing, developing, and verifying web applications and services.
- Use ASVS to map lessons and case-study requirements to testable security controls.

Use the stable release for reproducible curriculum requirements. A bleeding-edge branch may be reviewed for future changes, but it must not silently replace the stable baseline.

### OWASP Web Security Testing Guide (WSTG)

- Official guide: https://wstg.owasp.org/
- Stable guide: https://owasp.github.io/www-project-web-security-testing-guide/stable/
- Versioned v4.2: https://wstg.owasp.org/v4.2/
- Project status: https://owasp.org/www-project-web-security-testing-guide/
- Stable baseline as of 13 December 2026: **WSTG 4.2**; version 5.0 is under development.
- Purpose: structured methodology and test scenarios for web application and web-service security testing.

Prefer versioned WSTG references in lessons and reports when an identifier or test scenario may change between versions.

### OWASP API Security Project

- Official project: https://owasp.org/www-project-api-security/
- API Security Top 10: https://owasp.org/www-project-api-security/
- API Security Top 10:2023 reference: https://owasp.org/API-Security/editions/2023/en/0x11-t10/
- Purpose: API-specific risks and guidance for developers and assessors.

Use the API Security Top 10 as a focused API risk map, especially for object-, function-, and property-level authorization, resource consumption, and unsafe API consumption.

### OWASP Cheat Sheet Series

- Index: https://cheatsheetseries.owasp.org/
- Purpose: concise implementation guidance for specific security topics.
- Use cheat sheets to support lessons with focused implementation advice, while still explaining the underlying concept and trade-offs.

Useful cheat sheets include:

- Authentication Cheat Sheet.
- Password Storage Cheat Sheet.
- Authorization Cheat Sheet.
- Session Management Cheat Sheet.
- JSON Web Token Cheat Sheet for Java.
- REST Security Cheat Sheet.
- SQL Injection Prevention Cheat Sheet.
- Input Validation Cheat Sheet.
- Cross-Site Request Forgery Prevention Cheat Sheet.
- Cross-Site Scripting Prevention Cheat Sheet.
- File Upload Cheat Sheet.
- Server-Side Request Forgery Prevention Cheat Sheet.
- Logging Cheat Sheet.
- Secrets Management Cheat Sheet.
- Node.js Security Cheat Sheet.
- JavaScript and TypeScript Security Cheat Sheet.

## 13.2 Node.js and TypeScript

### Node.js Security Best Practices

- Official guide: https://nodejs.org/en/learn/getting-started/security-best-practices
- Use for Node.js runtime risks, dependency risks, resource exhaustion, process handling, and mitigation guidance.

### Node.js Permission Model

- Official documentation: https://nodejs.org/api/permissions.html
- Use for understanding runtime restrictions and least-privilege controls. Verify current support and stability before relying on specific flags in a lesson.

### OWASP JavaScript and TypeScript Security Cheat Sheet

- Official guide: https://cheatsheetseries.owasp.org/cheatsheets/JavaScript_and_TypeScript_Security_Cheat_Sheet.html
- Use for TypeScript's compile-time limitations, runtime validation, dynamic code execution, prototype pollution, and JavaScript-specific pitfalls.

### TypeScript Documentation

- Handbook: https://www.typescriptlang.org/docs/handbook/intro.html
- TSConfig reference: https://www.typescriptlang.org/tsconfig
- Use for language behavior and compiler configuration. Do not treat TypeScript compiler checks as a replacement for runtime security controls.

## 13.3 NIST

### Secure Software Development Framework (SSDF)

- NIST SP 800-218: https://csrc.nist.gov/pubs/sp/800/218/final
- Stable final publication: **SSDF 1.1**.
- Purpose: a set of high-level secure software development practices that can be integrated into different SDLC models.
- Use for the curriculum's secure development lifecycle, organizational practices, and software-production process.

Check NIST's publication page for revisions or drafts before updating the curriculum baseline. Do not label a draft as a final standard.

## 13.4 PortSwigger Web Security Academy

- Official academy: https://portswigger.net/web-security
- Purpose: free learning material and interactive labs for web security concepts.
- Use only within the academy's own lab environment or other explicitly authorized targets.
- It is supplemental practice, not a substitute for the repository's TypeScript examples and secure implementation lessons.

## 13.5 Additional References

- CWE: https://cwe.mitre.org/ — common weakness classification.
- CVE: https://www.cve.org/ — publicly disclosed vulnerability identifiers.
- CVSS: https://www.first.org/cvss/ — vulnerability severity scoring system.
- OWASP Dependency-Check: https://owasp.org/www-project-dependency-check/ — dependency vulnerability analysis.
- OpenSSF: https://openssf.org/ — open-source software security initiatives.
- OSV: https://osv.dev/ — open-source vulnerability database.
- Semgrep: https://semgrep.dev/docs/ — static analysis documentation.
- GitHub Code Security: https://docs.github.com/en/code-security — code and dependency security features.
- OWASP SAMM: https://owasp.org/www-project-samm/ — software assurance maturity model for secure development processes (v2.2.0 observed).
- PostgreSQL Row Security Policies: https://www.postgresql.org/docs/current/ddl-rowsecurity.html — RLS policy design, bypass conditions, and tenant context behaviour. Check the version matching the lesson.
- Redis Security: https://redis.io/docs/latest/operate/oss_and_stack/management/security/ — network exposure, protected mode, ACLs, TLS, command restrictions, and untrusted input.
- OAuth 2.0 RFC 6749: https://www.rfc-editor.org/rfc/rfc6749 — roles, flows, tokens, and redirect validation.
- OAuth 2.0 Security Best Current Practice RFC 9700: https://www.rfc-editor.org/rfc/rfc9700 — PKCE, exact redirect matching, mix-up defence, and token replay prevention (January 2025).
- OpenID Connect Core 1.0: https://openid.net/specs/openid-connect-core-1_0.html — ID token claims, nonce, and flow validation.
- JWT RFC 7519: https://www.rfc-editor.org/rfc/rfc7519 — registered claims, validation steps, and unsecured JWTs.
- GitHub Actions hardening: https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions — secrets, script injection, untrusted checkout, and action pinning.
- Docker Engine security: https://docs.docker.com/engine/security/ — namespaces, cgroups, daemon surface, and capabilities.
- Kubernetes security: https://kubernetes.io/docs/concepts/security/overview/ — control plane, secrets, workload, admission, and policies.

---

# 14. Standards-to-Curriculum Mapping

The curriculum should map major standards and guidance to learning stages. This mapping helps identify coverage gaps; it does not claim formal compliance or certification.

## 14.1 OWASP Top 10:2025 Mapping

| OWASP category | Main curriculum stages |
|---|---|
| A01:2025 — Broken Access Control | Stage 06; also Stages 09, 13, and 19 |
| A02:2025 — Security Misconfiguration | Stage 15; also Stages 01, 09, and 17 |
| A03:2025 — Software Supply Chain Failures | Stage 17; also Stages 02 and 15 |
| A04:2025 — Cryptographic Failures | Stages 05 and 10; also Stages 04 and 15 |
| A05:2025 — Injection | Stage 07; also Stages 02, 08, and 12 |
| A06:2025 — Insecure Design | Stage 03; also Stages 13 and 20 |
| A07:2025 — Authentication Failures | Stages 04 and 05 |
| A08:2025 — Software or Data Integrity Failures | Stages 12 and 17; also Stages 05 and 19 |
| A09:2025 — Security Logging and Alerting Failures | Stage 16 |
| A10:2025 — Mishandling of Exceptional Conditions | Stage 14; also Stages 12 and 16 |

## 14.2 OWASP API Security Top 10 Mapping

Map API risks to the most relevant stages and add explicit coverage records in the relevant lessons.

| API risk area | Main curriculum stages |
|---|---|
| Broken Object Level Authorization (BOLA) | Stage 06 and Stage 09 |
| Broken Authentication | Stages 04 and 05 |
| Broken Object Property Level Authorization (BOPLA) | Stages 06 and 09 |
| Unrestricted Resource Consumption | Stages 09, 13, and 14 |
| Broken Function Level Authorization (BFLA) | Stages 06 and 09 |
| Unrestricted Access to Sensitive Business Flows | Stage 13 |
| Server-Side Request Forgery (SSRF) | Stage 12 |
| Security Misconfiguration | Stage 15 |
| Improper Inventory Management | Stage 09 |
| Unsafe Consumption of APIs | Stages 09 and 12 |

The API Security Top 10 publication and version should be checked before updating this table.

## 14.3 ASVS Mapping

ASVS should be used as a detailed requirements and verification reference rather than summarized into a single one-to-one stage table. Each practical lesson should record relevant ASVS requirement identifiers in its `references.md` or a dedicated mapping file.

A future `docs/standards/owasp-asvs-mapping.md` may contain:

| ASVS requirement ID | Requirement summary | Learning stage | Lesson | Verification evidence | Status |
|---|---|---|---|---|---|
| `<ASVS-ID>` | Short summary | Stage number | Lesson path | Test, review, or configuration evidence | Planned / Covered / Verified |

Do not invent ASVS identifiers. Copy them from the selected stable release and keep the release version recorded.

## 14.4 WSTG Mapping

Where a lesson includes security testing, link the relevant WSTG scenario using a versioned identifier and URL whenever possible. WSTG scenarios and identifiers may change between releases, so record which version was used.

## 14.5 NIST SSDF Mapping

Use SSDF to connect technical lessons with development-process practices such as:

- Preparing the organization and development environment.
- Protecting software and development artifacts.
- Producing well-secured software.
- Responding to vulnerabilities and improving processes.

The repository should explain these practices at a developer-friendly scale rather than attempting to reproduce the entire NIST publication.

---

# 15. Completion Criteria

Reading a lesson is not completion. A learner completes a topic only when they can explain, implement, test, and review it.

## Topic Completion Checklist

- [ ] Explain the concept in simple terms.
- [ ] Define the important technical terms.
- [ ] Identify the security property at risk.
- [ ] Explain the root cause of the vulnerability or weakness.
- [ ] Recognize the vulnerable implementation.
- [ ] Implement the secure alternative in TypeScript where applicable.
- [ ] Explain why the proposed fix works.
- [ ] Explain at least one limitation or remaining risk.
- [ ] Compare at least one alternative and its trade-offs.
- [ ] Write and run relevant security tests.
- [ ] Complete the exercises.
- [ ] Review a similar implementation independently.
- [ ] Record important decisions and references.

## Stage Completion Checklist

A stage is complete when:

- All required topics have been completed.
- The learner can explain how the topics connect.
- Practical examples and tests run successfully.
- Required exercises have been completed.
- Known gaps and assumptions are recorded.
- The learner can solve a small new scenario without copying the lesson.

## Case Study Completion Checklist

- [ ] Requirements and scope are documented.
- [ ] Assets and sensitive data are identified.
- [ ] Trust boundaries and data flows are documented.
- [ ] Threat model is complete enough for the scope.
- [ ] Security requirements are listed.
- [ ] Authentication and authorization are designed.
- [ ] Input, data, and workflow controls are implemented.
- [ ] Important failure modes are handled.
- [ ] Logging and monitoring requirements are documented.
- [ ] Security tests are present.
- [ ] Findings and limitations are recorded.
- [ ] Remediations are retested.

---

# 16. Case Studies

Case studies combine concepts from multiple stages. They should be attempted after the relevant individual lessons, but earlier case studies can be revisited as the learner gains more knowledge.

## 16.1 Authentication Service

**Purpose:** Practice identity and authentication security.

**Possible features:**

- Registration and login.
- Password hashing.
- Email verification.
- Password reset.
- MFA extension.
- Session or token lifecycle.
- Rate limiting.
- Security events.

**Security focus:** credential storage, account recovery, brute-force protection, token/session security, enumeration, and logging.

## 16.2 Multi-Tenant SaaS API

**Purpose:** Practice authorization and tenant isolation.

**Possible features:**

- Multiple tenants.
- Tenant users and roles.
- Customer-owned records.
- Tenant-scoped queries.
- Administrative operations.
- Audit events.

**Security focus:** BOLA, BFLA, BOPLA, RBAC/ABAC concepts, tenant isolation, cache separation, and least privilege.

## 16.3 Secure File Service

**Purpose:** Practice safe file acceptance and delivery.

**Possible features:**

- File upload.
- File metadata.
- Private storage.
- Authorized download.
- Optional asynchronous scanning.

**Security focus:** file type validation, magic bytes, size limits, path traversal, random file names, storage isolation, and download authorization.

## 16.4 URL Preview Service

**Purpose:** Practice outbound request and SSRF defenses.

**Possible features:**

- Submit a URL.
- Fetch metadata from an allowed destination.
- Return a limited preview.
- Cache safe results.

**Security focus:** scheme validation, DNS resolution, private IP restrictions, redirect handling, response size limits, timeouts, and egress controls.

## 16.5 Payment API

**Purpose:** Practice payment workflow integrity and external callbacks.

**Possible features:**

- Create payment intent.
- Initiate a payment with a mocked provider.
- Receive a webhook.
- Update payment state.
- Reconcile payment status.

**Security focus:** webhook signature verification, replay protection, idempotency, amount integrity, state transitions, and audit logging.

## 16.6 Booking System

**Purpose:** Practice concurrency and business logic security.

**Possible features:**

- Browse availability.
- Reserve a slot.
- Confirm or cancel a reservation.
- Manage limited capacity.

**Security focus:** race conditions, TOCTOU, atomic reservations, idempotency, workflow validation, and abuse limits.

## 16.7 Admin Management API

**Purpose:** Practice privileged operations and authorization boundaries.

**Possible features:**

- Admin accounts.
- Role and permission management.
- Sensitive administrative actions.
- Audit trail.

**Security focus:** vertical privilege escalation, BFLA, separation of duties, MFA for sensitive actions, audit logging, and secure account recovery.

---

# 17. Capstone Project

## Secure Multi-Tenant SaaS Backend

The main capstone combines the most important concepts into one realistic backend system.

### Suggested Components

- Authentication and account management.
- Tenant management.
- Role and permission management.
- Tenant-owned resources.
- PostgreSQL persistence.
- Secure file storage.
- Background jobs.
- External integration through mocked services.
- Webhook handling.
- Audit logging.
- Rate limiting and quotas.
- Monitoring hooks.
- CI security checks.

### Required Security Work

1. Define the system scope and assumptions.
2. Identify assets and sensitive data.
3. Create data flow and trust-boundary diagrams.
4. Produce a threat model.
5. Define security requirements.
6. Implement authentication and account recovery.
7. Implement tenant-aware authorization.
8. Validate all untrusted input at runtime.
9. Protect database access and tenant boundaries.
10. Protect file upload and download flows.
11. Secure outbound integrations and webhooks.
12. Handle concurrency and idempotency where relevant.
13. Implement structured security logging and redaction.
14. Add dependency and secret scanning to CI.
15. Perform a scoped security assessment.
16. Document findings and remediation decisions.
17. Retest and produce a final security report.

### Final Deliverables

- System overview.
- Threat model.
- Security requirements.
- Architecture and trust-boundary diagrams.
- TypeScript implementation.
- Automated tests.
- Security test report.
- Dependency and configuration review.
- Known limitations and residual risks.
- Remediation evidence.

### Capstone Success Criteria

The capstone is not successful merely because the happy path works. It is successful when important security requirements are explicit, enforced, tested, and documented, and when the learner can explain remaining assumptions and limitations.

---

# 18. Documentation and Maintenance Rules

## Documentation Language

Use **simple English** for repository documentation so it stays searchable, consistent, and accessible to an international audience. Keep standard technical terms in English. Explain unfamiliar terms in plain English before using them repeatedly.

## Stage Specifications

Every stage README is a learning specification for a future AI agent, not a list of topic names and not a full lesson. It follows `docs/templates/stage-spec-template.md` and contains: stage overview, prerequisites, concrete learning objectives, topics and subtopics with depth, practical backend context, a practical lab and implementation plan, testing and verification expectations, common mistakes, and references. The stage initialization workflow is defined in `docs/overview/learning-method.md` and enforced by `AGENTS.md`. `docs/overview/coverage-review.md` records the standards review and the reasoning behind topic placement.

## Writing Style

- Use short, clear paragraphs.
- Define acronyms on first use.
- Prefer concrete examples over abstract claims.
- Avoid unexplained jargon.
- Avoid claiming that a control makes a system completely secure.
- Distinguish between a standard, an awareness list, a testing guide, and a cheat sheet.
- Link to the exact official source supporting a technical claim.
- Include dates or versions for guidance that changes over time.

## Diagrams

Use diagrams only when they answer a clear question.

| Question | Preferred diagram |
|---|---|
| Where are the trust boundaries? | Data Flow Diagram or simple architecture flowchart |
| How does an authentication flow work? | Sequence Diagram |
| How does a token or session change state? | State Diagram |
| Which component is responsible for a control? | Component or architecture diagram |
| How does an attack path cross the system? | Attack Tree or data-flow diagram with trust boundaries |

Keep diagrams small and explain how to read them. Prefer Mermaid diagrams stored in Markdown because they can be reviewed in pull requests and versioned with the lesson.

## Code Conventions

- TypeScript strict mode.
- Small, self-contained examples.
- Clear separation between vulnerable and secure code.
- Tests close to their examples.
- Minimal dependencies.
- No real secrets or personal information.
- Explicit environment configuration.
- Clear error handling.
- No unnecessary framework abstraction.
- Comments explain security intent, not obvious syntax.

## References and Versioning

- Prefer official sources.
- Record the version of standards and guides.
- Use versioned links for requirements and test identifiers where possible.
- Recheck official sources before changing the baseline.
- Mark draft, development, and stable releases accurately.
- Do not silently update the curriculum when a standard changes; document the update.

## Progress Tracking

Track completion only after the topic's completion criteria are met. A checked box should mean the learner can explain, implement, test, and review the topic, not only that they opened the lesson.

## Decisions

Use Architecture Decision Records (ADRs) when the repository makes a decision that affects multiple modules, such as:

- Main language and runtime.
- Test framework.
- Example isolation approach.
- Whether examples share a package or remain independent.
- How vulnerable examples are executed safely.
- Documentation language and lesson conventions.

---

# 19. Definition of Done

The curriculum is ready for implementation when:

- [ ] The repository purpose and scope are documented.
- [ ] All 21 roadmap stages are represented.
- [ ] The learning method is documented.
- [ ] The standard lesson template is ready.
- [ ] Vulnerable vs. secure example rules are documented.
- [ ] Safe lab rules are documented.
- [ ] The folder structure is agreed upon.
- [ ] The baseline toolchain is documented.
- [ ] Primary references and standard versions are recorded.
- [ ] A standards-to-curriculum mapping exists.
- [ ] Case-study templates are ready.
- [ ] Progress criteria are defined.

A lesson is ready to publish when:

- [ ] It has clear objectives and prerequisites.
- [ ] Its explanation is accurate and understandable.
- [ ] It explains the root cause.
- [ ] It contains a vulnerable and secure comparison where applicable.
- [ ] Examples run in the documented local environment.
- [ ] Tests are included and have actually been run.
- [ ] Exercises and solutions are aligned.
- [ ] References are credible and relevant.
- [ ] Safety warnings are present where needed.
- [ ] Local links are valid.
- [ ] Limitations and assumptions are documented.

---

## Final Direction

**Backend Security Lab — TypeScript Edition** should become a long-term, practical reference for secure backend engineering.

Its central rule is:

> Do not only teach what a vulnerability is. Teach why it happens, how to recognize it, how to fix it, how to test the fix, and what limitations remain.

The repository should prioritize security understanding over tool memorization, secure design over framework-specific recipes, and evidence-based verification over assumptions.

**End goal:** Build developers who can design, implement, test, review, and maintain secure backend systems.
