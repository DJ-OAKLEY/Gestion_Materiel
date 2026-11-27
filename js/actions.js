// Toutes les actions de l'utilisateur : ajouter, modifier, supprimer, exporter
import { HS, state, msg, fr, addYears, download } from "./util.js";
import { exec, exportBytes, parcRows } from "./db.js";

const garantieTexte = g => g === 0 ? "À vie" : `${g} an${g > 1 ? "s" : ""}`;
const HEAD = ["Marque", "Modèle", "N° série", "Date d'achat", "Garantie", "Date de fin de garantie", "État"];
const ligne = r => [r.marque, r.modele, r.n_serie, fr(r.date_achat), garantieTexte(r.garantie), r.garantie === 0 ? "À vie" : fr(r.date_fin_garantie), r.etat];

export const actions = {
  addMarque: d => { const n = d.marque.trim(); n && exec("INSERT INTO marque (marque) VALUES (?)", [n], `Marque « ${n} » ajoutée.`, `La marque « ${n} » existe déjà.`); },
  delMarque: id => exec("DELETE FROM marque WHERE id_marque = ?", [id], "Marque supprimée.", "Suppression impossible : cette marque a encore des modèles. Supprimez d'abord ses modèles."),
  addModele: d => { const n = d.modele.trim(); n && d.id_marque && exec("INSERT INTO modele (id_marque, modele) VALUES (?, ?)", [+d.id_marque, n], `Modèle « ${n} » ajouté.`, `Le modèle « ${n} » existe déjà pour cette marque.`); },
  delModele: id => exec("DELETE FROM modele WHERE id_modele = ?", [id], "Modèle supprimé.", "Suppression impossible : ce modèle est utilisé dans le parc."),

  saveParc: d => {
    if (!d.id_modele || !d.n_serie.trim() || !d.date_achat) { msg("Formulaire incomplet : renseignez marque, modèle, n° de série et date d'achat."); return false; }
    const g = +d.garantie;
    if (![0, 1, 2, 5, 10].includes(g)) { msg("Garantie invalide."); return false; }
    const fin = g === 0 ? null : addYears(d.date_achat, g);
    const v = [+d.id_modele, d.n_serie.trim(), d.date_achat, g, fin, +d.id_etat];
    const dup = "Ce n° de série existe déjà dans le parc.";
    const ok = d.id_parc
      ? exec("UPDATE parc SET id_modele=?, n_serie=?, date_achat=?, garantie=?, date_fin_garantie=?, id_etat=? WHERE id_parc=?", [...v, +d.id_parc], "Ligne modifiée.", dup)
      : exec("INSERT INTO parc (id_modele, n_serie, date_achat, garantie, date_fin_garantie, id_etat) VALUES (?,?,?,?,?,?)", v, "Équipement ajouté.", dup);
    if (ok) state.editId = null;
    return ok;
  },
  editParc: id => { state.editId = +id; },
  cancelEdit: () => { state.editId = null; },
  delParc: id => exec("DELETE FROM parc WHERE id_parc = ?", [id], "Ligne supprimée.", "Suppression impossible."),

  exportCsv: () => {
    const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [HEAD, ...parcRows().map(ligne)].map(l => l.map(q).join(";")).join("\r\n");
    download(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }), "parc.csv");
  },
  exportXlsx: () => {
    if (typeof XLSX === "undefined") return msg("Export Excel indisponible : vérifiez votre connexion Internet.");
    const rows = parcRows(), wb = XLSX.utils.book_new();
    const feuille = (nom, l) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([HEAD, ...l.map(ligne)]), nom);
    feuille("Parc", rows.filter(r => r.etat !== HS));
    feuille("Archives", rows.filter(r => r.etat === HS));
    XLSX.writeFile(wb, "parc.xlsx");
  },

  renMarque: (d, id) => d.nom.trim() && exec("UPDATE marque SET marque = ? WHERE id_marque = ?", [d.nom.trim(), id], "Nom modifié.", "Ce nom existe déjà."),
  renModele: (d, id) => d.nom.trim() && exec("UPDATE modele SET modele = ? WHERE id_modele = ?", [d.nom.trim(), id], "Nom modifié.", "Ce nom existe déjà pour cette marque."),
  addEtat: d => d.nom.trim() && exec("INSERT INTO etat (etat, ordre) VALUES (?, (SELECT COALESCE(MAX(ordre), 0) + 1 FROM etat))", [d.nom.trim()], "État ajouté.", "Cet état existe déjà."),
  renEtat: (d, id) => d.nom.trim() && exec("UPDATE etat SET etat = ? WHERE id_etat = ?", [d.nom.trim(), id], "État renommé.", "Cet état existe déjà."),
  delEtat: id => exec("DELETE FROM etat WHERE id_etat = ?", [id], "État supprimé.", "Suppression impossible : cet état est utilisé dans le parc."),
  sauvegarde: () => download(new Blob([exportBytes()], { type: "application/octet-stream" }), "parc-sauvegarde.db"),
};
