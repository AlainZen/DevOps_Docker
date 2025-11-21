# 🚀 Documentation du projet — Mini API Node.js + MySQL (Docker Compose)

Ceci documente un projet Node.js exposant une API REST et utilisant MySQL, le tout orchestré avec Docker Compose.

## 1. Pré-requis
- Docker Desktop démarré (WSL2 si vous êtes sous Windows).  
- Se placer dans le dossier racine du projet (contenant `docker-compose.yml`).

Exemple (PowerShell) :
```powershell
cd C:\Users\Alzen\iim-projet-node-mysql
```

## 2. Démarrage des services
Commande recommandée (Docker Compose v2 intégré) :
```bash
docker compose up --build -d
```
Alternative (ancienne CLI) :
```bash
docker-compose up --build -d
```
Remarque : attendez 5–10 secondes après l'exécution pour que MySQL s'initialise et que le backend crée la table `books`.

## 3. Vérification de l'état
Lister les conteneurs :
```bash
docker ps
```
Vous devriez voir au moins deux conteneurs :
- Backend — port exposé : 0.0.0.0:3000->3000/tcp
- Base de données — port exposé : 0.0.0.0:3306->3306/tcp

En cas de problème, consultez les logs (section 6).

## 4. Tests de l'API REST
Remarque Windows : utilisez `curl.exe` dans PowerShell ou `curl` dans Git Bash. Les exemples ci‑dessous utilisent `curl.exe` quand indiqué.

### 4.1 Route principale (GET /)
```bash
curl.exe http://localhost:3000/
```
Réponse attendue (JSON) :
```json
{"message":"API Node.js + MySQL","status":"ok"}
```

### 4.2 Lister les livres (GET /books)
```bash
curl.exe http://localhost:3000/books
```
Réponse attendue :
- Si la base est vide : `[]`
- Sinon : un tableau JSON, ex. :
```json
[
    {
        "id": 1,
        "title": "Mon premier livre",
        "author": "Alain",
        "year": 2024,
        "created_at": "2025-11-19T20:xx:xx.000Z"
    }
]
```

### 4.3 Ajouter un livre (POST /books)
PowerShell (curl.exe) :
```powershell
curl.exe -X POST http://localhost:3000/books -H "Content-Type: application/json" -d "{\"title\":\"Mon premier livre\",\"author\":\"Alain\",\"year\":2024}"
```
Git Bash (curl) :
```bash
curl -X POST http://localhost:3000/books -H "Content-Type: application/json" -d '{"title":"Mon premier livre","author":"Alain","year":2024}'
```
Réponse attendue (HTTP 201) :
```json
{
    "id": 1,
    "title": "Mon premier livre",
    "author": "Alain",
    "year": 2024,
    "created_at": "2025-11-19T20:xx:xx.000Z"
}
```

### 4.4 Vérifier l'ajout
Relancer :
```bash
curl.exe http://localhost:3000/books
```

### 4.5 Supprimer un livre (DELETE /books/:id)
Exemple pour supprimer l'ID 1 :
```bash
curl.exe -X DELETE http://localhost:3000/books/1
```
Réponse attendue :
```json
{"ok":true}
```
Puis relancer GET `/books` pour vérifier la suppression.

## 5. Inspection de la base MySQL (optionnel)
Exécuter des requêtes depuis le conteneur :
```bash
docker exec -it iim_mysql_db mysql -u root -prootpassword -e "USE appdb; SHOW TABLES; SELECT COUNT(*) FROM books;"
```
Mot de passe root : `rootpassword` (tel que défini dans `docker-compose.yml`).

Afficher les lignes (format vertical) :
```bash
docker exec -it iim_mysql_db mysql -u root -prootpassword -e "USE appdb; SELECT * FROM books LIMIT 10\G"
```

## 6. Logs et débogage
Logs du backend :
```bash
docker compose logs backend --tail 200 --follow
# ou
# docker logs iim_node_app --follow
```
Logs de la base :
```bash
docker compose logs db --tail 200 --follow
# ou
# docker logs iim_mysql_db --follow
```

Reconstruire le backend après modification :
```bash
docker compose build --no-cache backend
docker compose up -d
```

Tout supprimer (inclut volumes, efface la base) :
```bash
docker compose down -v
```
Attention : l'option `-v` supprime les volumes et les données MySQL.

## 7. Nettoyage
Après usage ou démo :
```bash
docker compose down -v
```
