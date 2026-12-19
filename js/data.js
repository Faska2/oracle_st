// Données fidèles au cours "Architecture ORACLE" — Pr. Abdelalim SADIQ

export const ORACLE_NODES = {
  user_process: {
    id: 'user_process',
    title: 'Processus Utilisateur',
    category: 'client',
    badge: 'Couche Client',
    summary: 'Programme client (ex: SQL*Plus) qui demande une interaction avec le serveur Oracle.',
    role: 'Établit d’abord une connexion (IPC, Client/Serveur ou 3 niveaux). Il n’entre jamais directement en interaction avec le serveur Oracle : il passe par le processus serveur.',
    sql: [
      'sqlplus /nolog',
      'CONNECT etudiant/pas_etudiant'
    ],
    simulatable: null
  },
  server_process: {
    id: 'server_process',
    title: 'Processus Serveur',
    category: 'client',
    badge: 'Couche Serveur',
    summary: 'Programme démarré lorsqu’un utilisateur établit une session pour traiter ses demandes.',
    role: 'Entre directement en interaction avec l’instance Oracle (SGA), exécute les requêtes SQL (Parse, Bind, Execute, Fetch) et renvoie les résultats au processus utilisateur.',
    sql: [
      '-- Création de session après connexion',
      'CONNECT sys/pass_sys AS SYSDBA'
    ],
    simulatable: null
  },
  pga: {
    id: 'pga',
    title: 'Mémoire PGA (Program Global Area)',
    category: 'memory',
    badge: 'Mémoire Privée',
    summary: 'Mémoire réservée à chaque processus serveur/utilisateur qui se connecte à Oracle.',
    role: 'Allouée au démarrage du processus serveur et libérée à la fin du processus utilisateur. Elle n’est utilisée que par un seul processus (variables de liaison, tris privés).',
    sql: [
      '-- Nettoyée par PMON en cas d’échec du processus'
    ],
    simulatable: null
  },
  shared_pool: {
    id: 'shared_pool',
    title: 'Zone de Mémoire Partagée (Shared Pool)',
    category: 'memory',
    badge: 'Mémoire SGA',
    summary: 'Stocke les dernières instructions SQL exécutées et les dernières définitions de données utilisées.',
    role: 'Regroupe le Cache Library et le Cache du Dictionnaire de Données. Sa taille est définie par SHARED_POOL_SIZE (défaut : 16 Mo) et peut être modifiée dynamiquement.',
    sql: [
      'ALTER SYSTEM SET SHARED_POOL_SIZE = 64M;'
    ],
    simulatable: null
  },
  library_cache: {
    id: 'library_cache',
    title: 'Cache « Library »',
    category: 'memory',
    badge: 'Shared Pool (SGA)',
    summary: 'Stocke et partage le code SQL et PL/SQL déjà analysé.',
    role: 'Composé de 2 structures : Zone SQL partagée (plan d’exécution et arborescence d’analyse) et Zone PL/SQL partagée (procédures, fonctions, déclencheurs et packages compilés).',
    sql: [
      '-- Taille gérée via SHARED_POOL_SIZE',
      'ALTER SYSTEM SET SHARED_POOL_SIZE = 64M;'
    ],
    simulatable: null
  },
  dd_cache: {
    id: 'dd_cache',
    title: 'Cache du Dictionnaire de Données',
    category: 'memory',
    badge: 'Shared Pool (SGA)',
    summary: 'Contient les dernières définitions utilisées dans la base (tables, index, colonnes, utilisateurs, privilèges).',
    role: 'Lors de l’analyse (Parse), le processus serveur y recherche les informations pour résoudre les noms d’objets et valider les droits d’accès, réduisant le temps de réponse.',
    sql: [
      '-- Dépend de SHARED_POOL_SIZE',
      'SELECT * FROM DBA_TABLES;'
    ],
    simulatable: null
  },
  db_buffer_cache: {
    id: 'db_buffer_cache',
    title: 'Cache de Tampons (Database Buffer Cache)',
    category: 'memory',
    badge: 'Mémoire SGA',
    summary: 'Conserve en mémoire les copies des blocs de données lus depuis les fichiers de données.',
    role: 'Si un bloc requis n’y est pas, le processus serveur le lit sur disque et le place ici. Les blocs modifiés (LMD) deviennent des tampons « dirty ». Sous-caches : DB_CACHE_SIZE, DB_KEEP_CACHE_SIZE, DB_RECYCLE_CACHE_SIZE.',
    sql: [
      'ALTER SYSTEM SET DB_CACHE_SIZE = 96M;',
      '-- Défaut : 48 Mo (Unix) / 52 Mo (NT)'
    ],
    simulatable: 'dbwr'
  },
  redo_log_buffer: {
    id: 'redo_log_buffer',
    title: 'Tampon de Journalisation (Redo Log Buffer)',
    category: 'memory',
    badge: 'Mémoire SGA',
    summary: 'Enregistre toutes les modifications apportées aux blocs de données de la BD.',
    role: 'Sa principale fonction est la récupération de données : ses entrées permettent de reconstruire les modifications. Vidé sur disque par LGWR. Taille définie par LOG_BUFFER.',
    sql: [
      '-- Paramètre d’initialisation (init.ora)',
      'LOG_BUFFER = 524288'
    ],
    simulatable: 'lgwr'
  },
  large_pool: {
    id: 'large_pool',
    title: 'Zone de Mémoire LARGE POOL',
    category: 'memory',
    badge: 'SGA (Facultative)',
    summary: 'Zone facultative de la SGA qui réduit la charge de la zone de mémoire partagée.',
    role: 'Utilisée pour les processus serveur d’E/S, les opérations de sauvegarde/restauration (RMAN) et les tampons de messages d’exécution en parallèle.',
    sql: [
      'LARGE_POOL_SIZE = 16M -- Défaut : 0',
      'PARALLEL_AUTOMATIC_TUNING = TRUE'
    ],
    simulatable: null
  },
  java_pool: {
    id: 'java_pool',
    title: 'Zone de Mémoire Java',
    category: 'memory',
    badge: 'SGA (Facultative)',
    summary: 'Répond aux besoins d’analyse des commandes Java dans la base Oracle.',
    role: 'Nécessaire uniquement si Java est installé et utilisé. Sa taille est définie par JAVA_POOL_SIZE (valeur par défaut : 24 Mo).',
    sql: [
      'JAVA_POOL_SIZE = 24M'
    ],
    simulatable: null
  },
  pmon: {
    id: 'pmon',
    title: 'Processus PMON (Process Monitor)',
    category: 'process',
    badge: 'Processus Obligatoire',
    summary: 'Surveille les processus serveur et nettoie les ressources suite à un échec.',
    role: 'En cas de défaillance d’un processus : annule la transaction en cours, libère les verrous (sur tables ou lignes), libère les ressources PGA/SGA et redémarre les répartiteurs interrompus.',
    sql: [
      '-- Nettoyage automatique en arrière-plan',
      'SELECT * FROM V$PROCESS;'
    ],
    simulatable: 'pmon'
  },
  smon: {
    id: 'smon',
    title: 'Processus SMON (System Monitor)',
    category: 'process',
    badge: 'Processus Obligatoire',
    summary: 'Effectue la récupération d’instance au démarrage et la maintenance de l’espace.',
    role: 'Récupération d’instance (réimplémente les modifications des Redo Logs, ouvre la BD, annule les transactions non validées). Fusionne aussi l’espace libre et libère les segments temporaires.',
    sql: [
      '-- Activé automatiquement après SHUTDOWN ABORT',
      'STARTUP'
    ],
    simulatable: 'smon'
  },
  dbwr: {
    id: 'dbwr',
    title: 'Processus DBWn (Database Writer)',
    category: 'process',
    badge: 'Processus Obligatoire',
    summary: 'Écrit les blocs modifiés (« dirty buffers ») du Database Buffer Cache vers les fichiers de données.',
    role: 'Écrit dans 8 cas : Point de reprise (checkpoint), Seuil dirty atteint, Aucun tampon disponible, Temps imparti dépassé, Tablespace hors ligne / lecture seule, DROP/TRUNCATE table, BEGIN BACKUP.',
    sql: [
      'ALTER SYSTEM CHECKPOINT;',
      'ALTER TABLESPACE ecole_tables OFFLINE;'
    ],
    simulatable: 'dbwr'
  },
  lgwr: {
    id: 'lgwr',
    title: 'Processus LGWR (Log Writer)',
    category: 'process',
    badge: 'Processus Obligatoire',
    summary: 'Écrit séquentiellement les entrées du Redo Log Buffer vers les fichiers de journalisation en ligne.',
    role: 'Écrit dans 6 cas : Validation (COMMIT), 1/3 du tampon occupé, Aucun tampon disponible, Journalisation atteint 1 Mo, Toutes les 3 secondes, Avant que DBWn n’écrive.',
    sql: [
      'COMMIT; -- Déclenche immédiatement LGWR'
    ],
    simulatable: 'lgwr'
  },
  ckpt: {
    id: 'ckpt',
    title: 'Processus CKPT (Checkpoint)',
    category: 'process',
    badge: 'Processus Obligatoire',
    summary: 'Synchronise l’état de la mémoire avec les fichiers physiques lors d’un point de reprise.',
    role: 'Signale à DBWn d’écrire les blocs dirty, puis met à jour les en-têtes des fichiers de données et les fichiers de contrôle avec les informations du point de reprise.',
    sql: [
      'ALTER SYSTEM CHECKPOINT;'
    ],
    simulatable: 'ckpt'
  },
  arcn: {
    id: 'arcn',
    title: 'Processus ARCn (Archiver)',
    category: 'process',
    badge: 'Processus Facultatif',
    summary: 'Archive automatiquement les fichiers de journalisation en ligne pleins.',
    role: 'Actif en mode ARCHIVELOG. Copie les Redo Logs en ligne vers les fichiers de journalisation archivés afin de conserver toutes les modifications apportées à la base.',
    sql: [
      'ALTER DATABASE ARCHIVELOG;',
      'ARCHIVE LOG LIST;'
    ],
    simulatable: 'arcn'
  },
  datafiles: {
    id: 'datafiles',
    title: 'Fichiers de Données (Datafiles)',
    category: 'storage',
    badge: 'Stockage Physique',
    summary: 'Contiennent toutes les données réelles de la base (tables, index, dictionnaire de données).',
    role: 'Chaque tablespace est constitué d’un ou plusieurs fichiers de données (.DBF). Leur en-tête est mis à jour par CKPT lors des points de reprise.',
    sql: [
      "CREATE TABLESPACE ecole_tables DATAFILE 'd:\\db\\ecole_tables.dbf' SIZE 10M;"
    ],
    simulatable: null
  },
  control_files: {
    id: 'control_files',
    title: 'Fichiers de Contrôle (Control Files)',
    category: 'storage',
    badge: 'Stockage Physique',
    summary: 'Contiennent les informations nécessaires au maintien et à la vérification de l’intégrité de la base.',
    role: 'Ouverts à l’étape MOUNT : indiquent le nom et le statut des fichiers de données et des fichiers de journalisation en ligne. Mis à jour par CKPT.',
    sql: [
      'control_files = (d:\\db\\control.ora)',
      'ALTER DATABASE MOUNT;'
    ],
    simulatable: null
  },
  redo_logs: {
    id: 'redo_logs',
    title: 'Fichiers de Journalisation (Redo Logs)',
    category: 'storage',
    badge: 'Stockage Physique',
    summary: 'Enregistrent toutes les modifications apportées à la base pour récupérer les données après incident.',
    role: 'Écrits par LGWR. Indispensables pour la récupération d’instance (SMON) et archivés par ARCn en mode ARCHIVELOG.',
    sql: [
      "LogFile group 1 'd:\\db\\redo1.log' size 10M reuse,",
      "        group 2 'd:\\db\\redo2.log' size 10M reuse"
    ],
    simulatable: null
  },
  pfile_spfile: {
    id: 'pfile_spfile',
    title: 'Fichiers de Paramètres (PFILE / SPFILE)',
    category: 'storage',
    badge: 'Configuration Instance',
    summary: 'Obligatoires pour le démarrage d’une instance Oracle (initSID.ora ou spfileSID.ora).',
    role: 'Définissent db_name, db_block_size, control_files, taille SGA, etc. PFILE est un fichier texte; SPFILE est binaire et persistant côté serveur.',
    sql: [
      "CREATE SPFILE FROM PFILE = 'd:\\db\\init.ora';",
      'STARTUP PFILE = d:\\db\\init.ora'
    ],
    simulatable: null
  },
  pwd_file: {
    id: 'pwd_file',
    title: 'Fichier de Mots de Passe',
    category: 'storage',
    badge: 'Sécurité Instance',
    summary: 'Authentifie les utilisateurs privilégiés (SYSDBA / SYSOPER) même base arrêtée.',
    role: 'Créé sous Windows via l’utilitaire oradim (ex: PWDMASTER.ORA dans ORACLE_HOME/database).',
    sql: [
      'oradim -new -sid Master -startmode manual'
    ],
    simulatable: null
  },
  archived_logs: {
    id: 'archived_logs',
    title: 'Fichiers de Journalisation Archivés',
    category: 'storage',
    badge: 'Archivage (ARCHIVELOG)',
    summary: 'Copies historiques des fichiers Redo Logs en ligne générées par ARCn.',
    role: 'Permettent la restauration complète (media recovery) après une panne matérielle en conservant l’historique de toutes les transactions.',
    sql: [
      'ALTER DATABASE ARCHIVELOG;'
    ],
    simulatable: null
  }
};

