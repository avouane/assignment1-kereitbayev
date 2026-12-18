const crypto = require('crypto');
const storage = require('./storage');
const { validateProduct } = require('./validate');
const { HttpError, sendJson, sendNoContent, parseBody } = require('./utils');

const BASE_PATH = '/api/products';

function notFound() {
  return new HttpError(404, 'Product not found');
}

function validationFailed(errors) {
  return new HttpError(400, 'Validation failed', errors);
}

function findIndexById(records, id) {
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) {
    throw notFound();
  }
  return index;
}

async function info(req, res) {
  sendJson(res, 200, {
    data: {
      fullName: 'Kereitbayev Ayan',
      group: 'SE-2531',
      variant: 4,
      resource: 'products',
      endpoints: [
        'GET /',
        `GET ${BASE_PATH}`,
        `GET ${BASE_PATH}/:id`,
        `POST ${BASE_PATH}`,
        `PUT ${BASE_PATH}/:id`,
        `PATCH ${BASE_PATH}/:id`,
        `DELETE ${BASE_PATH}/:id`,
      ],
    },
  });
}

async function list(req, res, params, query) {
  let records = await storage.readAll();

  const category = query.get('category');
  if (category !== null) {
    const wanted = category.toLowerCase();
    records = records.filter((record) => record.category.toLowerCase() === wanted);
  }

  sendJson(res, 200, { count: records.length, data: records });
}

async function getOne(req, res, params) {
  const records = await storage.readAll();
  const index = findIndexById(records, params.id);
  sendJson(res, 200, { data: records[index] });
}

async function create(req, res) {
  const body = await parseBody(req);
  const { errors, value } = validateProduct(body);
  if (errors.length > 0) {
    throw validationFailed(errors);
  }

  const now = new Date().toISOString();
  const product = {
    id: crypto.randomUUID(),
    ...value,
    createdAt: now,
    updatedAt: now,
  };

  await storage.withLock(async () => {
    const records = await storage.readAll();
    records.push(product);
    await storage.writeAll(records);
  });

  sendJson(res, 201, { data: product }, { Location: `${BASE_PATH}/${product.id}` });
}

// Replaces the record with the id using buildNext(existing); the 404 check and the write happen under one lock.
function updateRecord(id, buildNext) {
  return storage.withLock(async () => {
    const records = await storage.readAll();
    const index = findIndexById(records, id);
    records[index] = buildNext(records[index]);
    await storage.writeAll(records);
    return records[index];
  });
}

async function ensureExists(id) {
  findIndexById(await storage.readAll(), id);
}

async function replace(req, res, params) {
  await ensureExists(params.id);

  const body = await parseBody(req);
  const { errors, value } = validateProduct(body);
  if (errors.length > 0) {
    throw validationFailed(errors);
  }

  const updated = await updateRecord(params.id, (existing) => ({
    id: existing.id,
    ...value,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  }));

  sendJson(res, 200, { data: updated });
}

async function patch(req, res, params) {
  await ensureExists(params.id);

  const body = await parseBody(req);
  const { errors, value } = validateProduct(body, { partial: true });
  if (errors.length > 0) {
    throw validationFailed(errors);
  }

  const updated = await updateRecord(params.id, (existing) => ({
    ...existing,
    ...value,
    updatedAt: new Date().toISOString(),
  }));

  sendJson(res, 200, { data: updated });
}

async function remove(req, res, params) {
  await storage.withLock(async () => {
    const records = await storage.readAll();
    const index = findIndexById(records, params.id);
    records.splice(index, 1);
    await storage.writeAll(records);
  });

  sendNoContent(res);
}

module.exports = { info, list, getOne, create, replace, patch, remove };
