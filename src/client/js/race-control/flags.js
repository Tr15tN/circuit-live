const socket = io();
console.log('flags.js loaded');
function flagColor(flagType) {
    console.log('flagColor function called with:', flagType);
    const flagDisplay = document.getElementById('current-flag');
    if (flagDisplay) {
        flagDisplay.textContent = flagType;
        switch(flagType.toLowerCase()) {
            case 'green':
                flagDisplay.style.backgroundColor = '#00ff00';
                break;
            case 'yellow':
                flagDisplay.style.backgroundColor = '#ffff00';
                break;
            case 'red':
                flagDisplay.style.backgroundColor = '#ff0000';
                break;
            case 'checkered':
                flagDisplay.style.backgroundColor = '#ffffff';
                flagDisplay.style.color = '#000000';
                break;
            case 'none':
                flagDisplay.style.backgroundColor = '#808080';
                break;
            default:
                flagDisplay.style.backgroundColor = '#808080';
                break;
        }
        socket.emit('flag-change', {flagType: flagType.toLowerCase()});
        console.log('flag-change emitted with:', flagType.toLowerCase());
    } else {
        console.log('flagDisplay element not found');
    }
}