export const PROCESS_FLOWS = {
  lgwr: {
    title: 'LGWR — Écriture du Tampon de Journalisation',
    color: 0xf59e0b,
    steps: [
      { from: 'redo_log_buffer', to: 'lgwr', text: '1/3 plein, 1 Mo atteint, toutes les 3s, avant DBWn ou sur COMMIT : LGWR lit le Redo Log Buffer.' },
      { from: 'lgwr', to: 'redo_logs', text: 'LGWR écrit séquentiellement les entrées de journalisation dans les Redo Log Files sur disque.' }
    ]
  },
  dbwr: {
    title: 'DBWn — Écriture des Tampons « Dirty »',
    color: 0x22d3ee,
    steps: [
      { from: 'db_buffer_cache', to: 'dbwr', text: 'Checkpoint, seuil dirty atteint ou tablespace offline : DBWn collecte les tampons modifiés (dirty).' },
      { from: 'dbwr', to: 'datafiles', text: 'DBWn écrit les blocs modifiés dans les Fichiers de Données (.DBF) sur disque.' }
    ]
  },
  ckpt: {
    title: 'CKPT — Point de Reprise (Checkpoint)',
    color: 0x38bdf8,
    steps: [
      { from: 'ckpt', to: 'dbwr', text: 'CKPT signale à DBWn de vider les tampons « dirty » vers les fichiers de données.' },
      { from: 'ckpt', to: 'control_files', text: 'CKPT met à jour les Fichiers de Contrôle avec le numéro de point de reprise.' },
      { from: 'ckpt', to: 'datafiles', text: 'CKPT met à jour les en-têtes des Fichiers de Données.' }
    ]
  },
  smon: {
    title: 'SMON — Récupération d’Instance & Maintenance',
    color: 0x10b981,
    steps: [
      { from: 'smon', to: 'redo_logs', text: 'SMON lit les Redo Log Files en ligne pour réimplémenter les modifications validées.' },
      { from: 'smon', to: 'datafiles', text: 'SMON applique la récupération sur les Datafiles, annule les transactions non validées et fusionne l’espace libre.' }
    ]
  },
  pmon: {
    title: 'PMON — Nettoyage après Échec Processus',
    color: 0xf43f5e,
    steps: [
      { from: 'pmon', to: 'server_process', text: 'Détection d’un processus interrompu : PMON annule la transaction en cours et libère les verrous.' },
      { from: 'pmon', to: 'pga', text: 'PMON libère la mémoire PGA et les ressources associées au processus utilisateur.' }
    ]
  },
  arcn: {
    title: 'ARCn — Archivage des Redo Logs',
    color: 0xa78bfa,
    steps: [
      { from: 'redo_logs', to: 'arcn', text: 'En mode ARCHIVELOG, ARCn lit un fichier de journalisation en ligne plein.' },
      { from: 'arcn', to: 'archived_logs', text: 'ARCn copie le journal vers les Fichiers de Journalisation Archivés.' }
    ]
  }
};

