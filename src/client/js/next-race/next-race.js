const socket = io();

document.addEventListener('DOMContentLoaded', () => {
    console.log('next-race.js loaded');
    socket.on('timer-update', (time) => {
        document.getElementById('race-timer').textContent = time;
    });
    socket.on('race-finished', nextRace);

    fetchSessions();
});

function fetchSessions() {
    fetch('/api/sessions')
        .then(response => response.json())
        .then(sessions => {
            const now = new Date();
            const currentHours = now.getHours();
            const currentMinutes = now.getMinutes();
            const nowInMinutes = currentHours * 60 + currentMinutes;

            const sortedSessions = sessions.sort((a, b) => {
                const [aHours, aMinutes] = a.race_time.split(':').map(Number);
                const [bHours, bMinutes] = b.race_time.split(':').map(Number);
                return aHours * 60 + aMinutes - (bHours * 60 + bMinutes);
            });

            const upcomingRaces = sortedSessions.filter(session => {
                const [raceHours, raceMinutes] = session.race_time.split(':').map(Number);
                const raceTimeInMinutes = raceHours * 60 + raceMinutes;
                return raceTimeInMinutes >= nowInMinutes;
            });

            displayRaces(upcomingRaces);
        })
        .catch(error => {
            console.error('Error fetching sessions:', error);
        });
}

function displayRaces(races) {
    const racesContainer = document.querySelector('.races-container');
    racesContainer.innerHTML = ''; // Clear existing content

    races.forEach((race, index) => {
        const raceElement = document.createElement('div');
        if (index === 0) {
            raceElement.className = 'race current-race';
        } else if (index === 1) {
            raceElement.className = 'race next-race';
        } else {
            raceElement.className = 'race future-race';
        }
        
        const drivers = race.drivers || []; // Ensure drivers is an array
        raceElement.innerHTML = `
            <div class="race-info">
                <strong>Race #${race.id}</strong>
                <small>${race.race_time}</small>
            </div>
            ${drivers.map(driver => `
                <div class="race-details">
                    <div class="car-number">#${driver.car_number}</div>
                    <div class="driver-name">${driver.driver_name}</div>
                </div>
            `).join('')}
        `;
        racesContainer.appendChild(raceElement);
    });
}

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
