const apiKey = "115252ff2c1fc12800cfdad1cf3e8932";

let currentTempCelsius = 0;
let chart; 

document.getElementById("searchBtn").addEventListener("click",()=>{
    const city = document.getElementById("cityInput").value.trim();
    clearError();
    if(!city){
        showError("please enter a city name");
        return;
    }
    else
        getWeather(city); 
});

document.getElementById("locationBtn").addEventListener("click",()=>{
    clearError();
    getLocationWeather();
});

document.getElementById("tempToggle").addEventListener("change",()=>{
    toggleTemperature();
});

function clearError(){
    document.getElementById("error").innerText="";
}
function showError(msg){
    document.getElementById("error").innerText=msg;
}

function getWeather(city){
    fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          city
        )}&appid=${apiKey}&units=metric`
      )
      .then(async (response) => {
          if (!response.ok) {
            let errorMsg = "City not found";
            try {
              const errData = await response.json();
              if (errData.message) errorMsg = errData.message;
            } catch {}
            throw new Error(errorMsg);
          }
          return response.json();
        })
        .then((data) => {
          displayCurrentWeather(data);
          fetchForecast(data.coord.lat, data.coord.lon);
          clearError();
        })
        .catch((error) => {
          showError(error.message);
          hideWeather();
          console.error("Fetch error:", error);
        });

    }
    function  displayCurrentWeather(data){
       document.getElementById("cityName") .innerText=data.name;
       currentTempCelsius=data.main.temp;
       document.getElementById("temperature").innerText=currentTempCelsius.toFixed(1);
       document.getElementById("condition").innerText=data.weather[0].description;
       document.getElementById("icon").src=`https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
       document.getElementById("humidity").innerText=data.main.humidity;
       document.getElementById("wind").innerText=data.wind.speed;
       document.getElementById("tempUnit").innerText = "C";
       document.getElementById("tempToggle").checked = false;
       document.getElementById("currentWeather").classList.remove("d-none");
    }

    
// Fetch 5-day forecast
function fetchForecast(lat, lon) {
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    fetch(forecastUrl)
        .then(res => res.json())
        .then(data => {
            const forecastContainer = document.getElementById("forecast");
            forecastContainer.innerHTML = "";

            // Pick one forecast per day (12:00:00)
            const daily = data.list.filter(item => item.dt_txt.includes("12:00:00"));

            const labels = daily.map(day => new Date(day.dt_txt).toLocaleDateString('en-US', { weekday: 'short' }));
            const temps = daily.map(day => Math.round(day.main.temp));

            // Forecast cards
            daily.forEach(day => {
               const date = new Date(day.dt_txt).toLocaleDateString();
            const temp = day.main.temp.toFixed(1);
            const icon = day.weather[0].icon;
            const desc = day.weather[0].description;
              const card= document.createElement("div");
              card.className="forecast-card";
               card.innerHTML += `

                        <p>${date}</p>
                        <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="Weather Icon" />
                        <p>${temp}°C</p>
                        <small class="text-capitalize">${desc}</small>
                `;
                forecastContainer.appendChild(card);
            });

            // Chart.js line chart
            const ctx = document.getElementById('tempChart').getContext('2d');
            if(chart) chart.destroy(); // remove previous chart
            chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Temperature',
                        data: temps,
                        borderColor: 'rgb(0,114,255)',
                        backgroundColor: 'rgba(0,114,255,0.2)',
                        fill: true,
                        tension: 0.2
                    }]
                },
                options: {
                    responsive: true,
            
                    scales: { y: { beginAtZero: false } }
                }
            });
        });
}

function getLocationWeather(){
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(
            (pos)=>{
                const lat= pos.coords.latitude;
                const lon= pos.coords.longitude;
                fetch(
              `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
            )
            .then((Response)=>Response.json())
            .then((data)=>{
                displayCurrentWeather(data);
               fetchForecast(lat,lon);
            });
            },
            ()=>{
                showError("Location access denied.");
          }
        );
      } else {
        showError("Geolocation not supported.");
      } 
            }

         function toggleTemperature() {
      const isFahrenheit = document.getElementById("tempToggle").checked;
      const tempDisplay = document.getElementById("temperature");
      const unit = document.getElementById("tempUnit");

      if (isFahrenheit) {
        const fTemp = currentTempCelsius * (9 / 5) + 32;
        tempDisplay.innerText = fTemp.toFixed(1);
        unit.innerText = "F";
      } else {
        tempDisplay.innerText = currentTempCelsius.toFixed(1);
        unit.innerText = "C";
      }
    }

    function hideWeather() {
      document.getElementById("currentWeather").classList.add("d-none");
      document.getElementById("forecast").innerHTML = "";
    }
    

 