export const QUERY_SIMULATIONS = {
  select: {
    title: 'Simulation : SELECT (Interrogation)',
    color: 0x22d3ee,
    steps: [
      { from: 'user_process', to: 'server_process', text: '1. Connexion : Le Processus Utilisateur envoie la requête SELECT au Processus Serveur.' },
      { from: 'server_process', to: 'dd_cache', text: '2. Parse (Analyse) : Vérification de la syntaxe, des noms d’objets et des privilèges dans le Cache Dictionnaire.' },
      { from: 'server_process', to: 'library_cache', text: '3. Parse : Recherche d’un plan existant ou stockage du plan d’exécution dans le Cache Library.' },
      { from: 'server_process', to: 'pga', text: '4. Bind (Affectation) : Récupération des valeurs des variables de liaison dans la mémoire PGA.' },
      { from: 'datafiles', to: 'db_buffer_cache', text: '5. Execute : Si le bloc est absent du cache, le Processus Serveur le lit depuis les Datafiles vers le Buffer Cache.' },
      { from: 'db_buffer_cache', to: 'user_process', text: '6. Fetch (Extraction) : Renvoi des lignes extraites vers le Processus Utilisateur.' }
    ]
  },
  dml: {
    title: 'Simulation : UPDATE / LMD + COMMIT',
    color: 0xf59e0b,
    steps: [
      { from: 'user_process', to: 'server_process', text: '1. Parse & Bind : Le Processus Serveur analyse l’instruction UPDATE et vérifie les privilèges.' },
      { from: 'datafiles', to: 'db_buffer_cache', text: '2. Execute : Chargement des blocs de données et d’annulation (Undo) dans le Buffer Cache + pose de verrous.' },
      { from: 'server_process', to: 'db_buffer_cache', text: '3. Execute : Image avant stockée dans le bloc Undo, nouvelles valeurs écrites → tampon marqué « dirty ».' },
      { from: 'server_process', to: 'redo_log_buffer', text: '4. Journalisation : Enregistrement du vecteur de modification dans le Redo Log Buffer.' },
      { from: 'redo_log_buffer', to: 'lgwr', text: '5. COMMIT : La validation déclenche immédiatement le processus LGWR.' },
      { from: 'lgwr', to: 'redo_logs', text: '6. COMMIT validé : LGWR écrit les entrées dans les Redo Log Files (DBWn écrira le tampon dirty plus tard).' }
    ]
  }
};

