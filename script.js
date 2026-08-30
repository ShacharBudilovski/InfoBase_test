console.log("this is the console !");


//-------------------------------------------------------------
// logo:

const btn_logo = document.getElementById("logo-image");

if (btn_logo) {

    btn_logo.addEventListener("click", () => {
        window.location.href = "index.html";
    });

    btn_logo.addEventListener("auxclick", () => {
        window.location.href = "index.html";
    });

}


//-------------------------------------------------------------
// time:

function start24HourClock() {

    function updateClock() {

        const now = new Date();

        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        const seconds = String(now.getSeconds()).padStart(2, "0");

        const timeString = `${hours}:${minutes}:${seconds}`;

        const clockElement = document.getElementById("clock");

        if (clockElement) {
            clockElement.textContent = timeString;
        }

    }

    updateClock();

    setInterval(updateClock, 1000);

}


//-------------------------------------------------------------
// date:

function showDate() {

    const now = new Date();

    const day = String(now.getDate()).padStart(2, "0");
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const year = now.getFullYear();

    const dateString = `${day}/${month}/${year}`;

    const dateElement = document.getElementById("date");

    if (dateElement) {
        dateElement.textContent = dateString;
    }

}


//-------------------------------------------------------------
// initialize:

document.addEventListener("DOMContentLoaded", () => {

    start24HourClock();

    showDate();

});