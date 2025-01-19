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
const receptionist_key = process.env.receptionist_key || isUndefined("receptionist_key");
const observer_key = process.env.observer_key || isUndefined("observer_key");
const safety_key = process.env.safety_key || isUndefined("safety_key");
if (any_key_undefined) process.exit();

const IN_DEV_MODE = process.env.NODE_ENV == "DEVELOPMENT"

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
  const exists = await fs.promises.access(filePath).then(...toBool);
  const found = !pathTraversal && exists;
  const streamPath = found ? filePath : path.join(STATIC_PATH, "404.html");
  const ext = path.extname(streamPath).substring(1).toLowerCase();
  const stream = fs.createReadStream(streamPath);
  return { found, ext, stream };
};

const server = http.createServer(app);

app.use(async (req, res) => {
  let session = (req.headers.cookie !== undefined && JSON.parse(req.headers.cookie)) || undefined;
  if (req.url.endsWith(".html")) url = "/404.html";
  if (!req.url.includes(".")) {
    switch (req.url) {
      case "/front-desk": if (isLoggedIn(session, "reception")) req.url += ".html"; break;
      case "/race-control": if (isLoggedIn(session, "safety")) req.url += ".html"; break;
      case "/lap-line-tracker": if (isLoggedIn(session, "observer")) req.url += ".html"; break;
	
      case "/login":
      case "/leader-board":
      case "/next-race":
      case "/race-countdown":
      case "/race-flags":
      case "/countdown": req.url += ".html"; break;

      default: req.url = "/404.html"
    }
  }

  const file = await prepareFile(req.url);
  const statusCode = file.found ? 200 : 404;
  const mimeType = MIME_TYPES[file.ext] || MIME_TYPES.default;
  res.writeHead(statusCode, { "Content-Type": mimeType });
  file.stream.pipe(res);
  console.log(`-----\n${req.method} ${req.url} ${statusCode}`);
});

const PORT = 8000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://127.0.0.1:${PORT}/`);
});

let sessions = {
  reception: [],
  observer: [],
  safety: []
};

const SESSION_FILE_PATH = './login-uuids'
function loadLoginSessions() {
  try {
    const json = fs.readFileSync(SESSION_FILE_PATH, 'utf8')
    if (json) sessions = JSON.parse(json)
  } catch (err) {
    console.log('no previous sessions')
  }
}

loadLoginSessions()
console.log(sessions)

function saveLoginSessions() {
  fs.writeFileSync(SESSION_FILE_PATH, JSON.stringify(sessions), 'utf8')
}

const io = new Server(server);
io.on("connection", function (socket) {
  socket.on("login", function (key) {
    let id = uuidv7();
    switch (key) {
      case receptionist_key:
        sessions.reception.push(id);
        socket.emit("login response", { name: "reception", id });
        break;
      case observer_key:
        sessions.observer.push(id);
        socket.emit("login response", { name: "observer", id });
        break;
      case safety_key:
        sessions.safety.push(id);
        socket.emit("login response", { name: "safety", id });
        break;
      default:
        setTimeout(function () {
          socket.emit("login response", {});
        }, 500);
    }
  });
  socket.on("logout", function (session) {
    // delete uuid of session
    sessions[session.name].splice(sessions[session.name].indexOf(session.id), 1)
  });
});

io.on('connection', (socket) => {
  socket.on('flag-change', (data) => {
    io.emit('flag-change', data);
  });
});

['SIGINT', 'SIGUSR1', 'SIGUSR2', 'uncaughtException', 'SIGTERM'].forEach((eventType) => {
  process.on(eventType, function(...args) {
    console.log(...args)
    console.log(sessions)
    saveLoginSessions()
    console.log('-----server closed\n\n\n')
    process.exit()
  })
})
