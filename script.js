let originalData = [];

Papa.parse("data.csv", {
  download: true,
  header: true,
  delimiter: ";",
  complete: function(results) {
    originalData = results.data.filter(d => d["Sales Volume"]);
    populateFilter(originalData);
    processData(originalData);
  }
});

function processData(data) {
  const sales = data.map(d => Number(d["Sales Volume"])).filter(v => !isNaN(v));

  const total = sales.length;
  const avg = sales.reduce((a,b)=>a+b,0) / total;
  const max = Math.max(...sales);

  document.getElementById("total").innerText = total + " Products";
  document.getElementById("average").innerText = avg.toFixed(2) + " Avg Sales";
  document.getElementById("max").innerText = max + " Highest Sales";

  createCharts(data);
}

function createCharts(data) {
  if (window.barChart instanceof Chart) window.barChart.destroy();
  if (window.lineChart instanceof Chart) window.lineChart.destroy();
  if (window.pieChart instanceof Chart) window.pieChart.destroy();

  // BAR
  const posMap = {};
  data.forEach(d => {
    const pos = d["Product Position"];
    const sales = Number(d["Sales Volume"]);
    if (!posMap[pos]) posMap[pos] = 0;
    posMap[pos] += sales;
  });

  window.barChart = new Chart(document.getElementById("barChart"), {
    type: "bar",
    data: {
      labels: Object.keys(posMap),
      datasets: [{
        label: "Sales Volume",
        data: Object.values(posMap)
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: "Total Sales per Product Position"
        }
      }
    }
  });

  // LINE
  window.lineChart = new Chart(document.getElementById("lineChart"), {
    type: "line",
    data: {
      labels: data.map((_, i) => i + 1),
      datasets: [{
        label: "Price",
        data: data.map(d => Number(d["price"])).filter(v => !isNaN(v))
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: "Price Trend Across Products"
        }
      }
    }
  });

  // PIE
  const promoMap = { Yes: 0, No: 0 };
  data.forEach(d => {
    if (promoMap[d["Promotion"]] !== undefined) {
      promoMap[d["Promotion"]] += 1;
    }
  });

  window.pieChart = new Chart(document.getElementById("pieChart"), {
    type: "pie",
    data: {
      labels: Object.keys(promoMap),
      datasets: [{
        data: Object.values(promoMap)
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: "Promotion Distribution"
        }
      }
    }
  });
}

function populateFilter(data) {
  const filter = document.getElementById("filter");
  filter.innerHTML = "";

  const sections = [...new Set(data.map(d => d.section))];

  sections.forEach(sec => {
    const option = document.createElement("option");
    option.value = sec;
    option.text = sec;
    filter.appendChild(option);
  });

  filter.addEventListener("change", () => {
    const selected = filter.value;
    const filtered = originalData.filter(d => d.section === selected);
    processData(filtered);
  });
}