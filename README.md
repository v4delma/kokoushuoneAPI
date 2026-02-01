# Meeting room booking API (Node.js + Express)

REST API kokoushuoneiden varausjärjestelmälle. Tallennus on in-memory, ja rakenne on jaettu kerroksiin (routes/controllers -> services -> repositories).

## Ajaminen

```bash
npm install
npm test
npm start
```

Oletusportti: `3000` (voi muuttaa `PORT`-ympäristömuuttujalla).

## Endpoints

### GET /rooms

Listaa kaikki sallitut huoneet ja niiden metadatan.

Vastaukset:

- `200 OK` + lista huoneita

Esimerkki:

```bash
curl http://localhost:3000/rooms
```

### GET /rooms/available?start=...&end=...

Listaa huoneet, jotka ovat vapaana annetulla aikavälillä.

Parametrit (query):

- `start`: ISO 8601 UTC (esim. `2026-02-01T10:00:00Z`)
- `end`: ISO 8601 UTC (esim. `2026-02-01T11:00:00Z`)

Vastaukset:

- `200 OK` + lista vapaista huoneista
- `400 Bad Request` virheellinen aikaväli tai menneisyys

Esimerkki:

```bash
curl "http://localhost:3000/rooms/available?start=2026-02-01T10:00:00Z&end=2026-02-01T11:00:00Z"
```

### POST /rooms/:roomId/bookings

Luo varauksen.

Body:

```json
{
  "start": "2026-02-01T10:00:00Z",
  "end": "2026-02-01T11:00:00Z",
  "title": "Sprint planning",
  "bookedBy": "valtteri"
}
```

Vastaukset:

- `201 Created` + luotu varaus JSON:na
- `400 Bad Request` validointivirhe (aikaformaatti, menneisyys, start >= end)
- `409 Conflict` päällekkäinen varaus

Esimerkki:

```bash
curl -X POST http://localhost:3000/rooms/huone1/bookings ^
  -H "Content-Type: application/json" ^
  -d "{\"start\":\"2026-02-01T10:00:00Z\",\"end\":\"2026-02-01T11:00:00Z\",\"title\":\"Sprint\",\"bookedBy\":\"valtteri\"}"
```

### GET /rooms/:roomId/bookings

Listaa huoneen varaukset (järjestetty aloitusajan mukaan).

Vastaukset:

- `200 OK` + lista varauksia

Esimerkki:

```bash
curl http://localhost:3000/rooms/huone1/bookings
```

### DELETE /rooms/:roomId/bookings/:bookingId

Poistaa varauksen.

Vastaukset:

- `204 No Content` onnistunut poisto
- `404 Not Found` varausta ei löydy

Esimerkki:

```bash
curl -X DELETE http://localhost:3000/rooms/huone1/bookings/BOOKING_ID
```

### Postman-esimerkit

Alla on samat pyynnöt Postmanissa. Voit lisätä ne `Import` -> `Raw text` -toiminnolla.

```json
{
  "info": {
    "name": "Meeting Room Booking API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "List rooms",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:3000/rooms",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["rooms"]
        }
      }
    },
    {
      "name": "List available rooms",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:3000/rooms/available?start=2026-02-01T10:00:00Z&end=2026-02-01T11:00:00Z",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["rooms", "available"],
          "query": [
            { "key": "start", "value": "2026-02-01T10:00:00Z" },
            { "key": "end", "value": "2026-02-01T11:00:00Z" }
          ]
        }
      }
    },
    {
      "name": "Create booking",
      "request": {
        "method": "POST",
        "header": [{ "key": "Content-Type", "value": "application/json" }],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"start\": \"2026-02-01T10:00:00Z\",\n  \"end\": \"2026-02-01T11:00:00Z\",\n  \"title\": \"Sprint planning\",\n  \"bookedBy\": \"valtteri\"\n}"
        },
        "url": {
          "raw": "http://localhost:3000/rooms/huone1/bookings",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["rooms", "huone1", "bookings"]
        }
      }
    },
    {
      "name": "List bookings",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:3000/rooms/huone1/bookings",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["rooms", "huone1", "bookings"]
        }
      }
    },
    {
      "name": "Delete booking",
      "request": {
        "method": "DELETE",
        "url": {
          "raw": "http://localhost:3000/rooms/huone1/bookings/{{bookingId}}",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["rooms", "huone1", "bookings", "{{bookingId}}"]
        }
      }
    }
  ]
}
```

## Oletukset

- Aikaleimat ovat ISO 8601 -muotoisia ja sisältävät UTC:n (`Z`). Esim. `2026-02-01T10:00:00Z`.
- Kaikki ajat käsitellään UTC:na. Validoinnissa hylätään aikatulkinnaltaan virheelliset arvot.
- "Menneisyys" määritellään suhteessa palvelimen `Date.now()`-arvoon. Jos `start` tai `end` on ennen nykyhetkeä, pyyntö hylätään.
- Päällekkäisyys tarkistetaan vain saman huoneen varauksia vasten.
- Sallitut huoneet ovat `huone1`, `huone2`, `huone3`. Muu huone -> `404 Room not found`.
- Tallennus on in-memory; prosessin restart tyhjentää datan.

## Jatkokehitysideoita

- Persistenssi (SQL/NoSQL), migraatiot ja indeksit.
- Transaktiot/lockit rinnakkaisten varausten kilpailutilanteisiin.
- Autentikointi ja audit-lokit.
- Paginointi ja suodatukset.
- Observability (structured logging, tracing).
