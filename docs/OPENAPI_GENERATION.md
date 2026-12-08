# Railway Express — OpenAPI Generation

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For approval |
| Goal | One Zod definition used for runtime validation **and** OpenAPI 3.1.1 generation |
| Output | `packages/contracts/openapi/railway.v1.json` + generated TypeScript client |
| Companion | API_SPECIFICATION.md, API_ERROR_FORMAT.md, API_AUTHORIZATION.md |

> **Non-negotiable.** There is one schema definition. The API imports it to
> validate a request; the generator imports the same object to emit the
> document. If those ever diverge, the design has failed.

---

## 1. Why generation, not hand-writing

| Approach | Risk |
|---|---|
| Hand-written OpenAPI, hand-written validators | Guaranteed drift; two reviews per change |
| Decorators on controllers | Contracts coupled to Express; types leak framework detail |
| JSDoc comments | Not validated; silently wrong |
| **Zod as source, generated document** | One definition; drift becomes a type error |

The contract package is the authority. The OpenAPI file is a **build artifact**
that happens to be committed for review and diffing.

---

## 2. Library evaluation

### 2.1 Requirements

| # | Requirement | Weight |
|---|---|---|
| R1 | First-class **Zod 4** support (not a compatibility shim) | Must |
| R2 | Emits **OpenAPI 3.1.1** (JSON Schema 2020-12 semantics) | Must |
| R3 | Uses the **same schema object** for runtime validation; no parallel definition | Must |
| R4 | Registers reusable components with stable `$ref` names | Must |
| R5 | Supports request params (path, query, header, cookie), bodies, responses, headers | Must |
| R6 | Supports discriminated unions and nullable without hand-written JSON | Must |
| R7 | No global prototype patching of Zod | Strong |
| R8 | Actively maintained, permissive licence, small surface | Strong |
| R9 | Works in a browser-safe contracts package (generation itself runs in Node) | Strong |
| R10 | Deterministic output suitable for CI diffing | Strong |

### 2.2 Candidates

| Library | Zod 4 | OpenAPI 3.1 | Mechanism | Verdict |
|---|---|---|---|---|
| **`zod-openapi`** (samchungy) v6 | Yes, native | 3.1.0 / 3.1.1 | Zod `.meta()` + `createDocument` | **Chosen** |
| `@asteasolutions/zod-to-openapi` v9 | Yes (since v8) | 3.1 | `extendZodWithOpenApi` + registry + generator | Viable alternative |
| `zod-to-json-schema` + hand-written paths | Partial | Manual | JSON Schema only; paths still hand-written | Rejected |
| `tsoa` | No (own types) | 3.0 | Decorators | Rejected |
| `express-openapi` + JSDoc | No | 3.0 | Comments | Rejected |
| Hono + `@hono/zod-openapi` | Yes | 3.1 | Framework-bound | Rejected (Express is fixed) |

### 2.3 Decision

**Use `zod-openapi` v6 with Zod 4.**

| Reason | Detail |
|---|---|
| Native `.meta()` | No `extendZodWithOpenApi`, no prototype mutation, no import-order trap |
| OpenAPI 3.1.1 | Emits `type: ["string","null"]` and JSON Schema 2020-12 correctly |
| Same object | `createDocument({ paths: { ... schema } })` consumes the exact schema the API validates with |
| Components | `.meta({ id: "Station" })` produces `#/components/schemas/Station` |
| Input/output awareness | Distinguishes request and response rendering, including `additionalProperties` |
| Small surface | `createDocument`, `createSchema`, `.meta()` — easy to audit |
| Browser-safe contracts | Contracts remain plain Zod; only the build script imports the generator |

### 2.4 Why not `@asteasolutions/zod-to-openapi`

It is mature and capable. It is rejected for one reason: it requires
`extendZodWithOpenApi(z)`, a global prototype extension that must run before any
module calls `.openapi()`. That creates an import-order dependency inside a
shared package consumed by the browser, the API and jobs. The team accepts a
smaller ecosystem in exchange for a side-effect-free contract package.

