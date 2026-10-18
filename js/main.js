// Point d'entrée : choisit la page, relie les clics et les formulaires aux actions
import { $, msg } from "./util.js";
import { init, importBytes } from "./db.js";
import { actions } from "./actions.js";
import * as marques from "./marques.js";
import * as parc from "./parc.js";
import * as admin from "./admin.js";

const pages = { marques, parc, admin };
const render = () => pages[document.body.dataset.page].render();

document.addEventListener("submit", e => {
  const f = e.target; if (!f.dataset.act) return;
  e.preventDefault(); msg("");
  const ok = actions[f.dataset.act](Object.fromEntries(new FormData(f)), +f.dataset.id || undefined);
  if (ok !== false) render();   // en cas d'erreur, on garde le formulaire tel que saisi
});

document.addEventListener("click", e => {
  const b = e.target.closest("button[data-act][type=button]"); if (!b) return;
  if (b.dataset.confirm && !confirm(b.dataset.confirm)) return;
  msg("");
  if (actions[b.dataset.act](+b.dataset.id || undefined) !== false) render();
});

document.addEventListener("change", e => {
  if (e.target.id === "marque") parc.fillModeles();
  if (e.target.id === "garantie") parc.finGarantie();
  if (e.target.id === "import" && e.target.files[0]) {
    e.target.files[0].arrayBuffer().then(buf => {
      const ok = importBytes(new Uint8Array(buf));
      render(); msg(ok ? "Base importée." : "Fichier non valide : ce n'est pas une base de ce site.");
    });
  }
});

document.addEventListener("input", e => { if (e.target.id === "achat") parc.finGarantie(); });

init().then(render).catch(err => {
  console.error(err);
  $("#page").innerHTML = '<p class="flash">Impossible de charger SQLite : vérifiez votre connexion Internet.</p>';
});
