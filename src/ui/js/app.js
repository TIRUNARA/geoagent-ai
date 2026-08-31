
document.addEventListener('DOMContentLoaded', () => {
    // === 1. LEAFLET MAP INITIALIZATION ===
    const initialLat = 12.9716;
    const initialLon = 77.5946;

    const map = L.map('map', {
        zoomControl: false,
        attributionControl: false
    }).setView([initialLat, initialLon], 13);

    L.control.zoom({ position: 'bottomleft' }).addTo(map); // Move zoom to bottom left to avoid overlapping with toolbar

    // Base layers
    const esriImagery = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19
    });
    const cartoDark = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd'
    });

    esriImagery.addTo(map); // default

    // Add an SVG overlay for the target radar perimeter
    let radarCircle = L.circle([initialLat, initialLon], {
        color: '#38BDF8',
        fillColor: '#38BDF8',
        fillOpacity: 0.1,
        radius: 2000,
        weight: 1,
        dashArray: '5, 5'
    }).addTo(map);

    // Initial Marker
    let activeMarkers = [];

    function createCustomIcon(isPrimary = false) {
        return L.divIcon({
            className: 'custom-target-marker' + (isPrimary ? '' : ' secondary'),
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });
    }

    let mainMarker = L.marker([initialLat, initialLon], {
        draggable: true,
        icon: createCustomIcon(true)
    }).addTo(map);

    activeMarkers.push(mainMarker);

    // Update Telemetry on map move/drag
    const telemetryCoords = document.getElementById('telemetry-coords');
    const telemetryZoom = document.getElementById('telemetry-zoom');

    function updateTelemetry(lat, lng, zoom) {
        telemetryCoords.innerText = `LAT: ${lat.toFixed(4)} N | LON: ${lng.toFixed(4)} E`;
        telemetryZoom.innerText = `Z${zoom}`;
    }

    map.on('move', () => {
        const center = map.getCenter();
        updateTelemetry(center.lat, center.lng, map.getZoom());
    });

    mainMarker.on('dragend', function (e) {
        const coord = mainMarker.getLatLng();
        document.getElementById('lat-input').value = coord.lat.toFixed(4);
        document.getElementById('lon-input').value = coord.lng.toFixed(4);
        map.panTo(coord);
        radarCircle.setLatLng(coord);
    });

    // === 2. DOM ELEMENTS ===
    const runBtn = document.getElementById('run-agent-btn');
    const promptInput = document.getElementById('prompt-input');
    const latInput = document.getElementById('lat-input');
    const lonInput = document.getElementById('lon-input');
    const terminal = document.getElementById('agent-terminal');

    const layerBtns = document.querySelectorAll('.layer-btn');
    const toggleSplitBtn = document.getElementById('toggle-split-btn');
    const compContainer = document.getElementById('comparison-container');
    const compSlider = document.getElementById('comparison-slider');
    const afterImage = document.getElementById('after-image');

    const micBtn = document.getElementById('mic-btn');

    // Briefing Modal Elements
    const viewReportBtn = document.getElementById('view-report-btn');
    const modal = document.getElementById('briefing-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const modalNdviVal = document.getElementById('modal-ndvi-val');
    const modalNdwiVal = document.getElementById('modal-ndwi-val');
    const modalNdviBar = document.getElementById('modal-ndvi-bar');
    const modalNdwiBar = document.getElementById('modal-ndwi-bar');
    const modalRoiBadge = document.getElementById('modal-roi-badge');
    const locCardsContainer = document.getElementById('location-cards');
    const modalExportPdfBtn = document.getElementById('modal-export-pdf-btn');

    let currentAnalysisData = null;

    // === 3. TERMINAL LOGGING ===
    function addLog(step, thought, isError=false) {
        const line = document.createElement('div');
        line.className = 'log-line';
        if (isError) {
            line.innerHTML = `<span class="step">[${step}]</span> <span class="error">${thought}</span>`;
        } else {
            line.innerHTML = `<span class="step">[${step}]</span> ${thought}`;
        }
        terminal.appendChild(line);
        terminal.scrollTop = terminal.scrollHeight;
    }

    // === 4. WEB SPEECH API ===
    let recognition;
    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = function() {
            micBtn.classList.add('listening');
        };

        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            promptInput.value = transcript;
        };

        recognition.onerror = function(event) {
            console.error('Speech recognition error', event.error);
            micBtn.classList.remove('listening');
        };

        recognition.onend = function() {
            micBtn.classList.remove('listening');
        };
    }

    micBtn.addEventListener('click', () => {
        if (recognition) {
            if (micBtn.classList.contains('listening')) {
                recognition.stop();
            } else {
                recognition.start();
            }
        } else {
            alert("Web Speech API not supported in this browser.");
        }
    });

    // === 5. API INTEGRATION ===
    runBtn.addEventListener('click', async () => {
        const prompt = promptInput.value.trim() || "Show top 5 mountain locations in Europe";
        const lat = parseFloat(latInput.value);
        const lon = parseFloat(lonInput.value);

        runBtn.disabled = true;
        runBtn.innerText = "⚡ Running Agent...";
        terminal.innerHTML = "";

        addLog("SYSTEM", "Initiating Gemini 3.5 Spatial Reasoning Engine...");

        try {
            const res = await fetch('/api/v1/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: prompt,
                    roi_name: "Selected ROI Pin",
                    lat: lat,
                    lon: lon,
                    location_search: ""
                })
            });

            const data = await res.json();
            currentAnalysisData = data;

            // Stream logs
            if (data.agent_thought_logs) {
                data.agent_thought_logs.forEach((log, index) => {
                    setTimeout(() => {
                        addLog(log.step, log.thought);
                    }, index * 400);
                });
            }

            const totalLogTime = (data.agent_thought_logs ? data.agent_thought_logs.length : 1) * 400;

            setTimeout(() => {
                // Clear old markers except main
                activeMarkers.forEach(m => { if (m !== mainMarker) map.removeLayer(m); });
                activeMarkers = [mainMarker];

                // Plot discovered locations
                if (data.discovered_locations && data.discovered_locations.length > 0) {
                    const bounds = [];
                    data.discovered_locations.forEach((loc, idx) => {
                        setTimeout(() => {
                            const m = L.marker([loc.lat, loc.lon], { icon: createCustomIcon(false) }).addTo(map);
                            m.bindPopup(`<b>${loc.display_name}</b><br>Confidence: High`);
                            activeMarkers.push(m);
                            bounds.push([loc.lat, loc.lon]);

                            // Fly to first target to simulate focus
                            if (idx === 0) {
                                map.flyTo([loc.lat, loc.lon], 11, { duration: 2 });
                                radarCircle.setLatLng([loc.lat, loc.lon]);
                                mainMarker.setLatLng([loc.lat, loc.lon]);
                                updateTelemetry(loc.lat, loc.lon, 11);
                                document.getElementById('lat-input').value = loc.lat.toFixed(4);
                                document.getElementById('lon-input').value = loc.lon.toFixed(4);
                            }
                        }, idx * 300);
                    });
                }

                runBtn.disabled = false;
                runBtn.innerText = "⚡ Execute Autonomous Agent";
            }, totalLogTime);

        } catch (err) {
            addLog("ERROR", `Agent execution failed: ${err.message}`, true);
            runBtn.disabled = false;
            runBtn.innerText = "⚡ Execute Autonomous Agent";
        }
    });

    // === 6. CURTAIN SLIDER LOGIC ===
    toggleSplitBtn.addEventListener('click', () => {
        if (compContainer.classList.contains('hidden')) {
            compContainer.classList.remove('hidden');
            toggleSplitBtn.style.background = 'rgba(168, 85, 247, 0.4)';
            toggleSplitBtn.style.color = 'white';
        } else {
            compContainer.classList.add('hidden');
            toggleSplitBtn.style.background = '';
            toggleSplitBtn.style.color = '';
        }
    });

    compSlider.addEventListener('input', (e) => {
        afterImage.style.width = e.target.value + '%';
    });

    // === 7. LAYER CONTROLS ===
    layerBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            layerBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const layer = btn.getAttribute('data-layer');
            map.removeLayer(esriImagery);
            map.removeLayer(cartoDark);

            if (layer === 'satellite' || layer === 'ndvi' || layer === 'ndwi') {
                esriImagery.addTo(map);
                if (layer === 'ndvi') {
                    // Simulate NDVI overlay visually via CSS filter on map pane (hack for demo)
                    document.querySelector('.leaflet-tile-pane').style.filter = 'sepia(1) hue-rotate(50deg) saturate(3) brightness(0.8)';
                } else if (layer === 'ndwi') {
                    document.querySelector('.leaflet-tile-pane').style.filter = 'sepia(1) hue-rotate(180deg) saturate(2) brightness(1.2)';
                } else {
                    document.querySelector('.leaflet-tile-pane').style.filter = 'none';
                }
            } else if (layer === 'dark') {
                cartoDark.addTo(map);
                document.querySelector('.leaflet-tile-pane').style.filter = 'none';
            }

            addLog("SPECTRAL_DECOMPOSITION", `Switched raster computation to ${btn.innerText}`);
        });
    });

    // === 8. MODAL & PDF EXPORT ===
    viewReportBtn.addEventListener('click', () => {
        if (!currentAnalysisData) {
            alert("Please run the Agent first to generate data.");
            return;
        }

        // Populate modal data
        modalNdviVal.innerText = currentAnalysisData.mean_ndvi.toFixed(4);
        modalNdwiVal.innerText = currentAnalysisData.mean_ndwi.toFixed(4);

        // Animate bars
        setTimeout(() => {
            modalNdviBar.style.width = (currentAnalysisData.mean_ndvi * 100) + '%';
            modalNdwiBar.style.width = (Math.abs(currentAnalysisData.mean_ndwi) * 100) + '%';
        }, 100);

        modalRoiBadge.innerText = currentAnalysisData.roi;

        // Populate location cards
        locCardsContainer.innerHTML = '';
        if (currentAnalysisData.discovered_locations) {
            currentAnalysisData.discovered_locations.forEach(loc => {
                const div = document.createElement('div');
                div.className = 'loc-card';
                div.innerHTML = `<h4>${loc.name}</h4><p>${loc.lat.toFixed(4)}, ${loc.lon.toFixed(4)}</p>`;
                locCardsContainer.appendChild(div);
            });
        }

        modal.classList.remove('hidden');
    });

    closeModalBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
        modalNdviBar.style.width = '0%';
        modalNdwiBar.style.width = '0%';
    });

    modalExportPdfBtn.addEventListener('click', () => {
        const formData = new FormData();
        formData.append('roi_name', currentAnalysisData.roi);
        formData.append('coordinates', `${currentAnalysisData.coordinates.lat}, ${currentAnalysisData.coordinates.lon}`);
        formData.append('mean_ndvi', currentAnalysisData.mean_ndvi);
        formData.append('mean_ndwi', currentAnalysisData.mean_ndwi);
        formData.append('summary', currentAnalysisData.summary);

        const originalText = modalExportPdfBtn.innerText;
        modalExportPdfBtn.innerText = "Generating...";
        modalExportPdfBtn.disabled = true;

        fetch('/api/v1/generate-pdf', {
            method: 'POST',
            body: formData
        })
        .then(response => response.blob())
        .then(blob => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'GeoAgent_Intelligence_Brief.pdf';
            document.body.appendChild(a);
            a.click();
            a.remove();

            modalExportPdfBtn.innerText = originalText;
            modalExportPdfBtn.disabled = false;
        })
        .catch(err => {
            alert("PDF download failed: " + err.message);
            modalExportPdfBtn.innerText = originalText;
            modalExportPdfBtn.disabled = false;
        });
    });

    // Make map globally accessible for demo mode
    window.appMap = map;
    window.updateTelemetry = updateTelemetry;
});
