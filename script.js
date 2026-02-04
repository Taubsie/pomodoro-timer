const startSeconds = 60*60;
const defaultBackground = "button.png"; // TODO change
const warningSound = new Audio("warning.mp3");
warningSound.volume = 0.5;
let seconds = startSeconds;
let interval = null;

function startTimer() {
    if (interval) return;

    interval = setInterval(() => {
        seconds--;
        updateDisplay();

        if(seconds <= 0) {
            stopTimer()
            warningSound.currentTime = 0;
            warningSound.play();
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(interval);
    interval = null;
    warningSound.pause();
}

function resetTimer() {
    stopTimer();
    seconds = startSeconds;
    updateDisplay();
}

function updateDisplay() {
    const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");

    document.getElementById("timer").textContent = `${h}:${m}:${s}`;
}

const bgSelect = document.getElementById("bgSelect");

// Hintergrund setzen
function setBackground(file) {
    document.body.style.backgroundImage = `url('backgrounds/${file}')`;
}

// Auswahl ändern
bgSelect.addEventListener("change", () => {
    const bg = bgSelect.value;
    setBackground(bg);
    localStorage.setItem("background", bg);
});

// Beim Laden wiederherstellen
window.addEventListener("load", () => {
    const savedBg = localStorage.getItem("background");
    if (savedBg) {
        bgSelect.value = savedBg;
        setBackground(savedBg);
    } else {
        fetch('backgrounds.json')
            .then(response => {
                if (!response.ok) throw new Error("Could not load backgrounds.json");
                return response.json();
            })
            .then(data => {
                const background = data.find(item => {
                    return item.default
                }) ?? defaultBackground;

                setBackground(background.file)
            })
            .catch(error => console.error("Error loading default background:", error));
    }
});

fetch('backgrounds.json')
    .then(response => {
        if (!response.ok) throw new Error("Could not load backgrounds.json");
        return response.json();
    })
    .then(data => {
        data.forEach(item => {
            const option = document.createElement('option');
            option.value = item.file;
            option.textContent = item.name;
            bgSelect.appendChild(option);
        });

        // 3. After loading list, check if a background was previously saved
        const savedBg = localStorage.getItem("background");
        if (savedBg) {
            bgSelect.value = savedBg;
            setBackground(savedBg);
        } else if (data.length > 0) {
            // Optional: Set the first item as default if nothing is saved
            setBackground(data[0].file);
        }
    })
    .catch(error => console.error("Error loading backgrounds:", error));