**Mitigation for the smaller ecosystem:** pin the exact version, keep the
generator behind one build script, and cover the document with round-trip tests
(§9). Switching generators later changes only that script, because the schemas
are plain Zod.

### 2.5 Version policy

| Item | Rule |
|---|---|
| `zod` | Pinned exact; Zod 4.x |
| `zod-openapi` | Pinned exact; v6.x, requires Zod 4 |
| Upgrade | Planned, with a regenerated document diff reviewed |
| Freeze | No generator upgrade in the final month before launch |
| Lockfile | Committed |

---

## 3. Contract package layout

```
packages/contracts/
├── src/
│   ├── primitives/
│   │   ├── money.ts          Money
│   │   ├── time.ts           Instant, ServiceDate, LocalTime
│   │   ├── ids.ts            ObjectIdString, PrefixedId, Pnr, TicketNumber
│   │   └── enums.ts          direction, class, status, outcome
│   ├── common/
│   │   ├── page.ts           PageMeta, pageOf
│   │   ├── problem.ts        Problem, FieldError
│   │   └── headers.ts        IfMatch, IdempotencyKey, CorrelationId
│   ├── <domain>/*.ts         resource, create, update, query, page
│   ├── endpoints/
│   │   ├── stations.ts       operation definitions
│   │   ├── trips.ts
│   │   └── ...
│   └── index.ts
├── openapi/
│   ├── railway.v1.json       generated, committed
│   └── railway.v1.yaml       optional mirror, generated
├── scripts/
│   ├── build-openapi.ts      createDocument → validate → write
│   └── check-openapi.ts      regenerate and diff (CI)
└── package.json
```

`endpoints/*.ts` contains **operation definitions**, not handlers. A definition
names the method, path, schemas, security, tags and error codes. The Express
router is separate and is checked against these definitions by a coverage test.

---

## 4. Authoring rules

### 4.1 Component identity

Every reusable schema carries `.meta({ id })` exactly once.

```ts
// Contract shape — not shipped code.
export const Station = z.looseObject({
  id: ObjectIdString,
  code: StationCode,
  name: z.string().min(1).max(120),
  timezone: z.string().min(1).max(64),
  status: z.enum(["active", "inactive"]),
}).meta({
  id: "Station",
  description: "A station served by the network.",
  example: {
    id: "665f1c2a9b1e4a0012ab3500",
    code: "NGT",
    name: "Negombo",
    timezone: "Asia/Colombo",
    status: "active",
  },
});
```

Rules:

1. `id` is PascalCase and globally unique. A duplicate id **fails the build**.
2. `id` matches the exported symbol name.
3. Request and response schemas have distinct ids (`StationCreate`, `Station`);
   the same schema is never reused for both directions.
4. `description` is required on every component; Spectral enforces it.
5. `example` is required on every component and is validated against the schema.

### 4.2 Object construction

| Context | Constructor | Rendered `additionalProperties` |
|---|---|---|
| Request body | `z.strictObject` | `false` (unknown fields rejected) |
| Response body | `z.looseObject` | allowed (additive growth) |
| Query/path/header params | `z.strictObject` | `false` |
| Free-form map (`meta`, `attributes`) | `z.record(z.string(), z.unknown())` | schema for values |

Using plain `z.object` is forbidden in contracts because its rendering differs
between input and output contexts and its unknown-key behaviour is implicit.
Explicit constructors make the intent reviewable.

### 4.3 Forbidden constructs

| Construct | Why | Use instead |
|---|---|---|
| `.transform()` / `.pipe()` | Not representable in OpenAPI; hides a rule in a parser | Keep wire types literal; transform in the domain |
| `z.date()` | Serializes to a string anyway | `Instant` (`z.iso.datetime()`) |
| `z.bigint()` | JSON has no bigint | Integer minor units, bounded |
| `z.any()` / `z.unknown()` at top level | Empty schema; loses validation | `z.record` with a value schema, or a named union |
| `z.function()` | Not data | Remove |
| `z.symbol()`, `z.map()`, `z.set()` | Not JSON | Array or object |
| Recursive `z.lazy()` | Cycle handling is fragile in generators | Avoid; flatten or reference by id |
| `z.union()` for tagged shapes | Renders `anyOf`, ambiguous | `z.discriminatedUnion` |

