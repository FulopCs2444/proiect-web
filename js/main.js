// =========================================================
// Bunătăți Locale — logica paginii (DOM, filtre, căutare)
// =========================================================

// ===== 1. Anul curent în subsol =====
const spanAn = document.querySelector("#an");
if (spanAn) {
  spanAn.textContent = new Date().getFullYear();
}

// ===== 2. Meniul pe telefon (pe toate paginile) =====
const butonMeniu = document.querySelector(".meniu-buton");
const navigare = document.querySelector("#navigare");

if (butonMeniu && navigare) {
  butonMeniu.addEventListener("click", () => {
    const esteDeschis = navigare.classList.toggle("deschis");
    butonMeniu.setAttribute("aria-expanded", esteDeschis);
  });
}

// ===== 3. Funcții ajutătoare pentru produse =====
function formatPret(valoare) {
  return `${valoare} lei`;
}

function creeazaCard(produs) {
  const eticheta = produs.nou ? `<span class="eticheta">Nou</span>` : "";

  const actiune = produs.disponibil
    ? `<a class="buton" href="contact.html">Comandă</a>`
    : `<p class="indisponibil-text">Momentan indisponibil</p>`;

  return `
    <article class="card produs ${produs.disponibil ? "" : "indisponibil"}">
      ${eticheta}
      <img src="${produs.imagine}" alt="${produs.alt}">
      <h3>${produs.nume}</h3>
      <p class="producator">Producător: ${produs.producator}</p>
      <p>${produs.descriere}</p>
      <p class="pret">${formatPret(produs.pret)}</p>
      ${actiune}
    </article>
  `;
}

// ===== 4. Pagina de produse: afișare, filtre și căutare =====
const listaProduse = document.querySelector("#lista-produse");
const numarRezultate = document.querySelector("#numar-rezultate");
const campCautare = document.querySelector("#cautare");
let categorieAleasa = "toate";

function afiseazaProduse(lista) {
  if (lista.length === 0) {
    listaProduse.innerHTML = `<p class="mesaj-gol">Niciun produs nu se potrivește căutării.</p>`;
  } else {
    listaProduse.innerHTML = lista.map(creeazaCard).join("");
  }

  numarRezultate.textContent =
    lista.length === 1 ? "1 produs afișat" : `${lista.length} produse afișate`;
}

function aplicaFiltrele() {
  const text = campCautare.value.trim().toLowerCase();

  const rezultat = produse.filter((p) => {
    const categorieOk =
      categorieAleasa === "toate" || p.categorie === categorieAleasa;
    const textOk = p.nume.toLowerCase().includes(text);
    return categorieOk && textOk;
  });

  afiseazaProduse(rezultat);
}

if (listaProduse) {
  const butoaneFiltru = document.querySelectorAll(".filtru");

  for (const buton of butoaneFiltru) {
    buton.addEventListener("click", () => {
      categorieAleasa = buton.dataset.categorie;
      for (const b of butoaneFiltru) {
        b.classList.toggle("activ", b === buton);
      }
      aplicaFiltrele();
    });
  }

  campCautare.addEventListener("input", aplicaFiltrele);

  // Afișarea inițială la încărcarea paginii
  aplicaFiltrele();
}

// ===== 5. Populare listă produse în formularul de comandă =====
const selectProdus = document.querySelector("#produs");

if (selectProdus) {
  const produseDisponibile = produse.filter((p) => p.disponibil);

  selectProdus.innerHTML =
    `<option value="">-- Alegeți un produs --</option>` +
    produseDisponibile
      .map(
        (p) =>
          `<option value="${p.nume}">${p.nume} (${formatPret(p.pret)})</option>`,
      )
      .join("");
}
