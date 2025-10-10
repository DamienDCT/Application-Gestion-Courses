import Kart from '../object/Kart.js';

export async function fetchKarts() {
  const response = await fetch('/api/karts/get-all-karts');
  const data = await response.json();

  let karts = [];
  for(const kart of data['karts']) {
    karts.push(new Kart(kart));
  }
  return karts;
}