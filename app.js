// ============================================================
// TROCA DE SPRITES - lógica da página principal
// ============================================================

const state = {
  sprites: [],
  selected: new Set()
};

const grid = document.getElementById("grid");
const counter = document.getElementById("counter");
const form = document.getElementById("form");
const msg = document.getElementById("msg");
const submitBtn = document.getElementById("submitBtn");
const nickInput = document.getElementById("nick");
const epicInput = document.getElementById("epicId");

function rarityLabel(r) {
  return { rare: "Raro", epic: "Épico", legendary: "Lendário", mythic: "Mítico", special: "Variante" }[r] || r;
}

async function loadSprites() {
  const res = await fetch("sprites.json", { cache: "no-store" });
  state.sprites = await res.json();
  renderGrid();
}

function renderGrid(filterText) {
  const query = (filterText || "").trim().toLowerCase();
  const list = query
    ? state.sprites.filter(s => s.name.toLowerCase().includes(query))
    : state.sprites;

  grid.innerHTML = "";
  if (list.length === 0) {
    grid.innerHTML = '<div class="empty">Nenhum sprite encontrado.</div>';
    return;
  }
  list.forEach(sprite => {
    const card = document.createElement("div");
    card.className = `card rarity-${sprite.rarity}`;
    card.dataset.id = sprite.id;
    card.innerHTML = `
      <span class="rarity-tag">${rarityLabel(sprite.rarity)}</span>
      <span class="check">✓</span>
      <img src="${sprite.image}" alt="${sprite.name}" loading="lazy"
           onerror="this.style.opacity=0.15">
      <div class="name">${sprite.name}</div>
    `;
    card.addEventListener("click", () => toggleSprite(sprite.id, card));
    grid.appendChild(card);
  });
  updateCounter();
}

function toggleSprite(id, card) {
  if (state.selected.has(id)) {
    state.selected.delete(id);
    card.classList.remove("selected");
  } else {
    state.selected.add(id);
    card.classList.add("selected");
  }
  updateCounter();
}

function updateCounter() {
  counter.innerHTML = `<b>${state.selected.size}</b> selecionado(s)`;
}

function showMsg(text, type) {
  msg.textContent = text;
  msg.className = `msg ${type}`;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  showMsg("", "");

  const nick = nickInput.value.trim();
  if (!nick) {
    showMsg("Digite seu nick do Fortnite antes de enviar.", "err");
    return;
  }
  if (state.selected.size === 0) {
    showMsg("Selecione pelo menos 1 sprite.", "err");
    return;
  }

  if (!CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL.includes("COLE_AQUI")) {
    showMsg("Site ainda não configurado pelo dono do canal (falta a URL do Apps Script). Veja LEIA-ME.md.", "err");
    return;
  }

  const selectedNames = state.sprites
    .filter(s => state.selected.has(s.id))
    .map(s => s.name);

  submitBtn.disabled = true;
  submitBtn.textContent = "ENVIANDO...";

  try {
    await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // evita preflight CORS
      body: JSON.stringify({
        nick,
        epicId: epicInput.value.trim(),
        sprites: selectedNames
      })
    });

    showMsg("Pedido enviado com sucesso! Boa sorte nas trocas 😀", "ok");
    form.reset();
    state.selected.clear();
    document.querySelectorAll(".card.selected").forEach(c => c.classList.remove("selected"));
    updateCounter();
  } catch (err) {
    showMsg("Não foi possível enviar. Tente novamente em alguns segundos.", "err");
    console.error(err);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "ENVIAR PEDIDO";
  }
});

document.getElementById("canalNome").textContent = CONFIG.CANAL_NOME;
loadSprites();

document.getElementById("spriteSearch").addEventListener("input", (e) => {
  renderGrid(e.target.value);
});
