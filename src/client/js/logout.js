function logout() {
  const socket = io()
  socket.emit("logout", JSON.parse(document.cookie))
  document.cookie = "=\"\"; expires=-1"
  window.location.href = 'login';
}
