const SAMPLE = [
  { id: 1, name: "Blue-Eyes White Dragon [Ghost]", setCode: "20AP-JP000", rarity: "Ghost Rare", quantity: 1, paid: 0, value: 717.00 },
  { id: 2, name: "Injection Fairy Lily", setCode: "RP02-EN065", rarity: "Ultra Rare", quantity: 1, paid: 0, value: 399.80 },
  { id: 3, name: "Helpoemer", setCode: "RP02-EN074", rarity: "Ultra Rare", quantity: 1, paid: 0, value: 350.00 },
  { id: 4, name: "Tyrant Dragon", setCode: "RP02-EN056", rarity: "Ultra Rare", quantity: 1, paid: 0, value: 169.00 },
  // Sample cards below show a fuller collection — edit or delete them and add your own.
  { id: 5, name: "Dark Magician", setCode: "LOB-EN005", rarity: "Ultra Rare", quantity: 1, paid: 45.00, value: 85.00 },
  { id: 6, name: "Dark Magician Girl", setCode: "MFC-EN000", rarity: "Secret Rare", quantity: 1, paid: 60.00, value: 120.00 },
  { id: 7, name: "Red-Eyes Black Dragon", setCode: "LOB-EN070", rarity: "Ultra Rare", quantity: 1, paid: 30.00, value: 65.00 },
  { id: 8, name: "Exodia the Forbidden One", setCode: "LOB-EN124", rarity: "Ultra Rare", quantity: 1, paid: 25.00, value: 55.00 },
  { id: 9, name: "Ash Blossom & Joyous Spring", setCode: "MACR-EN036", rarity: "Secret Rare", quantity: 3, paid: 18.00, value: 24.50 },
  { id: 10, name: "Monster Reborn", setCode: "LOB-EN118", rarity: "Ultra Rare", quantity: 2, paid: 8.00, value: 15.00 },
  { id: 11, name: "Pot of Greed", setCode: "LOB-EN119", rarity: "Rare", quantity: 1, paid: 5.00, value: 12.00 },
  { id: 12, name: "Kuriboh", setCode: "MRD-EN071", rarity: "Super Rare", quantity: 2, paid: 3.50, value: 7.25 },
];

const KEY = "yugioh-collection-v2";
let cards = load();
const $ = (id) => document.getElementById(id);
const form = $("card-form");

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) && saved.length ? saved : [...SAMPLE];
  } catch {
    return [...SAMPLE];
  }
}

function save() { localStorage.setItem(KEY, JSON.stringify(cards)); }
function money(n) { return `$${Number(n).toFixed(2)}`; }
function totalValue(c) { return c.value * c.quantity; }
function totalPaid(c) { return (c.paid || 0) * c.quantity; }
function gain(c) { return totalValue(c) - totalPaid(c); }

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function render() {
  const q = $("search").value.trim().toLowerCase();
  const sort = $("sort").value;
  let visible = cards.filter((c) =>
    !q || [c.name, c.setCode, c.rarity].join(" ").toLowerCase().includes(q));

  const sorters = {
    "value-desc": (a, b) => totalValue(b) - totalValue(a),
    "value-asc": (a, b) => totalValue(a) - totalValue(b),
    "name": (a, b) => a.name.localeCompare(b.name),
    "gain-desc": (a, b) => gain(b) - gain(a),
  };
  visible = [...visible].sort(sorters[sort]);

  $("cards-body").innerHTML = visible.map((c) => `
    <tr>
      <td>${escapeHtml(c.name)}</td>
      <td>${escapeHtml(c.setCode || "-")}</td>
      <td>${escapeHtml(c.rarity)}</td>
      <td>${c.quantity}</td>
      <td>${c.paid ? money(totalPaid(c)) : "-"}</td>
      <td>${money(totalValue(c))}</td>
      <td>${c.paid ? (gain(c) >= 0 ? "+" : "-") + money(Math.abs(gain(c))) : "-"}</td>
      <td>
        <button class="small secondary" onclick="editCard(${c.id})">Edit</button>
        <button class="small secondary" onclick="deleteCard(${c.id})">Delete</button>
      </td>
    </tr>`).join("");

  $("empty").hidden = visible.length > 0;
  $("count").textContent = `(${visible.length} of ${cards.length})`;
  const value = cards.reduce((s, c) => s + totalValue(c), 0);
  const paid = cards.reduce((s, c) => s + totalPaid(c), 0);
  const top = [...cards].sort((a, b) => totalValue(b) - totalValue(a))[0];
  $("summary").textContent =
    `Total value ${money(value)}` +
    (paid ? ` • Paid ${money(paid)} • Gain/loss ${value - paid >= 0 ? "+" : "-"}${money(Math.abs(value - paid))}` : "") +
    (top ? ` • Top card: ${top.name} (${money(totalValue(top))})` : "");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const id = $("card-id").value;
  const data = {
    name: $("name").value.trim(),
    setCode: $("set-code").value.trim().toUpperCase(),
    rarity: $("rarity").value,
    quantity: Math.max(1, Number($("quantity").value) || 1),
    paid: Number($("paid").value) || 0,
    value: Number($("value").value) || 0,
  };
  if (!data.name) return;
  if (id) {
    cards = cards.map((c) => c.id === Number(id) ? { ...c, ...data } : c);
  } else {
    cards.push({ id: Date.now(), ...data });
  }
  save();
  resetForm();
  render();
});

function resetForm() {
  form.reset();
  $("card-id").value = "";
  $("quantity").value = 1;
  $("form-title").textContent = "Add Card";
  $("save-btn").textContent = "Add Card";
  $("cancel-btn").hidden = true;
}

window.editCard = function (id) {
  const c = cards.find((x) => x.id === id);
  if (!c) return;
  $("card-id").value = c.id;
  $("name").value = c.name;
  $("set-code").value = c.setCode || "";
  $("rarity").value = c.rarity;
  $("quantity").value = c.quantity;
  $("paid").value = c.paid || "";
  $("value").value = c.value;
  $("form-title").textContent = `Edit: ${c.name}`;
  $("save-btn").textContent = "Save Changes";
  $("cancel-btn").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.deleteCard = function (id) {
  const c = cards.find((x) => x.id === id);
  if (!confirm(`Delete ${c?.name || "this card"}?`)) return;
  cards = cards.filter((x) => x.id !== id);
  save();
  render();
};

$("cancel-btn").addEventListener("click", resetForm);
$("search").addEventListener("input", render);
$("sort").addEventListener("change", render);

$("reset-btn").addEventListener("click", () => {
  if (!confirm("Reset to the sample collection?")) return;
  cards = [...SAMPLE];
  save();
  resetForm();
  render();
});

$("export-btn").addEventListener("click", () => {
  const rows = [["Card", "Set Code", "Rarity", "Quantity", "Paid Each", "Value Each", "Total Value"],
    ...cards.map((c) => [c.name, c.setCode || "", c.rarity, c.quantity,
      Number(c.paid || 0).toFixed(2), Number(c.value).toFixed(2), totalValue(c).toFixed(2)])];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "yugioh-collection.csv";
  link.click();
  URL.revokeObjectURL(link.href);
});

render();
