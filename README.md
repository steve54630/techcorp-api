🛠️ Internal Tools API
Ce projet implémente l'API de gestion et d'analyse des outils internes de l'entreprise (Partie 1: CRUD, Partie 2: Analytics).

Technologies
Langage : TypeScript

Framework : NestJS (Node.js)

Base de données : PostgreSQL (via Prisma ORM)

Port API : 3000 (configurable via .env)

🚀 Quick Start
Assurez-vous d'avoir Docker et Node.js (v18+) installés.

1. Démarrage de la Base de Données
Nous utilisons docker-compose pour lancer le conteneur PostgreSQL :

Bash

docker-compose --profile postgres up -d
(Si vous aviez choisi MySQL, la commande serait docker-compose --profile mysql up -d)

2. Installation des Dépendances
Installez toutes les dépendances du projet :

Bash

npm install
3. Initialisation de la Base de Données (Migration)
Appliquez les schémas Prisma et générez le client :

Bash

npx prisma migrate dev --name init
4. Démarrage du Serveur
Lancez l'API en mode développement :

Bash

npm run start:dev
L'API est maintenant disponible sur http://localhost:3000.

5. Documentation
La documentation interactive Swagger est accessible ici :

http://localhost:3000/docs
⚙️ Configuration
Variables d'environnement
Toutes les configurations sont gérées via des variables d'environnement. Référencez le fichier .env.example et créez un fichier .env correspondant.

Extrait de code

# .env.example

# PORT
PORT=3000

# DATABASE (PostgreSQL)
DATABASE_URL="postgresql://user:password@localhost:5432/internal_tools_db"
Instructions de Connexion
L'API utilise Prisma ORM. La chaîne de connexion est définie dans la variable d'environnement DATABASE_URL.

Configuration DB : La configuration est centralisée dans le schema.prisma et utilise le service PrismaService injecté dans le projet.

✅ Tests
Lancez les tests unitaires, d'intégration et end-to-end :

Bash

npm run test:cov
🏛️ Architecture
Justification des choix techniques
NestJS : Fournit une architecture modulaire et inspirée d'Angular/Spring, basée sur des Contrôleurs, Services et Modules. C'est idéal pour les APIs d'entreprise où la maintenabilité et la scalabilité sont primordiales. L'utilisation d'Inversion de Contrôle (IoC) et de Décorateurs facilite l'organisation.

TypeScript : Assure un typage fort qui prévient les erreurs courantes et améliore l'expérience de développement.

Prisma ORM : Offre une abstraction moderne et typesafe de la base de données, réduisant le besoin d'écrire du SQL brut (bien qu'utilisé pour les agrégations complexes dans le service AnalyticsService).

Structure du Projet Expliquée
Le projet suit la structure standard de NestJS, organisée par Module (domaine fonctionnel) :

src/
├── app.module.ts            # Module racine
├── main.ts                  # Point d'entrée de l'application
├── prisma/                  # Configuration et schémas Prisma
│   └── prisma.service.ts    # Service d'injection Prisma global
│   └── prisma.exception.ts  # Service de gestions des exceptions prisma
├── tools/                   # Module CRUD (Partie 1)
│   ├── dto/                # DTOs de requête et de réponse
│   ├── tools.controller.ts
│   └── tools.service.ts
└── analytics/               # Module Analytics (Partie 2)
    ├── analytics.controller.ts
    ├── analytics.service.ts
    └── dto/                 # DTOs de requête et de réponse
    
Controllers : Gèrent la réception des requêtes HTTP et le routage.

Services : Contiennent la logique métier complexe (comme les calculs analytics, le CRUD, et les appels Prisma).

DTOs : Assurent la validation des données entrantes (requêtes) et la structure des données sortantes (réponses Swagger).