export const LOGICAL_LEVELS = [
  {
    id: 'database',
    name: '1. Base de Données Oracle',
    subtitle: 'Ensemble de données traité comme une seule entité',
    color: 'cyan',
    widthClass: 'w-full',
    summary: 'Niveau le plus élevé de la hiérarchie. Contient au moins un tablespace (SYSTEM) et regroupe l’ensemble des structures logiques et physiques.',
    rules: [
      'Constituée physiquement de 3 types de fichiers : données, contrôle et journalisation.',
      'Contient au moins le tablespace SYSTEM (propriété du dictionnaire de données).',
      'Ouverte par une seule instance Oracle (dans l’architecture standard).'
    ],
    sql: 'CREATE DATABASE master ...;'
  },
  {
    id: 'tablespace',
    name: '2. Tablespace',
    subtitle: 'Division logique de la base liée à 1..N fichiers de données',
    color: 'blue',
    widthClass: 'w-[94%] mx-auto',
    summary: 'Unité logique qui regroupe des structures de stockage (segments). Chaque tablespace correspond à un ou plusieurs fichiers physiques (.DBF).',
    rules: [
      'Un tablespace ne peut appartenir qu’à une seule base de données à la fois.',
      'Peut être mis hors ligne (OFFLINE) sans arrêter la base, SAUF SYSTEM ou un tablespace contenant un segment d’annulation actif.',
      'Peut être accessible en lecture/écriture ou en lecture seule (READ ONLY).'
    ],
    sql: "CREATE TABLESPACE ecole_tables DATAFILE 'd:\\db\\ecole_tables.dbf' SIZE 10M EXTENT MANAGEMENT LOCAL UNIFORM SIZE 128K;"
  },
  {
    id: 'segment',
    name: '3. Segment',
    subtitle: 'Espace alloué à une structure logique spécifique (Table, Index, Undo)',
    color: 'indigo',
    widthClass: 'w-[86%] mx-auto',
    summary: 'Représente l’espace occupé par un objet précis (ex: une table Cours) dans un tablespace.',
    rules: [
      'Un segment appartient à un seul tablespace (ne peut pas être réparti sur plusieurs tablespaces).',
      'Peut s’étendre sur plusieurs fichiers de données d’un même tablespace.',
      'Chaque segment est constitué d’un ou plusieurs extents.'
    ],
    sql: 'CREATE TABLE cours (numcours NUMBER(4) PRIMARY KEY, ...);'
  },
  {
    id: 'extent',
    name: '4. Extent',
    subtitle: 'Ensemble de blocs Oracle contigus',
    color: 'amber',
    widthClass: 'w-[76%] mx-auto',
    summary: 'Unité d’allocation d’espace pour un segment. Quand un segment grandit, Oracle lui ajoute de nouveaux extents.',
    rules: [
      'À sa création, un segment contient au moins un extent.',
      'Constitué de blocs Oracle contigus.',
      'Un extent NE PEUT PAS s’étendre sur plusieurs fichiers de données : il appartient à un seul datafile.'
    ],
    sql: 'ALTER TABLE cours ALLOCATE EXTENT;'
  },
  {
    id: 'block',
    name: '5. Bloc de Données (Page)',
    subtitle: 'Plus petite unité d’E/S Oracle (DB_BLOCK_SIZE)',
    color: 'emerald',
    widthClass: 'w-[64%] mx-auto',
    summary: 'Plus petite unité de stockage que le serveur Oracle peut allouer, lire ou écrire.',
    rules: [
      'Correspond à un ou plusieurs blocs du système d’exploitation (OS).',
      'Sa taille standard est fixée à la création par DB_BLOCK_SIZE (ex: 2048 ou 4096 octets).',
      'Doit être un multiple de la taille des blocs OS pour éviter des E/S inutiles.'
    ],
    sql: 'db_block_size = 4096 -- dans init.ora'
  }
];

