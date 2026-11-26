const products = [
  {
    id: "kopi-pagi",
    name: "Kopi Pagi",
    category: "Kuliner",
    price: 690000,
    rating: "4.9",
    sold: 128,
    theme: "bakery",
    badge: "Terlaris",
    description: "Website hangat untuk coffee shop, bakery, dan tempat makan favorit.",
    headline: "Hari yang baik<br>dimulai <em>di sini.</em>",
    features: ["Menu digital", "Reservasi meja", "Lokasi & jam buka"],
  },
  {
    id: "studio-nara",
    name: "Studio Nara",
    category: "Portofolio",
    price: 890000,
    rating: "4.8",
    sold: 76,
    theme: "studio",
    badge: "Pilihan editor",
    description: "Ruang digital minimal untuk fotografer, desainer, dan pekerja kreatif.",
    headline: "Cerita dalam<br>setiap <em>frame.</em>",
    features: ["Galeri proyek", "Profil kreator", "Formulir kontak"],
  },
  {
    id: "ruang-ibu",
    name: "Ruang Ibu",
    category: "Toko online",
    price: 990000,
    rating: "4.9",
    sold: 94,
    theme: "fashion",
    badge: "Baru",
    description: "Etalase elegan untuk produk fashion, aksesori, dan merek lokal.",
    headline: "Pilihan kecil,<br>rasa <em>istimewa.</em>",
    features: ["Katalog produk", "Keranjang belanja", "Tampilan mobile"],
  },
  {
    id: "ruang-tumbuh",
    name: "Ruang Tumbuh",
    category: "Jasa",
    price: 790000,
    rating: "4.7",
    sold: 53,
    theme: "tech",
    badge: "",
    description: "Website profesional untuk konsultan, agensi, dan penyedia jasa.",
    headline: "Ide baik<br>jadi <em>nyata.</em>",
    features: ["Daftar layanan", "Testimoni klien", "Formulir konsultasi"],
  },
  {
    id: "bunga-bumi",
    name: "Bunga Bumi",
    category: "Toko online",
    price: 650000,
    rating: "4.8",
    sold: 61,
    theme: "flower",
    badge: "",
    description: "Toko online penuh warna untuk rangkaian bunga dan hadiah personal.",
    headline: "Dirangkai<br>dengan <em>rasa.</em>",
    features: ["Katalog buket", "Pilihan pengiriman", "Pesan personal"],
  },
  {
    id: "dapur-rasa",
    name: "Dapur Rasa",
    category: "Kuliner",
    price: 490000,
    rating: "4.7",
    sold: 112,
    theme: "food",
    badge: "Harga spesial",
    description: "Website simpel dan menggugah selera untuk katering dan usaha rumahan.",
    headline: "Masakan rumah,<br>rasa <em>juara.</em>",
    features: ["Daftar menu", "Paket katering", "Pemesanan mudah"],
  },
  {
    id: "rumah-senja",
    name: "Rumah Senja",
    category: "Jasa",
    price: 1090000,
    rating: "4.9",
    sold: 43,
    theme: "interior",
    badge: "",
    description: "Tampilan berkelas untuk studio arsitektur, interior, dan properti.",
    headline: "Ruang untuk<br>hidup <em>lebih baik.</em>",
    features: ["Portofolio proyek", "Profil studio", "Konsultasi proyek"],
  },
  {
    id: "karya-kita",
    name: "Karya Kita",
    category: "Portofolio",
    price: 590000,
    rating: "4.8",
    sold: 88,
    theme: "creative",
    badge: "",
    description: "Portofolio personal yang berani untuk kreator dan freelancer.",
    headline: "Karya bicara,<br>kamu <em>bersinar.</em>",
    features: ["Galeri karya", "Tentang saya", "Tautan sosial"],
  },
];

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const grid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const emptyState = document.querySelector("#empty-state");
const resultCount = document.querySelector("#result-count");
const cartDrawer = document.querySelector("#cart-drawer");
const overlay = document.querySelector("#overlay");
const toast = document.querySelector("#toast");
const dialog = document.querySelector("#product-dialog");
let activeCategory = "Semua";
let cart = loadCart();
let toastTimer;
const checkoutButton = document.querySelector("#checkout-button");
let trakteerUrl = checkoutButton.href;
let latestOrderSummary = "";

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("zorosite-cart") || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem("zorosite-cart", JSON.stringify(cart));
}

function productPreview(product, extraClass = "") {
  return `
    <div class="product-preview ${extraClass}" data-theme="${product.theme}">
      ${previewWindow(product)}
      ${extraClass ? "" : `<span class="product-badge">${product.badge || product.category}</span>`}
    </div>`;
}

