Flag Change:
socket.emit('flag-change', {flagType: flagType.toLowerCase()});

Login:
socket.emit('login', { key });
socket.once('login response', function(response)
