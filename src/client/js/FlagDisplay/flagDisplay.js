// Assuming you have already initialized the socket connection
const socket = io();
console.log('flagDisplay.js loaded');

socket.on('flag-change', (data) => {
    console.log('flag-change received with data:', data);
    const flagDisplay = document.getElementById('current-flag');
    const body = document.body;
    const existingCheckered = document.querySelector('.checkered-flag');
    if (existingCheckered) {
        existingCheckered.remove();
    }

    if (flagDisplay) {
        if (data.flagType.toLowerCase() === 'checkered') {
            const checkeredFlag = document.createElement('div');
            checkeredFlag.className = 'checkered-flag';
            document.body.appendChild(checkeredFlag);

            let flashCount = 0;
            const flashInterval = setInterval(() => {
                if (flashCount % 2 === 0) {
                    body.style.backgroundColor = '#000000';
                    checkeredFlag.style.display = 'none';
                } else {
                    body.style.backgroundColor = '#000000';
                    checkeredFlag.style.display = 'block';
                }
                flashCount++;
                if (flashCount > 4) {
                    clearInterval(flashInterval);
                    body.style.backgroundColor = '#000000';
                    checkeredFlag.style.display = 'block';
                }
            }, 400);
        } else {
            const newColor = getColorForFlag(data.flagType);
            const blackColor = '#000000';

            let flashCount = 0;
            const flashInterval = setInterval(() => {
                const currentColor = (flashCount % 2 === 0) ? newColor : blackColor;
                flagDisplay.style.backgroundColor = currentColor;
                body.style.backgroundColor = currentColor;
                flashCount++;
                if (flashCount > 4) {
                    clearInterval(flashInterval);
                    flagDisplay.style.backgroundColor = newColor;
                    body.style.backgroundColor = newColor;
                }
            }, 400);
        }
    }
});

function getColorForFlag(flagType) {
    console.log(flagType);
    switch (flagType.toLowerCase()) {
        case 'green':
            return '#00ff00';
        case 'yellow':
            return '#ffff00';
        case 'red':
            return '#ff0000';
        case 'none':
            return '#000000';
        default:
            return '#000000';
    }
}
