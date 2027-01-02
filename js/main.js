// =========================================================
// Bunătăți Locale — logica paginii (DOM, validare, localStorage)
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

// ===== 3. Memoria browserului (localStorage) =====
function citeste(cheie, valoareImplicita) {
  try {
    const text = localStorage.getItem(cheie);
    return text === null ? valoareImplicita : JSON.parse(text);
  } catch (eroare) {
    return valoareImplicita;
  }
}

function salveaza(cheie, valoare) {
  try {
    localStorage.setItem(cheie, JSON.stringify(valoare));
  } catch (eroare) {
    console.warn("Nu s-a putut salva:", eroare.message);
  }
}

// ===== 4. Produsele favorite =====
let favorite = citeste("bunatati-favorite", []);

function esteFavorit(id) {
  return favorite.includes(id);
}

function comutaFavorit(id) {
  if (esteFavorit(id)) {
    favorite = favorite.filter((x) => x !== id);
  } else {
    favorite.push(id);
  }
  salveaza("bunatati-favorite", favorite);
}

// ===== 5. Funcții ajutătoare pentru produse =====
function formatPret(valoare) {
  return `${valoare} lei`;
}

function creeazaCard(produs) {
  const eticheta = produs.nou ? `<span class="eticheta">Nou</span>` : "";
  const actiune = produs.disponibil
    ? `<a class="buton" href="contact.html">Comandă</a>`
    : `<p class="indisponibil-text">Momentan indisponibil</p>`;
  const fav = esteFavorit(produs.id);

  return `
    <article class="card produs ${produs.disponibil ? "" : "indisponibil"}">
      ${eticheta}
      <button type="button" class="favorit ${fav ? "activ" : ""}" data-id="${produs.id}"
        aria-pressed="${fav}" aria-label="Favorit: ${produs.nume}">${fav ? "♥" : "♡"}</button>
      <img src="${produs.imagine}" alt="${produs.alt}">
      <h3>${produs.nume}</h3>
      <p class="producator">Producător: ${produs.producator}</p>
      <p>${produs.descriere}</p>
      <p class="pret">${formatPret(produs.pret)}</p>
      ${actiune}
    </article>
  `;
}

// ===== 6. Pagina de produse: afișare, filtre, căutare și favorite =====
const listaProduse = document.querySelector("#lista-produse");
const numarRezultate = document.querySelector("#numar-rezultate");
const campCautare = document.querySelector("#cautare");
const nrFavorite = document.querySelector("#nr-favorite");

let categorieAleasa = citeste("bunatati-categorie", "toate");

function afiseazaProduse(lista) {
  if (lista.length === 0) {
    listaProduse.innerHTML = `<p class="mesaj-gol">Niciun produs nu se potrivește căutării.</p>`;
  } else {
    listaProduse.innerHTML = lista.map(creeazaCard).join("");
  }

  numarRezultate.textContent =
    lista.length === 1 ? "1 produs afișat" : `${lista.length} produse afișate`;

  if (nrFavorite) {
    nrFavorite.textContent = favorite.length;
  }
}

function aplicaFiltrele() {
  const text = campCautare.value.trim().toLowerCase();

  const rezultat = produse.filter((p) => {
    let categorieOk =
      categorieAleasa === "toate" || p.categorie === categorieAleasa;
    if (categorieAleasa === "favorite") {
      categorieOk = esteFavorit(p.id);
    }
    return categorieOk && p.nume.toLowerCase().includes(text);
  });

  afiseazaProduse(rezultat);
}

if (listaProduse) {
  const butoaneFiltru = document.querySelectorAll(".filtru");

  function marcheazaFiltrul() {
    for (const b of butoaneFiltru) {
      b.classList.toggle("activ", b.dataset.categorie === categorieAleasa);
    }
  }

  for (const buton of butoaneFiltru) {
    buton.addEventListener("click", () => {
      categorieAleasa = buton.dataset.categorie;
      salveaza("bunatati-categorie", categorieAleasa);
      marcheazaFiltrul();
      aplicaFiltrele();
    });
  }

  campCautare.addEventListener("input", aplicaFiltrele);

  listaProduse.addEventListener("click", (eveniment) => {
    const buton = eveniment.target.closest(".favorit");
    if (!buton) return;
    comutaFavorit(Number(buton.dataset.id));
    aplicaFiltrele();
  });

  marcheazaFiltrul();
  aplicaFiltrele();
}

// ===== 7. Populare listă produse în formularul de comandă =====
const selectProdus = document.querySelector("#produs");

if (selectProdus) {
  const produseDisponibile = produse.filter((p) => p.disponibil);
  selectProdus.innerHTML =
    `<option value="">-- Alegeți un produs --</option>` +
    produseDisponibile
      .map(
        (p) =>
          `<option value="${p.id}">${p.nume} (${formatPret(p.pret)})</option>`,
      )
      .join("");
}

