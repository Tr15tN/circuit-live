// Race Control variables
let raceTimer;
let isDevMode = false; 
let currentFlag = 'None';

document.addEventListener('DOMContentLoaded', function() {
    function updateRaces() {
        fetch('/api/sessions')
            .then(response => response.json())
            .then(sessions => {
                const now = new Date();
                const currentHours = now.getHours();
                const currentMinutes = now.getMinutes();
                console.log('Current time:', now);

                const sortedSessions = sessions.sort((a, b) => {
                    const [aHours, aMinutes] = a.race_time.split(':').map(Number);
                    const [bHours, bMinutes] = b.race_time.split(':').map(Number);
                    return aHours * 60 + aMinutes - (bHours * 60 + bMinutes);
                });
                console.log('Sorted sessions:', sortedSessions);

                let currentRace = null;
                let nextRace = null;

                for (let i = 0; i < sortedSessions.length; i++) {
                    const [raceHours, raceMinutes] = sortedSessions[i].race_time.split(':').map(Number);
                    const raceTimeInMinutes = raceHours * 60 + raceMinutes;
                    const nowInMinutes = currentHours * 60 + currentMinutes;

                    const nextRaceTimeInMinutes = i + 1 < sortedSessions.length 
                        ? sortedSessions[i + 1].race_time.split(':').map(Number).reduce((h, m) => h * 60 + m)
                        : null;

                    console.log(`Checking race #${sortedSessions[i].id} at ${sortedSessions[i].race_time}`);

                    if (raceTimeInMinutes <= nowInMinutes && (!nextRaceTimeInMinutes || nextRaceTimeInMinutes > nowInMinutes)) {
                        currentRace = sortedSessions[i];
                        nextRace = sortedSessions[i + 1] || null;
                        console.log('Current race found:', currentRace);
                        console.log('Next race found:', nextRace);
                        break;
                    }
                }

                displayRace('current-race', currentRace);
                displayRace('next-race', nextRace);
            })
            .catch(error => {
                console.error('Error fetching races:', error);
                alert('Error fetching races: ' + error.message);
            });
    }

    function displayRace(containerId, race) {
        const container = document.getElementById(containerId);
        if (race) {
            container.innerHTML = `
                <div class="race-info">
                    <strong>Race #${race.id}</strong>
                    <small>${race.race_time}</small>
                </div>
                ${race.drivers.map(driver => `
                    <div class="race-details">
                        <div class="car-number">#${driver.car_number}</div>
                        <div class="driver-name">${driver.driver_name}</div>
                    </div>
                `).join('')}
            `;
        } else {
            container.innerHTML = '<p>No race scheduled</p>';
        }
    }

    // Initial update
    updateRaces();

    // Update every minute
    setInterval(updateRaces, 60000);
});