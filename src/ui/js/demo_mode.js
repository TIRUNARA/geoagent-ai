/**
 * GeoAgent AI — Autopilot Video Demo Mode (Expanded 6-Step Presentation)
 * Features glowing spotlight overlays, step callout banners, generous timing gaps,
 * PyTorch SRMNet slider sweeps, map layer toggling, and MP3 audio sync.
 */

(function () {
    const demoBtn = document.getElementById('autopilot-demo-btn');
    const fakeCursor = document.getElementById('demo-cursor');
    const spotlightBox = document.getElementById('demo-spotlight-box');
    const featureBanner = document.getElementById('demo-feature-banner');
    const bannerFeatureTag = document.getElementById('banner-feature-tag');
    const bannerFeatureTitle = document.getElementById('banner-feature-title');

    if (!demoBtn || !fakeCursor) return;

    let isDemoRunning = false;
    let audioPlayer = null;

    function moveCursorToElement(el, duration = 1200) {
        return new Promise(resolve => {
            const rect = el.getBoundingClientRect();
            const targetX = rect.left + rect.width / 2;
            const targetY = rect.top + rect.height / 2;

            fakeCursor.style.transition = `transform ${duration}ms cubic-bezier(0.2, 0.9, 0.3, 1)`;
            fakeCursor.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;

            setTimeout(resolve, duration + 150);
        });
    }

    function setSpotlight(el, padding = 12) {
        if (!el) {
            spotlightBox.classList.add('hidden');
            return;
        }
        const rect = el.getBoundingClientRect();
        spotlightBox.style.top = `${rect.top - padding}px`;
        spotlightBox.style.left = `${rect.left - padding}px`;
        spotlightBox.style.width = `${rect.width + padding * 2}px`;
        spotlightBox.style.height = `${rect.height + padding * 2}px`;
        spotlightBox.classList.remove('hidden');
    }

    function showFeatureBanner(stepTag, titleText) {
        bannerFeatureTag.innerText = stepTag;
        bannerFeatureTitle.innerText = titleText;
        featureBanner.classList.remove('hidden');
    }

    function hideFeatureBanner() {
        featureBanner.classList.add('hidden');
    }

    function simulateTyping(inputEl, text, speed = 60) {
        return new Promise(resolve => {
            inputEl.value = "";
            let index = 0;
            const timer = setInterval(() => {
                inputEl.value += text[index];
                inputEl.dispatchEvent(new Event('input', { bubbles: true }));
                index++;
                if (index >= text.length) {
                    clearInterval(timer);
                    setTimeout(resolve, 400);
                }
            }, speed);
        });
    }

    function simulateClick(el) {
        return new Promise(resolve => {
            el.style.transform = "scale(0.95)";
            setTimeout(() => {
                el.style.transform = "scale(1)";
                el.click();
                setTimeout(resolve, 500);
            }, 200);
        });
    }

    function animateSlider(sliderEl) {
        return new Promise(resolve => {
            let val = 0;
            const timer = setInterval(() => {
                val += 2;
                sliderEl.value = val;
                sliderEl.dispatchEvent(new Event('input', { bubbles: true }));
                if (val >= 100) {
                    clearInterval(timer);
                    setTimeout(() => {
                        sliderEl.value = 50;
                        sliderEl.dispatchEvent(new Event('input', { bubbles: true }));
                        resolve();
                    }, 500);
                }
            }, 30);
        });
    }

    async function runAutopilotSequence() {
        if (isDemoRunning) return;
        isDemoRunning = true;
        demoBtn.classList.add('active');
        demoBtn.innerHTML = `⏹️ Stop Autopilot Demo`;
        fakeCursor.classList.remove('hidden');

        // Play synced MP3 Audio
        try {
            audioPlayer = new Audio('/static/demo_narration.mp3');
            audioPlayer.play().catch(e => console.log('Audio autoplay prevented:', e));
        } catch (e) {
            console.error('Audio load error:', e);
        }

        // Initial Center Position & Audio Sync Buffer
        fakeCursor.style.transform = `translate3d(${window.innerWidth / 2}px, ${window.innerHeight / 2}px, 0)`;
        await new Promise(r => setTimeout(r, 1200));

        // --- STEP 1: Gemini 3.5 Natural Language Spatial Intent Router ---
        showFeatureBanner("FEATURE 1/6", "Gemini 3.5 Autonomous Spatial Intent Router");
        const promptInput = document.getElementById('prompt-input');
        if (promptInput) {
            setSpotlight(promptInput, 10);
            await moveCursorToElement(promptInput, 1200);
            await simulateTyping(promptInput, "Show top 5 mountain locations in Europe", 60);
            await new Promise(r => setTimeout(r, 3200)); // Paced gap
        }

        // --- STEP 2: Autonomous Multi-Target Geocoding & Reasoning ---
        showFeatureBanner("FEATURE 2/6", "Multi-Target Spatial Discovery & Autonomous Pinning");
        const runBtn = document.getElementById('run-agent-btn');
        if (runBtn) {
            setSpotlight(runBtn, 8);
            await moveCursorToElement(runBtn, 1000);
            await simulateClick(runBtn);
        }

        // Wait for Agent execution, thought monologue logs & pin rendering
        setSpotlight(document.getElementById('map'), 0);
        await new Promise(r => setTimeout(r, 10500)); // 10.5s gap for judges to read Gemini thought logs & view 5 pins

        // --- STEP 3: Dynamic 3D Camera Flight Control ---
        showFeatureBanner("FEATURE 3/6", "Dynamic 3D Map Flight Control (Target: Matterhorn)");
        const locationChips = document.querySelectorAll('.location-chip');
        if (locationChips.length > 1) {
            setSpotlight(locationChips[1], 8);
            await moveCursorToElement(locationChips[1], 1200);
            await simulateClick(locationChips[1]);
            await new Promise(r => setTimeout(r, 6500)); // 6.5s gap for camera flyTo animation & HUD updates
        }

        // --- STEP 4: PyTorch Super-Resolution Enhancement ---
        showFeatureBanner("FEATURE 4/6", "PyTorch 4x Sub-Pixel Super-Resolution (10m → 2.5m)");
        const toggleSplitBtn = document.getElementById('toggle-split-btn');
        const sliderInput = document.getElementById('comparison-slider');
        const comparisonContainer = document.getElementById('comparison-container');
        
        if (toggleSplitBtn) {
            setSpotlight(toggleSplitBtn, 8);
            await moveCursorToElement(toggleSplitBtn, 1200);
            await simulateClick(toggleSplitBtn);
            await new Promise(r => setTimeout(r, 1500));
        }

        if (sliderInput && comparisonContainer) {
            setSpotlight(comparisonContainer, 4);
            await moveCursorToElement(sliderInput, 1200);
            await animateSlider(sliderInput);
            await new Promise(r => setTimeout(r, 5500)); // 5.5s gap to examine 2.5m resolution quality
        }

        // --- STEP 5: Multi-Spectral Layer Switcher ---
        showFeatureBanner("FEATURE 5/6", "Multi-Spectral Band Decomposition & GIS Layer Control");
        const layerBtns = document.querySelectorAll('.layer-btn');
        if (layerBtns.length >= 3) {
            setSpotlight(layerBtns[1], 6);
            await moveCursorToElement(layerBtns[1], 1000);
            await simulateClick(layerBtns[1]);
            await new Promise(r => setTimeout(r, 3000));

            setSpotlight(layerBtns[2], 6);
            await moveCursorToElement(layerBtns[2], 1000);
            await simulateClick(layerBtns[2]);
            await new Promise(r => setTimeout(r, 3500));

            // Return to satellite base layer
            setSpotlight(layerBtns[0], 6);
            await moveCursorToElement(layerBtns[0], 1000);
            await simulateClick(layerBtns[0]);
            await new Promise(r => setTimeout(r, 1500));
        }

        // --- STEP 6: Executive Intelligence Briefing & One-Click PDF Export ---
        showFeatureBanner("FEATURE 6/6", "In-App Executive Intelligence Briefing & PDF Export");
        const viewReportBtn = document.getElementById('view-report-btn');
        if (viewReportBtn) {
            setSpotlight(viewReportBtn, 8);
            await moveCursorToElement(viewReportBtn, 1200);
            await simulateClick(viewReportBtn);
            await new Promise(r => setTimeout(r, 9000)); // 9.0s gap for reading intelligence brief & PDF export
        }

        // Cleanup & End Demo
        spotlightBox.classList.add('hidden');
        hideFeatureBanner();
        fakeCursor.classList.add('hidden');
        demoBtn.classList.remove('active');
        demoBtn.innerHTML = `🎬 Run Autopilot Video Demo (MP3 Sync)`;
        isDemoRunning = false;

        if (audioPlayer) {
            audioPlayer.pause();
            audioPlayer = null;
        }
    }

    demoBtn.addEventListener('click', () => {
        if (isDemoRunning) {
            spotlightBox.classList.add('hidden');
            hideFeatureBanner();
            fakeCursor.classList.add('hidden');
            if (audioPlayer) audioPlayer.pause();
            window.location.reload();
        } else {
            runAutopilotSequence();
        }
    });

    window.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
            e.preventDefault();
            demoBtn.click();
        }
    });
})();
