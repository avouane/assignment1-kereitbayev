# Assignment 1 - Products API (pure Node.js)

- **Full name:** Kereitbayev Ayan
- **Group:** SE-2531
- **Last digit of student ID:** 4 (student ID 254454)
- **Variant:** 4, Products, `/api/products`, filter by `category`

A small JSON REST API built with only the Node.js built-in modules (no Express, no runtime dependencies). Data is stored in `data/products.json`.

## Install and run

Requires Node.js 22 or newer.

```bash
npm install      # nothing to install, dependencies is empty
npm start        # starts the server on PORT or 3000
npm run dev      # same, with auto-restart (node --watch)
```

Use another port with `PORT=4000 npm start`.

## Product fields

| Field | Required | Rule |
|-------|----------|------|
| `name` | yes | non-empty string |
| `category` | yes | non-empty string |
| `price` | yes | number, >= 0 |
| `inStock` | no | boolean (checked when it is sent) |

The server sets `id` (`crypto.randomUUID()`), `createdAt` and `updatedAt`; values sent by the client for them are ignored, and so are fields that are not listed above.

## Endpoints

Replace `<id>` with a real product id. Errors: 404 for an unknown path, 405 with an `Allow` header for an unsupported method.

| Method | Path | Description | Success | Errors | curl example |
|--------|------|-------------|---------|--------|--------------|
| GET | `/` | API info | 200 | | `curl http://localhost:3000/` |
| GET | `/api/products` | List, optional `?category=` filter (case-insensitive) | 200 | | `curl "http://localhost:3000/api/products?category=electronics"` |
| GET | `/api/products/:id` | Get one | 200 | 404 | `curl http://localhost:3000/api/products/<id>` |
| POST | `/api/products` | Create | 201 + `Location` | 400 | `curl -i -X POST http://localhost:3000/api/products -H "Content-Type: application/json" -d '{"name":"USB Cable","category":"Electronics","price":4.5}'` |
| PUT | `/api/products/:id` | Replace (all required fields) | 200 | 400, 404 | `curl -X PUT http://localhost:3000/api/products/<id> -H "Content-Type: application/json" -d '{"name":"USB-C Cable","category":"Electronics","price":6,"inStock":true}'` |
| PATCH | `/api/products/:id` | Update only the fields sent | 200 | 400, 404 | `curl -X PATCH http://localhost:3000/api/products/<id> -H "Content-Type: application/json" -d '{"price":5.25}'` |
| DELETE | `/api/products/:id` | Delete | 204 | 404 | `curl -i -X DELETE http://localhost:3000/api/products/<id>` |

On Windows PowerShell use `curl.exe` and the Postman collection instead of these one-liners.

## Response format

```json
{ "data": { "id": "...", "name": "...", "category": "...", "price": 1, "inStock": true, "createdAt": "...", "updatedAt": "..." } }
{ "count": 2, "data": [ ] }
{ "error": { "status": 400, "message": "Validation failed", "details": ["name is required"] } }
```

## Project structure

```
src/server.js    creates the server, logger, top-level error handling
src/router.js    matches method + path to a handler (404 / 405)
src/handlers.js  one function per endpoint
src/storage.js   readAll() / writeAll() with fs/promises
src/validate.js  validation rules for the Product resource
src/utils.js     sendJson(), parseBody(), HttpError
data/products.json   sample data (6 records)
postman/assignment1.postman_collection.json   Postman collection v2.1
```

## AI usage statement

Claude (Anthropic) was used to help plan and write the code, the README and the Postman collection. I reviewed, tested and can explain all of it.
