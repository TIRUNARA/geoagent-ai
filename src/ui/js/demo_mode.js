
document.addEventListener('DOMContentLoaded', () => {
    const demoBtn = document.getElementById('run-demo-btn');
    const fakeCursor = document.getElementById('fake-cursor');
    const audio = new Audio('/static/demo_narration.mp3');

    // UI Elements for interaction
    const promptInput = document.getElementById('prompt-input');
    const runAgentBtn = document.getElementById('run-agent-btn');
    const srmToggle = document.getElementById('toggle-split-btn');
    const compSlider = document.getElementById('comparison-slider');
    const viewReportBtn = document.getElementById('view-report-btn');
    const modalExportBtn = document.getElementById('modal-export-pdf-btn');

    // Layer buttons
    const layerBtns = document.querySelectorAll('.layer-btn');

    let isDemoRunning = false;
    let demoTimeouts = [];

    function clearDemo() {
        demoTimeouts.forEach(t => clearTimeout(t));
        demoTimeouts = [];
        audio.pause();
        audio.currentTime = 0;
        fakeCursor.classList.add('hidden');
        isDemoRunning = false;
        demoBtn.innerText = "🎬 Run Autopilot Demo";
        demoBtn.style.pointerEvents = 'auto';

        // Remove spotlights
        document.querySelectorAll('.ui-spotlight').forEach(el => el.classList.remove('ui-spotlight'));
    }

    function moveCursorTo(element, offsetX=0, offsetY=0) {
        if (!element) return;
        const rect = element.getBoundingClientRect();
        const x = rect.left + (rect.width / 2) + offsetX;
        const y = rect.top + (rect.height / 2) + offsetY;

        fakeCursor.style.left = `${x}px`;
        fakeCursor.style.top = `${y}px`;
    }

    function simulateTypewriter(element, text, speed=50) {
        element.value = "";
        let i = 0;
        function type() {
            if (i < text.length && isDemoRunning) {
                element.value += text.charAt(i);
                i++;
                demoTimeouts.push(setTimeout(type, speed));
            }
        }
        type();
    }

    function addSpotlight(element) {
        if(element) element.classList.add('ui-spotlight');
    }

    function removeSpotlight(element) {
        if(element) element.classList.remove('ui-spotlight');
    }

    demoBtn.addEventListener('click', () => {
        if (isDemoRunning) {
            clearDemo();
            return;
        }

        isDemoRunning = true;
        demoBtn.innerText = "🛑 Stop Demo";
        fakeCursor.classList.remove('hidden');

        // Set initial cursor position
        fakeCursor.style.left = '50vw';
        fakeCursor.style.top = '80vh';

        // Play audio
        audio.play().catch(e => console.warn("Audio autoplay blocked by browser. Run demo without sound."));

        // Step 1: 0s-8s - Intent Routing
        demoTimeouts.push(setTimeout(() => {
            moveCursorTo(promptInput);
            addSpotlight(promptInput);
        }, 1000));

        demoTimeouts.push(setTimeout(() => {
            simulateTypewriter(promptInput, "Show top 5 mountain locations in Europe", 60);
        }, 2000));

        // Step 2: 8s-25s - Multi-Target Geocoding
        demoTimeouts.push(setTimeout(() => {
            removeSpotlight(promptInput);
            moveCursorTo(runAgentBtn);
            addSpotlight(runAgentBtn);
        }, 8000));

        demoTimeouts.push(setTimeout(() => {
            removeSpotlight(runAgentBtn);
            // Flash cursor click
            fakeCursor.style.transform = "scale(0.8)";
            setTimeout(() => fakeCursor.style.transform = "scale(1)", 200);
            runAgentBtn.click(); // Trigger actual analysis

            // Move cursor to terminal to watch logs
            const terminal = document.getElementById('agent-terminal');
            moveCursorTo(terminal);
            addSpotlight(terminal);
        }, 9000));

        // Step 3: 25s-35s - 3D Camera Flight Control (Simulated by the API response flyTo, just move cursor)
        demoTimeouts.push(setTimeout(() => {
            const terminal = document.getElementById('agent-terminal');
            removeSpotlight(terminal);

            // Move cursor to center of map where Matterhorn pin will be
            fakeCursor.style.left = '60vw';
            fakeCursor.style.top = '50vh';
        }, 25000));

        // Step 4: 35s-48s - PyTorch SRM Super-Resolution
        demoTimeouts.push(setTimeout(() => {
            moveCursorTo(srmToggle);
            addSpotlight(srmToggle);
        }, 34000));

        demoTimeouts.push(setTimeout(() => {
            fakeCursor.style.transform = "scale(0.8)";
            setTimeout(() => fakeCursor.style.transform = "scale(1)", 200);
            srmToggle.click();
            removeSpotlight(srmToggle);
        }, 35000));

        demoTimeouts.push(setTimeout(() => {
            // Move cursor to slider and drag it
            moveCursorTo(compSlider);
        }, 36000));

        demoTimeouts.push(setTimeout(() => {
            addSpotlight(document.querySelector('.slider-input'));
            // Animate slider from 50 to 100
            let val = 50;
            const slideInterval = setInterval(() => {
                if(!isDemoRunning) { clearInterval(slideInterval); return; }
                val += 1;
                compSlider.value = val;
                // dispatch input event
                compSlider.dispatchEvent(new Event('input'));

                const rect = compSlider.getBoundingClientRect();
                const x = rect.left + (rect.width * (val/100));
                fakeCursor.style.left = `${x}px`;

                if (val >= 100) {
                    clearInterval(slideInterval);
                }
            }, 30);
            demoTimeouts.push(setTimeout(() => clearInterval(slideInterval), 3000));
        }, 37000));

        // Step 5: 48s-60s - Multi-Spectral Layer Control
        demoTimeouts.push(setTimeout(() => {
            removeSpotlight(document.querySelector('.slider-input'));
            if(layerBtns.length > 2) {
                moveCursorTo(layerBtns[2]); // NDVI
                addSpotlight(layerBtns[2]);
            }
        }, 47000));

        demoTimeouts.push(setTimeout(() => {
            fakeCursor.style.transform = "scale(0.8)";
            setTimeout(() => fakeCursor.style.transform = "scale(1)", 200);
            if(layerBtns.length > 2) layerBtns[2].click();
            removeSpotlight(layerBtns[2]);
        }, 48500));

        demoTimeouts.push(setTimeout(() => {
            if(layerBtns.length > 3) {
                moveCursorTo(layerBtns[3]); // NDWI
                addSpotlight(layerBtns[3]);
            }
        }, 52000));

        demoTimeouts.push(setTimeout(() => {
            fakeCursor.style.transform = "scale(0.8)";
            setTimeout(() => fakeCursor.style.transform = "scale(1)", 200);
            if(layerBtns.length > 3) layerBtns[3].click();
            removeSpotlight(layerBtns[3]);
        }, 53500));

        // Step 6: 60s-78s - Executive Intelligence Brief & PDF Export
        demoTimeouts.push(setTimeout(() => {
            moveCursorTo(viewReportBtn);
            addSpotlight(viewReportBtn);
        }, 59000));

        demoTimeouts.push(setTimeout(() => {
            fakeCursor.style.transform = "scale(0.8)";
            setTimeout(() => fakeCursor.style.transform = "scale(1)", 200);
            viewReportBtn.click();
            removeSpotlight(viewReportBtn);
        }, 61000));

        demoTimeouts.push(setTimeout(() => {
            moveCursorTo(modalExportBtn);
            addSpotlight(modalExportBtn);
        }, 65000));

        demoTimeouts.push(setTimeout(() => {
            fakeCursor.style.transform = "scale(0.8)";
            setTimeout(() => fakeCursor.style.transform = "scale(1)", 200);
            modalExportBtn.click();
            removeSpotlight(modalExportBtn);
        }, 68000));

        // End Demo
        demoTimeouts.push(setTimeout(() => {
            clearDemo();
        }, 78000));
    });
});
