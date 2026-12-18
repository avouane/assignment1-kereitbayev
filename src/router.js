const handlers = require('./handlers');
const { HttpError } = require('./utils');

const routes = [
  { method: 'GET', pattern: '/', handler: handlers.info },
  { method: 'GET', pattern: '/api/products', handler: handlers.list },
  { method: 'POST', pattern: '/api/products', handler: handlers.create },
  { method: 'GET', pattern: '/api/products/:id', handler: handlers.getOne },
  { method: 'PUT', pattern: '/api/products/:id', handler: handlers.replace },
  { method: 'PATCH', pattern: '/api/products/:id', handler: handlers.patch },
  { method: 'DELETE', pattern: '/api/products/:id', handler: handlers.remove },
];

function splitPath(pathname) {
  return pathname.split('/').filter(Boolean);
}

// Returns an object with the :params if the path matches the pattern, otherwise null.
function matchPath(pattern, pathname) {
  const patternParts = splitPath(pattern);
  const pathParts = splitPath(pathname);

  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < patternParts.length; i += 1) {
    if (patternParts[i].startsWith(':')) {
      try {
        params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
      } catch {
        return null;
      }
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

function resolve(method, pathname) {
  const allowed = [];
  let found = null;

  for (const route of routes) {
    const params = matchPath(route.pattern, pathname);
    if (params === null) {
      continue;
    }
    allowed.push(route.method);
    if (route.method === method) {
      found = { handler: route.handler, params };
    }
  }

  if (found) {
    return found;
  }
  if (allowed.length > 0) {
    throw new HttpError(405, 'Method not allowed', undefined, { Allow: allowed.join(', ') });
  }
  throw new HttpError(404, 'Route not found');
}

module.exports = { resolve };
