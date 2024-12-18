function openAddDriverModal() {
    document.getElementById('add-driver-modal').style.display = 'block';
    updateDriverList();
}

function addDriver() {
    const newDriverName = document.getElementById('new-driver-name').value.trim();
    console.log('Attempting to add driver:', newDriverName);

    if (newDriverName && !driversList.includes(newDriverName)) {
        fetch('/api/drivers', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name: newDriverName })
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => { throw new Error(err.error); });
            }
            return response.json();
        })
        .then(data => {
            console.log('Driver added:', data);
            driversList.push(data.name); 
            document.getElementById('new-driver-name').value = '';
            updateDriverList();
        })
        .catch(error => {
            console.error('Error adding driver:', error);
            alert('Error: ' + error.message);
        });
    } else {
        alert('Driver name must be unique and not empty.');
    }
}

function updateDriverList() {
    fetch('/api/drivers')
        .then(response => response.json())
        .then(drivers => {
            driversList = drivers;
            const driverListContainer = document.getElementById('driver-list');
            driverListContainer.innerHTML = driversList.map((driver, index) => `
                <div class="driver-item">
                    <input class="input-field" type="text" value="${driver.name}" onchange="editDriverName(${index}, this.value)">
                    <button class="remove-driver-button" onclick="removeDriver(${index})">Remove</button>
                </div>
            `).join('');
        })
        .catch(error => {
            alert('Error fetching drivers: ' + error.message);
        });
}

function editDriverName(index, newName) {
    const driver = driversList[index];
    if (newName && !driversList.some(d => d.name === newName)) {
        fetch(`/api/drivers/${driver.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name: newName })
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => { throw new Error(err.error); });
            }
            return response.json();
        })
        .then(data => {
            driversList[index].name = data.name;
            updateDriverList();
        })
        .catch(error => {
            alert('Error: ' + error.message);
        });
    } else {
        alert('Driver name must be unique and not empty.');
        updateDriverList();
    }
}

function removeDriver(index) {
    const driver = driversList[index];
    fetch(`/api/drivers/${driver.id}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => { throw new Error(err.error); });
        }
        driversList.splice(index, 1);
        updateDriverList();
    })
    .catch(error => {
        alert('Error: ' + error.message);
    });
}

function saveDrivers() {
    document.getElementById('add-driver-modal').style.display = 'none';
}

function cancelAddDriver() {
    document.getElementById('add-driver-modal').style.display = 'none';
}
