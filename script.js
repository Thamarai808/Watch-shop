/* ========================================= */
/* ===== Ultimate Luxury Stopwatch App ===== */
/* ========================================= */

/* ========== Global Variables ========== */

let startTime = 0;
let elapsedTime = 0;
let timerInterval;
let running = false;
let lapTimes = [];
let countdownMode = false;
let countdownTime = 60000; // 1 minute default

const display = document.getElementById("display");
const progressCircle = document.getElementById("progressCircle");
const radius = 100;
const circumference = 2 * Math.PI * radius;

progressCircle.style.strokeDasharray = circumference;
progressCircle.style.strokeDashoffset = circumference;

let chart;

/* ========================================= */
/* ========== Utility Functions ============ */
/* ========================================= */

function pad(n) {
    return n < 10 ? "0" + n : n;
}

function formatTime(time) {
    let h = Math.floor(time / 3600000);
    let m = Math.floor((time % 3600000) / 60000);
    let s = Math.floor((time % 60000) / 1000);
    let ms = Math.floor((time % 1000) / 10);
    return `${pad(h)}:${pad(m)}:${pad(s)}:${pad(ms)}`;
}

/* ========================================= */
/* ========== Apple Watch Ring ============= */
/* ========================================= */

function updateRing() {
    let seconds = Math.floor(Math.abs(elapsedTime) / 1000);
    let progress = (seconds % 60) / 60;
    let offset = circumference - progress * circumference;
    progressCircle.style.strokeDashoffset = offset;
}

/* ========================================= */
/* ========== Stopwatch Controls =========== */
/* ========================================= */

function start() {
    if (running) return;

    running = true;
    startTime = Date.now() - elapsedTime;

    timerInterval = setInterval(() => {

        if (countdownMode) {
            elapsedTime = countdownTime - (Date.now() - startTime);

            if (elapsedTime <= 0) {
                reset();
                alert("⏰ Time's Up!");
                return;
            }
        } else {
            elapsedTime = Date.now() - startTime;
        }

        display.innerText = formatTime(Math.abs(elapsedTime));
        updateRing();

    }, 10);
}

function pause() {
    running = false;
    clearInterval(timerInterval);
}

function reset() {
    running = false;
    clearInterval(timerInterval);
    elapsedTime = 0;
    lapTimes = [];

    display.innerText = "00:00:00:00";
    document.getElementById("laps").innerHTML = "";

    progressCircle.style.strokeDashoffset = circumference;

    updateChart();
}

function lap() {
    if (!running || countdownMode) return;

    lapTimes.push(elapsedTime);

    const li = document.createElement("li");
    li.innerText = `Lap ${lapTimes.length} - ${formatTime(elapsedTime)}`;
    document.getElementById("laps").appendChild(li);

    updateChart();
}

/* ========================================= */
/* ========== Chart Analytics ============== */
/* ========================================= */

function updateChart() {
    if (chart) chart.destroy();

    chart = new Chart(document.getElementById("lapChart"), {
        type: "line",
        data: {
            labels: lapTimes.map((_, i) => "Lap " + (i + 1)),
            datasets: [{
                label: "Lap Duration (ms)",
                data: lapTimes,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: { color: "white" }
                }
            },
            scales: {
                x: { ticks: { color: "white" } },
                y: { ticks: { color: "white" } }
            }
        }
    });
}

/* ========================================= */
/* ========== Export Functions ============= */
/* ========================================= */

function exportPDF() {
    let content = "Lap Times:\n\n";

    lapTimes.forEach((t, i) => {
        content += `Lap ${i + 1}: ${formatTime(t)}\n`;
    });

    const blob = new Blob([content], { type: "application/pdf" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "laps.pdf";
    link.click();
}

function exportChartImage() {
    const canvas = document.getElementById("lapChart");
    const link = document.createElement("a");

    link.download = "lap-chart.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
}

/* ========================================= */
/* ========== Mode Toggle ================== */
/* ========================================= */

const modeToggle = document.getElementById("modeToggle");

modeToggle.addEventListener("click", () => {
    countdownMode = !countdownMode;

    alert(
        countdownMode
            ? "⏳ Countdown Mode Enabled"
            : "⏱ Stopwatch Mode Enabled"
    );
});

/* ========================================= */
/* ========== Theme Toggle ================= */
/* ========================================= */

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("neon");
});

/* ========================================= */
/* ========== Button Sound Effect ========== */
/* ========================================= */

const clickSound = new Audio("https://www.soundjay.com/buttons/sounds/button-09.mp3");
clickSound.preload = "auto";

window.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".icon-btn").forEach(button => {
        button.addEventListener("click", () => {
            clickSound.currentTime = 0;
            clickSound.play().catch(err => console.log("Audio blocked:", err));
        });
    });
});

/* ========================================= */
/* ========== PWA Service Worker =========== */
/* ========================================= */

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js");
    });
}