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
