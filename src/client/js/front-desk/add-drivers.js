function openAddDriverModal() {
    document.getElementById('add-driver-modal').style.display = 'block';
    updateDriverList();
}

function addDriver() {
    const newDriverName = document.getElementById('new-driver-name').value.trim();
    if (newDriverName && !driversList.includes(newDriverName)) {
        driversList.push(newDriverName);
        document.getElementById('new-driver-name').value = '';
        updateDriverList();
    } else {
        alert('Driver name must be unique and not empty.');
    }
}

function updateDriverList() {
    const driverListContainer = document.getElementById('driver-list');
    driverListContainer.innerHTML = driversList.map((driver, index) => `
        <div class="driver-item">
            <input class="input-field" type="text" value="${driver}" onchange="editDriverName(${index}, this.value)">
            <button class="remove-driver-button" onclick="removeDriver(${index})">Remove</button>
        </div>
    `).join('');
}

function editDriverName(index, newName) {
    if (newName && !driversList.includes(newName)) {
        driversList[index] = newName;
    } else {
        alert('Driver name must be unique and not empty.');
        updateDriverList();
    }
}

function removeDriver(index) {
    driversList.splice(index, 1);
    updateDriverList();
}

function saveDrivers() {
    document.getElementById('add-driver-modal').style.display = 'none';
}

function cancelAddDriver() {
    document.getElementById('add-driver-modal').style.display = 'none';
}
