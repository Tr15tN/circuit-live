document.addEventListener('DOMContentLoaded', function() {
    console.log('Lap Line Tracker loaded');

    document.getElementById('saveLapLineButton').addEventListener('click', function() {
        saveLapLine(carNumber);
    });

    function saveLapLine(carNumber) {
        const socket = io();
        socket.emit('saveLapLine', carNumber);
        console.log('Lap Line Tracker saved for car number: ' + carNumber);
    }
});