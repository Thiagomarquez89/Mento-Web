const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.textContent = open ? '×' : '☰';
});
mainNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  mainNav.classList.remove('open'); menuToggle.textContent = '☰'; menuToggle.setAttribute('aria-expanded','false');
}));

// Catálogo: seleccionar un modelo completa el formulario.
document.querySelectorAll('.order-product').forEach(button => {
  button.addEventListener('click', () => {
    document.getElementById('modelSelect').value = button.dataset.model;
    document.getElementById('pedidos').scrollIntoView({behavior:'smooth'});
  });
});

// Calculadora de costos. Los importes son editables y se expresan en pesos argentinos.
const ids = ['fabricPrice','fabricMeters','liningPrice','liningMeters','hardware','extras','packCost','labor','otherCost','margin','quantity'];
const get = id => Math.max(0, Number(document.getElementById(id).value) || 0);
const money = value => new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(value);
function calculate(){
  const fabric = get('fabricPrice') * get('fabricMeters');
  const lining = get('liningPrice') * get('liningMeters');
  const cost = fabric + lining + get('hardware') + get('extras') + get('packCost') + get('labor') + get('otherCost');
  const profit = cost * get('margin') / 100;
  const sale = cost + profit;
  document.getElementById('totalCost').textContent = money(cost);
  document.getElementById('salePrice').textContent = money(sale);
  document.getElementById('profit').textContent = money(profit);
  document.getElementById('batchProfit').textContent = money(profit * Math.max(1,get('quantity')));
}
ids.forEach(id => document.getElementById(id).addEventListener('input', calculate));
calculate();
const defaults = {fabricPrice:7020,fabricMeters:.65,liningPrice:1000,liningMeters:.35,hardware:2500,extras:1200,packCost:900,labor:5000,otherCost:800,margin:40,quantity:1};
document.getElementById('resetCalc').addEventListener('click',()=>{
  Object.entries(defaults).forEach(([id,value])=>document.getElementById(id).value=value);
  calculate();
});

// Bolsa 3D: arrastrar horizontalmente para rotar en el eje Y y verticalmente para inclinar.
const stage = document.getElementById('bagStage');
const bag = document.getElementById('bag3d');
let dragging = false, startX = 0, startY = 0, rotY = -18, rotX = 3;
stage.addEventListener('pointerdown', e => { dragging=true; startX=e.clientX; startY=e.clientY; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', e => {
  if(!dragging) return;
  rotY += (e.clientX-startX)*.65;
  rotX -= (e.clientY-startY)*.35;
  rotX = Math.max(-18,Math.min(18,rotX));
  startX=e.clientX; startY=e.clientY;
  bag.style.transform=`rotateY(${rotY}deg) rotateX(${rotX}deg)`;
});
['pointerup','pointercancel'].forEach(event => stage.addEventListener(event,()=>dragging=false));

// El formulario prepara un email con todos los datos. No requiere servidor.
document.getElementById('orderForm').addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const subject = encodeURIComponent('Nuevo pedido MENTO — '+(data.get('modelo')||'Consulta'));
  const body = encodeURIComponent(
`Nuevo pedido desde la web MENTO\n\nNombre: ${data.get('nombre')}\nWhatsApp: ${data.get('whatsapp')}\nModelo: ${data.get('modelo')}\nColor: ${data.get('color')||'Sin especificar'}\nDetalles: ${data.get('detalles')||'Sin detalles'}\n\nRosario, Santa Fe`
  );
  window.location.href = `mailto:mento_rosario@gmail.com?subject=${subject}&body=${body}`;
});
