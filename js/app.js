const API_URL = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_last_updated_at=true';

const priceEl = document.getElementById('price');
const updatedEl = document.getElementById('updated');
const errorEl = document.getElementById('error');
const refreshBtn = document.getElementById('refresh');
let lastPrice = null;

async function fetchPrice(){
  try{
    errorEl.textContent = '';
    const res = await fetch(API_URL, {cache: 'no-store'});
    if(!res.ok) throw new Error('Network response not ok: ' + res.status);
    const data = await res.json();
    const btc = data.bitcoin;
    if(!btc || typeof btc.usd !== 'number') throw new Error('Unexpected API response');
    const price = btc.usd;
    const updatedAt = btc.last_updated_at || Math.floor(Date.now()/1000);
    updateUI(price, updatedAt);
  } catch (err) {
    console.error(err);
    errorEl.textContent = 'Unable to fetch price. ' + err.message;
  }
}

function updateUI(price, updatedAtSec){
  priceEl.textContent = '$' + price.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2});
  const now = new Date(updatedAtSec * 1000);
  updatedEl.textContent = 'Last updated: ' + now.toLocaleString();
  if (lastPrice !== null){
    const diff = price - lastPrice;
    const sign = diff>0 ? '+' : '';
    const changeEl = document.getElementById('change');
    changeEl.textContent = `Change: ${sign}${diff.toFixed(2)} USD`;
    changeEl.className = 'change ' + (diff>0 ? 'up' : diff<0 ? 'down' : 'neutral');
  }
  lastPrice = price;
}

refreshBtn.addEventListener('click', fetchPrice);

// fetch immediately and every 10 seconds
fetchPrice();
setInterval(fetchPrice, 10000);
