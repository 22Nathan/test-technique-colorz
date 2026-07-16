# Tests backend

### Sujet : Agrégation de données clients

On te fournit un dossier d'input contenant plusieurs fichiers :

- `customers.json` : liste de clients
- `orders.csv` : liste de commandes
- `payments.csv` : liste de paiements

Ton objectif est de produire un fichier de sortie `report.json` qui résume, par client :

- le nombre total de commandes,
- le montant total des commandes,
- le montant total payé,
- un statut de cohérence entre commandes et paiements.

#### Format des fichiers d'entrée (exemples)

**`customers.json`**

```json
[
  { "id": "c1", "name": "Alice Dupont", "email": "alice@example.com" },
  { "id": "c2", "name": "Bob Martin", "email": "bob@example.com" }
]
```

**`orders.csv`**

```
order_id,customer_id,amount
o1,c1,120.50
o2,c1,39.99
o3,c2,15.00
```

**`payments.csv`**

```
payment_id,customer_id,amount
p1,c1,100.00
p2,c1,60.49
p3,c2,15.00
```

Les vrais fichiers peuvent contenir plus de lignes.

---

### Travail demandé

Développer une application qui :

1. **Lit** les trois fichiers depuis un dossier `input/`.
2. **Agrège** les données par client.
3. **Calcule**, pour chaque client :
    - `totalOrders` : nombre de commandes
    - `totalOrderedAmount` : somme des montants de `orders`
    - `totalPaidAmount` : somme des montants de `payments`
    - `status` :
        - `"balanced"` si `totalOrderedAmount` et `totalPaidAmount` sont égaux (ou très proches, tu peux tolérer un petit delta décimal)
        - `"underpaid"` si `totalPaidAmount < totalOrderedAmount`
        - `"overpaid"` si `totalPaidAmount > totalOrderedAmount`
4. **Produit** un fichier `report.json` dans un dossier `output/`.

#### Format attendu pour `report.json`

```json
[
  {
    "customerId": "c1",
    "name": "Alice Dupont",
    "email": "alice@example.com",
    "totalOrders": 2,
    "totalOrderedAmount": 160.49,
    "totalPaidAmount": 160.49,
    "status": "balanced"
  },
  {
    "customerId": "c2",
    "name": "Bob Martin",
    "email": "bob@example.com",
    "totalOrders": 1,
    "totalOrderedAmount": 15.00,
    "totalPaidAmount": 15.00,
    "status": "balanced"
  }
]
```

### Contraintes : Utiliser nestjs