export const STARTUP_STEPS = [
  {
    id: 'shutdown',
    step: 0,
    label: 'SHUTDOWN',
    title: 'Base Arrêtée',
    activeParts: [],
    desc: 'Aucune mémoire SGA allouée, aucun processus d’arrière-plan actif, tous les fichiers sont fermés.',
    actions: [
      'L’instance est inactive.',
      'En attente d’une connexion SYSDBA et de la commande STARTUP.'
    ],
    sql: 'CONNECT sys/pass_sys AS SYSDBA'
  },
  {
    id: 'nomount',
    step: 1,
    label: 'NOMOUNT',
    title: 'Instance Démarrée',
    activeParts: ['Lecture PFILE/SPFILE', 'Mémoire SGA allouée', 'Processus d’arrière-plan', 'alertSID.log & traces'],
    desc: 'Oracle lit le fichier de paramètres, alloue la SGA et démarre les processus d’arrière-plan. Utile pour créer une BD.',
    actions: [
      'Affectation de la mémoire SGA.',
      'Démarrage des processus d’arrière-plan (PMON, SMON, DBWn, LGWR, CKPT).',
      'Ouverture du fichier alertSID.log et des fichiers trace.'
    ],
    sql: 'STARTUP NOMOUNT PFILE = d:\\db\\init.ora;'
  },
  {
    id: 'mount',
    step: 2,
    label: 'MOUNT',
    title: 'Base Montée (Control File ouvert)',
    activeParts: ['Mémoire SGA + Processus', 'Fichiers de Contrôle ouverts'],
    desc: 'Associe la base de données à l’instance démarrée. Activités de maintenance DBA (archivage, renommage) sans accès utilisateurs.',
    actions: [
      'Localise et ouvre les fichiers de contrôle indiqués dans le fichier de paramètres.',
      'Lit les fichiers de contrôle pour extraire le nom et le statut des Datafiles et Redo Logs.',
      'Ne permet aucun accès aux données pour les utilisateurs.'
    ],
    sql: 'ALTER DATABASE db01 MOUNT;\n-- ou directement : STARTUP MOUNT;'
  },
  {
    id: 'open',
    step: 3,
    label: 'OPEN',
    title: 'Base Ouverte (Accès Utilisateurs)',
    activeParts: ['Mémoire SGA + Processus', 'Fichiers de Contrôle', 'Fichiers de Données (Datafiles)', 'Fichiers Redo Logs'],
    desc: 'Tous les fichiers sont ouverts selon le fichier de contrôle. Les utilisateurs peuvent se connecter et exécuter des requêtes.',
    actions: [
      'Ouvre les fichiers de données en ligne.',
      'Ouvre les fichiers de journalisation en ligne (Redo Logs).',
      'Effectue une récupération d’instance via SMON si l’arrêt précédent était brutal.'
    ],
    sql: 'ALTER DATABASE db01 OPEN;\n-- ou directement : STARTUP;'
  }
];

