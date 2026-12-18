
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

        const spans = characters.map(character => {
            const span = document.createElement("span");
            span.textContent = character;
            textElement.appendChild(span);
            return span;
        });

        const widths = spans.map(span =>
            span.getBoundingClientRect().width
        );

        const totalWidth =
            widths.reduce((sum, width) => sum + width, 0) +
            (characters.length - 1) * letterGap;

        let currentPosition = -totalWidth / 2;

        spans.forEach((span, i) => {

            const width = widths[i];
            const centerPosition = currentPosition + width / 2;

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

    if (!mapElement) return;

    if (typeof L === "undefined") {
        console.error("Leaflet kunde inte laddas.");
        return;
    }

    const map = L.map("wedding-map", {
        scrollWheelZoom: false,
        zoomControl: true
    }).setView([55.786028, 13.244778], 16);

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19,
            className: "wedding-map-tiles"
        }
    ).addTo(map);

    const churchIcon = L.icon({
        iconUrl: "images/church.svg",
        iconSize: [48, 48],
        iconAnchor: [24, 44],
        popupAnchor: [0, -42]
    });

    const champagneIcon = L.icon({
        iconUrl: "images/champagne.svg",
        iconSize: [48, 48],
        iconAnchor: [24, 44],
        popupAnchor: [0, -42]
    });

    L.marker([55.786028, 13.244778], {
        icon: churchIcon
    })
    .addTo(map)
    .bindPopup(`
        <div class="wedding-popup">
            <strong>Örtofta kyrka</strong>
            <span>Vigsel kl. 14.00</span>
        </div>
    `);

    L.marker([55.78444, 13.24528], {
        icon: champagneIcon
    })
    .addTo(map)
    .bindPopup(`
        <div class="wedding-popup">
            <strong>Örtofta slott</strong>
            <span>Middag och fest</span>
        </div>
    `);

});



/* =========================================
   3. SCROLL & SVG ANIMATIONS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // Lägg automatiskt till reveal på utvalda delar av sidan.
    const revealElements = document.querySelectorAll(`
        .welcome-text,
        .welcome-illustration,
        .timeline-heading,
        .timeline-item,
        .dress-code-column,
        .faq-content > h2,
        .faq-list,
        .rsvp-content,
        .rsvp-illustration
    `);

    revealElements.forEach(element => {
        element.classList.add("reveal");
    });


    // Observera element och starta animationen när de kommer in i bild.
const animatedElements = document.querySelectorAll(`
    .reveal,
    .venue-map,
    .timeline-art,
    .hero-main-image
`);

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver((entries, currentObserver) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    currentObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: "0px 0px -35px 0px"
        });

        animatedElements.forEach(element => {
            observer.observe(element);
        });

    } else {

        animatedElements.forEach(element => {
            element.classList.add("visible");
        });

    }


   
    // Läs in externa SVG-bilder som inline SVG.
    // Detta gör att vi kan animera både konturer och fyllning.

    document.querySelectorAll(`
        .timeline-art img,
        .hero-main-image img,
        .welcome-illustration img
    `).forEach(async img => {

        try {

            const response = await fetch(img.src);

            if (!response.ok) {
                throw new Error(`SVG kunde inte hämtas: ${img.src}`);
            }

            const svgText = await response.text();
            const parser = new DOMParser();

            const svgDocument = parser.parseFromString(
                svgText,
                "image/svg+xml"
            );

            if (svgDocument.querySelector("parsererror")) {
                throw new Error(`Fel i SVG-filen: ${img.src}`);
            }

            const svg = document.importNode(
                svgDocument.documentElement,
                true
            );

            // Behåll bildens befintliga klasser.
            if (img.className) {
                svg.setAttribute("class", img.className);
            }

            svg.setAttribute("aria-hidden", "true");
            svg.removeAttribute("width");
            svg.removeAttribute("height");
            svg.classList.add("svg-drawing");

            // Lägg animationen på bildens förälder.
            const animationContainer = img.parentElement;
            animationContainer.classList.add("svg-animation-trigger");

            const shapes = svg.querySelectorAll(
                "path, line, polyline, polygon, circle, ellipse, rect"
            );

            shapes.forEach((shape, index) => {

                if (typeof shape.getTotalLength !== "function") return;

                try {

                    const length = shape.getTotalLength();

                    if (!Number.isFinite(length) || length <= 0) return;

                    shape.classList.add("draw-shape");

                    shape.setAttribute("pathLength", "1");

                    shape.style.strokeDasharray = "1";
                    shape.style.strokeDashoffset = "1";

                    // Fyllningen börjar samtidigt som konturen.
                    shape.style.fillOpacity = "0";

                    shape.style.setProperty(
                        "--draw-delay",
                        `${index * 0.045}s`
                    );

                } catch (shapeError) {
                    console.warn("En SVG-form kunde inte animeras.", shapeError);
                }

            });

            img.replaceWith(svg);

        } catch (error) {

            console.error(
                "Kunde inte förbereda SVG-animationen:",
                error
            );

        }

    });




/* =========================================
   4. RSVP FORM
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
