
/* =========================================
   1. CURVED HEADLINE
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const textElement = document.querySelector(".curved-text");

    if (!textElement) return;

    const originalText = textElement.textContent;

    function createCurvedText() {

        textElement.innerHTML = "";

        const characters = Array.from(originalText);
        const radius = 300;
        const letterGap = 2;

        // Skapa varje bokstav separat
        const spans = characters.map(character => {
            const span = document.createElement("span");
            span.textContent = character;
            textElement.appendChild(span);
            return span;
        });

        // Mät varje bokstavs faktiska bredd
        const widths = spans.map(span =>
            span.getBoundingClientRect().width
        );

        // Räkna ut textens totala bredd
        const totalWidth =
            widths.reduce((sum, width) => sum + width, 0) +
            (characters.length - 1) * letterGap;

        let currentPosition = -totalWidth / 2;

        spans.forEach((span, i) => {

            const width = widths[i];

            // Placera bokstavens mittpunkt på cirkelbågen
            const centerPosition =
                currentPosition + width / 2;

            const angle = centerPosition / radius;
            const degrees = angle * 180 / Math.PI;

            const x = radius * Math.sin(angle);
            const y = radius * (1 - Math.cos(angle));

            span.style.left = `calc(50% + ${x}px)`;
            span.style.top = `${y}px`;

            span.style.transform =
                `translate(-50%, -50%) rotate(${degrees}deg)`;

            currentPosition += width + letterGap;

        });
    }

    document.fonts.ready.then(createCurvedText);

    window.addEventListener("resize", createCurvedText);

});


/* =========================================
   2. WEDDING MAP
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const mapElement = document.getElementById("wedding-map");

    // Kontrollera att kartan finns
    if (!mapElement) return;

    // Kontrollera att Leaflet har laddats
    if (typeof L === "undefined") {
        console.error("Leaflet kunde inte laddas.");
        return;
    }

    // Skapa kartan
    const map = L.map("wedding-map", {
        scrollWheelZoom: false
    }).setView([55.784, 13.285], 14);


   // Svartvit kartdesign
L.tileLayer(
    "https://basemaps.cartocdn.com/rastertiles/light_nolabels/{z}/{x}/{y}.png?key=cb1_5ry2_1_909df3e9fd824101ad318885",
    {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        maxZoom: 20
    }
).addTo(map);


    // Egna markörer
    const weddingIcon = L.divIcon({
        className: "wedding-marker",
        html: "<span></span>",
        iconSize: [16, 16],
        iconAnchor: [8, 8]
    });


    // Örtofta kyrka
    L.marker([55.784, 13.285], {
        icon: weddingIcon
    })
    .addTo(map)
    .bindPopup("<strong>Örtofta kyrka</strong><br>Vigsel kl. 14.00");


    // Örtofta slott
    L.marker([55.785, 13.287], {
        icon: weddingIcon
    })
    .addTo(map)
    .bindPopup("<strong>Örtofta slott</strong><br>Middag och fest");

});



/* =========================================
   RSVP FORM
========================================= */

const rsvpForm = document.getElementById("rsvp-form");

if (rsvpForm) {

    const submitButton = rsvpForm.querySelector("button[type='submit']");
    const successMessage = document.getElementById("rsvp-success");

    const scriptURL = "https://script.google.com/macros/s/AKfycbx2w-_ObBy9GyKSRIScPQ3l9byAW-UIVsrfNntR1GkbW7OwtbEYqe2eO-4-dFUmWzc/exec";

    const responseFrame = document.createElement("iframe");
    responseFrame.name = "rsvp-response-frame";
    responseFrame.style.display = "none";
    document.body.appendChild(responseFrame);

    window.addEventListener("message", function(event) {

        if (event.source !== responseFrame.contentWindow) return;
        if (!event.data || event.data.type !== "rsvp-result") return;

        if (event.data.success) {

            rsvpForm.style.display = "none";
            successMessage.classList.add("visible");
            rsvpForm.reset();

        } else {

            alert(
                "Ditt svar kunde inte sparas. " +
                (event.data.message || "Försök gärna igen.")
            );

            submitButton.disabled = false;
            submitButton.textContent = "Skicka O.S.A.";

        }

    });

    rsvpForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const formData = {
            name: document.getElementById("rsvp-name").value.trim(),
            email: document.getElementById("rsvp-email").value.trim(),
            attending: document.getElementById("rsvp-attending").value,
            diet: document.getElementById("rsvp-diet").value.trim(),
            message: document.getElementById("rsvp-message").value.trim()
        };

        submitButton.disabled = true;
        submitButton.textContent = "Skickar...";

        const hiddenForm = document.createElement("form");
        hiddenForm.method = "POST";
        hiddenForm.action = scriptURL;
        hiddenForm.target = responseFrame.name;
        hiddenForm.style.display = "none";

        const payload = document.createElement("input");
        payload.type = "hidden";
        payload.name = "payload";
        payload.value = JSON.stringify(formData);

        hiddenForm.appendChild(payload);
        document.body.appendChild(hiddenForm);

        hiddenForm.submit();
        hiddenForm.remove();

    });

}


