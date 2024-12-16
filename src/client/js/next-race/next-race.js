const socket = io();

document.addEventListener('DOMContentLoaded', () => {
    console.log('next-race.js loaded');
    socket.on('timer-update', (time) => {
        document.getElementById('race-timer').textContent = time;
    });
    socket.on('race-finished', nextRace);
});

function nextRace() {
    const proceedMessage = document.getElementById('proceed-message');
    proceedMessage.classList.remove('hidden');
    proceedMessage.classList.add('visible');
    const currentRace = document.querySelector('.current-race');
    const nextRace = document.querySelector('.next-race');
    const futureRace = document.querySelector('.future-race');
    const futureRaces = document.querySelectorAll('.future-race.hidden');

    currentRace.classList.add('removing');
    nextRace.classList.add('promoting');

    setTimeout(() => {
        currentRace.remove();
        nextRace.classList.remove('next-race', 'promoting');
        nextRace.classList.add('current-race');
        futureRace.classList.remove('future-race', 'promoting');
        futureRace.classList.add('next-race');

        if (futureRaces.length > 0) {
            const nextFutureRace = futureRaces[0];
            nextFutureRace.classList.remove('hidden');
            nextFutureRace.classList.add('next-race');
        }
    }, 0); 

    // proceed message
    setTimeout(() => {
        proceedMessage.classList.remove('visible');
        setTimeout(() => {
            proceedMessage.classList.add('hidden');
        }, 5000);
    }, 60000); // 60 seconds
}

// Test
function testRaceFinished() {
    nextRace();
}
