// ========== CONFIG ==========
const IMAGE_PATH = 'imagens/'; // pasta local onde você colocará as imagens
// Produtos: atualize os filenames se quiser outro nome
const products = [
  { id: 'p1', name: 'Reserva Tinto 2018', price: 149.90, img: IMAGE_PATH + 'vinho-reserva.jpg', desc: 'Notas de fruta, taninos sedosos e final longo.' },
  { id: 'p2', name: 'Branco Seco Select', price: 129.90, img: IMAGE_PATH + 'vinho-branco.jpg', desc: 'Aroma cítrico e acidez equilibrada.' },
  { id: 'p3', name: 'Rosé Premium', price: 139.90, img: IMAGE_PATH + 'rose-premium.jpg', desc: 'Leve, floral e refrescante.' },
  { id: 'p4', name: 'Edição Limitada Reserva', price: 229.00, img: IMAGE_PATH + 'edicao-limitada.jpg', desc: 'Lote reduzido — madeira e complexidade.' }
];

// ========== ESTADO ==========
let cart = JSON.parse(localStorage.getItem('cart_vinheria') || '{}');

// ========== HELPERS ==========
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));
const fmt = v => Number(v).toFixed(2);

function saveCart(){ localStorage.setItem('cart_vinheria', JSON.stringify(cart)); }
function cartCount(){ return Object.values(cart).reduce((s,i)=> s + i.qty, 0); }
function cartTotal(){ return Object.values(cart).reduce((s,i)=> s + i.qty * i.price, 0); }

// ========== RENDER PRODUTOS ==========
const prodGrid = $('#prod-grid');
function renderProducts(){
  prodGrid.innerHTML = '';
  products.forEach(p=>{
    const el = document.createElement('article');
    el.className = 'card-prod';
    el.innerHTML = `
      <div class="card-media"><img src="${p.img}" alt="${p.name}" onerror="this.onerror=null;this.src='https://via.placeholder.com/800x600?text=Imagem+ausente'"></div>
      <div class="card-body">
        <h3>${p.name}</h3>
        <div class="price">R$ ${fmt(p.price)}</div>
        <p class="small" style="color:var(--muted)">${p.desc}</p>
        <div class="card-actions">
          <button class="btn outline btn-details" data-id="${p.id}">Detalhes</button>
          <div>
            <button class="btn gold btn-add" data-id="${p.id}">Adicionar</button>
          </div>
        </div>
      </div>
    `;
    prodGrid.appendChild(el);
  });
}

// ========== CART UI ==========
const cartCountEl = $('#cart-count');
const cartModal = $('#cart-modal');
const cartItemsEl = $('#cart-items');
const modalTotal = $('#modal-total');
const cartPreview = $('#cart-preview');
const cartTotalSide = $('#cart-total');
const checkoutItems = $('#checkout-items');
const subtotalEl = $('#subtotal');
const shippingEl = $('#shipping');
const checkoutTotalEl = $('#checkout-total');

function updateCartUI(){
  // counters
  cartCountEl.textContent = cartCount();
  // modal items
  cartItemsEl.innerHTML = '';
  const keys = Object.keys(cart);
  if(keys.length === 0){
    cartItemsEl.innerHTML = '<p class="small" style="padding:12px;color:var(--muted)">Carrinho vazio.</p>';
  } else {
    keys.forEach(id=>{
      const it = cart[id];
      const div = document.createElement('div');
      div.className = 'cart-line';
      div.innerHTML = `
        <img src="${it.img}" alt="${it.name}">
        <div class="meta">
          <strong>${it.name}</strong>
          <div class="small">R$ ${fmt(it.price)} × <span class="qty">${it.qty}</span></div>
        </div>
        <div class="qty-controls">
          <button class="btn small" data-act="dec" data-id="${id}">−</button>
          <button class="btn small" data-act="inc" data-id="${id}">+</button>
          <button class="btn small outline" data-act="rm" data-id="${id}">Remover</button>
        </div>
      `;
      cartItemsEl.appendChild(div);
    });
  }

  // modal total
  modalTotal.textContent = fmt(cartTotal());

  // side preview
  cartPreview.innerHTML = '';
  if(keys.length === 0) cartPreview.innerHTML = '<div class="small" style="color:var(--muted)">Nenhum item</div>';
  else {
    keys.forEach(id=>{
      const it = cart[id];
      const line = document.createElement('div');
      line.className = 'cart-line';
      line.innerHTML = `<img src="${it.img}" alt="${it.name}"><div class="meta"><strong>${it.name}</strong><div class="small">R$ ${fmt(it.price)} × ${it.qty}</div></div>`;
      cartPreview.appendChild(line);
    });
  }

  // checkout summary
  const subtotal = cartTotal();
  const shipping = subtotal > 0 ? 19.90 : 0.00; // exemplo de frete
  subtotalEl.textContent = fmt(subtotal);
  shippingEl.textContent = fmt(shipping);
  checkoutTotalEl.textContent = fmt(subtotal + shipping);
  cartTotalSide.textContent = fmt(subtotal + shipping);

  // bind buttons in modal
  $$('#cart-items button').forEach(btn=>{
    btn.addEventListener('click', e=>{
      const id = btn.dataset.id;
      const act = btn.dataset.act;
      if(act === 'inc'){ cart[id].qty += 1; }
      else if(act === 'dec'){ cart[id].qty -= 1; if(cart[id].qty <= 0) delete cart[id]; }
      else if(act === 'rm'){ delete cart[id]; }
      saveCart(); updateCartUI();
    });
  });
}

// ========== ACTIONS ==========
function addToCart(productId, qty = 1){
  const p = products.find(x=> x.id === productId);
  if(!p) return;
  if(cart[productId]) cart[productId].qty += qty;
  else cart[productId] = { id: p.id, name: p.name, price: p.price, qty: qty, img: p.img };
  saveCart(); updateCartUI();
}

