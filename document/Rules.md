# CYBER-DNA | Project Rules, Standards & Compliance Guidelines (Rules.md)

---

## 1. Engineering Principles & Code Architecture

### 1.1 TypeScript Strictness & Type Safety
1. **No Implicit `any`**: All function signatures, props, state variables, and graph payloads must possess explicit type declarations.
2. **Interface Parity**: Frontend models (`NodeData`, `EdgeData`, `TxRecord`) in `frontend/src/NetworkApp.tsx` must maintain 100% field parity with backend Pydantic models in `backend/main.py`.
3. **Immutable State Updates**: React state updates must never mutate existing objects in-place. Always use shallow/deep copies:
   ```typescript
   // Correct
   setFrozenNodes((prev) => ({ ...prev, [nodeId]: true }));
   
   // Incorrect
   frozenNodes[nodeId] = true;
   ```

### 1.2 Python & FastAPI Backend Standards
1. **Pydantic v2 First**: All incoming request bodies and outgoing responses must be typed and validated using Pydantic models with field constraints.
2. **Standard HTTP Response Codes**:
   - `200 OK` for data retrieval and report generation.
   - `200/204` for successful freeze updates.
   - `404 Not Found` for nonexistent node identifiers.
   - `422 Unprocessable Entity` for schema validation failures.
3. **Deterministic Timestamps**: All backend timestamps must use ISO-8601 UTC representation (`datetime.utcnow().isoformat()`).

---

## 2. 3D WebGL & Three.js Performance Rules (CRITICAL)

To sustain a rock-solid **60 FPS** across standard laptops and police cyber cell workstations without dedicated GPUs, all developers must adhere to the following 3D WebGL rules:

> [!CAUTION]
> **RULE 1: Zero Object Allocation Inside `useFrame`**
> Never instantiate new objects, vectors, arrays, or materials inside the `useFrame` callback loop. Instantiating objects inside `useFrame` triggers garbage collection thrashing and visual stutter.
> 
> ```typescript
> // INCORRECT (Triggers GC stutter at 60 FPS):
> useFrame(() => {
>   const v = new THREE.Vector3(start[0], start[1], start[2]); // FORBIDDEN
> });
> 
> // CORRECT:
> const sv = useMemo(() => new THREE.Vector3(...start), [start]);
> useFrame(({ clock }) => {
>   refs[i].current?.position.lerpVectors(sv, ev, t);
> });
> ```

> [!IMPORTANT]
> **RULE 2: Geometry & Vector Memoization**
> Vectors, points arrays, and complex geometries must always be memoized using React’s `useMemo` with appropriate dependency arrays.

> [!TIP]
> **RULE 3: Particle Throttling on Edges**
> Cap edge flow particles to a maximum of 3 spheres per edge. Dim non-active edges (`opacity: 0.04`) and suppress particle rendering on dimmed lines to conserve GPU fragment shader cycles:
> ```typescript
> {!isDimmed && isActive !== false && [0, 1, 2].map((i) => ( ... ))}
> ```

> [!NOTE]
> **RULE 4: HTML Billboard Distance Clamping**
> When rendering projected 2D HTML tags over 3D nodes using Drei’s `<Html>`, always set `distanceFactor={14}` and `zIndexRange={[100, 0]}`. This prevents text overlap, unclutters the viewport when zooming out, and preserves label legibility.

---

## 3. Forensic Chain-of-Custody & Evidence Compliance Rules

CYBER-DNA dossiers are designed for submission before judicial magistrates and bank nodal authorities. Legal admissibility depends on strict adherence to statutory rules:

### 3.1 Section 65B Indian Evidence Act Compliance
1. **Deterministic Hashing**: When computing the evidence certificate, dictionary keys must be sorted deterministically:
   ```python
   cert_payload = f"{req.node_id}:{req.node_label}:{timestamp}:{json.dumps(req.details, sort_keys=True)}"
   sha256_hash = hashlib.sha256(cert_payload.encode()).hexdigest()
   ```
2. **Immutable Timestamps**: The generated timestamp must be embedded into the report text and locked against alteration.
3. **Digital Signature Hash**: The certificate must expose the full 64-character SHA-256 digest alongside shortened signature verification blocks (`hash[:24]...hash[-8:]`).

### 3.2 Statutory Legal Referencing Standards
Every generated seizure brief must explicitly cite:
- **Section 102 Code of Criminal Procedure (CrPC)**: Police power to seize suspect property / freeze bank accounts.
- **Section 91 Code of Criminal Procedure (CrPC)**: Production of account opening forms, KYC documents, and CCTV footage.
- **Section 67C Information Technology Act**: Preservation of server logs, IP records, and MAC identifiers for 180 days.
- **Section 65B Indian Evidence Act**: Admissibility of computer-generated electronic records.

---

## 4. Security, Privacy & PII Handling Rules

### 4.1 Personally Identifiable Information (PII) Masking
1. **Telephone / Mobile Numbers**: Must be masked showing only country code and the first 5 digits:
   - Allowed: `+91-98765XXXXX`
   - Disallowed: `+91-9876543210`
2. **Bank Account Numbers**: Must mask all except the last 4 digits:
   - Allowed: `XX5412` or `AC-****5412`
   - Disallowed: `5010041289125412`
3. **National Identity Identifiers (Aadhaar / PAN)**: Raw Aadhaar numbers must never be displayed. Display only verification flags: `Forged Aadhaar (Flagged UIDAI)`.

### 4.2 Application Hardening & Input Sanitization
1. **Cross-Origin Resource Sharing (CORS)**:
   - In development: `allow_origins=["*"]`
   - In production: Restrict `allow_origins` strictly to designated police internal domains and VPN IP subnets.
2. **Markdown XSS Prevention**: When rendering generated seizure briefs or investigator notes in the frontend UI, sanitize inputs to block malicious `<script>` or `javascript:` injection.

---

## 5. Git, Workflow & Code Quality Standards

### 5.1 Conventional Commit Messages
Commit messages must follow the Conventional Commits specification:
- `feat: add betweenness centrality node ranking in sidebar`
- `fix: correct particle lerp direction on reverse edges`
- `perf: eliminate Vector3 allocations inside useFrame render loop`
- `docs: update Section 65B statutory compliance references`
- `style: refine cyber dark mode glow shadows on selected nodes`

### 5.2 Pull Request (PR) Quality Checklist
Before merging any PR into `main`:
- [ ] Code passes static analysis without errors: `npm run lint` (oxlint).
- [ ] Production bundle compiles cleanly: `npm run build`.
- [ ] 3D Canvas maintains 60 FPS during node selection and camera orbit.
- [ ] All PII fields adhere to masking rules.
- [ ] New REST endpoints are covered by Pydantic validation models.