A lint rule rejects these in `packages/contracts/src`.

### 4.4 Query parameters

```ts
// Contract shape — not shipped code.
export const TripSearchQuery = z.strictObject({
  originStationId: ObjectIdString,
  destinationStationId: ObjectIdString,
  serviceDate: ServiceDate,
  classCode: ClassCode.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: Cursor.optional(),
  sort: z.enum(["departureAt:asc", "duration:asc", "fare:asc", "availability:desc"])
    .default("departureAt:asc"),
});
```

Rules:

1. `z.coerce` is allowed **only** for query scalars, because HTTP query values
   are strings.
2. Comma-separated list filters are declared as arrays with
   `.meta({ param: { style: "form", explode: false } })`, so the document says
   `?status=a,b` and the runtime parser splits on commas.
3. Defaults are declared in the schema, not in the handler.
4. A query schema is `strictObject`: unknown parameters are rejected.

### 4.5 Discriminated unions

```ts
// Contract shape — not shipped code.
export const PaymentNextAction = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("redirect"), url: z.url(), expiresAt: Instant }),
  z.strictObject({ type: z.literal("client"), token: z.string(), provider: z.string() }),
  z.strictObject({ type: z.literal("none") }),
]).meta({ id: "PaymentNextAction" });
```

This renders `oneOf` with a `discriminator`, which produces a correct TypeScript
union in the client. A plain `z.union` would render `anyOf` and lose the tag
relationship.

### 4.6 Nullable and optional

| Intent | Zod | OpenAPI 3.1 |
|---|---|---|
| Field may be absent | `.optional()` | not in `required` |
| Field present but `null` | `.nullable()` | `type: [T, "null"]` |
| Field always present, may be null | `.nullable()` (no optional) | required + nullable type |

Do not use `.optional().nullable()` unless both are genuinely allowed; it makes
the client branch twice.

### 4.7 Cross-field rules

`.superRefine` runs at runtime but is invisible to the document. Every refined
schema:

1. carries a `.meta({ description })` stating the rule in words;
2. is covered by a table-driven test for each violation;
3. has its failure code listed in the operation's `x-error-codes`.

The document is documentation; the server is enforcement.

---

## 5. Operation definitions

An operation is data, not a handler.

```ts
// Contract shape — not shipped code.
export const createHold = defineOperation({
  method: "post",
  path: "/holds",
  operationId: "createHold",
  tags: ["Holds"],
  summary: "Place a temporary seat hold",
  description:
    "Claims one seat per passenger for the requested segment. " +
    "Fails atomically per seat; a partial hold is compensated and released.",
  security: [{ sessionCookie: [], csrfHeader: [] }],
  policy: { permission: "hold:create", object: null, stepUp: false, audit: "hold.created" },
  requestBody: HoldCreateRequest,
  responses: {
    201: { schema: HoldResponse, headers: { Location: z.string() } },
    400: Problem,
    401: Problem,
    403: Problem,
    409: Problem,
    422: Problem,
    429: Problem,
    503: Problem,
  },
  errorCodes: ["SEAT_UNAVAILABLE", "HOLD_LIMIT_REACHED", "TRIP_NOT_SELLABLE", "BOOKING_CUTOFF_PASSED", "INVALID_SEGMENT"],
  idempotency: { required: true, scope: "hold.place", ttlSeconds: 86400 },
  rateLimit: { bucket: "holds:create", limit: 10, windowSeconds: 60, key: "user" },
});
```

### 5.1 Field rules

| Field | Required | Rule |
|---|---|---|
| `operationId` | Yes | Unique, camelCase, `verbResource` |
| `tags` | Yes | One of the declared tags |
| `summary` | Yes | ≤ 80 chars |
| `description` | Yes | Explains behaviour, not syntax |
| `security` | Yes | `[]` for public |
| `policy` | Yes | Mirrors API_AUTHORIZATION.md; startup fails if absent |
| `requestBody` | If body | A named schema, never inline |
| `responses` | Yes | At least one 2xx and one 4xx |
| `errorCodes` | Yes | Subset of API_ERROR_FORMAT.md |
| `idempotency` | If required | Scope, TTL |
| `rateLimit` | If limited | Bucket, limit, key |

