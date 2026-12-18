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

| Field | Rule |
|-------|------|
| `name` | non-empty string |
| `category` | non-empty string |
| `price` | number, >= 0 |
| `inStock` | boolean |

The server sets `id` (`crypto.randomUUID()`), `createdAt` and `updatedAt`; values sent by the client for them are ignored.

## Endpoints

| Method | Path | Description | Success | Errors |
|--------|------|-------------|---------|--------|
| GET | `/` | API info | 200 | |
| GET | `/api/products` | List, optional `?category=` filter | 200 | |
| GET | `/api/products/:id` | Get one | 200 | 404 |
| POST | `/api/products` | Create | 201 + `Location` | 400 |
| PUT | `/api/products/:id` | Replace (all fields required) | 200 | 400, 404 |
| PATCH | `/api/products/:id` | Partial update | 200 | 400, 404 |
| DELETE | `/api/products/:id` | Delete | 204 | 404 |

Unknown paths return 404; a known path with an unsupported method returns 405 with an `Allow` header.

### curl examples

```bash
# Info
curl http://localhost:3000/

# List, and filter by category (case-insensitive)
curl http://localhost:3000/api/products
curl "http://localhost:3000/api/products?category=electronics"

# Get one
curl http://localhost:3000/api/products/<id>

# Create
curl -i -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"USB Cable","category":"Electronics","price":4.5,"inStock":true}'

# Replace
curl -X PUT http://localhost:3000/api/products/<id> \
  -H "Content-Type: application/json" \
  -d '{"name":"USB-C Cable","category":"Electronics","price":6,"inStock":true}'

# Partial update
curl -X PATCH http://localhost:3000/api/products/<id> \
  -H "Content-Type: application/json" \
  -d '{"price":5.25}'

# Delete
curl -i -X DELETE http://localhost:3000/api/products/<id>
```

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