export const PARAM_FILES_DATA = {
  pfile: {
    title: 'PFILE — initSID.ora (Statique)',
    badge: 'Fichier Texte ASCII',
    points: [
      'Fichier texte modifiable avec un éditeur du système d’exploitation (ex: Bloc-notes).',
      'Les modifications ne prennent effet qu’au démarrage suivant.',
      'Ouvert uniquement lors du démarrage de l’instance.',
      'Répertoire par défaut : $ORACLE_HOME/dbs.'
    ],
    code: `# Initialization Parameter File: initdba01.ora
db_name              = dba01
instance_name        = dba01
control_files        = (/home/dba01/ORADATA/u01/control01dba01.ctl)
db_block_size        = 4096
db_cache_size        = 4M
shared_pool_size     = 50000000
undo_management      = AUTO
undo_tablespace      = UNDOTBS`
  },
  spfile: {
    title: 'SPFILE — spfileSID.ora (Dynamique)',
    badge: 'Fichier Binaire Serveur',
    points: [
      'Fichier binaire géré et mis à jour directement par le serveur Oracle.',
      'Réside toujours côté serveur ($ORACLE_HOME/dbs/spfileSID.ora).',
      'Permet de rendre les modifications persistantes après arrêt et redémarrage (SCOPE=BOTH).',
      'Créé à partir d’un PFILE existant.'
    ],
    code: `-- Créer un SPFILE depuis un PFILE :
CREATE SPFILE = '$ORACLE_HOME/dbs/spfileDBA01.ora'
FROM PFILE = '$ORACLE_HOME/dbs/initDBA01.ora';

-- Modifier dynamiquement avec persistance :
ALTER SYSTEM SET undo_tablespace = UNDO2 SCOPE=BOTH;

-- Réinitialiser un paramètre :
ALTER SYSTEM RESET undo_suppress_errors SCOPE=BOTH SID='FC1';`
  }
};

