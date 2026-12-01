/*
 * Mini-API « Coloc » pour le TP Ionic.
 * Gestion des tâches de colocataire.
 * Aucune dépendance : lancer avec   node server.js
 * Écoute sur http://localhost:3000/api
 *
 * Les données vivent en mémoire : un redémarrage remet tout à zéro.
 */
const http = require('http');
const { URL } = require('url');

const PORT = process.env.PORT || 3000;
const LATENCE_MS = Number(process.env.LATENCE_MS || 300); // simule un réseau mobile

/* ------------------------------------------------------------------ */
/*  Données                                                            */
/* ------------------------------------------------------------------ */
const taskTypes = [
  { id: 1, nom: 'Ménage', icone: 'home', couleur: 'primary' },
  { id: 2, nom: 'Courses', icone: 'cart', couleur: 'secondary' },
  { id: 3, nom: 'Factures', icone: 'cash', couleur: 'danger' },
  { id: 4, nom: 'Entretien', icone: 'construct', couleur: 'warning' },
  { id: 5, nom: 'Autre', icone: 'ellipsis-horizontal', couleur: 'medium' },
];

let membres = [
  { id: 1, nom: 'Alice', couleur: '#3880ff', avatar: null },
  { id: 2, nom: 'Bob', couleur: '#28a745', avatar: null },
  { id: 3, nom: 'Charlie', couleur: '#dc3545', avatar: null },
  { id: 4, nom: 'Diana', couleur: '#ffc107', avatar: null },
];

let taches = [
  { id: 1, titre: 'Aspirateur salon', description: 'Passer l\'aspirateur dans le salon et le couloir', type_id: 1, assigne_id: 1, frequence: 'hebdo', date_echeance: '2026-12-02', terminee: false, created_at: '2026-11-25T10:00:00Z' },
  { id: 2, titre: 'Courses hebdo', description: 'Faire les courses pour la semaine', type_id: 2, assigne_id: 2, frequence: 'hebdo', date_echeance: '2026-12-01', terminee: true, created_at: '2026-11-24T14:00:00Z' },
  { id: 3, titre: 'Payer électricité', description: 'Échéance facture EDF', type_id: 3, assigne_id: 1, frequence: 'mois', date_echeance: '2026-12-15', terminee: false, created_at: '2026-11-20T09:00:00Z' },
  { id: 4, titre: 'Laver la vaisselle', description: 'Faire la vaisselle du soir', type_id: 1, assigne_id: 3, frequence: 'quotidien', date_echeance: '2026-12-01', terminee: false, created_at: '2026-11-26T18:00:00Z' },
  { id: 5, titre: 'Sortir les poubelles', description: 'Poubelles jaunes et vertes', type_id: 1, assigne_id: 4, frequence: 'hebdo', date_echeance: '2026-12-03', terminee: false, created_at: '2026-11-27T08:00:00Z' },
  { id: 6, titre: 'Nettoyer salle de bain', description: 'Douche, lavabo, miroirs, sol', type_id: 1, assigne_id: 2, frequence: 'hebdo', date_echeance: '2026-12-05', terminee: false, created_at: '2026-11-28T11:00:00Z' },
];

let prochainesTaches = [
  { id: 1, tache_id: 1, date: '2026-12-09', assigne_id: 2 },
  { id: 2, tache_id: 2, date: '2026-12-08', assigne_id: 3 },
  { id: 3, tache_id: 3, date: '2027-01-15', assigne_id: 3 },
  { id: 4, tache_id: 4, date: '2026-12-02', assigne_id: 4 },
  { id: 5, tache_id: 5, date: '2026-12-10', assigne_id: 1 },
  { id: 6, tache_id: 6, date: '2026-12-12', assigne_id: 3 },
];

let historique = [
  { id: 1, tache_id: 2, titre: 'Courses hebdo', assigne_id: 2, assigne_nom: 'Bob', type_nom: 'Courses', terminee_le: '2026-11-30T16:30:00Z', duree_minutes: 45 },
  { id: 2, tache_id: 1, titre: 'Aspirateur salon', assigne_id: 1, assigne_nom: 'Alice', type_nom: 'Ménage', terminee_le: '2026-11-28T11:00:00Z', duree_minutes: 20 },
  { id: 3, tache_id: 4, titre: 'Laver la vaisselle', assigne_id: 3, assigne_nom: 'Charlie', type_nom: 'Ménage', terminee_le: '2026-11-27T19:30:00Z', duree_minutes: 15 },
];

let prochainIdTache = taches.length + 1;
let prochainIdProchaine = prochainesTaches.length + 1;
let prochainIdHistorique = historique.length + 1;

