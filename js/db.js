// Base SQLite (sql.js) : création, sauvegarde dans le navigateur, requêtes
import { HS, msg } from "./util.js";

const SQLJS = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/";
const KEY = "parc_db_v1";
const SCHEMA = `
CREATE TABLE IF NOT EXISTS marque (id_marque INTEGER PRIMARY KEY AUTOINCREMENT, marque TEXT NOT NULL UNIQUE);
CREATE TABLE IF NOT EXISTS modele (id_modele INTEGER PRIMARY KEY AUTOINCREMENT,
  id_marque INTEGER NOT NULL REFERENCES marque(id_marque), modele TEXT NOT NULL, UNIQUE (id_marque, modele));
CREATE TABLE IF NOT EXISTS etat (id_etat INTEGER PRIMARY KEY AUTOINCREMENT, etat TEXT NOT NULL UNIQUE, ordre INTEGER);
CREATE TABLE IF NOT EXISTS parc (id_parc INTEGER PRIMARY KEY AUTOINCREMENT,
  id_modele INTEGER NOT NULL REFERENCES modele(id_modele), n_serie TEXT NOT NULL UNIQUE,
  date_achat TEXT NOT NULL, garantie INTEGER CHECK (garantie IN (0, 1, 2, 5, 10)), date_fin_garantie TEXT,
  id_etat INTEGER NOT NULL REFERENCES etat(id_etat));`;

let SQL, db;

const toB64 = u => { let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
const fromB64 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));

export async function init() {
  SQL = await initSqlJs({ locateFile: f => SQLJS + f });
  const saved = localStorage.getItem(KEY);
  ouvrir(saved ? fromB64(saved) : null);
}

function ouvrir(bytes) {
  db = bytes ? new SQL.Database(bytes) : new SQL.Database();
  db.run("PRAGMA foreign_keys = ON");
  db.exec(SCHEMA);

  // Les anciennes bases limitaient la garantie à 1 ou 2 ans. Reconstruire la
  // table pour permettre aussi 5 ans, 10 ans et la garantie à vie (0).
  const definition = all("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'parc'")[0]?.sql || "";
  const ancienneContrainte = /CHECK\s*\(\s*garantie\s+IN\s*\(\s*1\s*,\s*2\s*\)\s*\)/i.test(definition);
  if (ancienneContrainte) {
    db.exec(`CREATE TABLE parc_nouvelle (id_parc INTEGER PRIMARY KEY AUTOINCREMENT,
      id_modele INTEGER NOT NULL REFERENCES modele(id_modele), n_serie TEXT NOT NULL UNIQUE,
      date_achat TEXT NOT NULL, garantie INTEGER CHECK (garantie IN (0, 1, 2, 5, 10)), date_fin_garantie TEXT,
      id_etat INTEGER NOT NULL REFERENCES etat(id_etat));
      INSERT INTO parc_nouvelle SELECT id_parc, id_modele, n_serie, date_achat, garantie, date_fin_garantie, id_etat FROM parc;
      DROP TABLE parc;
      ALTER TABLE parc_nouvelle RENAME TO parc;`);
    save();
  }

  if (!all("SELECT 1 FROM etat").length) {
    ["Neuf", "Bon", "Usagé", "En réparation", HS].forEach((e, i) => db.run("INSERT INTO etat (etat, ordre) VALUES (?, ?)", [e, i + 1]));
    save();
  }
}

export function save() {
  const bytes = db.export();
  db.run("PRAGMA foreign_keys = ON");   // export() réinitialise ce réglage
  try { localStorage.setItem(KEY, toB64(bytes)); }
  catch (e) { msg("Enregistrement dans le navigateur impossible : téléchargez la base depuis Administration."); }
}

export function exportBytes() {
  const bytes = db.export();
  db.run("PRAGMA foreign_keys = ON");
  return bytes;
}

export function importBytes(bytes) {
  try {
    const test = new SQL.Database(bytes);
    test.exec("SELECT 1 FROM parc, modele, marque, etat LIMIT 1");
    test.close();
  } catch (e) { return false; }
  ouvrir(bytes); save();
  return true;
}

export function all(sql, p = []) {
  const st = db.prepare(sql); st.bind(p);
  const r = []; while (st.step()) r.push(st.getAsObject());
  st.free(); return r;
}

// Écriture : affiche le message de succès ou d'erreur, renvoie true si réussi
export function exec(sql, p, ok, err) {
  try { db.run(sql, p); save(); msg(ok); return true; }
  catch (e) { msg(err); return false; }
}

export const marquesList = () => all("SELECT * FROM marque ORDER BY marque COLLATE NOCASE");
export const modelesList = () => all(`SELECT m.*, k.marque FROM modele m JOIN marque k ON k.id_marque = m.id_marque
                                       ORDER BY k.marque COLLATE NOCASE, m.modele COLLATE NOCASE`);
export const etatsList = () => all("SELECT * FROM etat ORDER BY ordre");
export const parcRows = () => all(`SELECT p.*, k.marque, m.id_marque, m.modele, e.etat FROM parc p
  JOIN modele m ON m.id_modele = p.id_modele JOIN marque k ON k.id_marque = m.id_marque
  JOIN etat e ON e.id_etat = p.id_etat
  ORDER BY k.marque COLLATE NOCASE, m.modele COLLATE NOCASE, p.n_serie`);
