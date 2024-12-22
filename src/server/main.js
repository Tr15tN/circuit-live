import * as fs from "node:fs";
import * as http from "node:http";
import * as path from "node:path";
import { Server } from "socket.io";
import { v7 as uuidv7 } from 'uuid';
import express from 'express';
import bodyParser from 'body-parser';
import driverRoutes from './routes/drivers.js'; 
import sessionsRouter from './routes/sessions.js';
import dotenv from 'dotenv';

dotenv.config(); 

let any_key_undefined = false;
function isUndefined(key) { console.log(`${key} not defined`); any_key_undefined = true; }
let receptionist_key = process.env.receptionist_key || isUndefined("receptionist_key");
let observer_key = process.env.observer_key || isUndefined("observer_key");
let safety_key = process.env.safety_key || isUndefined("safety_key");
if (any_key_undefined) process.exit();

const PORT = 8000;
const app = express();
app.use(bodyParser.json());
app.use('/api', driverRoutes);
app.use('/api', sessionsRouter);

const MIME_TYPES = {
  default: "application/octet-stream",
  html: "text/html charset=UTF-8",
  js: "application/javascript",
  css: "text/css",
  png: "image/png",
  jpg: "image/jpg",
  gif: "image/gif",
  ico: "image/x-icon",
  svg: "image/svg+xml",
};

const STATIC_PATH = path.join(process.cwd(), "./src/client");

const toBool = [() => true, () => false];

function isLoggedIn(cookie, name) {
  return cookie !== undefined && cookie.name === name && sessions[name].includes(cookie.id);
}

const prepareFile = async (url) => {
  const paths = [STATIC_PATH, url];
  const filePath = path.join(...paths);
  const pathTraversal = !filePath.startsWith(STATIC_PATH);

  // Check if the path is a directory
  try {
    const stats = await fs.promises.stat(filePath);
    if (stats.isDirectory()) {
      throw new Error('Path is a directory');
    }
  } catch (err) {
    console.error(err);
    return { found: false, ext: 'html', stream: fs.createReadStream(path.join(STATIC_PATH, "404.html")) };
  }

  const exists = await fs.promises.access(filePath).then(...toBool);
  const found = !pathTraversal && exists;
  const streamPath = found ? filePath : path.join(STATIC_PATH, "404.html");
  const ext = path.extname(streamPath).substring(1).toLowerCase();
  const stream = fs.createReadStream(streamPath);
  return { found, ext, stream };
};

const server = http.createServer(app);

app.use(async (req, res) => {
  let url = req.url;
  let cookie = (req.headers.cookie !== undefined && JSON.parse(req.headers.cookie)) || undefined;
  if (url.endsWith(".html")) url = "/404.html";
  if (!url.includes(".")) {
    switch (url) {
      case "/login": url += ".html"; break;
      case "/leader-board": url += ".html"; break;
      case "/next-race": url += ".html"; break;
      case "/race-countdown": url += ".html"; break;
      case "/race-flags": url += ".html"; break;
      case "/countdown": url += ".html"; break;

      case "/front-desk": if (isLoggedIn(cookie, "reception")) url += ".html"; break;
      case "/race-control": if (isLoggedIn(cookie, "safety")) url += ".html"; break;
      case "/lap-line-tracker": if (isLoggedIn(cookie, "observer")) url += ".html"; break;
    }
  }

  const file = await prepareFile(url);
  const statusCode = file.found ? 200 : 404;
  const mimeType = MIME_TYPES[file.ext] || MIME_TYPES.default;
  res.writeHead(statusCode, { "Content-Type": mimeType });
  file.stream.pipe(res);
  console.log(`-----\n${req.method} ${req.url} ${statusCode}`);
});

server.listen(PORT, () => {
  console.log(`Server running at http://127.0.0.1:${PORT}/`);
});

let sessions = {
  reception: [],
  observer: [],
  safety: []
};

const io = new Server(server);
io.on("connection", function (socket) {
  socket.on("login", function (key) {
    let id = uuidv7();
    switch (key) {
      case receptionist_key:
        sessions.reception.push(id);
        socket.emit("login response", { name: "reception", id: id });
        break;
      case observer_key:
        sessions.observer.push(id);
        socket.emit("login response", { name: "observer", id: id });
        break;
      case safety_key:
        sessions.safety.push(id);
        socket.emit("login response", { name: "safety", id: id });
        break;
      default:
        setTimeout(function () {
          socket.emit("login response", {});
        }, 500);
    }
  });
  socket.on("logout", function (session) {
    sessions[session.name].remove(session.id);
  });
});

io.on('connection', (socket) => {
  socket.on('flag-change', (data) => {
    io.emit('flag-change', data);
  });
});