function previewWindow(product) {
  return `
    <div class="preview-browser">
      <div class="preview-top"><i></i><i></i><i></i></div>
      <div class="preview-page">
        <div class="preview-brand">${product.name.toLowerCase().replaceAll(" ", "")}<span style="color:#8eae65">.</span></div>
        <div class="preview-copy">${product.headline}</div>
        <div class="preview-small">${product.category.toUpperCase()} &nbsp; · &nbsp; SIAP PAKAI</div>
        <div class="preview-blob"></div>
      </div>
    </div>`;
}

function renderProducts() {
  const query = searchInput.value.trim().toLocaleLowerCase("id");
  let visible = products.filter((product) => {
    const matchesCategory = activeCategory === "Semua" || product.category === activeCategory;
    const matchesQuery = `${product.name} ${product.category} ${product.description}`
      .toLocaleLowerCase("id")
      .includes(query);
    return matchesCategory && matchesQuery;
  });

  if (sortSelect.value === "price-low") visible = visible.sort((a, b) => a.price - b.price);
  if (sortSelect.value === "price-high") visible = visible.sort((a, b) => b.price - a.price);
  if (sortSelect.value === "popular") visible = visible.sort((a, b) => b.sold - a.sold);

  grid.innerHTML = visible.map((product) => `
    <article class="product-card">
      <div class="preview-wrap" data-detail="${product.id}">
        ${productPreview(product)}
      </div>
      <button class="favorite-button" type="button" data-favorite="${product.id}" aria-label="Simpan ${product.name} ke favorit" aria-pressed="false">♡</button>
      <div class="product-info">
        <div class="product-category">${product.category}</div>
        <div class="product-title-row">
          <h3 class="product-title">${product.name}</h3>
          <span class="rating">★ ${product.rating}</span>
        </div>
        <p class="product-description">${product.description}</p>
        <div class="product-bottom">
          <div class="product-price">${rupiah.format(product.price)}<small>sekali bayar</small></div>
          <button class="add-button" type="button" data-add="${product.id}" aria-label="Tambah ${product.name} ke keranjang">+</button>
        </div>
      </div>
    </article>
  `).join("");
  emptyState.hidden = visible.length > 0;
  grid.hidden = visible.length === 0;
  resultCount.textContent = `${visible.length} website pilihan`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2500);
}

function updateCart() {
  latestOrderSummary = "";
  const cartItems = document.querySelector("#cart-items");
  const cartCount = document.querySelector("#cart-count");
  const cartTotal = document.querySelector("#cart-total");
  const cartEmpty = document.querySelector("#cart-empty");
  const cartFooter = document.querySelector("#cart-footer");
  const entries = Object.entries(cart)
    .map(([id, quantity]) => ({ product: products.find((item) => item.id === id), quantity }))
    .filter((entry) => entry.product && Number.isInteger(entry.quantity) && entry.quantity > 0);

  const quantityTotal = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const priceTotal = entries.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  cartCount.textContent = quantityTotal;
  cartEmpty.hidden = entries.length > 0;
  cartFooter.hidden = entries.length === 0;
  cartItems.innerHTML = entries.map(({ product, quantity }) => `
    <div class="cart-item">
      <div class="cart-thumb">${productPreview(product, "cart-preview")}</div>
      <div>
        <h3 class="cart-item-name">${product.name}</h3>
        <span class="cart-item-price">${rupiah.format(product.price)}</span>
      </div>
      <div class="quantity-control">
        <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Kurangi jumlah ${product.name}">−</button>
        <span>${quantity}</span>
        <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Tambah jumlah ${product.name}">+</button>
      </div>
    </div>
  `).join("");
  cartTotal.textContent = rupiah.format(priceTotal);
  saveCart();
}

function setCartOpen(open) {
  cartDrawer.classList.toggle("open", open);
  cartDrawer.setAttribute("aria-hidden", String(!open));
  overlay.hidden = !open;
  document.body.classList.toggle("drawer-open", open);
  if (open) {
    requestAnimationFrame(() => overlay.classList.add("visible"));
    document.querySelector("#close-cart").focus();
  } else {
    overlay.classList.remove("visible");
  }
}

function openProduct(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;
  document.querySelector("#dialog-content").innerHTML = `
    <div class="dialog-preview" data-theme="${product.theme}">
      ${previewWindow(product)}
    </div>
    <div class="dialog-detail">
      <div class="product-category">${product.category} · ★ ${product.rating}</div>
      <h2>${product.name}</h2>
      <p>${product.description} Desain responsif, mudah disesuaikan, dan siap membantumu mulai online.</p>
      <div class="dialog-features">${product.features.map((feature) => `<span>✓ &nbsp;${feature}</span>`).join("")}</div>
      <div class="dialog-buy">
        <div class="product-price">${rupiah.format(product.price)}<small>sekali bayar</small></div>
        <button class="button button-dark" type="button" data-add="${product.id}">Tambah ke keranjang <span>+</span></button>
      </div>
    </div>`;
  dialog.showModal();
}

