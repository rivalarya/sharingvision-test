# Blog CMS

## Struktur
```
.
├── backend/    # Go (Gin) REST API
├── frontend/   # Next.js admin + preview
└── docker-compose.yml
```

## Database

Tabel `posts`:

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | serial | primary key, auto increment |
| title | varchar(200) | |
| content | text | |
| category | varchar(100) | |
| status | varchar(100) | `publish` \| `draft` \| `thrash` |
| created_date | timestamp | |
| updated_date | timestamp | |

Migration ada di `backend/migrations/`, dijalankan dengan [golang-migrate](https://github.com/golang-migrate/migrate).

## Opsi 1: Jalankan dengan Docker Compose (paling mudah)

```bash
docker compose up --build
```

Ini akan menjalankan:
- `db` — PostgreSQL 16
- `migrate` — menjalankan migration `posts` table sekali lalu exit
- `backend` — API di `http://localhost:4000`
- `frontend` — Next.js di `http://localhost:3000`

Buka:
- `http://localhost:3000/admin/posts` — All Posts (tabs Published/Drafts/Trashed)
- `http://localhost:3000/admin/posts/new` — Add New
- `http://localhost:3000/preview` — Preview blog (published only, dengan pagination)

## Opsi 2: Jalankan manual (masing-masing service)

### 1. Siapkan PostgreSQL

Buat database `article` di PostgreSQL lokal (atau `docker run -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=article -p 5432:5432 postgres:16-alpine`).

### 2. Backend

```bash
cd backend
cp .env.example .env   # sesuaikan DB_HOST/DB_USER/DB_PASSWORD jika perlu
go mod tidy             # generate go.sum, download dependencies

# install migrate CLI (sekali saja)
go install -tags 'postgres' github.com/golang-migrate/migrate/v4/cmd/migrate@latest

# jalankan migration
migrate -path migrations -database "postgres://postgres:postgres@localhost:5432/article?sslmode=disable" up

# jalankan server
go run main.go
# atau dengan hot-reload: make dev (butuh air(https://github.com/air-verse/air))
```
Backend berjalan di `http://localhost:4000`.

### 3. Frontend

```bash
cd frontend
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev
```
Frontend berjalan di `http://localhost:3000`.

## API Endpoints

Base URL: `http://localhost:4000`

| No | URL | Method | Deskripsi |
|---|---|---|---|
| 1 | `/article/` | POST | Membuat article baru |
| 2 | `/article/<limit>/<offset>` | GET | List article dengan paging. Opsional query `?status=publish\|draft\|thrash` |
| 3 | `/article/<id>` | GET | Detail article |
| 4 | `/article/<id>` | POST atau PUT | Update article |
| 5 | `/article/<id>` | DELETE | Hapus article (hard delete) |

Body request (endpoint 1 & 4):
```json
{
  "title": "",
  "content": "",
  "category": "",
  "status": ""
}
```

### Validasi
- `title`: required, minimal 20 karakter
- `content`: required, minimal 200 karakter
- `category`: required, minimal 3 karakter
- `status`: required, salah satu dari `publish`, `draft`, `thrash`

Response validasi gagal: HTTP 422 dengan `data` berisi array pesan error.

## Postman Collection

Import `backend/postman/Article-API.postman_collection.json` ke Postman. Variable `base_url` sudah di-set ke `http://localhost:4000`.

## Catatan implementasi

- Icon trash pada tab All Posts tidak melakukan hard delete — ia meng-update `status` article menjadi `thrash` (via `PUT /article/<id>`), sesuai requirement "klik icon trash maka article akan pindah ke tab trash". Endpoint `DELETE` tetap tersedia untuk hapus permanen.
- Halaman Preview memakai trik "fetch limit+1" untuk mendeteksi ada halaman berikutnya, karena endpoint list tidak mengembalikan total count.
