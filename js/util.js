// Petits outils partagés : constantes, affichage, dates, téléchargement
export const HS = "Hors service";          // l'état qui envoie une ligne dans les archives
export const state = { editId: null };     // ligne du parc en cours de modification

export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const fr = iso => iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : "";   // aaaa-mm-jj -> jj/mm/aaaa
export const msg = t => { $("#msg").innerHTML = t ? `<div class="flash" role="status">${esc(t)}</div>` : ""; };

export function addYears(iso, n) {
  const [y, m, d] = iso.split("-").map(Number);
  let t = new Date(Date.UTC(y + n, m - 1, d));
  if (t.getUTCMonth() !== m - 1) t = new Date(Date.UTC(y + n, m - 1, 28));   // 29 février
  return t.toISOString().slice(0, 10);
}

export function download(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Boutons réutilisés par plusieurs pages
export const delBtn = (act, id, conf) => `<button type="button" class="danger" data-act="${act}" data-id="${id}" data-confirm="${esc(conf)}">Supprimer</button>`;
export const renom = (act, id, v) => `<form data-act="${act}" data-id="${id}"><input name="nom" value="${esc(v)}" required><button class="ghost">Renommer</button></form>`;