export const SHUTDOWN_MODES = [
  {
    id: 'abort',
    code: 'A',
    name: 'ABORT',
    cmd: 'SHUTDOWN ABORT;',
    newConn: false,
    waitSessions: false,
    waitTx: false,
    checkpointClose: false,
    color: 'rose',
    note: 'Arrêt brutal sans fermer les fichiers ni checkpoint. Une récupération d’instance (SMON) sera nécessaire au prochain démarrage.'
  },
  {
    id: 'immediate',
    code: 'I',
    name: 'IMMEDIATE',
    cmd: 'SHUTDOWN IMMEDIATE;',
    newConn: false,
    waitSessions: false,
    waitTx: false,
    checkpointClose: true,
    color: 'amber',
    note: 'Déconnecte immédiatement les utilisateurs, annule (rollback) les transactions en cours, applique un checkpoint et ferme proprement les fichiers.'
  },
  {
    id: 'transactional',
    code: 'T',
    name: 'TRANSACTIONAL',
    cmd: 'SHUTDOWN TRANSACTIONAL;',
    newConn: false,
    waitSessions: false,
    waitTx: true,
    checkpointClose: true,
    color: 'cyan',
    note: 'Refuse toute nouvelle connexion et attend la fin des transactions en cours avant d’effectuer le checkpoint et fermer les fichiers.'
  },
  {
    id: 'normal',
    code: 'N',
    name: 'NORMAL',
    cmd: 'SHUTDOWN NORMAL;',
    newConn: false,
    waitSessions: true,
    waitTx: true,
    checkpointClose: true,
    color: 'emerald',
    note: 'Mode par défaut. Attend que tous les utilisateurs se déconnectent volontairement avant de fermer la base.'
  }
];

export const DICTIONARY_VIEWS = [
  { name: 'USER_TABLES', prefix: 'USER', desc: 'Informe sur les tables appartenant à l’utilisateur courant.' },
  { name: 'ALL_TABLES', prefix: 'ALL', desc: 'Liste toutes les tables auxquelles l’utilisateur a accès.' },
  { name: 'DBA_TABLES', prefix: 'DBA', desc: 'Liste toutes les tables de la base de données (plus de colonnes).' },
  { name: 'V$xxx (ex: V$SESSION)', prefix: 'V$', desc: 'Vues dynamiques propriété de SYS concernant l’activité en temps réel de la base.' },
  { name: 'SYS.AUD$', prefix: 'V$', desc: 'Table système de surveillance (audit) de l’activité du serveur.' },
  { name: 'DBA_COL_PRIVS', prefix: 'DBA', desc: 'Décrit les droits de toutes les colonnes dans la base de données.' },
  { name: 'ALL_COL_PRIVS', prefix: 'ALL', desc: 'Droits de colonnes où l’utilisateur ou PUBLIC est propriétaire, grantor ou grantee.' },
  { name: 'USER_COL_PRIVS', prefix: 'USER', desc: 'Droits de colonnes où l’utilisateur courant est propriétaire, grantor ou grantee.' },
  { name: 'DBA_TAB_PRIVS', prefix: 'DBA', desc: 'Liste des droits sur tous les objets dans la base de données.' },
  { name: 'ALL_TAB_PRIVS', prefix: 'ALL', desc: 'Droits sur les objets pour lesquels l’utilisateur ou PUBLIC est bénéficiaire.' },
  { name: 'USER_TAB_PRIVS', prefix: 'USER', desc: 'Attributions sur tous les objets dont l’utilisateur actuel est bénéficiaire.' },
  { name: 'USER_TAB_PRIVS_MADE', prefix: 'USER', desc: 'Droits accordés sur tous les objets appartenant à l’utilisateur actuel.' },
  { name: 'USER_TAB_PRIVS_RECD', prefix: 'USER', desc: 'Attributions d’objets reçues par l’utilisateur actuel.' },
  { name: 'DBA_ROLES', prefix: 'DBA', desc: 'Répertorie tous les rôles existants dans la base de données.' },
  { name: 'DBA_ROLE_PRIVS', prefix: 'DBA', desc: 'Répertorie les rôles attribués aux utilisateurs et aux autres rôles.' },
  { name: 'USER_ROLE_PRIVS', prefix: 'USER', desc: 'Répertorie les rôles attribués à l’utilisateur actuel.' },
  { name: 'DBA_SYS_PRIVS', prefix: 'DBA', desc: 'Privilèges système accordés aux utilisateurs et aux rôles.' },
  { name: 'USER_SYS_PRIVS', prefix: 'USER', desc: 'Privilèges système accordés à l’utilisateur actuel.' },
  { name: 'ROLE_ROLE_PRIVS', prefix: 'ROLE', desc: 'Rôles attribués à d’autres rôles accessibles par l’utilisateur.' },
  { name: 'ROLE_SYS_PRIVS', prefix: 'ROLE', desc: 'Privilèges système accordés aux rôles accessibles par l’utilisateur.' },
  { name: 'ROLE_TAB_PRIVS', prefix: 'ROLE', desc: 'Privilèges d’objet accordés aux rôles accessibles par l’utilisateur.' },
  { name: 'SESSION_PRIVS', prefix: 'SESSION', desc: 'Privilèges actuellement activés pour la session de l’utilisateur.' },
  { name: 'SESSION_ROLES', prefix: 'SESSION', desc: 'Rôles actuellement activés pour la session de l’utilisateur.' }
];

