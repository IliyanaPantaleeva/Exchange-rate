
const CURRENCY_CODE = {
  USD: 'usd',
  EUR: 'eur',
  AUD: 'aud',
  CAD: 'cad',
  CHF: 'chf',
  NZD: 'nzd',
  BGN: 'bgn',
};

window.DEFAULT_CURRENCY = 'usd';
window.currentData = null;
window.itemsToShow = 10;
const STEP = 10;       


window.onload = () => {
  let l = localStorage.getItem('DEFAULT_CURRENCY');
  window.DEFAULT_CURRENCY = (l || window.DEFAULT_CURRENCY).toLowerCase();

  
  fetchCurrencyData();

  let select = document.getElementById('mySelect');
  for (let i = 0; i < select.options.length; i++) {
    if (select.options[i].value === window.DEFAULT_CURRENCY) {
      select.options[i].selected = 'selected';
    }
  }
};


function fetchCurrencyData() {
  axios
    .get(`https://latest.currency-api.pages.dev/v1/currencies/${window.DEFAULT_CURRENCY}.json`)
    .then((response) => {
      window.currentData = response;
      window.itemsToShow = 10; 
      renderCurrency(response); 
    })
    .catch((error) => {
      console.error('Currency API load error:', error);
    });
}


function sortProperties(obj) {
  var sortable = [];
  for (var key in obj)
    if (obj.hasOwnProperty(key)) sortable.push([key, obj[key]]);

  sortable.sort(function (a, b) {
    return a[1] - b[1];
  });
  return sortable;
}


function loadMore() {
  if (!window.currentData) return;
  window.itemsToShow += STEP;
  renderCurrency(window.currentData);
}


const renderCurrency = (response) => {
  const { data } = response;

  
  const dateEl = document.getElementById('date');
  dateEl.innerHTML = `<h3 style="font-size: 32px; font-weight: bold; color: #333; margin: 0;">${data.date}</h3>`;

  let group1 = {};
  let group2 = {};
  let group3 = {};
  let arrLength = 0;

  
  Object.keys(data[window.DEFAULT_CURRENCY]).map((currencyCode) => {
    if (currencyCode !== window.DEFAULT_CURRENCY) {
      if (Math.abs(Number(data[window.DEFAULT_CURRENCY][currencyCode]) - 1) <= 0.5) {
        arrLength += 1;
      }

      if (Number(data[window.DEFAULT_CURRENCY][currencyCode]) < 1) {
        group1[currencyCode] = data[window.DEFAULT_CURRENCY][currencyCode];
      } else if (Number(data[window.DEFAULT_CURRENCY][currencyCode]) >= 1 && Number(data[window.DEFAULT_CURRENCY][currencyCode]) < 1.5) {
        group2[currencyCode] = data[window.DEFAULT_CURRENCY][currencyCode];
      } else if (Number(data[window.DEFAULT_CURRENCY][currencyCode]) >= 1.5) {
        group3[currencyCode] = data[window.DEFAULT_CURRENCY][currencyCode];
      }
    }
  });

  let sorted1 = sortProperties(group1);
  let sorted2 = sortProperties(group2);
  let sorted3 = sortProperties(group3);

  
  const btn = document.getElementById('loadMoreBtn');
  const totalItems = sorted1.length + sorted2.length + sorted3.length;

  if (window.itemsToShow < totalItems) {
    btn.style.display = 'inline-block';
  } else {
    btn.style.display = 'none';
  }

  
  sorted1 = sorted1.slice(0, window.itemsToShow);
  sorted2 = sorted2.slice(0, window.itemsToShow);
  sorted3 = sorted3.slice(0, window.itemsToShow);

  
  let groupOne = '';
  sorted1.map((el) => {
    groupOne += `<div><p style="margin: 5px 0;">${window.DEFAULT_CURRENCY.toUpperCase()}-${el[0].toUpperCase()} ${el[1].toFixed(2)}</p></div>`;
  });
  groupOne += `<p style="font-weight: bold; margin-top: 15px;">Count: ${Object.keys(group1).length}</p>`;

  let groupTwo = '';
  sorted2.map((el) => {
    groupTwo += `<div><p style="margin: 5px 0;">${window.DEFAULT_CURRENCY.toUpperCase()}-${el[0].toUpperCase()} ${el[1].toFixed(2)}</p></div>`;
  });
  groupTwo += `<p style="font-weight: bold; margin-top: 15px;">Count: ${Object.keys(group2).length}</p>`;

  let groupThree = '';
  sorted3.map((el) => {
    groupThree += `<div><p style="margin: 5px 0;">${window.DEFAULT_CURRENCY.toUpperCase()}-${el[0].toUpperCase()} ${el[1].toFixed(2)}</p></div>`;
  });
  groupThree += `<p style="font-weight: bold; margin-top: 15px;">Count: ${Object.keys(group3).length}</p>`;

  document.getElementById('group1-data').innerHTML = groupOne;
  document.getElementById('group2-data').innerHTML = groupTwo;
  document.getElementById('group3-data').innerHTML = groupThree;
  
  
  const selectedCurrencyName = document.getElementById('mySelect').options[document.getElementById('mySelect').selectedIndex].text;
  
  document.getElementById('demo').innerHTML = `
    <div style="
        font-size: 18px; 
        font-weight: bold; 
        text-transform: uppercase; 
        color: #528add; 
        background-color: #f0f0f0; 
        padding: 10px 20px; 
        border-radius: 4px;
        display: inline-block;
    ">
        Found ${arrLength} results for ${selectedCurrencyName}
    </div>
  `;
};


function changeCurrency() {
  let c = document.getElementById('mySelect').value;
  window.DEFAULT_CURRENCY = c;
  localStorage.setItem('DEFAULT_CURRENCY', c);
  localStorage.setItem('TIME_EXPIRY_CURRENCY', Date.now());

  
  document.getElementById('group1-data').innerHTML = '';
  document.getElementById('group2-data').innerHTML = '';
  document.getElementById('group3-data').innerHTML = '';
  document.getElementById('loadMoreBtn').style.display = 'none';
  document.getElementById('demo').innerHTML = ''; 

  
  fetchCurrencyData();
}