### 5.2 `x-` extensions

| Extension | Purpose |
|---|---|
| `x-error-codes` | Machine-readable list for client error mapping |
| `x-policy` | Permission, object, step-up, audit action |
| `x-idempotency` | Required, scope, TTL |
| `x-rate-limit` | Bucket and limit |
| `x-owner` | `better-auth` for library-owned routes |

Extensions are additive and do not affect generic OpenAPI tooling.

---

## 6. Document assembly

```ts
// Contract shape — not shipped code.
const document = createDocument({
  openapi: "3.1.1",
  info: {
    title: "Railway Express API",
    version: "1.0.0",              // specification semver, not /api/v1
    description: "Ticket search, reservation, booking and fulfilment.",
    contact: { name: "Platform", url: "https://example.com/support" },
    license: { name: "Proprietary" },
  },
  servers: [
    { url: "https://app.example.com/api/v1", description: "Production" },
    { url: "https://{preview}.vercel.app/api/v1", description: "Preview", variables: { preview: { default: "pr-1" } } },
    { url: "http://localhost:3001/api/v1", description: "Local" },
  ],
  tags: [
    { name: "Auth", description: "Better Auth-owned endpoints" },
    { name: "Stations" }, { name: "Trains" }, { name: "Routes" },
    { name: "Schedules" }, { name: "Trips" }, { name: "Holds" },
    { name: "Bookings" }, { name: "Payments" }, { name: "Cancellations" },
    { name: "Refunds" }, { name: "Tickets" }, { name: "Verification" },
    { name: "Admin" }, { name: "Webhooks" }, { name: "Health" },
  ],
  paths: buildPaths(operations),
  components: {
    securitySchemes: {
      sessionCookie: {
        type: "apiKey",
        in: "cookie",
        name: "<configured Better Auth session cookie>",
        description: "HttpOnly session cookie set by Better Auth.",
      },
      csrfHeader: {
        type: "apiKey",
        in: "header",
        name: "X-CSRF-Token",
        description: "Double-submit CSRF token for unsafe methods.",
      },
      webhookSignature: {
        type: "apiKey",
        in: "header",
        name: "X-Gateway-Signature",
        description: "HMAC over timestamp and raw body.",
      },
      deviceToken: {
        type: "http",
        scheme: "bearer",
        description: "Scanner device credential bound to a staff user.",
      },
    },
  },
});
```

### 6.1 Security semantics

OpenAPI can express that **either** scheme is required, but not that cookie and
CSRF are required **together** on unsafe methods. The document therefore:

- lists both `sessionCookie` and `csrfHeader` in the operation's `security`
  array (both required);
- adds `x-requires-csrf: true` for clarity;
- describes the rule in the operation description.

`security: []` marks a public operation. There is no global default security;
each operation states its own, and a lint rule rejects an operation with no
`security` key.

### 6.2 Servers and the single origin

Production has one origin: `/` web, `/api` API (ADR-022). The document's server
URL is `https://app.example.com/api/v1`. A relative server URL (`/api/v1`) is
also valid and is preferred for preview builds; the build script selects it by
environment.

### 6.3 Determinism

The generated file must be byte-stable for the same input:

| Source of non-determinism | Control |
|---|---|
| Object key order | Stable stringify with sorted keys |
| Operation order | Sorted by path, then method |
| Component order | Sorted by id |
| Timestamps | No `generatedAt` in the document |
| Absolute paths | None in descriptions or examples |
| Random ids | Examples use fixed literals |

A stable document means a pull request diff shows only real contract changes.

---

## 7. From contract to runtime validation

The API imports the same schema object:

```ts
// Contract shape — not shipped code.
router.post(
  "/holds",
  validate({ body: HoldCreateRequest, query: EmptyQuery, params: EmptyParams }),
  requirePolicy(createHold.policy),
  asyncHandler(holdController.create),
);
```