export const TP_STEPS = [
  {
    id: 1,
    title: '1. Définir la variable ORACLE_SID',
    desc: 'Créer la variable d’environnement DOS identifiant l’instance.',
    cmd: 'SET ORACLE_SID=Master'
  },
  {
    id: 2,
    title: '2. Créer le service Windows & fichier mots de passe',
    desc: 'Crée le service et génère PWDMASTER.ORA dans database/.',
    cmd: 'oradim -new -sid Master -startmode manual'
  },
  {
    id: 3,
    title: '3. Créer le fichier de paramètres init.ora',
    desc: 'Fichier ASCII (ex: d:\\db\\init.ora) nécessaire avant de générer le SPFILE.',
    cmd: `db_name = master
db_block_size = 2048
control_files = d:\\db\\control.ora
undo_management = auto`
  },
  {
    id: 4,
    title: '4. Démarrer l’instance en NOMOUNT',
    desc: 'Lancer SQL*Plus sans connexion puis démarrer l’instance.',
    cmd: `sqlplus /nolog
connect sys/pass_sys as sysdba
STARTUP NOMOUNT PFILE = d:\\db\\init.ora`
  },
  {
    id: 5,
    title: '5. Exécuter le script CREATE DATABASE',
    desc: 'Crée SYSTEM.DBF, SYSAUX.DBF, UNDO, TEMP, REDO1/2.LOG et CONTROL.ORA.',
    cmd: `@ d:\\db\\creer_base.txt`
  },
  {
    id: 6,
    title: '6. Installer le dictionnaire et PL/SQL',
    desc: 'Exécuter catalog.sql (dictionnaire) puis catproc.sql (PL/SQL).',
    cmd: `@?\\rdbms\\admin\\catalog.sql
@?\\rdbms\\admin\\catproc.sql`
  },
  {
    id: 7,
    title: '7. Créer le tablespace applicatif',
    desc: 'Espace logique dédié aux tables de démonstration.',
    cmd: `CREATE TABLESPACE ecole_tables
DATAFILE 'd:\\db\\ecole_tables.dbf'
SIZE 10M EXTENT MANAGEMENT LOCAL UNIFORM SIZE 128K;`
  },
  {
    id: 8,
    title: '8. Exécuter PUPBLD.SQL & créer l’utilisateur',
    desc: 'Évite les alertes SQL*Plus et crée l’utilisateur etudiant.',
    cmd: `CONNECT system/passystem
@?\\sqlplus\\admin\\pupbld
GRANT CONNECT, RESOURCE TO etudiant IDENTIFIED BY pas_etudiant;`
  },
  {
    id: 9,
    title: '9. Supprimer la base & l’instance (Optionnel)',
    desc: 'Procédure complète pour supprimer proprement une BD et son service.',
    cmd: `SHUTDOWN ABORT
STARTUP MOUNT EXCLUSIVE RESTRICT pfile=d:\\db\\init.ora
DROP DATABASE;
C:\\ORADIM -DELETE -SID Master`
  }
];