// binding add buttons
document.addEventListener('click', e=>{
  if(e.target.matches('.btn-add')) {
    const id = e.target.dataset.id;
    addToCart(id, 1);
    e.target.textContent = '✔ Adicionado';
    setTimeout(()=> e.target.innerHTML = 'Adicionar', 900);
  }
  // open details
  if(e.target.matches('.btn-details')) {
    const id = e.target.dataset.id;
    openProductModal(id);
  }
});

// cart modal open/close
$('#btn-cart').addEventListener('click', ()=> cartModal.classList.remove('hidden'));
$('#close-cart').addEventListener('click', ()=> cartModal.classList.add('hidden'));
$('#modal-clear').addEventListener('click', ()=> {
  if(confirm('Limpar carrinho?')) { cart = {}; saveCart(); updateCartUI(); }
});
$('#modal-checkout').addEventListener('click', ()=> {
  cartModal.classList.add('hidden');
  document.getElementById('pagamento').scrollIntoView({behavior:'smooth'});
});

// clear cart side
$('#clear-cart').addEventListener('click', ()=> {
  if(confirm('Limpar carrinho?')) { cart = {}; saveCart(); updateCartUI(); }
});
$('#go-to-cart').addEventListener('click', ()=> {
  cartModal.classList.remove('hidden');
});

// product modal
const productModal = $('#product-modal');
const pmTitle = $('#pm-title');
const pmBody = $('#pm-body');
const pmAdd = $('#pm-add');
let currentPmId = null;

function openProductModal(id){
  const p = products.find(x=> x.id === id);
  if(!p) return;
  currentPmId = id;
  pmTitle.textContent = p.name;
  pmBody.innerHTML = `
    <div style="display:flex; gap:14px; align-items:flex-start;">
      <img src="${p.img}" alt="${p.name}" style="width:220px; height:220px; object-fit:cover; border-radius:8px;">
      <div>
        <p style="color:var(--muted)">${p.desc}</p>
        <p style="font-weight:700; margin-top:10px">R$ ${fmt(p.price)}</p>
      </div>
    </div>
  `;
  pmAdd.textContent = `Adicionar — R$ ${fmt(p.price)}`;
  productModal.classList.remove('hidden');
}
$('#pm-close').addEventListener('click', ()=> productModal.classList.add('hidden'));
pmAdd.addEventListener('click', ()=> {
  if(currentPmId) addToCart(currentPmId, 1);
  productModal.classList.add('hidden');
});

// ========== PAYMENT FORM ==========
$('#form-pagamento').addEventListener('submit', e=>{
  e.preventDefault();
  const subtotal = Number(subtotalEl.textContent);
  if(subtotal <= 0){ alert('Carrinho vazio — adicione produtos antes de pagar.'); return; }

  const name = $('#pay-name').value.trim();
  const email = $('#pay-email').value.trim();
  if(!name || !email){ alert('Preencha nome e e-mail.'); return; }

  // simulação de processamento
  const btn = e.submitter || e.target.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = 'Processando...';
  setTimeout(()=> {
    alert(`Pagamento simulado concluído!\nTotal: R$ ${checkoutTotalEl.textContent}\nObrigado, ${name}.`);
    // limpar e salvar pedido (simples)
    const order = { id: 'ORD' + Date.now(), name, email, items: cart, total: checkoutTotalEl.textContent, date: new Date().toISOString() };
    localStorage.setItem('last_order', JSON.stringify(order));
    cart = {}; saveCart(); updateCartUI();
    btn.disabled = false; btn.textContent = 'Pagar (Simulação)';
    $('#form-pagamento').reset();
    window.scrollTo({top:0, behavior:'smooth'});
  }, 1200);
});

// ========== SUPPORT FORM ==========
$('#form-suporte').addEventListener('submit', e=>{
  e.preventDefault();
  alert('Mensagem enviada! Responderemos por e-mail em breve.');
  e.target.reset();
});

// ========== CHAT ==========
$('#btn-chat').addEventListener('click', ()=> {
  $('#chat').classList.remove('hidden');
  $('#chat-body').innerHTML = `<div class="small" style="color:var(--muted); padding:10px">Olá! Como podemos ajudar?</div>`;
});
$('#chat-close').addEventListener('click', ()=> $('#chat').classList.add('hidden'));
$('#chat-send').addEventListener('click', sendChat);
$('#chat-input').addEventListener('keydown', e=> { if(e.key === 'Enter') sendChat(); });

function sendChat(){
  const inp = $('#chat-input');
  const txt = inp.value.trim();
  if(!txt) return;
  const node = document.createElement('div');
  node.style.padding = '8px';
  node.style.marginBottom = '8px';
  node.style.background = 'rgba(198,166,72,0.08)';
  node.style.borderRadius = '8px';
  node.textContent = 'Você: ' + txt;
  $('#chat-body').appendChild(node);
  inp.value = '';
  setTimeout(()=> {
    const reply = document.createElement('div');
    reply.style.padding = '8px';
    reply.style.marginBottom = '8px';
    reply.style.background = 'rgba(255,255,255,0.02)';
    reply.style.borderRadius = '8px';
    reply.textContent = 'Suporte: Obrigado — registramos sua mensagem e responderemos em breve.';
    $('#chat-body').appendChild(reply);
  }, 700);
}

// ========== INIT ==========
function init(){
  renderProducts();
  updateCartUI();
  // bind modal close clicks outside panel
  document.querySelectorAll('.modal').forEach(m=>{
    m.addEventListener('click', e=> { if(e.target === m) m.classList.add('hidden'); });
  });
  // set year
  $('#year').textContent = new Date().getFullYear();
}
init();

