const socket = io();

let inputElement = document.getElementById("login-input") 
inputElement.addEventListener('keydown', function(event) {
  if (event.key === 'Enter') {
    login(inputElement.value);
  }
});

document.getElementById("login-button").addEventListener("click", function() {
  login(inputElement.value);
})

function login(key) {

  socket.emit('login', key);
  socket.once('login response', function(response) {
    if (!response.name) {
      alert('Invalid key.');
      return;
    }

    document.cookie = JSON.stringify(response);
    switch(response.name) {
      case 'reception':                        
	window.location.href = 'front-desk';
	break;
      case 'observer':
	window.location.href = 'lap-line-tracker';
	break;
      case 'safety':
	window.location.href = 'race-control';
	break;
    }
  });
}