`validate` is a thin middleware:

1. selects `body`, `query` or `params`;
2. runs `schema.safeParse`;
3. on failure throws `ValidationError` with the Zod issues mapped to
   `errors[].pointer` and `errors[].code`;
4. replaces `req.body`/`req.query` with the parsed value, so downstream code sees
   defaults and normalised types;
5. never mutates the schema.

The same object is passed to `createDocument`. There is no second definition and
no code generation for validation.

### 7.1 Response validation

In development and test, responses are `safeParse`d against the response schema
before serialization. A mismatch fails the test. In production the check is off
by default for latency, but the schema still drives serialization and redaction.

### 7.2 Coverage test

A test enumerates Express routes and operation definitions and asserts:

- every route has an operation definition;
- every operation definition has a route;
- method and path match;
- the request schema identity matches;
- the policy matches the route policy.

This is what makes "generated documentation" trustworthy rather than decorative.

---

## 8. Client generation

```
railway.v1.json
   ├─ openapi-typescript → apps/web/lib/api/schema.d.ts
   └─ openapi-fetch      → apps/web/lib/api/client.ts
```

| Step | Command (illustrative) | Output |
|---|---|---|
| Generate document | `pnpm --filter @railway/contracts openapi:build` | `openapi/railway.v1.json` |
| Generate types | `pnpm --filter @railway/web openapi:types` | `schema.d.ts` |
| Type-check | `tsc --noEmit` | Fails on contract drift |
| Drift check | regenerate + `git diff --exit-code` | Fails if committed output is stale |

Rules:

1. Generated files are committed and marked `// @generated`.
2. No hand edits; a lint rule rejects edits outside the generated header.
3. The client is regenerated in the same PR that changes a schema.
4. `openapi-fetch` is wrapped by one module that adds credentials, CSRF,
   correlation id and problem parsing; feature code uses the wrapper only.

### 8.1 Enum forward-compatibility

Generated types narrow response enums to the known values. The API may add a
value within v1. Therefore:

- the web app treats a response enum as `Known | (string & {})` at the boundary;
- a UI switch has a `default` branch that renders a neutral state;
- a Zod `safeParse` in development logs an unknown value instead of crashing.

This is documented in `API_SPECIFICATION.md` §2.3 and is a client obligation,
not a server one.

---

## 9. Validation and linting

### 9.1 Structural validation

| Check | Tool | Failure |
|---|---|---|
| Valid OpenAPI 3.1.1 | `@redocly/cli lint` or an OpenAPI 3.1 schema validator | Build fails |
| JSON Schema 2020-12 correctness | validator | Build fails |
| `$ref` resolves | validator | Build fails |
| No duplicate `operationId` | Spectral | Build fails |
| No duplicate component id | generator | Build fails |

### 9.2 Project Spectral rules

| Rule | Severity |
|---|---|
| Every operation has `operationId`, `summary`, `description`, `tags` | error |
| Every operation has `security` (even `[]`) | error |
| Every operation has a 2xx and a 4xx response | error |
| Every response has a description | error |
| Every component has a description and example | error |
| No inline request/response schema where a component exists | warn |
| Servers use HTTPS outside local | error |
| No `additionalProperties: true` on request bodies | error |
| No `nullable: true` (3.0 syntax) | error |
| Paths are lowercase, hyphenated, plural nouns | warn |
| No verbs in paths | error |
| `x-error-codes` values exist in the catalogue | error |

### 9.3 Breaking-change gate

`oasdiff breaking` compares the new document with the last released document.

| Change | Classification |
|---|---|
| Add endpoint | Non-breaking |
| Add optional request field | Non-breaking |
| Add response field | Non-breaking |
| Add response enum value | Non-breaking (client tolerance required) |
| Add required request field | **Breaking** |
| Remove/rename field | **Breaking** |
| Narrow a type or enum | **Breaking** |
| Change status code | **Breaking** |
| Remove endpoint | **Breaking** |

A breaking change in v1 fails CI. The remedy is a v2 plan, not a suppression.

