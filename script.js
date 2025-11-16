// Telegram Bot Configuration
const TELEGRAM_TOKEN = "8154827595:AAGZBF2TbzIyYSaT3e0YCrSJ1TFEwjxyxOI"; // ganti dengan token botmu
const TELEGRAM_CHAT_ID = "838653677"; // ganti dengan chat IDmu

function sendTelegramAlert(message) {
    fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: message,
            parse_mode: 'HTML'
        })
    })
    .then(res => res.json())
    .then(data => console.log("Telegram alert sent:", data))
    .catch(err => console.error("Telegram alert error:", err));
}


// Main application script for CompostGuard Dashboard
document.addEventListener('DOMContentLoaded', function() {

    // ===================================
    // 🔥 MQTT CONFIG
    // ===================================
    const mqttHost = "wss://3e4cbc1ab8cd4eeb93758b95d423b084.s1.eu.hivemq.cloud:8884/mqtt";
    const mqttUser = "hivemq.webclient.1763083207834";
    const mqttPass = "rcUlpbqC7I9X,@.?R3B2";
    const topic = "#";

    const client = mqtt.connect(mqttHost, {
        username: mqttUser,
        password: mqttPass,
        reconnectPeriod: 2000,
    });

    client.on("connect", function () {
        console.log("MQTT Connected!");
        client.subscribe(topic, function (err) {
            if (!err) console.log("Subscribed to:", topic);
        });
    });

    client.on("message", function (topic, message) {
        try {
            const payload = JSON.parse(message.toString());
            const suhu = payload.suhu;
            const hum = payload.kelembapan;

            console.log("MQTT DATA:", suhu, hum);
            updateChart(suhu, hum);
            updateCurrentValuesFromMQTT(suhu, hum);

        } catch (e) {
            console.error("Invalid MQTT JSON:", message.toString());
        }
    });


    // ===================================
    // 🔹 Chart Setup
    // ===================================
    const tempCtx = document.getElementById('temp-chart').getContext('2d');
    const humCtx = document.getElementById('hum-chart').getContext('2d');

    const tempChart = new Chart(tempCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Temperature (°C)',
                data: [],
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239,68,68,0.1)',
                borderWidth: 2,
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }},
            scales: { y: { beginAtZero: false, title: { display: true, text: 'Temperature (°C)' } } }
        }
    });

    const humChart = new Chart(humCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Humidity (%)',
                data: [],
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59,130,246,0.1)',
                borderWidth: 2,
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }},
            scales: {
                y: {
                    beginAtZero: false,
                    min: 30,
                    max: 100,
                    title: { display: true, text: 'Humidity (%)' }
                }
            }
        }
    });

    // ===================================
    // 🔹 Update Chart With Real Data
    // ===================================
    function updateChart(temp, hum) {
        const now = new Date();
        const timeLabel = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;

        if (tempChart.data.labels.length > 24) {
            tempChart.data.labels.shift();
            humChart.data.labels.shift();
            tempChart.data.datasets[0].data.shift();
            humChart.data.datasets[0].data.shift();
        }

        tempChart.data.labels.push(timeLabel);
        humChart.data.labels.push(timeLabel);
        tempChart.data.datasets[0].data.push(temp);
        humChart.data.datasets[0].data.push(hum);

        tempChart.update();
        humChart.update();
    }

    // ===================================
    // 🔹 Update Status / Panel Values
    // ===================================
    function updateCurrentValuesFromMQTT(temp, hum) {
        document.getElementById('current-temp').textContent = `${temp}°C`;
        document.getElementById('current-hum').textContent = `${hum}%`;

        updateStatusIndicators(temp, hum);
        document.getElementById('last-updated').textContent = new Date().toLocaleTimeString();
    }


    // ===================================
    // 🔹 Rentang Optimal
    // ===================================
    const tempMin = 35, tempMax = 60;
    const humMin = 40, humMax = 60;

    let allAlerts = [];
    let activeAlerts = [];
    let currentPage = 1;
    const alertsPerPage = 10;


    // ===================================
    // 🔹 Status & Alerts
    // ===================================
    function updateStatusIndicators(temp, hum) {
        const tempStatus = document.getElementById('temp-status');
        const humStatus = document.getElementById('hum-status');
        const systemStatus = document.getElementById('system-status');
        const tempTrend = document.getElementById('temp-trend');
        const humTrend = document.getElementById('hum-trend');

        if (temp > tempMax) {
            tempStatus.innerHTML = '<span class="text-red-600">Too High</span>';
            tempTrend.innerHTML = '<i data-feather="arrow-up"></i>';
            addActiveAlert('Temperature Sensor', 'High Temperature', temp, 'Critical');
        } else if (temp < tempMin) {
            tempStatus.innerHTML = '<span class="text-blue-600">Too Low</span>';
            tempTrend.innerHTML = '<i data-feather="arrow-down"></i>';
            addActiveAlert('Temperature Sensor', 'Low Temperature', temp, 'Warning');
        } else {
            tempStatus.innerHTML = '<span class="text-green-600">Optimal</span>';
            tempTrend.innerHTML = '<i data-feather="minus"></i>';
            clearActiveAlert('Temperature Sensor');
        }

        if (hum > humMax) {
            humStatus.innerHTML = '<span class="text-red-600">Too High</span>';
            humTrend.innerHTML = '<i data-feather="arrow-up"></i>';
            addActiveAlert('Humidity Sensor', 'High Humidity', hum, 'Warning');
        } else if (hum < humMin) {
            humStatus.innerHTML = '<span class="text-blue-600">Too Low</span>';
            humTrend.innerHTML = '<i data-feather="arrow-down"></i>';
            addActiveAlert('Humidity Sensor', 'Low Humidity', hum, 'Info');
        } else {
            humStatus.innerHTML = '<span class="text-green-600">Optimal</span>';
            humTrend.innerHTML = '<i data-feather="minus"></i>';
            clearActiveAlert('Humidity Sensor');
        }

        if (activeAlerts.length > 0) {
            systemStatus.innerHTML = 'System: <span class="text-yellow-600">Requires Attention</span>';
            document.getElementById('active-alerts').textContent = activeAlerts.length;
            document.getElementById('last-alert').innerHTML = `<span class="text-yellow-600">${activeAlerts[0].type} detected</span>`;
        } else {
            systemStatus.innerHTML = 'System: <span class="text-green-600">Normal Operation</span>';
            document.getElementById('active-alerts').textContent = '0';
        }

        feather.replace();
        renderAlertsPage();
    }

    function addActiveAlert(sensor, type, value, severity) {
        const existing = activeAlerts.find(a => a.sensor === sensor);
        if (!existing) {
            const alert = {
                time: new Date().toLocaleTimeString(),
                sensor,
                type,
                value: `${value}${sensor.includes('Temperature') ? '°C' : '%'}`,
                status: severity,
                active: true
            };
            activeAlerts.push(alert);
            allAlerts.unshift({...alert});
            // ✨ Kirim notifikasi Telegram
            const msg = `🚨 <b>${type}</b> detected!\nSensor: ${sensor}\nValue: ${alert.value}\nSeverity: ${severity}\nTime: ${alert.time}`;
            sendTelegramAlert(msg);
        }
    }

    function clearActiveAlert(sensor) {
        const index = activeAlerts.findIndex(a => a.sensor === sensor);
        if (index !== -1) {
            activeAlerts.splice(index, 1);
        }
    }

    function renderAlertsPage() {
        const tableBody = document.getElementById('alerts-table');
        tableBody.innerHTML = '';

        const start = (currentPage - 1) * alertsPerPage;
        const end = start + alertsPerPage;
        const pageData = allAlerts.slice(start, end);

        if (pageData.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" class="text-center text-gray-500 py-4">No alerts to display</td></tr>`;
        } else {
            pageData.forEach(a => {
                const row = `
                    <tr>
                        <td class="px-6 py-4 text-sm">${a.time}</td>
                        <td class="px-6 py-4 text-sm">${a.sensor}</td>
                        <td class="px-6 py-4 text-sm">${a.type}</td>
                        <td class="px-6 py-4 text-sm">${a.value}</td>
                        <td class="px-6 py-4 text-sm">${a.status}</td>
                    </tr>`;
                tableBody.insertAdjacentHTML('beforeend', row);
            });
        }

        document.getElementById('total-alerts').textContent = allAlerts.length;
    }

    // ===================================
    // 🔹 Tombol Refresh Manual
    // ===================================
    document.getElementById('refresh-btn').addEventListener('click', () => {
        document.getElementById('last-updated').textContent = new Date().toLocaleTimeString();
    });

    renderAlertsPage();
});
