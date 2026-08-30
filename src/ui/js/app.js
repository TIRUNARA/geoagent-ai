document.addEventListener('DOMContentLoaded', () => {
    // Initialize Leaflet Map (Defense Dark Carto Tile Layer)
    const initialLat = 12.9716;
    const initialLon = 77.5946;

    const map = L.map('map', {
        zoomControl: false
    }).setView([initialLat, initialLon], 13);

    L.control.zoom({ position: 'topright' }).addTo(map);

    // Dark Tile Layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    // Target ROI Marker
    const marker = L.marker([initialLat, initialLon], { draggable: true }).addTo(map);
    marker.bindPopup("<b>Target ROI</b><br>Latitude: 12.9716<br>Longitude: 77.5946").openPopup();

    marker.on('dragend', function (e) {
        const coord = marker.getLatLng();
        document.getElementById('lat-input').value = coord.lat.toFixed(4);
        document.getElementById('lon-input').value = coord.lng.toFixed(4);
    });

    // Elements
    const runBtn = document.getElementById('run-agent-btn');
    const promptInput = document.getElementById('prompt-input');
    const latInput = document.getElementById('lat-input');
    const lonInput = document.getElementById('lon-input');
    const terminal = document.getElementById('agent-terminal');
    const metricsCard = document.getElementById('metrics-card');
    const mNdvi = document.getElementById('m-ndvi');
    const mNdwi = document.getElementById('m-ndwi');
    const summaryText = document.getElementById('summary-text');
    const exportPdfBtn = document.getElementById('export-pdf-btn');

    let currentAnalysisData = null;

    function addLog(step, thought) {
        const line = document.createElement('div');
        line.className = 'log-line';
        line.innerHTML = `<span style="color: #60A5FA;">[${step}]</span> ${thought}`;
        terminal.appendChild(line);
        terminal.scrollTop = terminal.scrollHeight;
    }

    runBtn.addEventListener('click', async () => {
        const prompt = promptInput.value.trim() || "Assess crop health and water moisture in this ROI";
        const lat = parseFloat(latInput.value);
        const lon = parseFloat(lonInput.value);

        runBtn.disabled = true;
        runBtn.innerText = "⚡ Running Agent...";
        terminal.innerHTML = "";

        addLog("SYSTEM", "Initiating Gemini 3.5 Agentic Workflow...");

        try {
            const res = await fetch('/api/v1/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: prompt,
                    roi_name: "Farmland Bounding Box",
                    lat: lat,
                    lon: lon
                })
            });

            const data = await res.json();
            currentAnalysisData = data;

            if (data.agent_thought_logs) {
                data.agent_thought_logs.forEach((log, index) => {
                    setTimeout(() => {
                        addLog(log.step, log.thought);
                    }, index * 400);
                });
            }

            setTimeout(() => {
                mNdvi.innerText = `+${data.mean_ndvi.toFixed(4)}`;
                mNdwi.innerText = `+${data.mean_ndwi.toFixed(4)}`;
                summaryText.innerText = data.summary;
                metricsCard.classList.remove('hidden');

                runBtn.disabled = false;
                runBtn.innerText = "⚡ Execute Autonomous Agent";
            }, (data.agent_thought_logs ? data.agent_thought_logs.length : 1) * 400);

        } catch (err) {
            addLog("ERROR", `Agent execution failed: ${err.message}`);
            runBtn.disabled = false;
            runBtn.innerText = "⚡ Execute Autonomous Agent";
        }
    });

    // PDF Export Event
    exportPdfBtn.addEventListener('click', () => {
        if (!currentAnalysisData) {
            alert("Please run an agent analysis first before exporting the PDF brief.");
            return;
        }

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
        })
        .catch(err => alert("PDF download failed: " + err.message));
    });

    // Layer Toggle Buttons
    const layerBtns = document.querySelectorAll('.layer-btn');
    layerBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            layerBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            addLog("LAYER_TOGGLE", `Switched layer visualization to ${btn.innerText}`);
        });
    });
});
