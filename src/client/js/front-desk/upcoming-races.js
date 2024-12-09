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

function deleteRace(button) {
    const race = button.closest('.race');
    race.remove();
}