### 9.4 Example validation

Every `example` in the document is parsed with the schema it documents:

```
for each component with example:
  assert schema.safeParse(example).success
for each operation example:
  assert request/response schema.safeParse(example).success
```

An example that no longer matches is a failing test, not a documentation nit.

---

## 10. Serving the document

| Aspect | Decision |
|---|---|
| Artifact | `railway.v1.json`, built at deploy time, not per request |
| Endpoint | `GET /api/v1/openapi.json` |
| Cache | `public, max-age=300` + `ETag` |
| Docs UI | Scalar at `GET /api/v1/docs` |
| Access | Public or staff-only per Q-84 |
| Content type | `application/json` (the document), `text/html` (the UI) |
| Version | `info.version` is spec semver; path is `/api/v1` |

The document is never assembled from live route introspection. Introspection
would include routes that have no contract and omit schemas that are not
mounted.

### 10.1 Better Auth routes

Better Auth owns `/api/v1/auth/*`. Its routes are added to the document as
external path items with `x-owner: better-auth`, generated from the library's
own metadata where available, or described as a static external contract. They
are **not** redefined with application Zod schemas (ADR-013: one source of
truth per owner).

---

## 11. CI pipeline

```
1. lint contracts          eslint (forbidden constructs)
2. type-check              tsc --noEmit
3. build document          createDocument
4. validate document       redocly lint / schema validator
5. spectral                project ruleset
6. examples                safeParse every example
7. breaking change         oasdiff against last release
8. generate client         openapi-typescript
9. drift check             git diff --exit-code
10. contract tests         supertest + schema assertions
11. route coverage         every route ↔ every operation
```

Steps 1–9 run on every pull request. Step 10 runs against the API. Step 11 runs
in the API test suite.

### 11.1 Failure messages

A failing step names the artifact and the fix:

```
contracts: forbidden construct .transform() at src/holds/hold.ts:42
openapi: operationId "createHold" is duplicated (endpoints/holds.ts, endpoints/admin-holds.ts)
openapi: response example for HoldResponse does not parse: /items/0/fare/totalMinor expected integer
openapi: breaking change in POST /holds — request field "quoteRef" became required
client: schema.d.ts is stale; run pnpm openapi:types
```

---

## 12. Failure modes and mitigations

| Failure | Symptom | Mitigation |
|---|---|---|
| Two schemas for one resource | Document and runtime disagree | Naming rules; one export per shape |
| `.transform` sneaks in | Field missing from document | ESLint rule; review checklist |
| Response enum added | Old client crashes | Client tolerance rule; `default` branch |
| `z.object` used instead of loose/strict | Wrong `additionalProperties` | Constructor rule; Spectral check |
| Duplicate component id | Build fails, or one silently wins | Generator error; id uniqueness test |
| Huge recursive schema | Generation slow or wrong | Forbid recursion; flatten |
| Query array serialization mismatch | Server sees one string | Explicit `style: form, explode: false` |
| `z.coerce` in a response | Output type wrong | `z.coerce` allowed only in query schemas |
| Client not regenerated | Type drift | CI drift check |
| Document served from memory | Cost and inconsistency | Serve the committed artifact |
| Auth routes duplicated | Two sources of truth | `x-owner: better-auth` |
| Example drift | Docs lie | Example validation step |

---

## 13. Approval gates

- [ ] `zod-openapi` v6 + Zod 4 is approved as the generator pair.
- [ ] The prohibition on `.transform`, `z.date`, `z.bigint` and recursion in
      contracts is accepted.
- [ ] The `strictObject` request / `looseObject` response rule is accepted.
- [ ] The operation-definition format (§5) is accepted.
- [ ] The `x-` extensions are accepted.
- [ ] The committed-artifact and CI drift policy is accepted.
- [ ] Q-84 (document exposure) is resolved.
- [ ] Q-85 (major-version parallel window) is resolved.
- [ ] `API_SPECIFICATION.md`, `API_ERROR_FORMAT.md` and `API_AUTHORIZATION.md`
      are approved; this pipeline assumes their contracts.
