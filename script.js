const API_KEY = 'a6d8556b90ce8c3f7ef34ac64d75bd19'; // ใส่ เครื่องหมาย ' ' เรียบร้อยแล้ว
let chartInstance = null;

document.getElementById('searchBtn').addEventListener('click', () => {
  const city = document.getElementById('cityInput').value.trim();
  if (city) fetchWeatherData(city);
});

// ดึงข้อมูลเมื่อกด Enter ในช่องค้นหา
document.getElementById('cityInput').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    const city = document.getElementById('cityInput').value.trim();
    if (city) fetchWeatherData(city);
  }
});

async function fetchWeatherData(city) {
  try {
    // 1. ดึงข้อมูลอากาศปัจจุบัน
    const currentRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&lang=th&appid=${API_KEY}`
    );
    if (!currentRes.ok) throw new Error('ไม่พบข้อมูลเมืองนี้');
    const currentData = await currentRes.json();

    // 2. ดึงข้อมูลพยากรณ์ล่วงหน้าสำหรับทำกราฟ
    const forecastRes = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&lang=th&appid=${API_KEY}`
    );
    const forecastData = await forecastRes.json();

    // อัปเดต UI
    updateCurrentUI(currentData);
    updateChart(forecastData.list.slice(0, 8)); // ดึง 8 ช่วงเวลาถัดไป (24 ชั่วโมง)

  } catch (error) {
    alert(error.message);
  }
}

function updateCurrentUI(data) {
  document.getElementById('cityName').innerText = `${data.name}, ${data.sys.country}`;
  document.getElementById('weatherDesc').innerText = data.weather[0].description;
  document.getElementById('mainTemp').innerText = Math.round(data.main.temp);
  document.getElementById('humidityVal').innerText = `${data.main.humidity}%`;
  
  // แปลง m/s เป็น km/h
  const windKmH = (data.wind.speed * 3.6).toFixed(1);
  document.getElementById('windVal').innerText = `${windKmH} km/h`;
}

function updateChart(forecastList) {
  const labels = forecastList.map(item => {
    const date = new Date(item.dt * 1000);
    return `${date.getHours()}:00`;
  });

  const temps = forecastList.map(item => Math.round(item.main.temp));

  const ctx = document.getElementById('tempChart').getContext('2d');

  if (chartInstance) {
    chartInstance.destroy(); // ลบกราฟเดิมก่อนวาดใหม่
  }

  chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'อุณหภูมิ (°C)',
        data: temps,
        borderColor: '#ffffff',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#0088ff',
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          ticks: { color: 'rgba(255, 255, 255, 0.8)' },
          grid: { display: false }
        },
        y: {
          ticks: { color: 'rgba(255, 255, 255, 0.8)' },
          grid: { color: 'rgba(255, 255, 255, 0.1)' }
        }
      }
    }
  });
}

// โหลดข้อมูลครั้งแรกสำหรับกรุงเทพฯ
fetchWeatherData('Bangkok');