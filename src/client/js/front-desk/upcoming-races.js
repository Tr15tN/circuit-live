(function() {
    let editMode = false;

    function toggleEditMode() {
        editMode = !editMode;
        const races = document.querySelectorAll('.race');
        races.forEach(race => {
            if (editMode) {
                race.classList.add('edit-mode');
            } else {
                race.classList.remove('edit-mode');
            }
        });
    }

    function deleteRace(sessionId, button) {
        fetch(`/api/sessions/${sessionId}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => { throw new Error(err.error); });
            }
            const race = button.closest('.race');
            race.remove();
        })
        .catch(error => {
            console.error('Error deleting race:', error);
            alert('Error deleting race: ' + error.message);
        });
    }

    function fetchUpcomingRaces() {
        fetch('/api/sessions')
            .then(response => response.json())
            .then(sessions => {
                console.log('Fetched sessions:', sessions);
                const racesContainer = document.querySelector('.races-container');
                racesContainer.innerHTML = '';

                sessions.forEach(session => {
                    const raceElement = document.createElement('div');
                    raceElement.className = 'race';
                    raceElement.innerHTML = `
                        <div class="race-info">
                            <strong>Race #${session.id}</strong>
                            <small>${session.race_time}</small>
                        </div>
                        ${session.drivers.map(driver => `
                            <div class="race-details">
                                <div class="car-number">#${driver.car_number}</div>
                                <div class="driver-name">${driver.driver_name}</div>
                            </div>
                        `).join('')}
                        <button class="delete-race-button" onclick="deleteRace(${session.id}, this)">Delete</button>
                    `;
                    racesContainer.appendChild(raceElement);
                });
            })
            .catch(error => {
                console.error('Error fetching races:', error);
                alert('Error fetching races: ' + error.message);
            });
    }

    document.addEventListener('DOMContentLoaded', () => {
        fetchUpcomingRaces();
    });

    window.toggleEditMode = toggleEditMode;
    window.deleteRace = deleteRace;
    window.fetchUpcomingRaces = fetchUpcomingRaces;
})();

