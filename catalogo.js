const grid = document.getElementById("grid");
const q = document.getElementById("q");
const rodado = document.getElementById("rodado");
const tipo = document.getElementById("tipo");

// Modal
const modal = document.getElementById("modal");
const closeBtn = document.getElementById("close");
const modalMedia = document.getElementById("modalMedia");
const mTitle = document.getElementById("mTitle");
const mMeta = document.getElementById("mMeta");
const mDesc = document.getElementById("mDesc");
const mWa = document.getElementById("mWa");

function render(list) {
  grid.innerHTML = "";

  list.forEach(b => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img class="thumb" src="${(b.fotos && b.fotos.length) ? b.fotos[0] : b.foto}" alt="${b.titulo}">
      <div class="p">
        <div class="title">${b.titulo}</div>
        <div class="meta">Rodado ${b.rodado} · ${b.tipo} · ${b.frenos}</div>
        <div class="tags">
          <span class="tag">${b.estado}</span>
          <span class="tag">${b.precio}</span>
        </div>
      </div>
    `;
    card.addEventListener("click", () => openModal(b));
    grid.appendChild(card);
  });
}

function openModal(b) {
  mTitle.textContent = b.titulo;
  mMeta.textContent = `Rodado ${b.rodado} · ${b.tipo} · Cuadro: ${b.cuadro} · Frenos: ${b.frenos} · Estado: ${b.estado}`;
  mDesc.textContent = b.desc;

  // Armo el carrusel: primero fotos, después videos
  const fotos = Array.isArray(b.fotos) ? b.fotos : (b.foto ? [b.foto] : []);
  const videos = Array.isArray(b.videos) ? b.videos : (b.video ? [b.video] : []);

  const items = [
    ...fotos.map(src => ({ type: "img", src })),
    ...videos.map(src => ({ type: "video", src }))
  ];

  let current = 0;

  function renderItem() {
    const it = items[current];

    if (!it) {
      modalMedia.innerHTML = `<div style="padding:20px;color:#fff;opacity:.8">Sin media cargada</div>`;
      return;
    }

    if (it.type === "img") {
      modalMedia.innerHTML = `
        <div class="carousel">
          <button class="nav prev" id="prev">‹</button>
          <img src="${it.src}" alt="${b.titulo}">
          <button class="nav next" id="next">›</button>
          <div class="dots">${current + 1} / ${items.length}</div>
        </div>
      `;
    } else {
      modalMedia.innerHTML = `
        <div class="carousel">
          <button class="nav prev" id="prev">‹</button>
          <video controls autoplay muted loop playsinline>
            <source src="${it.src}" type="video/mp4">
          </video>
          <button class="nav next" id="next">›</button>
          <div class="dots">${current + 1} / ${items.length}</div>
        </div>
      `;
    }

    document.getElementById("prev").onclick = () => {
      current = (current - 1 + items.length) % items.length;
      renderItem();
    };

    document.getElementById("next").onclick = () => {
      current = (current + 1) % items.length;
      renderItem();
    };
  }

  renderItem();

  const msg = encodeURIComponent(`Hola! Quiero consultar por la bici: ${b.titulo} (Rodado ${b.rodado}, ${b.tipo}).`);
  mWa.href = `https://wa.me/5491140867564?text=${msg}`;

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}


function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  modalMedia.innerHTML = "";
}

function applyFilters() {
  const term = q.value.trim().toLowerCase();
  const r = rodado.value.trim();
  const t = tipo.value.trim();

  const filtered = BICIS.filter(b => {
    const hayTerm = !term || (
      b.titulo.toLowerCase().includes(term) ||
      b.tipo.toLowerCase().includes(term) ||
      b.rodado.toLowerCase().includes(term)
    );

    const hayRodado = !r || b.rodado === r;
    const hayTipo = !t || b.tipo === t;

    return hayTerm && hayRodado && hayTipo;
  });

  render(filtered);
}

q.addEventListener("input", applyFilters);
rodado.addEventListener("change", applyFilters);
tipo.addEventListener("change", applyFilters);

closeBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// Inicial
render(BICIS);
