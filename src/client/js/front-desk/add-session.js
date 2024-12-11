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
    populateDriverOptions(); // Update List
}

function removeDriverInput() {
    const driversContainer = document.getElementById('drivers-container');
    if (driversContainer.children.length > 1) {
        driversContainer.removeChild(driversContainer.lastChild);
    }
    populateDriverOptions(); // Update List
}

function saveSession() {
    const raceTime = document.getElementById('race-time').value;
    const driversContainer = document.getElementById('drivers-container');
    const driverNames = Array.from(driversContainer.children).map(driverInput => {
        return driverInput.querySelector('select').value;
    });

    // Validate driver names
    const driverSet = new Set(driverNames);
    if (driverSet.size !== driverNames.length) {
        alert('Each driver must be unique.');
        return;
    }

    const carNumbers = Array.from(driversContainer.children).map(driverInput => {
        const carNumberInput = driverInput.querySelector('input[type="number"]');
        return carNumberInput.value ? parseInt(carNumberInput.value, 10) : null;
    });

    // Validate car numbers
    const carNumberSet = new Set();
    for (let num of carNumbers) {
        if (num !== null) {
            if (num < 1 || num > 8) {
                alert('Car numbers must be between 1 and 8.');
                return;
            }
            if (carNumberSet.has(num)) {
                alert('Car numbers must be unique.');
                return;
            }
            carNumberSet.add(num);
        }
    }

    const assignedCarNumbers = new Set(carNumbers.filter(num => num !== null));
    const availableCarNumbers = Array.from({ length: 8 }, (_, i) => i + 1).filter(num => !assignedCarNumbers.has(num));

    const finalCarNumbers = carNumbers.map(num => {
        if (num === null) {
            const randomIndex = Math.floor(Math.random() * availableCarNumbers.length);
            return availableCarNumbers.splice(randomIndex, 1)[0];
        }
        return num;
    });

    const upcomingRaces = document.querySelector('.upcoming-races');
    const raceCount = upcomingRaces.querySelectorAll('.race').length + 1;
    const newRace = document.createElement('div');
    newRace.className = 'race';
    newRace.innerHTML = `
        <div class="race-info">
            <strong>Race #${raceCount}</strong>
            <small>${raceTime}</small>
        </div>
        ${driverNames.map((name, index) => `
            <div class="race-details">
                <div class="car-number">#${finalCarNumbers[index]}</div>
                <div class="driver-name">${name}</div>
            </div>
        `).join('')}
        <button class="delete-race-button" onclick="deleteRace(this)">Delete</button>
    `;
    upcomingRaces.appendChild(newRace);

    document.getElementById('new-session-modal').style.display = 'none';
}

function cancelSession() {
    document.getElementById('new-session-modal').style.display = 'none';
}

function populateDriverOptions() {
    const selectedDrivers = new Set(Array.from(document.querySelectorAll('#drivers-container select')).map(select => select.value));
    const driverSelects = document.querySelectorAll('#drivers-container select');
    driverSelects.forEach(select => {
        const currentSelection = select.value;
        select.innerHTML = driversList.map(driver => {
            if (!selectedDrivers.has(driver) || driver === currentSelection) {
                return `<option value="${driver}">${driver}</option>`;
            }
            return '';
        }).join('');
        select.value = currentSelection; // Restore the current selection
    });
}