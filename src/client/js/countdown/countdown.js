document.addEventListener('DOMContentLoaded', function() {
    const lights = document.querySelectorAll('.countdown-light');
    let lightIndex = 0;
    let lightsOn = false;
    let flashingInterval = null;
    let timeLeft = 600; // 10 minutes
    let timerInterval = null;
    const raceTimeElement = document.querySelector('.timer');
    let timerStarted = false; // To track if the timer started already
    let socket = null; 


    function turnOnLight(index) {
        if (index < lights.length) {
          lights[index].classList.add('active');
        }
    }

    function turnOffAllLights() {
        lights.forEach(light => light.classList.remove('active'));
        lightIndex = 0;
        lightsOn = false;
        startTimer();
    }

    function startLightSequence() {
        if (lightsOn) return;
        lightsOn = true;
        lightIndex = 0;
        const interval = setInterval(() => {
            turnOnLight(lightIndex);
            lightIndex++;
            if (lightIndex >= lights.length) {
                clearInterval(interval);
                 setTimeout(turnOffAllLights, (Math.random() * 2000) + 1000); // 1-3sec
            }
        }, 1000); // 1sec
    }

    function flashLights(color) {
        stopFlashing();
      let flashState = false;
        flashingInterval = setInterval(() => {
            flashState = !flashState;
            if(flashState){
              lights.forEach((light, index) => {
                if (index % 2 === 0) {
                  light.classList.add('active', color);
                }
               });
            }else {
              lights.forEach((light, index) => {
                if (index % 2 === 0) {
                  light.classList.remove('active', color);
                }
               });
            }
        }, 300);
    }

    function stopFlashing() {
      clearInterval(flashingInterval);
      lights.forEach(light => {
        light.classList.remove('active', 'yellow', 'red');
      });
      flashingInterval = null;
    }

    //Selle peab serverside lykkama.
    function startTimer(){
        if (timerStarted) return;
        timerStarted = true;
        timerInterval = setInterval(() => {
             if(timeLeft > 0){
               timeLeft--;
              const minutes = Math.floor(timeLeft / 60);
              const seconds = timeLeft % 60;
              const timeString = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
             raceTimeElement.textContent = timeString;
             if (socket) {
                 socket.emit('timer-update', timeString);
              }
             } else {
              clearInterval(timerInterval)
              raceTimeElement.textContent = "00:00";
             }
          }, 1000);
       }

    if (typeof io !== 'undefined') {
        socket = io();
        console.log('socket connected');

        socket.on('flag-change', (data) => {
            console.log('flag-change event received');
            if (data && data.flagType) {
                const flagType = data.flagType;
                 if (flagType === 'yellow') {
                   console.log('yellow flag received');
                  flashLights('yellow');
                 } else if (flagType === 'red'){
                     console.log('red flag received');
                    flashLights('red');
                 } else{
                   console.log('other flag received');
                   stopFlashing();
                }
            }
        });

        socket.on('timer-update', (time) =>{
          raceTimeElement.textContent = time;
        });
    }
    window.startRaceSequence = startLightSequence;
});