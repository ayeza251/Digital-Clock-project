document.addEventListener('DOMContentLoaded', () => {
    // ---- DOM Elements ----
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    const ampmEl = document.getElementById('ampm');
    const dayEl = document.getElementById('display-day');
    const dateEl = document.getElementById('display-date');
    const yearEl = document.getElementById('display-year');
    
    const greetingText = document.getElementById('greeting-text');
    const greetingIcon = document.getElementById('greeting-icon');
    const themeToggleBtn = document.getElementById('theme-toggle');
    const audioPlayer = document.getElementById('alarm-audio');

    // ---- 1. Real-Time Clock & Dynamic Greetings ----
    function updateClock() {
        const now = new Date();
        let hours = now.getHours();
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';

        // Dynamic Greeting Logic
        if (hours >= 5 && hours < 12) {
            greetingText.innerText = "Good Morning";
            greetingIcon.className = "fas fa-cloud-sun";
        } else if (hours >= 12 && hours < 17) {
            greetingText.innerText = "Good Afternoon";
            greetingIcon.className = "fas fa-sun";
        } else if (hours >= 17 && hours < 21) {
            greetingText.innerText = "Good Evening";
            greetingIcon.className = "fas fa-cloud-moon";
        } else {
            greetingText.innerText = "Good Night";
            greetingIcon.className = "fas fa-moon";
        }

        // Convert to 12-hour format
        hours = hours % 12;
        hours = hours ? hours : 12; // '0' should be '12'
        const hoursStr = String(hours).padStart(2, '0');

        // Update UI
        hoursEl.innerText = hoursStr;
        minutesEl.innerText = minutes;
        secondsEl.innerText = seconds;
        ampmEl.innerText = ampm;

        // Date Update
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        
        dayEl.innerText = days[now.getDay()];
        dateEl.innerText = `${now.getDate()} ${months[now.getMonth()]}`;
        yearEl.innerText = now.getFullYear();

        // Check Alarms
        checkAlarms(now.getHours(), now.getMinutes(), now.getSeconds());
    }
    setInterval(updateClock, 1000);
    updateClock();

    // ---- 2. Day / Night Theme Toggle ----
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        if (currentTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'light');
            themeToggleBtn.innerHTML = `<i class="fas fa-sun"></i> <span>Light Mode</span>`;
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            themeToggleBtn.innerHTML = `<i class="fas fa-moon"></i> <span>Dark Mode</span>`;
        }
    });

    // ---- 3. Tabs Navigation ----
    const tabs = document.querySelectorAll('.tab-btn');
    const panels = document.querySelectorAll('.tab-panel');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));

            tab.classList.add('active');
            document.getElementById(tab.dataset.tab).classList.add('active');
        });
    });

    // ---- 4. Alarm System ----
    let alarmsArray = [];
    const alarmTimeInput = document.getElementById('alarm-time');
    const alarmSoundSelect = document.getElementById('alarm-sound');
    const setAlarmBtn = document.getElementById('set-alarm-btn');
    const alarmsList = document.getElementById('alarms-list');

    setAlarmBtn.addEventListener('click', () => {
        const timeVal = alarmTimeInput.value;
        if (!timeVal) return alert('Please select a valid time!');

        const alarmObj = {
            id: Date.now(),
            time: timeVal,
            sound: alarmSoundSelect.value
        };

        alarmsArray.push(alarmObj);
        renderAlarms();
        alarmTimeInput.value = '';
    });

    function renderAlarms() {
        alarmsList.innerHTML = '';
        alarmsArray.forEach(alarm => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span><i class="fas fa-clock"></i> ${alarm.time}</span>
                <button class="delete-alarm" data-id="${alarm.id}"><i class="fas fa-trash"></i></button>
            `;
            alarmsList.appendChild(li);
        });
    }

    alarmsList.addEventListener('click', (e) => {
        if (e.target.closest('.delete-alarm')) {
            const id = e.target.closest('.delete-alarm').dataset.id;
            alarmsArray = alarmsArray.filter(a => a.id != id);
            audioPlayer.pause(); // Stop sound if deleting triggered alarm
            renderAlarms();
        }
    });

    function checkAlarms(h, m, s) {
        if (s !== 0) return; // check only on start of minute
        const currentTimeString = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        
        alarmsArray.forEach(alarm => {
            if (alarm.time === currentTimeString) {
                audioPlayer.src = alarm.sound;
                audioPlayer.play().catch(err => console.log("Audio play delayed till interaction."));
                alert(`⏰ Alarm Ringing! Time is ${alarm.time}`);
            }
        });
    }

    // ---- 5. Stopwatch Logic ----
    let swInterval = null;
    let swStartTime = 0;
    let swElapsedTime = 0;

    const swDisplay = document.getElementById('stopwatch-display');
    const swStartBtn = document.getElementById('sw-start');
    const swStopBtn = document.getElementById('sw-stop');
    const swResetBtn = document.getElementById('sw-reset');

    swStartBtn.addEventListener('click', () => {
        swStartTime = Date.now() - swElapsedTime;
        swInterval = setInterval(() => {
            swElapsedTime = Date.now() - swStartTime;
            
            let tempMs = Math.floor((swElapsedTime % 1000) / 10);
            let tempSecs = Math.floor((swElapsedTime / 1000) % 60);
            let tempMins = Math.floor((swElapsedTime / (1000 * 60)) % 60);
            let tempHrs = Math.floor((swElapsedTime / (1000 * 60 * 60)) % 24);

            swDisplay.innerHTML = `${String(tempHrs).padStart(2, '0')}:${String(tempMins).padStart(2, '0')}:${String(tempSecs).padStart(2, '0')}.<span class="ms">${String(tempMs).padStart(2, '0')}</span>`;
        }, 10);

        swStartBtn.disabled = true;
        swStopBtn.disabled = false;
    });

    swStopBtn.addEventListener('click', () => {
        clearInterval(swInterval);
        swStartBtn.disabled = false;
        swStopBtn.disabled = true;
    });

    swResetBtn.addEventListener('click', () => {
        clearInterval(swInterval);
        swElapsedTime = 0;
        swDisplay.innerHTML = `00:00:00.<span class="ms">00</span>`;
        swStartBtn.disabled = false;
        swStopBtn.disabled = true;
    });

    // ---- 6. Countdown Timer Logic ----
    let tmInterval = null;
    let tmTotalSeconds = 0;

    const tmDisplay = document.getElementById('timer-display');
    const tmStartBtn = document.getElementById('tm-start');
    const tmStopBtn = document.getElementById('tm-stop');
    const tmResetBtn = document.getElementById('tm-reset');

    tmStartBtn.addEventListener('click', () => {
        const th = parseInt(document.getElementById('tm-hours').value) || 0;
        const tm = parseInt(document.getElementById('tm-mins').value) || 0;
        const ts = parseInt(document.getElementById('tm-secs').value) || 0;

        if (tmTotalSeconds === 0) {
            tmTotalSeconds = (th * 3600) + (tm * 60) + ts;
        }

        if (tmTotalSeconds <= 0) return alert('Please enter a valid time for timer!');

        tmInterval = setInterval(() => {
            if (tmTotalSeconds <= 0) {
                clearInterval(tmInterval);
                audioPlayer.src = "https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg";
                audioPlayer.play();
                alert('⏳ Timer Finished!');
                resetTimerUI();
                return;
            }
            tmTotalSeconds--;

            let h = Math.floor(tmTotalSeconds / 3600);
            let m = Math.floor((tmTotalSeconds % 3600) / 60);
            let s = tmTotalSeconds % 60;

            tmDisplay.innerText = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }, 1000);

        tmStartBtn.disabled = true;
        tmStopBtn.disabled = false;
    });

    tmStopBtn.addEventListener('click', () => {
        clearInterval(tmInterval);
        tmStartBtn.disabled = false;
        tmStopBtn.disabled = true;
    });

    tmResetBtn.addEventListener('click', resetTimerUI);

    function resetTimerUI() {
        clearInterval(tmInterval);
        tmTotalSeconds = 0;
        tmDisplay.innerText = "00:00:00";
        document.getElementById('tm-hours').value = '';
        document.getElementById('tm-mins').value = '';
        document.getElementById('tm-secs').value = '';
        tmStartBtn.disabled = false;
        tmStopBtn.disabled = true;
    }
});