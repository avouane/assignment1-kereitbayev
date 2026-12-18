const http = require('http');
const { resolve } = require('./router');
const { HttpError, sendError } = require('./utils');

const PORT = process.env.PORT || 3000;

function logRequest(req, res, startedAt) {
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
  });
}

function handleError(res, err) {
  if (res.headersSent) {
    res.end();
    return;
  }
  if (err instanceof HttpError) {
    sendError(res, err.status, err.message, err.details, err.headers);
    return;
  }
  console.error(err);
  sendError(res, 500, 'Internal server error');
}

const server = http.createServer(async (req, res) => {
  logRequest(req, res, Date.now());

  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const { handler, params } = resolve(req.method, url.pathname);
    await handler(req, res, params, url.searchParams);
  } catch (err) {
    handleError(res, err);
  }
});

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
