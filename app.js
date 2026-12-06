// Exact 19 clean surveillance records from Colab (EDA) & MySQL (DBMS)
const outbreakData = [
  { id: "R01", date: "2025-06-01", state: "Maharashtra", city: "Pune", hospital: "Sahyadri Hosp", disease: "Dengue", cases: 120, tests: 600, hosp: 35, deaths: 2, r: 1.8 },
  { id: "R02", date: "2025-06-01", state: "Maharashtra", city: "Mumbai", hospital: "KEM Hospital", disease: "Dengue", cases: 180, tests: 900, hosp: 55, deaths: 3, r: 2.1 },
  { id: "R03", date: "2025-06-01", state: "Karnataka", city: "Bengaluru", hospital: "Manipal Care", disease: "Malaria", cases: 90, tests: 500, hosp: 20, deaths: 1, r: 1.4 },
  { id: "R04", date: "2025-07-01", state: "Maharashtra", city: "Solapur", hospital: "Deenanath Hosp", disease: "Cholera", cases: 75, tests: 400, hosp: 25, deaths: 2, r: 1.6 },
  { id: "R05", date: "2025-07-01", state: "Delhi", city: "New Delhi", hospital: "AIIMS Delhi", disease: "COVID-19", cases: 210, tests: 1200, hosp: 60, deaths: 4, r: 2.2 },
  { id: "R06", date: "2025-07-01", state: "Tamil Nadu", city: "Chennai", hospital: "Apollo Metro", disease: "Dengue", cases: 140, tests: 750, hosp: 40, deaths: 1, r: 1.7 },
  { id: "R07", date: "2025-08-01", state: "West Bengal", city: "Kolkata", hospital: "Belle Vue", disease: "Cholera", cases: 110, tests: 550, hosp: 30, deaths: 2, r: 1.9 },
  { id: "R08", date: "2025-08-01", state: "Uttar Pradesh", city: "Lucknow", hospital: "KGMU Hub", disease: "Malaria", cases: 130, tests: 700, hosp: 32, deaths: 1, r: 1.5 },
  { id: "R09", date: "2025-09-01", state: "Maharashtra", city: "Pune", hospital: "Sahyadri Hosp", disease: "Dengue", cases: 160, tests: 800, hosp: 45, deaths: 2, r: 2.0 },
  { id: "R10", date: "2025-10-01", state: "Karnataka", city: "Bengaluru", hospital: "Manipal Care", disease: "Influenza", cases: 85, tests: 500, hosp: 18, deaths: 0, r: 1.2 },
  { id: "R11", date: "2025-11-01", state: "Delhi", city: "New Delhi", hospital: "AIIMS Delhi", disease: "Influenza", cases: 190, tests: 1000, hosp: 50, deaths: 2, r: 1.9 },
  { id: "R12", date: "2025-12-01", state: "Maharashtra", city: "Mumbai", hospital: "KEM Hospital", disease: "COVID-19", cases: 220, tests: 1100, hosp: 65, deaths: 3, r: 2.3 },
  { id: "R13", date: "2026-01-01", state: "Tamil Nadu", city: "Chennai", hospital: "Apollo Metro", disease: "Influenza", cases: 95, tests: 600, hosp: 22, deaths: 1, r: 1.3 },
  { id: "R14", date: "2026-02-01", state: "Uttar Pradesh", city: "Lucknow", hospital: "KGMU Hub", disease: "COVID-19", cases: 150, tests: 850, hosp: 40, deaths: 2, r: 1.6 },
  { id: "R15", date: "2026-03-01", state: "West Bengal", city: "Kolkata", hospital: "Belle Vue", disease: "Dengue", cases: 60, tests: 400, hosp: 12, deaths: 0, r: 0.9 },
  { id: "R16", date: "2026-04-01", state: "Maharashtra", city: "Solapur", hospital: "Deenanath Hosp", disease: "Malaria", cases: 70, tests: 450, hosp: 15, deaths: 1, r: 1.1 },
  { id: "R17", date: "2026-05-01", state: "Karnataka", city: "Bengaluru", hospital: "Manipal Care", disease: "Cholera", cases: 80, tests: 480, hosp: 20, deaths: 1, r: 1.3 },
  { id: "R18", date: "2026-06-01", state: "Maharashtra", city: "Pune", hospital: "Sahyadri Hosp", disease: "Dengue", cases: 175, tests: 880, hosp: 48, deaths: 2, r: 2.1 },
  { id: "R19", date: "2026-07-01", state: "Delhi", city: "New Delhi", hospital: "AIIMS Delhi", disease: "Dengue", cases: 165, tests: 820, hosp: 42, deaths: 1, r: 1.7 }
];

