const socket = io();

function maskInput(inputElement) {
    let actualInput = '';

    const mask = () => {
        inputElement.value = actualInput.replace(/./g, '*');
    };

    inputElement.addEventListener('input', function(event) {
        const inputValue = inputElement.value;
        const newChar = inputValue.slice(-1);

        if (/^[a-z0-9]$/i.test(newChar)) {
            actualInput += newChar;
            mask();
        }
    });

    inputElement.addEventListener('keydown', function(event) {
        if (event.key === 'Backspace') {
            actualInput = actualInput.slice(0, -1);
            mask();
            event.preventDefault();
        } else if (event.key === 'Enter') {
            console.log("Enter key pressed");
            login(inputElement);
        }
    });
}

// Preload image That doesnt work
const preloadImage = new Image();
preloadImage.src = '/img/racetrack.jpg';

function login(inputElement, buttonElement) {
    console.log("login function called");
    buttonElement.addEventListener('click', function() {
        const key = inputElement.value;
        socket.emit('login', { key });
        console.log(key);
        socket.once('login response', function(response) {
            if (response.success) {
                if (!response.name) {
                    alert('Invalid key.');
                    return;
                }
                localStorage.setItem('uuid', response.id);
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
    });
}