/* ------------------------------------------------------------------ */
/*  Outils                                                             */
/* ------------------------------------------------------------------ */
function envoyer(res, statut, donnees) {
  const corps = donnees === undefined ? '' : JSON.stringify(donnees);
  setTimeout(() => {
    res.writeHead(statut, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end(corps);
  }, LATENCE_MS);
}

function lireCorps(req) {
  return new Promise((resolve) => {
    let brut = '';
    req.on('data', (morceau) => (brut += morceau));
    req.on('end', () => {
      if (!brut) return resolve({});
      try { resolve(JSON.parse(brut)); } catch { resolve(null); }
    });
  });
}

function validerTache(corps) {
  const erreurs = {};
  if (typeof corps.titre !== 'string' || corps.titre.trim().length < 3) {
    erreurs.titre = 'Le titre est obligatoire (3 caractères minimum).';
  }
  if (!taskTypes.some((t) => t.id === Number(corps.type_id))) {
    erreurs.type_id = 'Type de tâche inconnu.';
  }
  if (!membres.some((m) => m.id === Number(corps.assigne_id))) {
    erreurs.assigne_id = 'Membre inconnu.';
  }
  if (corps.frequence && !['quotidien', 'hebdo', 'mois', 'ponctuel'].includes(corps.frequence)) {
    erreurs.frequence = 'Fréquence invalide (quotidien, hebdo, mois, ponctuel).';
  }
  if (corps.date_echeance && isNaN(Date.parse(corps.date_echeance))) {
    erreurs.date_echeance = 'Date d\'échéance invalide (format YYYY-MM-DD).';
  }
  return erreurs;
}

function enrichirTache(tache) {
  const type = taskTypes.find(t => t.id === tache.type_id) || null;
  const assigne = membres.find(m => m.id === tache.assigne_id) || null;
  return { ...tache, type, assigne };
}

function calculerProchainesEcheances() {
  // Génère les prochaines occurrences pour les tâches récurrentes
  const maintenant = new Date();
  const dans30Jours = new Date(maintenant.getTime() + 30 * 24 * 60 * 60 * 1000);
  
  const nouvelles = [];
  for (const tache of taches) {
    if (tache.frequence === 'ponctuel') continue;
    
    const lastHist = historique
      .filter(h => h.tache_id === tache.id)
      .sort((a, b) => new Date(b.terminee_le) - new Date(a.terminee_le))[0];
    
    let baseDate = lastHist ? new Date(lastHist.terminee_le) : new Date(tache.created_at);
    if (tache.date_echeance && !lastHist) baseDate = new Date(tache.date_echeance);
    
    let intervalleJours = tache.frequence === 'quotidien' ? 1 : tache.frequence === 'hebdo' ? 7 : 30;
    let prochaine = new Date(baseDate.getTime() + intervalleJours * 24 * 60 * 60 * 1000);
    
    while (prochaine <= dans30Jours) {
      const existe = prochainesTaches.some(p => p.tache_id === tache.id && p.date === prochaine.toISOString().split('T')[0]);
      if (!existe) {
        // Rotation des assignés pour l'équité
        const assigneActuel = tache.assigne_id;
        const indexMembre = membres.findIndex(m => m.id === assigneActuel);
        const prochainAssigne = membres[(indexMembre + 1) % membres.length].id;
        
        nouvelles.push({
          id: prochainIdProchaine++,
          tache_id: tache.id,
          date: prochaine.toISOString().split('T')[0],
          assigne_id: prochainAssigne,
        });
      }
      prochaine = new Date(prochaine.getTime() + intervalleJours * 24 * 60 * 60 * 1000);
    }
  }
  prochainesTaches.push(...nouvelles);
  return nouvelles;
}

/* ------------------------------------------------------------------ */
/*  Routes                                                             */
/* ------------------------------------------------------------------ */
async function router(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const chemin = url.pathname.replace(/\/+$/, '');
  const m = req.method;
  let r;

  if (m === 'OPTIONS') return envoyer(res, 204);

  // GET /api/task-types
  if (m === 'GET' && chemin === '/api/task-types') return envoyer(res, 200, taskTypes);

  // GET /api/membres
  if (m === 'GET' && chemin === '/api/membres') return envoyer(res, 200, membres);

  // GET /api/taches            ?type=1&assigne=2&terminee=false
  if (m === 'GET' && chemin === '/api/taches') {
    let liste = taches.map(enrichirTache);
    const type = url.searchParams.get('type');
    const assigne = url.searchParams.get('assigne');
    const terminee = url.searchParams.get('terminee');
    if (type) liste = liste.filter(t => t.type_id === Number(type));
    if (assigne) liste = liste.filter(t => t.assigne_id === Number(assigne));
    if (terminee !== null) liste = liste.filter(t => t.terminee === (terminee === 'true'));
    return envoyer(res, 200, liste);
  }

  // GET /api/taches/:id
  if (m === 'GET' && (r = chemin.match(/^\/api\/taches\/(\d+)$/))) {
    const tache = taches.find(t => t.id === Number(r[1]));
    return tache ? envoyer(res, 200, enrichirTache(tache)) : envoyer(res, 404, { message: 'Tâche introuvable.' });
  }

  // POST /api/taches
  if (m === 'POST' && chemin === '/api/taches') {
    const corps = await lireCorps(req);
    if (corps === null) return envoyer(res, 400, { message: 'JSON invalide.' });
    const erreurs = validerTache(corps);
    if (Object.keys(erreurs).length) return envoyer(res, 422, { message: 'Données invalides.', erreurs });
    const tache = {
      id: prochainIdTache++,
      titre: corps.titre.trim(),
      description: corps.description ? String(corps.description) : '',
      type_id: Number(corps.type_id),
      assigne_id: Number(corps.assigne_id),
      frequence: corps.frequence || 'ponctuel',
      date_echeance: corps.date_echeance || null,
      terminee: false,
      created_at: new Date().toISOString(),
    };
    taches.push(tache);
    // Générer les prochaines échéances
    calculerProchainesEcheances();
    return envoyer(res, 201, enrichirTache(tache));
  }

  // PATCH /api/taches/:id (terminer/réouvrir)
  if (m === 'PATCH' && (r = chemin.match(/^\/api\/taches\/(\d+)$/))) {
    const corps = await lireCorps(req);
    if (corps === null) return envoyer(res, 400, { message: 'JSON invalide.' });
    const tache = taches.find(t => t.id === Number(r[1]));
    if (!tache) return envoyer(res, 404, { message: 'Tâche introuvable.' });
    
    if (corps.terminee !== undefined) {
      const etaitTerminee = tache.terminee;
      tache.terminee = !!corps.terminee;
      
      if (!etaitTerminee && tache.terminee) {
        // Ajouter à l'historique
        const type = taskTypes.find(ty => ty.id === tache.type_id);
        const assigne = membres.find(m => m.id === tache.assigne_id);
        historique.push({
          id: prochainIdHistorique++,
          tache_id: tache.id,
          titre: tache.titre,
          assigne_id: tache.assigne_id,
          assigne_nom: assigne?.nom || 'Inconnu',
          type_nom: type?.nom || 'Inconnu',
          terminee_le: new Date().toISOString(),
          duree_minutes: corps.duree_minutes || null,
        });
        // Générer la prochaine occurrence si récurrente
        if (tache.frequence !== 'ponctuel') {
          calculerProchainesEcheances();
        }
      }
    }
    if (corps.assigne_id !== undefined) {
      if (!membres.some(m => m.id === Number(corps.assigne_id))) {
        return envoyer(res, 422, { message: 'Membre inconnu.', erreurs: { assigne_id: 'Membre inconnu.' } });
      }
      tache.assigne_id = Number(corps.assigne_id);
    }
    return envoyer(res, 200, enrichirTache(tache));
  }

  // DELETE /api/taches/:id
  if (m === 'DELETE' && (r = chemin.match(/^\/api\/taches\/(\d+)$/))) {
    const index = taches.findIndex(t => t.id === Number(r[1]));
    if (index === -1) return envoyer(res, 404, { message: 'Tâche introuvable.' });
    taches.splice(index, 1);
    return envoyer(res, 204);
  }

  // GET /api/prochaines
  if (m === 'GET' && chemin === '/api/prochaines') {
    calculerProchainesEcheances();
    const liste = prochainesTaches
      .filter(p => new Date(p.date) >= new Date())
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(p => {
        const tache = taches.find(t => t.id === p.tache_id);
        const assigne = membres.find(m => m.id === p.assigne_id);
        return { ...p, tache: tache ? { id: tache.id, titre: tache.titre, type_id: tache.type_id } : null, assigne };
      });
    return envoyer(res, 200, liste);
  }

  // GET /api/historique
  if (m === 'GET' && chemin === '/api/historique') {
    const liste = [...historique].reverse();
    return envoyer(res, 200, liste);
  }

  // GET /api/stats
  if (m === 'GET' && chemin === '/api/stats') {
    const parMembre = membres.map(m => {
      const tachesMembre = historique.filter(h => h.assigne_id === m.id);
      const totalDuree = tachesMembre.reduce((sum, h) => sum + (h.duree_minutes || 0), 0);
      return {
        membre: m,
        count: tachesMembre.length,
        duree_totale: totalDuree,
      };
    });
    const parType = taskTypes.map(t => {
      const count = historique.filter(h => h.type_nom === t.nom).length;
      return { type: t, count };
    });
    return envoyer(res, 200, { parMembre, parType, total: historique.length });
  }

  return envoyer(res, 404, { message: `Route inconnue : ${m} ${chemin}` });
}

http.createServer((req, res) => {
  router(req, res).catch((e) => {
    console.error(e);
    envoyer(res, 500, { message: 'Erreur interne.' });
  });
}).listen(PORT, () => {
  console.log(`API Coloc prête sur http://localhost:${PORT}/api`);
  console.log('Routes : GET /api/task-types, /api/membres, /api/taches, /api/prochaines, /api/historique, /api/stats');
  console.log('         GET|POST|PATCH|DELETE /api/taches/:id');
});