# Security Summary

**Reviewed Files**: 27
**Issues Resolved**: 4

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Non-String Input Validation | `src/utils/posterLogic.ts` | 20–95 | `validateCutInput` and `sanitizePosterCopy` called `.trim()` or `.replace()` without checking field types or stripping control characters, which could trigger an unhandled `TypeError` when given non-string JSON values (e.g., objects or arrays). | Medium | Fixed | Added `typeof ... === 'string'` runtime checks (`cleanUserField`, `stripDisallowedTokens`), stripped ASCII control characters, and guarded `validateCutInput` / `sanitizePosterCopy` against non-object payloads. |
| API Error Boundary & Unknown Routes | `server.ts` | 15–77 | Malformed JSON bodies or unexpected payload sizes could fall through to default HTML error output, and unknown `/api/*` paths in production fell through to the SPA HTML fallback. | Medium | Fixed | Added plain-object request validation, explicit JSON `400`/`413` error handling, defensive response headers (`X-Content-Type-Options`, `Referrer-Policy`, disabled `X-Powered-By`), and a JSON `404` handler for `/api/*`. |
| Client File Upload Validation | `src/components/MicroForm.tsx`, `src/components/PosterStudio.tsx` | 135–169 | Photo upload inputs accepted arbitrary `image/*` files (including SVGs or oversized files) without validating MIME type or byte size before reading them into memory. | Low | Fixed | Added `validateImageFile` restricting uploads to raster image types (`PNG`, `JPEG`, `WebP`, `GIF`, `AVIF`, excluding SVG) under 15 MB, with user-facing error feedback. |
| Image Source Scheme Validation | `src/components/HalftoneImage.tsx` | 45–175 | The canvas portrait processor assigned `src` directly to an `Image` element without verifying that the string used a safe local scheme. | Low | Fixed | Enforced `isSafeImageSrc` so only validated `data:image/*` (non-SVG) and `blob:` URLs are loaded or rendered. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server/geminiService.ts`, `.env.example` | `GEMINI_API_KEY` is read strictly on the server via `process.env` and never bundled into or sent to the browser. |
| Safe Output Rendering | `src/components/posters/*.tsx`, `src/components/HalftoneImage.tsx` | All AI-generated and user-supplied text is rendered through React JSX text bindings (no raw HTML injection) and sanitized by `sanitizePosterCopy`. |
| Dependency Security | `package.json`, `bun.lock` | `bun audit` checked all 262 installed packages and reported zero known vulnerabilities. |
| Production Build & Runtime | `package.json`, `server.ts` | `"build": "vite build"` outputs cleanly to `dist/`, `"start": "node server.ts"` runs natively on Node 22 (`0.0.0.0:3000`), and `NODE_ENV=production` serves `dist/` alongside `/api/*` endpoints. |

## PoC Verification

### 1. Non-String JSON Payload Handling in `POST /api/generate-cut`

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Runtime Type Validation on API Input |
| Impact | Medium |
| Affected File | `server.ts:43-55`, `src/utils/posterLogic.ts:20-95` |
| Test Scenario | `POST /api/generate-cut` with `{"genre":"Indie Comedy","plotTwist":{"$gt":""},"sideQuest":"coding","signatureExcuse":"wifi","leadName":"MAYA","energyWord":"CALM"}` |

#### How It Was Fixed
`server.ts` verifies that `req.body` is a plain object before passing it to `validateCutInput`, and `cleanUserField` / `stripDisallowedTokens` in `src/utils/posterLogic.ts` reject any non-string field and strip ASCII control characters before validation.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Malformed payload arrives at `POST /api/generate-cut` in `server.ts:42` | Plain-object body check passes at `server.ts:43` |
| 2 | `validateCutInput` calls `cleanUserField(safeRaw.plotTwist, ...)` at `src/utils/posterLogic.ts:66` | `typeof value !== 'string'` returns `''` at `src/utils/posterLogic.ts:32` |
| 3 | Empty cleaned `plotTwist` adds a field validation error at `src/utils/posterLogic.ts:67-69` | Returns HTTP `400` JSON with `fieldErrors.plotTwist`; **Handled Safely** |

#### Conclusion
**Fix Verified** - Non-string or object-shaped field values are rejected with a clean HTTP `400` validation response without crashing the server.

---

### 2. Malformed JSON & Unknown API Route Error Boundaries

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unhandled Parser Errors / SPA Fallback on Unknown API Paths |
| Impact | Medium |
| Affected File | `server.ts:26-36`, `server.ts:75-77` |
| Test Scenario | `POST /api/generate-cut` with body `{bad` and `GET /api/unknown` under `NODE_ENV=production` |

#### How It Was Fixed
Added Express error-handling middleware that catches JSON `SyntaxError` (`400`) and oversized bodies (`413`) with fixed JSON messages, plus an `app.all('/api/*', ...)` fallback returning JSON `404`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `{bad` triggers `express.json()` `SyntaxError` at `server.ts:23` | Caught by error middleware at `server.ts:27` and returns `400 {"error":"Invalid JSON request body."}` |
| 2 | `GET /api/unknown` bypasses `/api/health` and `/api/generate-cut` | Matched by `app.all('/api/*', ...)` at `server.ts:75` before the production static/SPA catch-all |
| 3 | Response sent to caller | Returns `404 {"error":"API endpoint not found."}` with no stack trace or HTML leak; **Handled Safely** |

#### Conclusion
**Fix Verified** - Both malformed JSON requests and unknown API endpoints return structured JSON error responses without exposing stack traces.

---

### 3. Client Image Upload & Source Scheme Restrictions

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unrestricted File Upload & Image Source Handling |
| Impact | Low |
| Affected File | `src/utils/posterLogic.ts:278-307`, `src/components/MicroForm.tsx:135-160`, `src/components/PosterStudio.tsx:154-179`, `src/components/HalftoneImage.tsx:45-175` |
| Test Scenario | Passing `image/svg+xml`, oversized (`>15 MB`) files, or `javascript:` / remote URLs to upload validation or `HalftoneImage` |

#### How It Was Fixed
Added `validateImageFile` and `isSafeImageSrc` in `src/utils/posterLogic.ts` and wired them into both upload handlers and `HalftoneImage`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | File selected in `MicroForm.tsx:135` or `PosterStudio.tsx:154` | `validateImageFile(file)` checks MIME type (`image/*`, non-SVG) and size (`1 B` – `15 MB`) |
| 2 | Invalid file triggers inline `stepError` or studio toast and aborts `FileReader` | File is never read into state |
| 3 | `HalftoneImage.tsx:45` and `170` check `isSafeImageSrc(src)` | Non-`blob:` and non-raster `data:image/` URLs return `null` without creating an image load; **Handled Safely** |

#### Conclusion
**Fix Verified** - Only size-bounded raster images and local `data:image/*` / `blob:` sources are accepted and processed on the client.
