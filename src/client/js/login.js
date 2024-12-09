const socket = io();
function maskInput(inputElement) {
    const mask = () => {
        const currentValue = inputElement.value;
        const maskedValue = currentValue.replace(/[^*]/g, '*');
        inputElement.value = maskedValue;
    };

    inputElement.addEventListener('keyup', function(event) {
        const currentValue = inputElement.value;
        const lastChar = currentValue.slice(-1);
        if (/^[a-z0-9]$/.test(lastChar)) {
            setTimeout(() => {
                mask();
            }, 50);
        }
    });

    inputElement.addEventListener('input', function() {
        setTimeout(() => {
            mask();
        }, 50);
    });

    // Kui enter siis viib front deski. Peab muutma mis key sisse pannakse siis viib sinna kuhu vaja
    inputElement.addEventListener('keydown', function(event) {
        if (event.key === 'Enter') {
            socket.emit('login', `LoggedIn: ${inputElement.value}`);

            navigateToFrontDesk();
        }
    });

    function navigateToFrontDesk() {
        window.location.href = 'front-desk.html';
    }
}

// Preload image That doesnt work
const preloadImage = new Image();
preloadImage.src = '/img/racetrack.jpg';