// ===== 8. Validarea formularului de comandă și salvarea comenzilor =====
const formularComanda = document.querySelector("#form-comanda");
const listaComenzi = document.querySelector("#lista-comenzi");
const faraComenzi = document.querySelector("#fara-comenzi");
const rezumatErori = document.querySelector("#rezumat-erori");

let comenzi = citeste("bunatati-comenzi", []);

const reguli = {
  nume: (v) =>
    v.trim().length < 3 ? "Scrie numele complet (minimum 3 caractere)." : "",
  email: (v) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
      ? ""
      : "Scrie o adresă de e-mail validă, de exemplu ana@exemplu.ro.",
  telefon: (v) =>
    /^07[0-9]{8}$/.test(v.trim())
      ? ""
      : "Telefonul trebuie să aibă 10 cifre și să înceapă cu 07.",
  produs: (v) => (v === "" ? "Alege un produs din listă." : ""),
  cantitate: (v) => {
    const n = Number(v);
    return v !== "" && Number.isInteger(n) && n >= 1 && n <= 10
      ? ""
      : "Cantitatea trebuie să fie între 1 și 10.";
  },
  data_livrare: (v) => {
    if (v === "") {
      return "Alege data livrării.";
    }
    const azi = new Date().toISOString().slice(0, 10);
    return v < azi ? "Data nu poate fi în trecut." : "";
  },
  acord: (_v, camp) =>
    camp.checked ? "" : "Trebuie să fii de acord cu prelucrarea datelor.",
};

function valideazaCamp(nume) {
  const camp = formularComanda.elements[nume];
  const eroare = reguli[nume](camp.value, camp);
  document.querySelector(`#eroare-${nume}`).textContent = eroare;
  camp.classList.toggle("invalid", eroare !== "");
  camp.setAttribute("aria-invalid", eroare !== "");
  return eroare === "";
}

function afiseazaComenzi() {
  if (!listaComenzi || !faraComenzi) return;
  faraComenzi.hidden = comenzi.length > 0;
  listaComenzi.innerHTML = comenzi
    .map(
      (c) => `
      <li class="rezervare">
        <div>
          <strong>${c.produsNume} (${c.cantitate} buc.)</strong>
          <span>Livrare: ${c.data} · ${c.nume}</span>
        </div>
        <button type="button" class="sterge" data-id="${c.id}">Anulează</button>
      </li>`,
    )
    .join("");
}

if (formularComanda) {
  const campData = formularComanda.elements.data_livrare;
  if (campData) {
    campData.min = new Date().toISOString().slice(0, 10);
  }

  for (const nume of Object.keys(reguli)) {
    const camp = formularComanda.elements[nume];
    camp.addEventListener("blur", () => valideazaCamp(nume));
    camp.addEventListener("input", () => {
      if (camp.classList.contains("invalid")) {
        valideazaCamp(nume);
      }
    });
    if (camp.type === "checkbox" || camp.tagName === "SELECT") {
      camp.addEventListener("change", () => valideazaCamp(nume));
    }
  }

  formularComanda.addEventListener("submit", (eveniment) => {
    eveniment.preventDefault();
    const gresite = Object.keys(reguli).filter((nume) => !valideazaCamp(nume));
    if (gresite.length > 0) {
      rezumatErori.textContent = `Mai sunt ${gresite.length} câmpuri de corectat.`;
      formularComanda.elements[gresite[0]].focus();
      return;
    }

    const produsAles = produse.find(
      (p) => p.id === Number(formularComanda.elements.produs.value),
    );

    comenzi.push({
      id: Date.now(),
      nume: formularComanda.elements.nume.value.trim(),
      produsNume: produsAles ? produsAles.nume : "Produs",
      cantitate: Number(formularComanda.elements.cantitate.value),
      data: formularComanda.elements.data_livrare.value,
    });
    comenzi.sort((a, b) => a.data.localeCompare(b.data));
    salveaza("bunatati-comenzi", comenzi);

    rezumatErori.textContent = "Comanda a fost salvată. Mulțumim!";
    formularComanda.reset();
    for (const nume of Object.keys(reguli)) {
      const camp = formularComanda.elements[nume];
      camp.classList.remove("invalid");
      camp.setAttribute("aria-invalid", "false");
    }
    afiseazaComenzi();
  });

  listaComenzi.addEventListener("click", (eveniment) => {
    const buton = eveniment.target.closest(".sterge");
    if (!buton) return;
    comenzi = comenzi.filter((c) => c.id !== Number(buton.dataset.id));
    salveaza("bunatati-comenzi", comenzi);
    afiseazaComenzi();
  });

  afiseazaComenzi();
}
