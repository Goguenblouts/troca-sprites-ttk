// ============================================================
// PAINEL ADMIN - lê e gerencia os pedidos salvos na Google Sheet
// ============================================================

let allOrders = [];
let spriteImageMap = {};

async function loadSpriteImages() {
  try {
    const res = await fetch("sprites.json", { cache: "no-store" });
    const sprites = await res.json();
    sprites.forEach(s => { spriteImageMap[s.name] = s.image; });
  } catch (err) {
    console.error("Não foi possível carregar sprites.json", err);
  }
}

const loginScreen = document.getElementById("loginScreen");
const adminScreen = document.getElementById("adminScreen");
const passInput = document.getElementById("pass");
const loginBtn = document.getElementById("loginBtn");
const loginMsg = document.getElementById("loginMsg");
const tbody = document.getElementById("tbody");
const emptyState = document.getElementById("emptyState");
const searchNick = document.getElementById("searchNick");
const filterSprite = document.getElementById("filterSprite");
const filterStatus = document.getElementById("filterStatus");
const refreshBtn = document.getElementById("refreshBtn");

document.getElementById("canalNome").textContent = CONFIG.CANAL_NOME;

function checkLogin() {
  if (sessionStorage.getItem("ttk_admin_ok") === "1") {
    loginScreen.style.display = "none";
    adminScreen.style.display = "block";
    loadOrders();
  }
}

loginBtn.addEventListener("click", () => {
  if (passInput.value === CONFIG.ADMIN_PASSWORD) {
    sessionStorage.setItem("ttk_admin_ok", "1");
    checkLogin();
  } else {
    loginMsg.textContent = "Senha incorreta.";
  }
});
passInput.addEventListener("keydown", (e) => { if (e.key === "Enter") loginBtn.click(); });

async function loadOrders() {
  if (Object.keys(spriteImageMap).length === 0) {
    await loadSpriteImages();
  }
  if (!CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL.includes("COLE_AQUI")) {
    emptyState.style.display = "block";
    emptyState.textContent = "Configure a URL do Apps Script em config.js primeiro.";
    return;
  }
  try {
    const res = await fetch(CONFIG.APPS_SCRIPT_URL, { cache: "no-store" });
    const data = await res.json();
    allOrders = data.reverse(); // mais recentes primeiro
    populateSpriteFilter();
    render();
  } catch (err) {
    emptyState.style.display = "block";
    emptyState.textContent = "Erro ao carregar pedidos. Confira a URL do Apps Script.";
    console.error(err);
  }
}

function populateSpriteFilter() {
  const set = new Set();
  allOrders.forEach(o => (o.Sprites || "").split(",").map(s => s.trim()).filter(Boolean).forEach(s => set.add(s)));
  filterSprite.innerHTML = '<option value="">Todos os sprites</option>' +
    [...set].sort().map(s => `<option value="${s}">${s}</option>`).join("");
}

function formatDate(d) {
  try {
    const date = new Date(d);
    return date.toLocaleDateString("pt-BR") + " " + date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  } catch { return d; }
}

function render() {
  const nickQuery = searchNick.value.trim().toLowerCase();
  const spriteQuery = filterSprite.value;
  const statusQuery = filterStatus.value;

  const filtered = allOrders.filter(o => {
    const nickMatch = !nickQuery || (o.Nick || "").toLowerCase().includes(nickQuery);
    const spriteMatch = !spriteQuery || (o.Sprites || "").includes(spriteQuery);
    const statusMatch = !statusQuery || (o.Status || "Pendente") === statusQuery;
    return nickMatch && spriteMatch && statusMatch;
  });

  tbody.innerHTML = "";
  emptyState.style.display = filtered.length ? "none" : "block";
  emptyState.textContent = "Nenhum pedido encontrado.";

  filtered.forEach(o => {
    const sprites = (o.Sprites || "").split(",").map(s => s.trim()).filter(Boolean);
    const status = o.Status || "Pendente";
    const statusClass = status === "Concluido" || status === "Concluído" ? "status-concluido" : "status-pendente";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${formatDate(o.Data)}</td>
      <td><b>${o.Nick || ""}</b></td>
      <td>${o.EpicID || "-"}</td>
      <td>${sprites.map(s => {
        const img = spriteImageMap[s];
        return img
          ? `<span class="chip chip-thumb" title="${s}"><img src="${img}" alt="${s}" loading="lazy"></span>`
          : `<span class="chip">${s}</span>`;
      }).join("")}</td>
      <td><span class="status-pill ${statusClass}">${status}</span></td>
      <td class="row-actions">
        <button data-action="toggle" data-id="${o.ID}" data-status="${status}">
          ${statusClass === "status-concluido" ? "↺ Reabrir" : "✔ Concluir"}
        </button>
        <button data-action="delete" data-id="${o.ID}">🗑 Excluir</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

tbody.addEventListener("click", async (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === "toggle") {
    const newStatus = btn.dataset.status === "Concluido" ? "Pendente" : "Concluido";
    await sendAction({ action: "update", id, status: newStatus });
  } else if (action === "delete") {
    if (!confirm("Excluir esse pedido?")) return;
    await sendAction({ action: "delete", id });
  }
  await loadOrders();
});

async function sendAction(payload) {
  await fetch(CONFIG.APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
}

searchNick.addEventListener("input", render);
filterSprite.addEventListener("change", render);
filterStatus.addEventListener("change", render);
refreshBtn.addEventListener("click", loadOrders);

checkLogin();
