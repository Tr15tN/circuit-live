function openNewSessionModal() {
    populateDriverOptions();
    document.getElementById('new-session-modal').style.display = 'block';
}

function addDriverInput() {
    const driversContainer = document.getElementById('drivers-container');
    if (driversContainer.children.length >= 8) {
        alert('Maximum of 8 drivers can be added.');
        return;
    }
    const driverCount = driversContainer.children.length + 1;
    const newDriverInput = document.createElement('div');
    newDriverInput.className = 'driver-input';
    newDriverInput.innerHTML = `
        <label for="driver-name-${driverCount}">Driver Name:</label>
        <select class="input-field" id="driver-name-${driverCount}" name="driver-name-${driverCount}">
            <option value="" disabled selected>Select a driver</option>
            ${driversList.map(driver => `<option value="${driver}">${driver}</option>`).join('')}
        </select>
        <label for="car-number-${driverCount}">Car Number:</label>
        <input class="input-field" type="number" id="car-number-${driverCount}" name="car-number-${driverCount}" min="1" max="8" placeholder="1-8">
    `;
    driversContainer.appendChild(newDriverInput);
    populateDriverOptions();
}

function removeDriverInput() {
    const driversContainer = document.getElementById('drivers-container');
    if (driversContainer.children.length > 1) {
        driversContainer.removeChild(driversContainer.lastChild);
    }
    populateDriverOptions(); 
}

function saveSession() {
    const raceTime = document.getElementById('race-time').value;
    const driversContainer = document.getElementById('drivers-container');
    const driverIds = Array.from(driversContainer.children).map(driverInput => {
        return driverInput.querySelector('select').value;
    });

    const carNumbers = Array.from(driversContainer.children).map(driverInput => {
        const carNumberInput = driverInput.querySelector('input[type="number"]');
        return carNumberInput.value ? parseInt(carNumberInput.value, 10) : null;
    });

    const assignedCarNumbers = new Set(carNumbers.filter(num => num !== null));
    const availableCarNumbers = Array.from({ length: 8 }, (_, i) => i + 1).filter(num => !assignedCarNumbers.has(num));

    const finalCarNumbers = carNumbers.map(num => {
        if (num === null) {
            const randomIndex = Math.floor(Math.random() * availableCarNumbers.length);
            return availableCarNumbers.splice(randomIndex, 1)[0];
        }
        return num;
    });

    fetch('/api/sessions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            raceTime,
            drivers: driverIds.map((id, index) => ({
                driverId: id,
                carNumber: finalCarNumbers[index]
            }))
        })
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => { throw new Error(err.error); });
        }
        return response.json();
    })
    .then(data => {
        console.log('Session saved:', data);
        document.getElementById('new-session-modal').style.display = 'none';
        fetchUpcomingRaces(); 
    })
    .catch(error => {
        console.error('Error saving session:', error);
        alert('Error: ' + error.message);
    });
}

function cancelSession() {
    document.getElementById('new-session-modal').style.display = 'none';
}

function populateDriverOptions() {
    fetch('/api/drivers')
        .then(response => response.json())
        .then(drivers => {
            const selectedDrivers = new Set(Array.from(document.querySelectorAll('#drivers-container select')).map(select => select.value));
            const driverSelects = document.querySelectorAll('#drivers-container select');
            driverSelects.forEach(select => {
                const currentSelection = select.value;
                select.innerHTML = drivers.map(driver => {
                    if (!selectedDrivers.has(driver.name) || driver.name === currentSelection) {
                        return `<option value="${driver.id}">${driver.name}</option>`;
                    }
                    return '';
                }).join('');
                select.value = currentSelection; 
            });
        })
        .catch(error => {
            console.error('Error fetching drivers:', error);
            alert('Error fetching drivers: ' + error.message);
        });
}