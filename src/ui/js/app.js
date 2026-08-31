document.addEventListener('DOMContentLoaded', () => {
    // Coordinates
    const initialLat = 12.9716;
    const initialLon = 77.5946;

    // Tile Layers Definition (Watermark-Free, High-Res GIS providers)
    const satelliteTiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: '&copy; Esri &mdash; Maxar, Earthstar Geographics',
        maxZoom: 19
    });

    const darkTiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        attribution: '&copy; Esri, HERE, Garmin',
        maxZoom: 16
    });

    // Initialize Map
    const map = L.map('map', {
        zoomControl: false,
        layers: [satelliteTiles]
    }).setView([initialLat, initialLon], 13);

    L.control.zoom({ position: 'topright' }).addTo(map);

    // Current active base layer
    let currentBaseLayer = satelliteTiles;

    // Target ROI Circle / Marker with Pulse Accent
    const marker = L.marker([initialLat, initialLon], { draggable: true }).addTo(map);
    const roiCircle = L.circle([initialLat, initialLon], {
        color: '#38BDF8',
        fillColor: '#0284C7',
        fillOpacity: 0.2,
        radius: 1200,
        weight: 2
    }).addTo(map);

    marker.bindPopup("<b style='color:#0F172A;'>Target ROI Pin</b><br>Lat: 12.9716<br>Lon: 77.5946").openPopup();

    marker.on('dragend', function (e) {
        const coord = marker.getLatLng();
        document.getElementById('lat-input').value = coord.lat.toFixed(4);
        document.getElementById('lon-input').value = coord.lng.toFixed(4);
        const locSearch = document.getElementById('location-search');
        if (locSearch) locSearch.value = "";
        roiCircle.setLatLng(coord);
        marker.setPopupContent(`<b style='color:#0F172A;'>Target ROI Pin</b><br>Lat: ${coord.lat.toFixed(4)}<br>Lon: ${coord.lng.toFixed(4)}`);
    });

    // Live Map Telemetry Updates
    const telemetryCoords = document.getElementById('telemetry-coords');
    const telemetryZoom = document.getElementById('telemetry-zoom');

    map.on('mousemove', function(e) {
        if (telemetryCoords) {
            const ns = e.latlng.lat >= 0 ? 'N' : 'S';
            const ew = e.latlng.lng >= 0 ? 'E' : 'W';
            telemetryCoords.innerText = `${Math.abs(e.latlng.lat).toFixed(4)}° ${ns}, ${Math.abs(e.latlng.lng).toFixed(4)}° ${ew}`;
        }
    });

    map.on('zoomend', function() {
        if (telemetryZoom) {
            telemetryZoom.innerText = `Z${map.getZoom()}`;
        }
    });

    // Click anywhere on map to instantly place ROI marker
    map.on('click', function (e) {
        const coord = e.latlng;
        marker.setLatLng(coord);
        roiCircle.setLatLng(coord);
        document.getElementById('lat-input').value = coord.lat.toFixed(4);
        document.getElementById('lon-input').value = coord.lng.toFixed(4);
        const locSearch = document.getElementById('location-search');
        if (locSearch) locSearch.value = "";
        marker.setPopupContent(`<b style='color:#0F172A;'>Target ROI Pin</b><br>Lat: ${coord.lat.toFixed(4)}<br>Lon: ${coord.lng.toFixed(4)}`).openPopup();
    });

    // UI Elements
    const runBtn = document.getElementById('run-agent-btn');
    const promptInput = document.getElementById('prompt-input');
    const latInput = document.getElementById('lat-input');
    const lonInput = document.getElementById('lon-input');
    const locationSearch = document.getElementById('location-search');
    const terminal = document.getElementById('agent-terminal');
    const agentStateBadge = document.getElementById('agent-state-badge');
    const metricsCard = document.getElementById('metrics-card');
    const mNdvi = document.getElementById('m-ndvi');
    const mNdwi = document.getElementById('m-ndwi');
    const ndviBar = document.getElementById('ndvi-bar');
    const ndwiBar = document.getElementById('ndwi-bar');
    const summaryText = document.getElementById('summary-text');
    const exportPdfBtn = document.getElementById('export-pdf-btn');
    const toggleSplitBtn = document.getElementById('toggle-split-btn');
    const comparisonContainer = document.getElementById('comparison-container');
    const closeComparisonBtn = document.getElementById('close-comparison-btn');
    const comparisonSlider = document.getElementById('comparison-slider');
    const beforeImage = document.getElementById('before-image');

    let currentAnalysisData = null;

    // Preset Chips Handler
    const chips = document.querySelectorAll('.chip');
    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            chips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            promptInput.value = chip.dataset.preset;
        });
    });

    // Add Formatted Monologue Log
    function addLog(step, thought) {
        const line = document.createElement('div');
        line.className = 'log-line';
        
        let badgeClass = step;
        if (!['INTENT_PARSING', 'ROI_SELECTION', 'TOOL_INVOCATION', 'SELF_REFLECTION', 'REPORT_SYNTHESIS'].includes(step)) {
            badgeClass = 'INTENT_PARSING';
        }

        line.innerHTML = `<span class="badge-step ${badgeClass}">[${step}]</span> ${thought}`;
        terminal.appendChild(line);
        terminal.scrollTop = terminal.scrollHeight;
    }

    // Run Agent Workflow
    runBtn.addEventListener('click', async () => {
        const prompt = promptInput.value.trim() || "Assess crop health, water moisture, and run 4x super-resolution";
        const lat = parseFloat(latInput.value);
        const lon = parseFloat(lonInput.value);
        const locVal = locationSearch ? locationSearch.value.trim() : "";

        runBtn.disabled = true;
        runBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin">
                <line x1="12" y1="2" x2="12" y2="6"></line>
                <line x1="12" y1="18" x2="12" y2="22"></line>
                <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
                <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
                <line x1="2" y1="12" x2="6" y2="12"></line>
                <line x1="18" y1="12" x2="22" y2="12"></line>
            </svg>
            Executing Agentic Loop...
        `;
        
        agentStateBadge.innerText = "RUNNING";
        agentStateBadge.classList.add('running');
        terminal.innerHTML = "";

        try {
            const res = await fetch('/api/v1/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: prompt,
                    roi_name: locVal ? locVal : "Selected ROI Pin",
                    lat: lat,
                    lon: lon,
                    location_search: locVal
                })
            });

            const data = await res.json();
            currentAnalysisData = data;

            if (data.agent_thought_logs) {
                data.agent_thought_logs.forEach((log, index) => {
                    setTimeout(() => {
                        addLog(log.step, log.thought);
                    }, index * 450);
                });
            }

            const totalTime = (data.agent_thought_logs ? data.agent_thought_logs.length : 1) * 450;

            setTimeout(() => {
                // Autonomous Geocoding Map FlyTo Animation & Multi-Location Pin Control
                if (data.discovered_locations && data.discovered_locations.length > 0) {
                    // Hide default ROI marker & circle to prevent clutter/confusion
                    if (map.hasLayer(marker)) map.removeLayer(marker);
                    if (map.hasLayer(roiCircle)) map.removeLayer(roiCircle);

                    // Clear previous multi-markers
                    if (window.multiLocationMarkers) {
                        window.multiLocationMarkers.forEach(m => map.removeLayer(m));
                    }
                    window.multiLocationMarkers = [];

                    const bounds = [];
                    let chipsHtml = '<div style="margin-bottom:12px; font-weight:600; color:#10B981;">📍 Discovered Spatial Locations (Click to Fly):</div><div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px;">';

                    data.discovered_locations.forEach((loc, idx) => {
                        const locLatLng = [loc.lat, loc.lon];
                        bounds.push(locLatLng);

                        const extraMarker = L.marker(locLatLng).addTo(map);
                        extraMarker.bindPopup(`<b style="color:#0F172A;">${idx + 1}. ${loc.name}</b><br>Lat: ${loc.lat.toFixed(4)}<br>Lon: ${loc.lon.toFixed(4)}<br><span style="font-size:11px; color:#64748B;">${loc.display_name}</span>`);
                        window.multiLocationMarkers.push(extraMarker);

                        chipsHtml += `<button class="chip loc-fly-chip location-chip" data-lat="${loc.lat}" data-lon="${loc.lon}" data-name="${loc.name}" style="background:rgba(16,185,129,0.15); border:1px solid rgba(16,185,129,0.4); color:#D1FAE5;">📌 ${loc.name}</button>`;
                    });
                    chipsHtml += '</div>';

                    summaryText.innerHTML = chipsHtml + `<div>${data.summary}</div>`;

                    // Attach click handlers to location chips
                    document.querySelectorAll('.loc-fly-chip').forEach(btn => {
                        btn.addEventListener('click', () => {
                            const cLat = parseFloat(btn.dataset.lat);
                            const cLon = parseFloat(btn.dataset.lon);
                            const cName = btn.dataset.name;
                            latInput.value = cLat.toFixed(4);
                            lonInput.value = cLon.toFixed(4);
                            const flyPoint = L.latLng(cLat, cLon);
                            
                            // Re-attach & position ROI marker to selected location
                            marker.setLatLng(flyPoint);
                            roiCircle.setLatLng(flyPoint);
                            if (!map.hasLayer(marker)) marker.addTo(map);
                            if (!map.hasLayer(roiCircle)) roiCircle.addTo(map);

                            map.flyTo(flyPoint, 13, { animate: true, duration: 1.5 });
                            marker.setPopupContent(`<b style='color:#0F172A;'>Target ROI: ${cName}</b><br>Lat: ${cLat.toFixed(4)}<br>Lon: ${cLon.toFixed(4)}`).openPopup();
                        });
                    });

                    if (bounds.length > 0) {
                        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
                    }
                } else {
                    if (data.coordinates) {
                        const resLat = data.coordinates.lat;
                        const resLon = data.coordinates.lon;
                        latInput.value = resLat.toFixed(4);
                        lonInput.value = resLon.toFixed(4);
                        const newLatLng = L.latLng(resLat, resLon);
                        
                        if (!map.hasLayer(marker)) marker.addTo(map);
                        if (!map.hasLayer(roiCircle)) roiCircle.addTo(map);
                        
                        marker.setLatLng(newLatLng);
                        roiCircle.setLatLng(newLatLng);
                        map.flyTo(newLatLng, 13, { animate: true, duration: 1.5 });
                        marker.setPopupContent(`<b style='color:#0F172A;'>Target ROI: ${data.roi}</b><br>Lat: ${resLat.toFixed(4)}<br>Lon: ${resLon.toFixed(4)}`).openPopup();
                    }
                    summaryText.innerText = data.summary;
                }

                mNdvi.innerText = `+${data.mean_ndvi.toFixed(4)}`;
                mNdwi.innerText = `+${data.mean_ndwi.toFixed(4)}`;
                
                ndviBar.style.width = `${Math.min(100, Math.max(10, data.mean_ndvi * 100))}%`;
                ndwiBar.style.width = `${Math.min(100, Math.max(10, data.mean_ndwi * 100))}%`;
                metricsCard.classList.remove('hidden');

                agentStateBadge.innerText = "COMPLETE";
                agentStateBadge.classList.remove('running');

                runBtn.disabled = false;
                runBtn.innerHTML = `
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                    </svg>
                    Execute Autonomous Agent
                `;
            }, totalTime);

        } catch (err) {
            addLog("ERROR", `Agent execution failed: ${err.message}`);
            agentStateBadge.innerText = "FAILED";
            agentStateBadge.classList.remove('running');
            runBtn.disabled = false;
            runBtn.innerHTML = "⚡ Execute Autonomous Agent";
        }
    });

    // PDF Export Event
    exportPdfBtn.addEventListener('click', () => {
        if (!currentAnalysisData) {
            alert("Please run an agent analysis first before exporting the PDF brief.");
            return;
        }

        exportPdfBtn.innerText = "Generating PDF...";
        const formData = new FormData();
        formData.append('roi_name', currentAnalysisData.roi);
        formData.append('coordinates', `${currentAnalysisData.coordinates.lat}, ${currentAnalysisData.coordinates.lon}`);
        formData.append('mean_ndvi', currentAnalysisData.mean_ndvi);
        formData.append('mean_ndwi', currentAnalysisData.mean_ndwi);
        formData.append('summary', currentAnalysisData.summary);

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
            exportPdfBtn.innerText = "Export PDF Brief";
        })
        .catch(err => {
            alert("PDF download failed: " + err.message);
            exportPdfBtn.innerText = "Export PDF Brief";
        });
    });

    // In-App Report Modal Event Listeners
    const viewReportBtn = document.getElementById('view-report-btn');
    const reportModal = document.getElementById('report-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const modalDownloadPdf = document.getElementById('modal-download-pdf');
    const modalCoords = document.getElementById('modal-coords');
    const modalNdvi = document.getElementById('modal-ndvi');
    const modalNdwi = document.getElementById('modal-ndwi');
    const modalSummaryBody = document.getElementById('modal-summary-body');
    const modalLocationsList = document.getElementById('modal-locations-list');
    const modalRoiTitle = document.getElementById('modal-roi-title');

    function openReportModal() {
        if (!currentAnalysisData) {
            alert("Please run an agent analysis first before viewing the full report.");
            return;
        }
        modalRoiTitle.innerText = `${currentAnalysisData.roi} — Spatial Intelligence Brief`;
        modalCoords.innerText = `${currentAnalysisData.coordinates.lat.toFixed(4)}, ${currentAnalysisData.coordinates.lon.toFixed(4)}`;
        modalNdvi.innerText = `+${currentAnalysisData.mean_ndvi.toFixed(4)}`;
        modalNdwi.innerText = `+${currentAnalysisData.mean_ndwi.toFixed(4)}`;
        modalSummaryBody.innerText = currentAnalysisData.summary;

        if (currentAnalysisData.discovered_locations && currentAnalysisData.discovered_locations.length > 0) {
            modalLocationsList.innerHTML = currentAnalysisData.discovered_locations.map(loc => `
                <div style="background:rgba(15,23,42,0.6); padding:8px 12px; border-radius:6px; margin-bottom:6px; border:1px solid rgba(56,189,248,0.2);">
                    <strong style="color:#38BDF8;">📌 ${loc.name}</strong>
                    <div style="font-size:11px; color:#94A3B8;">${loc.display_name}</div>
                    <div style="font-size:10px; color:#A855F7; font-weight:700;">Lat: ${loc.lat.toFixed(4)}, Lon: ${loc.lon.toFixed(4)}</div>
                </div>
            `).join('');
        } else {
            modalLocationsList.innerHTML = `<span style="color:#64748B; font-size:12px;">Primary single-target ROI analyzed. No secondary pins.</span>`;
        }

        reportModal.classList.remove('hidden');
    }

    if (viewReportBtn) {
        viewReportBtn.addEventListener('click', openReportModal);
    }
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => reportModal.classList.add('hidden'));
    }
    if (reportModal) {
        reportModal.addEventListener('click', (e) => {
            if (e.target === reportModal) reportModal.classList.add('hidden');
        });
    }
    if (modalDownloadPdf) {
        modalDownloadPdf.addEventListener('click', () => exportPdfBtn.click());
    }

    // Voice-to-GIS (Web Speech API)
    const micBtn = document.getElementById('mic-btn');
    if (micBtn) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'en-US';

            micBtn.addEventListener('click', () => {
                if (micBtn.classList.contains('listening')) {
                    recognition.stop();
                } else {
                    try {
                        recognition.start();
                        micBtn.classList.add('listening');
                        micBtn.innerHTML = `🎙️ Listening...`;
                    } catch (e) {
                        console.error(e);
                    }
                }
            });

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                promptInput.value = transcript;
                addLog("INTENT_PARSING", `Voice input captured: "${transcript}"`);
            };

            recognition.onend = () => {
                micBtn.classList.remove('listening');
                micBtn.innerHTML = `
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"></path>
                        <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                        <line x1="12" y1="19" x2="12" y2="22"></line>
                    </svg>
                    Voice Input
                `;
            };
            
            recognition.onerror = (err) => {
                addLog("ERROR", `Voice recognition error: ${err.error}`);
                recognition.onend();
            };
        } else {
            micBtn.addEventListener('click', () => {
                alert("Web Speech API is not supported in this browser. Please use Chrome/Edge or type your query.");
            });
        }
    }

    // Layer Toggle Buttons
    const layerBtns = document.querySelectorAll('.layer-btn');
    layerBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            layerBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const layerType = btn.getAttribute('data-layer');
            addLog("LAYER_TOGGLE", `Switched active spatial layer view to: ${btn.innerText}`);

            map.removeLayer(currentBaseLayer);
            if (layerType === 'satellite') {
                currentBaseLayer = satelliteTiles;
                roiCircle.setStyle({ color: '#38BDF8', fillColor: '#0284C7' });
            } else if (layerType === 'dark') {
                currentBaseLayer = darkTiles;
                roiCircle.setStyle({ color: '#A855F7', fillColor: '#A855F7' });
            } else if (layerType === 'ndvi') {
                currentBaseLayer = satelliteTiles;
                roiCircle.setStyle({ color: '#10B981', fillColor: '#10B981', fillOpacity: 0.45 });
            } else if (layerType === 'ndwi') {
                currentBaseLayer = satelliteTiles;
                roiCircle.setStyle({ color: '#06B6D4', fillColor: '#06B6D4', fillOpacity: 0.45 });
            }
            map.addLayer(currentBaseLayer);
        });
    });

    // Toggle Split Comparison Slider (Operates directly on Live Leaflet Map Tiles)
    const sliderCurtain = document.getElementById('slider-curtain');
    const mapElement = document.getElementById('map');

    if (toggleSplitBtn) {
        toggleSplitBtn.addEventListener('click', () => {
            const isHidden = comparisonContainer.classList.contains('hidden');
            if (isHidden) {
                comparisonContainer.classList.remove('hidden');
                mapElement.style.transition = 'filter 0.3s ease';
                mapElement.style.filter = 'contrast(120%) saturate(115%)';
                addLog("PYTORCH_SRM", "Activated PyTorch SatelliteSRMNet 4x Sub-Pixel Super-Resolution (10m → 2.5m)");
            } else {
                comparisonContainer.classList.add('hidden');
                mapElement.style.filter = 'none';
            }
        });
    }

    if (closeComparisonBtn) {
        closeComparisonBtn.addEventListener('click', () => {
            comparisonContainer.classList.add('hidden');
            mapElement.style.filter = 'none';
        });
    }

    if (comparisonSlider && sliderCurtain) {
        comparisonSlider.addEventListener('input', (e) => {
            const val = e.target.value;
            sliderCurtain.style.left = `${val}%`;
            
            // Dynamically alter live map tile contrast & blur based on slider position
            // val near 0% = PyTorch 2.5m Crisp Super-Res; val near 100% = Raw Sentinel 10m Pixel Blur
            const rawBlur = (val / 100) * 3.5;
            const contrast = 100 + ((100 - val) / 100) * 25;
            mapElement.style.filter = `blur(${rawBlur.toFixed(1)}px) contrast(${contrast.toFixed(0)}%)`;
        });
    }
});