let diseaseChartInstance = null;
let stateChartInstance = null;

function renderAll() {
  const stateFilter = document.getElementById("filter-state").value;
  const diseaseFilter = document.getElementById("filter-disease").value;

  const filtered = outbreakData.filter(row =>
    (stateFilter === "ALL" || row.state === stateFilter) &&
    (diseaseFilter === "ALL" || row.disease === diseaseFilter)
  );

  // Update KPIs
  document.getElementById("kpi-cases").textContent = filtered.reduce((s, r) => s + r.cases, 0).toLocaleString();
  document.getElementById("kpi-hosp").textContent = filtered.reduce((s, r) => s + r.hosp, 0).toLocaleString();
  document.getElementById("kpi-deaths").textContent = filtered.reduce((s, r) => s + r.deaths, 0).toLocaleString();
  document.getElementById("kpi-critical").textContent = filtered.filter(r => r.r >= 2.0).length;

  // Render Table
  const tbody = document.getElementById("table-body");
  tbody.innerHTML = filtered.map(row => {
    const status = row.r >= 2.0 ? ["Critical", "critical"] : (row.r >= 1.4 ? ["Moderate", "moderate"] : ["Low", "low"]);
    return `<tr>
      <td><strong>${row.id}</strong></td>
      <td>${row.date}</td>
      <td>${row.state}</td>
      <td>${row.city} (${row.hospital})</td>
      <td>${row.disease}</td>
      <td>${row.cases} / ${row.tests}</td>
      <td>${row.hosp}</td>
      <td>${row.deaths}</td>
      <td>${row.r.toFixed(2)}</td>
      <td><span class="badge ${status[1]}">${status[0]}</span></td>
    </tr>`;
  }).join("");

  renderCharts();
}

function renderCharts() {
  const byDisease = {};
  const byState = {};
  outbreakData.forEach(r => {
    byDisease[r.disease] = (byDisease[r.disease] || 0) + r.cases;
    byState[r.state] = (byState[r.state] || 0) + r.cases;
  });

  if (diseaseChartInstance) diseaseChartInstance.destroy();
  diseaseChartInstance = new Chart(document.getElementById("diseaseChart"), {
    type: "bar",
    data: {
      labels: Object.keys(byDisease),
      datasets: [{ label: "Confirmed Cases", data: Object.values(byDisease), backgroundColor: "#0d9488" }]
    }
  });

  if (stateChartInstance) stateChartInstance.destroy();
  stateChartInstance = new Chart(document.getElementById("stateChart"), {
    type: "doughnut",
    data: {
      labels: Object.keys(byState),
      datasets: [{ data: Object.values(byState), backgroundColor: ["#0f172a", "#0d9488", "#e11d48", "#f59e0b", "#3b82f6", "#64748b"] }]
    }
  });
}

document.getElementById("filter-state").addEventListener("change", renderAll);
document.getElementById("filter-disease").addEventListener("change", renderAll);

document.getElementById("outbreak-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const cases = Number(document.getElementById("inp-cases").value);
  const tests = Number(document.getElementById("inp-tests").value);
  const deaths = Number(document.getElementById("inp-deaths").value);
  const msg = document.getElementById("form-msg");

  if (tests < cases) {
    msg.style.color = "#be123c";
    msg.textContent = "Constraint Error: Tests conducted must be >= Confirmed cases.";
    return;
  }
  if (deaths > cases) {
    msg.style.color = "#be123c";
    msg.textContent = "Constraint Error: Deaths cannot exceed Confirmed cases.";
    return;
  }

  outbreakData.unshift({
    id: document.getElementById("inp-id").value.trim(),
    date: document.getElementById("inp-date").value,
    state: document.getElementById("inp-state").value,
    city: document.getElementById("inp-city").value.trim(),
    hospital: document.getElementById("inp-hosp").value.trim(),
    disease: document.getElementById("inp-disease").value,
    cases,
    tests,
    hosp: Number(document.getElementById("inp-hosp-count").value),
    deaths,
    r: Number(document.getElementById("inp-r").value)
  });

  msg.style.color = "#0f766e";
  msg.textContent = "Success! Record added and dashboard updated.";
  this.reset();
  renderAll();
});

renderAll();