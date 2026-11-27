// Page 2 : formulaire, tableau du parc en service et archives
import { $, HS, state, esc, fr, addYears, delBtn } from "./util.js";
import { all, marquesList, etatsList, parcRows } from "./db.js";

let MODELES = [];

export function fillModeles(choisi) {
  const marque = $("#marque").value, s = $("#modele");
  s.innerHTML = '<option value="">Choisir</option>';
  MODELES.filter(m => String(m.id_marque) === marque).forEach(m => s.add(new Option(m.modele, m.id_modele, false, m.id_modele === choisi)));
}

export function finGarantie() {
  const d = $("#achat")?.value, out = $("#fin"); if (!out) return;
  out.value = d ? (+$("#garantie").value === 0 ? "À vie" : fr(addYears(d, +$("#garantie").value))) : "";
}

export function render() {
  const rows = parcRows(), ma = marquesList(), et = etatsList(), today = new Date().toISOString().slice(0, 10);
  MODELES = all("SELECT * FROM modele ORDER BY modele COLLATE NOCASE");
  const e = rows.find(r => r.id_parc === state.editId) || {};
  const garantie = e.garantie ?? 1;
  const table = l => `<div class="wrap"><table>
    <tr><th>Marque</th><th>Modèle</th><th>N° série</th><th>Date d'achat</th><th>Garantie</th><th>Fin de garantie</th><th>État</th><th></th></tr>
    ${l.map(r => `<tr><td>${esc(r.marque)}</td><td>${esc(r.modele)}</td><td>${esc(r.n_serie)}</td><td>${fr(r.date_achat)}</td>
      <td>${r.garantie === 0 ? "À vie" : `${r.garantie} an${r.garantie > 1 ? "s" : ""}`}</td>
      <td${r.date_fin_garantie && r.date_fin_garantie < today ? ' class="exp" title="Garantie expirée"' : ""}>${r.garantie === 0 ? "À vie" : fr(r.date_fin_garantie)}</td>
      <td><span class="etat ${r.etat === "Neuf" ? "neuf" : r.etat === HS ? "hs" : ""}">${esc(r.etat)}</span></td>
      <td class="act"><button type="button" class="ghost" data-act="editParc" data-id="${r.id_parc}">Modifier</button>
        ${delBtn("delParc", r.id_parc, "Supprimer " + r.n_serie + " ?")}</td></tr>`).join("") || '<tr><td colspan="8" class="muted">Aucune ligne.</td></tr>'}
    </table></div>`;
  const actifs = rows.filter(r => r.etat !== HS), arch = rows.filter(r => r.etat === HS);
  $("#page").innerHTML = `
  <section class="card" id="formulaire"><h2>${e.id_parc ? "Modifier l'équipement" : "Ajouter un équipement"}</h2>
    <form class="form" data-act="saveParc"><input type="hidden" name="id_parc" value="${e.id_parc ?? ""}">
      <label>Marque<select id="marque" required><option value="">Choisir</option>${ma.map(m => `<option value="${m.id_marque}">${esc(m.marque)}</option>`).join("")}</select></label>
      <label>Modèle<select id="modele" name="id_modele" required><option value="">Choisir une marque</option></select></label>
      <label>N° série<input name="n_serie" value="${esc(e.n_serie)}" required></label>
      <label>Date d'achat<input type="date" id="achat" name="date_achat" value="${esc(e.date_achat)}" required></label>
      <label>Garantie<select id="garantie" name="garantie"><option value="1"${garantie === 1 ? " selected" : ""}>1 an</option><option value="2"${garantie === 2 ? " selected" : ""}>2 ans</option><option value="5"${garantie === 5 ? " selected" : ""}>5 ans</option><option value="10"${garantie === 10 ? " selected" : ""}>10 ans</option><option value="0"${garantie === 0 ? " selected" : ""}>À vie</option></select></label>
      <label>Fin de garantie<input id="fin" readonly tabindex="-1" size="10"></label>
      <label>État<select name="id_etat">${et.map(s => `<option value="${s.id_etat}"${e.id_etat === s.id_etat ? " selected" : ""}>${esc(s.etat)}</option>`).join("")}</select></label>
      <button>${e.id_parc ? "Enregistrer" : "Ajouter"}</button>
      ${e.id_parc ? '<button type="button" class="ghost" data-act="cancelEdit">Annuler</button>' : ""}</form></section>
  <section class="card"><h2>Parc en service (${actifs.length})</h2>
    <div class="tools"><button type="button" class="ghost" data-act="exportCsv">Exporter en CSV</button>
      <button type="button" class="ghost" data-act="exportXlsx">Exporter en Excel</button></div>${table(actifs)}</section>
  <section class="card"><h2>Archives : hors service (${arch.length})</h2>${table(arch)}</section>`;
  if (e.id_parc) { $("#marque").value = e.id_marque; fillModeles(e.id_modele); $("#formulaire").scrollIntoView(); }
  finGarantie();
}