document.querySelector("#filter-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.classList.toggle("selected", chip === button);
  });
  renderProducts();
});

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);
document.querySelector(".search-box").addEventListener("click", (event) => {
  if (event.target.closest("kbd")) searchInput.focus();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

grid.addEventListener("click", (event) => {
  const favorite = event.target.closest("[data-favorite]");
  if (favorite) {
    const active = favorite.classList.toggle("is-favorite");
    favorite.setAttribute("aria-pressed", String(active));
    favorite.textContent = active ? "♥" : "♡";
    showToast(active ? "Ditambahkan ke favorit." : "Dihapus dari favorit.");
    return;
  }
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    cart[addButton.dataset.add] = (cart[addButton.dataset.add] || 0) + 1;
    updateCart();
    showToast("Website ditambahkan ke keranjang.");
    return;
  }
  const detail = event.target.closest("[data-detail]");
  if (detail) openProduct(detail.dataset.detail);
});

document.querySelector("#dialog-content").addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (!addButton) return;
  cart[addButton.dataset.add] = (cart[addButton.dataset.add] || 0) + 1;
  updateCart();
  dialog.close();
  showToast("Website ditambahkan ke keranjang.");
});

document.querySelector("#cart-items").addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const id = button.dataset.quantity;
  cart[id] = (cart[id] || 0) + Number(button.dataset.change);
  if (cart[id] <= 0) delete cart[id];
  updateCart();
});

document.querySelector("#open-cart").addEventListener("click", () => setCartOpen(true));
document.querySelector("#close-cart").addEventListener("click", () => setCartOpen(false));
document.querySelector("#browse-products").addEventListener("click", () => {
  setCartOpen(false);
  document.querySelector("#katalog").scrollIntoView({ behavior: "smooth" });
});
overlay.addEventListener("click", () => setCartOpen(false));
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

function createOrderSummary(reference) {
  const lines = Object.entries(cart)
    .map(([id, quantity]) => {
      const product = products.find((item) => item.id === id);
      return product && quantity > 0 ? `${product.name} x${quantity} — ${rupiah.format(product.price * quantity)}` : null;
    })
    .filter(Boolean);
  const total = Object.entries(cart).reduce((sum, [id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return sum + (product ? product.price * quantity : 0);
  }, 0);
  return [
    "Halo, saya ingin pesan website dari ZoroSite.",
    `Kode pesanan: ${reference}`,
    ...lines,
    `Total yang akan saya dukung: ${rupiah.format(total)}`,
    "Mohon cocokkan kode ini dengan pesanan saya.",
  ].join("\n");
}

function createOrderReference() {
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `ZORO-${Date.now().toString(36).toUpperCase()}-${suffix}`;
}

async function copyOrderSummary() {
  try {
    if (!latestOrderSummary) latestOrderSummary = createOrderSummary(createOrderReference());
    await navigator.clipboard.writeText(latestOrderSummary);
    showToast("Detail pesanan dan kode berhasil disalin.");
  } catch {
    showToast("Gagal menyalin. Coba lagi atau salin detail secara manual.");
  }
}

const paymentStatus = document.querySelector("#payment-status");

async function initializeTrakteer() {
  try {
    const response = await fetch("/api/config");
    if (!response.ok) throw new Error("Konfigurasi Trakteer tidak dapat dimuat.");
    const config = await response.json();
    if (config.trakteerUrl) {
      trakteerUrl = config.trakteerUrl;
      checkoutButton.href = trakteerUrl;
    }

    paymentStatus.textContent = "Pembayaran dilakukan melalui Trakteer dan pesanan dicocokkan manual.";
  } catch {
    paymentStatus.textContent = "Tautan Trakteer siap. Pembayaran dan pencocokan pesanan dilakukan manual.";
  }
}

checkoutButton.addEventListener("click", () => {
  if (!trakteerUrl || !Object.keys(cart).length) return;

  const reference = createOrderReference();
  latestOrderSummary = createOrderSummary(reference);
  paymentStatus.textContent = `Kode pesanan ${reference}. Salin detail dan cantumkan kode saat memberi dukungan.`;
  copyOrderSummary();
});

document.querySelector("#copy-order").addEventListener("click", copyOrderSummary);

renderProducts();
updateCart();
initializeTrakteer();
