# Oracle DBA 3D — Cours Interactif

Application web monopage (SPA) interactive et 3D dédiée à l'apprentissage de l'administration de bases de données Oracle, fidèle au cours **Architecture ORACLE** (Pr. Abdelalim SADIQ — Master ISI).

## Fonctionnalités

1. **Architecture Oracle 3D Interactive** (`Three.js` + `OrbitControls` + `CSS2DRenderer`)
   - Exploration des 3 couches : Client/Serveur (`Processus Utilisateur`, `Processus Serveur`, `Mémoire PGA`), Instance Oracle (`Shared Pool`, `Cache Library`, `Cache Dictionnaire`, `Database Buffer Cache`, `Redo Log Buffer`, `Large Pool`, `Java Pool`, `PMON`, `SMON`, `DBWn`, `LGWR`, `CKPT`, `ARCn`) et Stockage Physique (`Datafiles`, `Control Files`, `Redo Logs`, `PFILE/SPFILE`, `Mots de Passe`, `Redo Archivés`).
   - Animations de flux en direct par processus (`DBWn`, `LGWR`, `CKPT`, `SMON`, `PMON`, `ARCn`) et simulations complètes de requêtes (`SELECT` et `UPDATE / LMD + COMMIT`).
   - Inspecteur latéral avec définition simple, rôle clé et commandes SQL du cours.

2. **Structure Logique & Stockage**
   - Explorateur hiérarchique interactif (*Base de Données → Tablespace → Segment → Extent → Bloc de données*) et correspondance logique/physique.

3. **Cycle de Vie (Startup / Shutdown & PFILE/SPFILE)**
   - Escalier interactif `SHUTDOWN → NOMOUNT → MOUNT → OPEN` (avec modes `READ ONLY` et `RESTRICTED`), comparateur `PFILE` vs `SPFILE` et matrice des modes d'arrêt (`ABORT`, `IMMEDIATE`, `TRANSACTIONAL`, `NORMAL`).

4. **Sécurité — Utilisateurs, Privilèges, Rôles & Profils**
   - Constructeur interactif générant en temps réel le script SQL Oracle (`CREATE PROFILE`, `CREATE ROLE`, `GRANT`, `CREATE USER`).

5. **Dictionnaire Oracle & Guide TP**
   - Référentiel recherchable et filtrable des vues (`USER_*`, `ALL_*`, `DBA_*`, `ROLE_*`, `SESSION_*`, `V$*`) et checklist interactive du TP de création/suppression de base (`SID = Master`).

## Stack Technique

- **HTML5**, **Vanilla JavaScript (ES6 modules)**, **Tailwind CSS** (CDN)
- **Three.js** (`0.169.0` via importmap), **GSAP**, **Lucide Icons**
- **Zéro étape de build** (aucun bundler requis)

## Lancement en local

Les modules ES6 nécessitent un serveur HTTP statique :

```bash
npx http-server -p 8080
```

Puis ouvrez `http://localhost:8080` dans votre navigateur.

## Structure du projet

```text
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── architecture3d.js
│   ├── data.js
│   └── simulators.js
├── Oracle_complete_course.pdf
└── README.md
```
