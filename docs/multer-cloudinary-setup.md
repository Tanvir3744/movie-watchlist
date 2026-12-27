# Multer + Cloudinary setup (movie poster upload)

Set up on 2026-12-23, following "Movie poster upload plan", adapted to this project's structure.

## 1. Packages

```bash
npm install cloudinary multer file-type
```

| Package | Version | Why |
| --- | --- | --- |
| `multer` | 2.5.0 | Reads `multipart/form-data` (file uploads). `express.json()` can't read files. |
| `cloudinary` | 2.12.0 | SDK to upload and delete images in Cloudinary. |
| `file-type` | 22.4.0 | Detects the real file type from its first bytes (magic bytes). |

## 2. Environment variables

In `.env` (fill in from Cloudinary dashboard → Settings → API Keys), in `.env.example` (empty), and in Vercel → Project → Settings → Environment Variables:

```
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

If they're missing, the server logs a warning at startup and uploads return `502 Image upload failed`.

## 3. Database (migration `add_movie_poster`)

- `User.role`: enum `Role { USER, ADMIN }`, default `USER`. **New**: the plan assumed an admin role existed; this project had none.
- `Movie.posterUrl` already existed (column `poster_url`) and is reused.
- New on `Movie`: `posterPublicId` (`poster_public_id`), `posterWidth` (`poster_width`), `posterHeight` (`poster_height`). All optional.

After changing the schema: `npx prisma migrate dev --name ...` and then `npx prisma generate` (Prisma 7 doesn't generate automatically).

**Making someone an admin** (there's no endpoint for it, on purpose). Use Prisma Studio (`npx prisma studio` → User → role → ADMIN), or SQL:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
```

The user doesn't need to log in again: `authMiddleware` reads the user fresh from the database on every request.

## 4. Files

| File | New/changed | What it does |
| --- | --- | --- |
| `src/config/cloudinary.js` | new | Configures the Cloudinary SDK from env (`secure: true`), exports it. |
| `src/middleware/uploadImage.js` | new | Multer: memory storage, 2 MB, 1 file, JPEG/PNG/WebP filter. Exports `uploadPoster`: `upload.any()` plus `req.file = req.files[0]`, so one file is accepted under **any** form key (changed 2026-12-27; was `upload.single("poster")`). |
| `src/services/upload.service.js` | new | `uploadImage(buffer, { folder })`: magic-byte check, then `upload_stream` → `{ publicId, url, width, height }`. `deleteImage(publicId)` never throws. |
| `src/utils/AppError.js` | new | `new AppError(status, message)`: an error that carries an HTTP status. |
| `src/middleware/errorHandler.js` | new | Turns `AppError`, `MulterError` and unknown errors into JSON. Registered last in `server.js`. |
| `src/middleware/authorize.js` | new | `authorize("ADMIN")`: 403 unless `req.user.role` is allowed. Runs after `authMiddleware`. |
| `src/validators/movie_zod_validation.js` | changed | Added `movieIdParamsSchema` (`id` must be a UUID). |
| `src/controller/movie_controller.js` | changed | Added `uploadMoviePoster` (upload new → save DB → delete old) and `deleteMoviePoster`. The poster logic lives here; there's no separate movie service. |
| `src/Routes/movieRoutes.js` | changed | Added the two poster routes. |
| `src/server.js` | changed | `app.use(errorHandler)` after all routes. |

## 5. Endpoints

| Method | Route | Middleware, in order |
| --- | --- | --- |
| `PUT` | `/api/movies/:id/poster` | `authMiddleware` → `authorize("ADMIN")` → `validateRequest(movieIdParamsSchema, "params")` → `uploadPoster` → `uploadMoviePoster` |
| `DELETE` | `/api/movies/:id/poster` | `authMiddleware` → `authorize("ADMIN")` → `validateRequest(movieIdParamsSchema, "params")` → `deleteMoviePoster` |

Auth and validation run before multer, so rejected requests never get their file read into memory.

## 6. Request flow (PUT)

1. `authMiddleware`: no or expired `sid` cookie → 401.
2. `authorize("ADMIN")`: not an admin → 403.
3. `validateRequest(..., "params")`: id isn't a UUID → 400. Valid → `req.validatedParams.id`.
4. `uploadPoster` (multer): over 2 MB → 413, 2 files → 400, claimed type not an image → 415. OK → `req.file.buffer`.
5. `uploadMoviePoster`: no `req.file` → 400.
6. Still in `uploadMoviePoster`: movie missing → 404. Real bytes not JPEG/PNG/WebP → 415. Cloudinary fails → 502. DB update fails → the new image is deleted, then 500. Success → old image deleted, 200 with the movie.

Errors thrown in steps 4 and 6 (multer, `uploadImage`, Prisma) reach `errorHandler` (Express 5 forwards async errors automatically).

## 7. Errors

| Status | When |
| --- | --- |
| 400 | Invalid id, no file, more than one file |
| 401 | Not logged in |
| 403 | Logged in, not admin |
| 404 | Movie doesn't exist |
| 413 | File over 2 MB |
| 415 | Not JPEG/PNG/WebP (claimed type or real bytes) |
| 502 | Cloudinary failed (also: missing or wrong env keys) |

## 8. Frontend

`<img src={posterUrl} width={posterWidth} height={posterHeight}>` (width and height stop the layout jumping).
Smaller images: insert `f_auto,q_auto,w_500/` after `/upload/` in the URL.

## 9. Testing (Postman)

Log in as an admin first. Then Body → form-data, one row with type File. The key name doesn't matter (`poster`, `poster_image`…).
Local note: when `NODE_ENV=production` the `sid` cookie is `secure` and is only sent over https, so test locally with `NODE_ENV=development`.

Verified on 2026-12-27 after the field-name change: keys `poster_image`, `Poster`, `poster ` (with a space) and `poster` → 200; two files → 400; no file → 400; fake `.jpg` → 415; 5 MB → 413.

Verified on 2026-12-23 (without Cloudinary keys; at that time the key had to be `poster`): 401, 403, 400 (bad id, no file, field `image`, 2 files), 404, 415 (PDF, `.txt` renamed `.jpg`), 413 (5 MB), 502 (valid JPEG, no keys).
Verified on 2026-12-27 (with Cloudinary keys): upload → 200, URL opens as an image; re-upload → new URL, old image gone from Cloudinary; DELETE → fields `null`, image gone from Cloudinary.

## 10. Not done (and why)

- **Delete the poster when a movie is deleted**: there's no delete-movie endpoint yet. When you add one, read `posterPublicId` first, delete the movie, then call `deleteImage(posterPublicId)` (from `upload.service.js`).
## Seed data (changed 2026-12-27)

- `prisma/seed.js` no longer sets `posterUrl`: seeded movies start without a poster, and an admin uploads them with `PUT /api/movies/:id/poster`.
- The old fake `https://example.com/...` URLs were cleared from the database (`posterUrl` set to `null` where `posterPublicId` was null).
- The seed skips movies whose title already exists, so running `npm run seed:movies` again creates no duplicates.

## Reuse for other images (e.g. avatars)

Reuse the same `upload` in `uploadImage.js` for an `uploadAvatar` middleware, call `uploadImage(buffer, { folder: "movie-server/avatars" })`, store the `publicId`/`url` on the model, and delete the old image after replacing.
