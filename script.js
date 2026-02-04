const map = L.map('map').setView([26.9124, 75.7873], 12);


L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
attribution: '© OpenStreetMap'
}).addTo(map);


const rainfallInput = document.getElementById('rainfall');
const hourSlider = document.getElementById('hours');
const hourValue = document.getElementById('hourValue');


let wardLayer;
let heatLayer;


function getRiskColor(score) {
return score > 70 ? '#dc2626' :
score > 40 ? '#f59e0b' :
'#16a34a';
}


function updateWards(hour) {
if (!wardLayer) return;


wardLayer.eachLayer(layer => {
const factor = layer.feature.properties.factor;
const rain = Number(rainfallInput.value);
const risk = rain * hour * factor;


layer.setStyle({ fillColor: getRiskColor(risk) });
layer.bindPopup(`<strong>${layer.feature.properties.ward}</strong><br>
Risk Score: ${risk.toFixed(1)}
`);
});
}


fetch('wards.json')
.then(res => res.json())
.then(data => {
wardLayer = L.geoJSON(data, {
style: {
color: '#000',
weight: 1,
fillOpacity: 0.6
}
}).addTo(map);
});


function updateHeat(hour) {
const rain = Number(rainfallInput.value);
const intensity = Math.min((rain * hour) / 100, 1);


const heatData = [
[26.91, 75.80, intensity],
[26.92, 75.82, intensity * 0.8],
[26.90, 75.79, intensity * 0.6]
];
if (heatLayer) map.removeLayer(heatLayer);
heatLayer = L.heatLayer(heatData, { radius: 30, blur: 20 }).addTo(map);
}


hourSlider.addEventListener('input', () => {
const hour = Number(hourSlider.value);
hourValue.innerText = hour;
updateWards(hour);
updateHeat(hour);
});


let currentHour = 1;
let interval;


document.getElementById('play').addEventListener('click', () => {
clearInterval(interval);
currentHour = 1;


interval = setInterval(() => {
if (currentHour > 24) {
clearInterval(interval);
return;
}
hourSlider.value = currentHour;
hourValue.innerText = currentHour;
updateWards(currentHour);
updateHeat(currentHour);
currentHour++;
}, 1000);
});


// Legend
const legend = L.control({ position: 'bottomright' });
legend.onAdd = function () {
const div = L.DomUtil.create('div', 'legend');
div.innerHTML = `
<strong>Flood Risk</strong><br>
<span style="background:#16a34a"></span> Low<br>
<span style="background:#f59e0b"></span> Medium<br>
<span style="background:#dc2626"></span> High
`;
return div;
};
legend.addTo(map);