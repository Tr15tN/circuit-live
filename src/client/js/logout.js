function logout() {
  const socket = io()
  socket.emit("logout", JSON.parse(document.cookie))
  document.cookie = ""
  window.location.href = 'login';
}
