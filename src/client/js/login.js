const socket = io();

let actualInput = '';

// Preload image That doesnt work
const preloadImage = new Image();
preloadImage.src = '/img/racetrack.jpg';

function handleInput(inputElement) {
    inputElement.addEventListener('keydown', function(event) {
        if (event.key === 'Enter') {
            actualInput = inputElement.value;
            login(actualInput);
        }
    });
}

function login(actualInput) {
    console.log("login function called");
    const key = actualInput;
    socket.emit('login', { key });
    console.log(key);
    socket.once('login response', function(response) {
        if (response.success) {
            if (!response.name) {
                alert('Invalid key.');
                return;
            }
            document.cookie = response;
            switch(response.name) {
                case 'reception':                        
                    window.location.href = 'front-desk.html';
                    break;
                case 'observer':
                    window.location.href = 'observer.html';
                    break;
                case 'safety':
                    window.location.href = 'safety.html';
                    break;
                default:
                    window.location.href = 'guest.html';
                    break;
            }
        } else {
            alert('Invalid key.');
        }
    });
}


