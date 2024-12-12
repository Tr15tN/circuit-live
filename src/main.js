import * as fs from "node:fs";
import * as http from "node:http";
import * as path from "node:path";
import { Server } from "socket.io"
import { v7 as uuidv7 } from 'uuid';


let any_key_undefined = false
function is_undefined(key){ console.log(`${key} not defined`); any_key_undefined = true }
let receptionist_key = process.env.receptionist_key || is_undefined("receptionist_key")
let observer_key     = process.env.observer_key     || is_undefined("observer_key")
let safety_key       = process.env.safety_key       || is_undefined("safety_key")
if (any_key_undefined) process.exit()

// modified from
// https://developer.mozilla.org/en-US/docs/Learn/Server-side/Node_server_without_framework
const PORT = 8000;

const MIME_TYPES = {
  default: "application/octet-stream",
  html:"text/html; charset=UTF-8",
  js:  "application/javascript",
  css: "text/css",
  png: "image/png",
  jpg: "image/jpg",
  gif: "image/gif",
  ico: "image/x-icon",
  svg: "image/svg+xml",
};

const STATIC_PATH = path.join(process.cwd(), "./src/client");

const toBool = [() => true, () => false];

const prepareFile = async (url) => {
  if (!url.includes(".")) url += ".html"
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

const server = http.createServer(async (req, res) => {
  console.log(req.headers.cookie)
  const file = await prepareFile(req.url);
  const statusCode = file.found ? 200 : 404;
  const mimeType = MIME_TYPES[file.ext] || MIME_TYPES.default;
  res.writeHead(statusCode, { "Content-Type": mimeType });
  file.stream.pipe(res);
  console.log(`-----\n${req.method} ${req.url} ${statusCode}`);
  })
server.listen(PORT);

console.log(`Server running at http://127.0.0.1:${PORT}/`);

let sessions = {
  reception: [],
  observer: [],
  safety: []
}

const io = new Server(server)
io.on("connection", function(socket) {
  socket.on("login", function(key) {
    let id = uuidv7()
    switch (key) {
    case receptionist_key:
      sessions.reception.push(id)
      socket.emit("login response", {name: "reception", id: id})
    case observer_key:
      sessions.observer.push(id)
      socket.emit("login response", {name: "observer", id: id})
    case safety_key:
      sessions.safety.push(id)
      socket.emit("login response", {name: "safety", id: id})
    default:
      setTimeout(function() {
	socket.emit("login response", {})
      }, 500)
    }
  })
  socket.on("logout", function(session) {
    sessions[session.name].remove(session.id)
  })
})

io.on('connection', (socket) => {
    // Listen for the 'flag-change' event from any client
    socket.on('flag-change', (data) => {
        // Broadcast the 'flag-change' event to all connected clients
        io.emit('flag-change', data);
    });
});
