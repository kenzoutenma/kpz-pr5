# КПЗ ЛР5–6 — Ветеринарна клініка (REST API на Express + TypeORM)

> **Базовий код:** [University-of-Intelligent-Technologies/se-backend-boilerplate](https://github.com/University-of-Intelligent-Technologies/se-backend-boilerplate) (форк [mkosir/typeorm-express-typescript](https://github.com/mkosir/typeorm-express-typescript)). У цьому репозиторії додано сутності, міграції, сіди та CRUD API ветеринарної клініки (лабораторна робота 5); сервісні класи, валідація та Response DTO (лабораторна робота 6).

## Сутності та зв'язки

| Сутність                  | Таблиця                 | Ключові поля                                                                                    | Зв'язки                                                              |
| ------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `Owner` (власник)         | `owners`                | `id`, `fullName`, `phone` (унік.), `email` (унік.), `address`                                   | 1:N з `Pet`                                                          |
| `Pet` (тварина)           | `pets`                  | `id`, `name`, `species`, `breed`, `birthDate`, `sex` (`M`/`F`), `chipNumber` (унік.), `ownerId` | N:1 з `Owner`; 1:N з `Appointment`                                   |
| `Veterinarian` (лікар)    | `veterinarians`         | `id`, `fullName`, `specialization`, `phone`                                                     | M:N з `ClinicService` (`veterinarian_services`); 1:N з `Appointment` |
| `ClinicService` (послуга) | `clinic_services`       | `id`, `name` (унік.), `category`, `basePrice`, `durationMinutes`                                | M:N з `Veterinarian`; 1:N з `Appointment`                            |
| `Appointment` (прийом)    | `appointments`          | `id`, `scheduledAt`, `status`, `cancelReason`, `petId`, `veterinarianId`, `serviceId`           | N:1 з `Pet`, `Veterinarian`, `ClinicService`                         |
| (зв'язувальна таблиця)    | `veterinarian_services` | `veterinarians_id`, `clinic_services_id` (складений PK)                                         | M:N між лікарями й послугами                                         |

Усі таблиці мають `created_at` / `updated_at`. `status` прийому: `PENDING` (за замовчуванням), `CONFIRMED`, `COMPLETED`, `CANCELLED`.

- **OneToMany / ManyToOne:** один власник має багато тварин (`Owner.pets` ↔ `Pet.owner`); одна тварина, один лікар і одна послуга мають багато прийомів (`appointments`). Прийом завжди посилається на тварину, лікаря й послугу (`nullable: false`).
- **ManyToMany:** лікар виконує кілька послуг, а послугу виконує кілька лікарів. Власник зв'язку — `Veterinarian.services` (`@JoinTable`, таблиця `veterinarian_services`); у запитах створення/оновлення лікаря послуги задаються масивом `serviceIds`.
- **ON DELETE:** видалення власника каскадно видаляє його тварин (`CASCADE`), а видалення тварини — її прийоми (`CASCADE`). Лікаря або послугу, на яких є прийоми, видалити не можна (`RESTRICT`): API повертає `409`. Рядки `veterinarian_services` для лікаря видаляються разом із ним (`CASCADE`).

## Архітектура (ЛР6: сервісний шар, валідація, DTO)

```
Router → validation middleware → Controller → Service → Repository (TypeORM) → PostgreSQL
                                     ↓
                     Entity → ResponseDTO → { "message", "data" }
```

| Шар                              | Де                                      | Роль                                                                                                                                                    |
| -------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Middleware (валідація)**       | `src/middleware/validation/<entity>/`   | перевіряє `req.body` бібліотекою `validator` до контролера; некоректні дані → `400` з переліком помилок (`errorsValidation`), контролер не викликається |
| **Controller (оркестрація)**     | `src/controllers/<entity>/`             | бере параметри із запиту, створює сервіс (`new OwnerService()`), викликає його метод і перетворює entity на ResponseDTO; з репозиторієм не працює       |
| **Service (бізнес-логіка)**      | `src/services/<Entity>Service.ts`       | один клас на сутність з методами `findAll`, `findOne`, `create`, `update`, `delete`; join-и, перевірка існування пов'язаних записів, `404` / `409`      |
| **Repository (доступ до даних)** | `getRepository(Entity)` з TypeORM       | запити до PostgreSQL; використовується лише всередині сервісів                                                                                          |
| **DTO**                          | `src/dto/*.dto.ts`, `src/dto/response/` | вхідні типи (`CreateOwnerDto`, `UpdateOwnerDto`) і класи відповідей (`OwnerResponseDTO` …)                                                              |

ResponseDTO повертає лише публічні поля: `createdAt` / `updatedAt` і сирі зовнішні ключі (`ownerId`, `petId`, `veterinarianId`, `serviceId`) приховані, замість них — вкладені об'єкти; `basePrice` повертається числом (Postgres `numeric` приходить рядком).

Відмінності від прикладів у завданні:

- TypeORM у проєкті версії 0.2, тому репозиторій береться через `getRepository(Entity)`, а не `AppDataSource.getRepository(...)` (з'явився в 0.3). Сервіс створюється в контролері на кожен запит, коли з'єднання з БД уже є.
- Замість `throw new AppError(...)` у middleware викликається `next(new CustomError(400, ...))`: Express 4 не перехоплює винятки з `async`-функцій, і запит би «завис». `CustomError` — клас помилок бойлерплейта (аналог `AppError`), його обробляє `src/middleware/errorHandler.ts`.

### Middleware-валідатор

Спільна функція `makeValidator` перевіряє поля за правилами сутності: для `POST` обов'язкові поля мають бути присутні, для `PATCH` перевіряються лише передані.

```ts
// src/middleware/validation/common/makeValidator.ts
export const makeValidator = (entity: string, rules: Record<string, Rule>, isCreate: boolean) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const body = req.body ?? {};
    const errorsValidation: ErrorValidation[] = [];
    for (const [field, rule] of Object.entries(rules)) {
      const value = body[field];
      if (value === undefined || value === null || value === '') {
        if (isCreate && rule.required) errorsValidation.push({ [field]: `${field} is required` });
        continue;
      }
      const error = rule.test(value);
      if (error) errorsValidation.push({ [field]: error });
    }
    if (errorsValidation.length !== 0) {
      return next(new CustomError(400, 'Validation', `${entity} validation error`, null, null, errorsValidation));
    }
    return next();
  };
};
```

```ts
// src/middleware/validation/owners/rules.ts
export const rules: Record<string, Rule> = {
  fullName: { required: true, test: length(1, 100) },
  phone: { required: true, test: (v) => (/^\+?[0-9\s()-]{7,20}$/.test(str(v)) ? null : 'invalid phone number') },
  email: { test: (v) => (validator.isEmail(str(v)) ? null : 'must be a valid email') },
  address: { test: length(0, 255) },
};
```

```ts
// src/routes/v1/owners.ts
router.post('/', [validatorCreate], create);
router.patch('/:id([0-9]+)', [validatorUpdate], edit);
```

### Сервіс-клас

```ts
// src/services/OwnerService.ts
export class OwnerService {
  private repository = getRepository(Owner);
  private relations = ['pets'];

  async findAll(): Promise<Owner[]> {
    return this.repository.find({ relations: this.relations, order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Owner> {
    const owner = await this.repository.findOne(id, { relations: this.relations });
    if (!owner) throw notFound('Owner', id);
    return owner;
  }

  async create(data: CreateOwnerDto): Promise<Owner> {
    try {
      const saved = await this.repository.save(this.repository.create(data));
      return this.findOne(saved.id);
    } catch (err) {
      throw dbError(err, 'Owner');
    }
  }

  // update(), delete() — за тим самим принципом
}
```

### ResponseDTO

```ts
// src/dto/response/AppointmentResponseDTO.ts
export class AppointmentResponseDTO {
  id: number;
  scheduledAt: Date;
  status: AppointmentStatus;
  cancelReason: string;
  pet?: PetResponseDTO;
  veterinarian?: VeterinarianResponseDTO;
  service?: ClinicServiceResponseDTO;

  constructor(appointment: Appointment) {
    this.id = appointment.id;
    this.scheduledAt = appointment.scheduledAt;
    this.status = appointment.status;
    this.cancelReason = appointment.cancelReason;
    this.pet = appointment.pet && new PetResponseDTO(appointment.pet);
    this.veterinarian = appointment.veterinarian && new VeterinarianResponseDTO(appointment.veterinarian);
    this.service = appointment.service && new ClinicServiceResponseDTO(appointment.service);
  }
}
```

Контролер:

```ts
// src/controllers/appointments/show.ts
const data = await new AppointmentService().findOne(id);
res.customSuccess(200, 'Appointment found.', new AppointmentResponseDTO(data));
```

### Скріншоти ЛР6

<!-- TODO: зробити 2 скріншоти з Postman і покласти в docs/screenshots/ -->

![lab6-01-validation-400](docs/screenshots/lab6-01-validation-400.png)
`POST /v1/owners` з тілом `{"fullName":"","phone":"abc","email":"x"}` — `400 Bad Request` від middleware, `errorsValidation` перелічує поля.

![lab6-02-response-dto](docs/screenshots/lab6-02-response-dto.png)
`GET /v1/appointments/1` — `200`, відповідь у форматі `AppointmentResponseDTO`: вкладені `pet.owner`, `veterinarian`, `service`, без `createdAt` і `…Id`.

## API

Базовий URL: `http://localhost:4000/v1`. Параметр `:id` — ціле число.

| Метод    | Шлях                   | Що повертає (join-дані)                                                     |
| -------- | ---------------------- | --------------------------------------------------------------------------- |
| `GET`    | `/owners`              | власники з `pets[]`                                                         |
| `GET`    | `/owners/:id`          | власник з `pets[]`                                                          |
| `POST`   | `/owners`              | створений власник                                                           |
| `PATCH`  | `/owners/:id`          | оновлений власник                                                           |
| `DELETE` | `/owners/:id`          | видалений власник (його тварини видаляються каскадно)                       |
| `GET`    | `/pets`                | тварини з `owner`                                                           |
| `GET`    | `/pets/:id`            | тварина з `owner` та `appointments[]` (у кожному `veterinarian`, `service`) |
| `POST`   | `/pets`                | створена тварина                                                            |
| `PATCH`  | `/pets/:id`            | оновлена тварина                                                            |
| `DELETE` | `/pets/:id`            | видалена тварина (її прийоми видаляються каскадно)                          |
| `GET`    | `/veterinarians`       | лікарі з `services[]`                                                       |
| `GET`    | `/veterinarians/:id`   | лікар з `services[]`                                                        |
| `POST`   | `/veterinarians`       | створений лікар (опційно `serviceIds`)                                      |
| `PATCH`  | `/veterinarians/:id`   | оновлений лікар (опційно `serviceIds`)                                      |
| `DELETE` | `/veterinarians/:id`   | видалений лікар; `409`, якщо є прийоми                                      |
| `GET`    | `/clinic-services`     | послуги (без join)                                                          |
| `GET`    | `/clinic-services/:id` | послуга з `veterinarians[]`                                                 |
| `POST`   | `/clinic-services`     | створена послуга                                                            |
| `PATCH`  | `/clinic-services/:id` | оновлена послуга                                                            |
| `DELETE` | `/clinic-services/:id` | видалена послуга; `409`, якщо є прийоми                                     |
| `GET`    | `/appointments`        | прийоми з `pet` (+ `pet.owner`), `veterinarian`, `service`; фільтри нижче   |
| `GET`    | `/appointments/:id`    | прийом з `pet.owner`, `veterinarian`, `service`                             |
| `POST`   | `/appointments`        | створений прийом із повними join-даними                                     |
| `PATCH`  | `/appointments/:id`    | оновлений прийом із повними join-даними                                     |
| `DELETE` | `/appointments/:id`    | видалений прийом                                                            |

**Тіло запиту (основні поля).** `POST /appointments`: `scheduledAt` (ISO 8601), `petId`, `veterinarianId`, `serviceId` — обов'язкові; `status`, `cancelReason` — опційні. `PATCH` приймає будь-яку підмножину полів.

**Фільтри `GET /v1/appointments`** (query-параметри, комбінуються):

- `date=YYYY-MM-DD` — прийоми за конкретну дату;
- `veterinarianId=<int>` — прийоми конкретного лікаря;
- `status=PENDING|CONFIRMED|COMPLETED|CANCELLED`.

Приклад: `GET /v1/appointments?date=2026-12-10&veterinarianId=1&status=CONFIRMED`. Результат відсортовано за `scheduledAt`.

**Формат відповіді:** `{ "message": "...", "data": ... }`.

**Коди відповідей:**

| Код   | Коли                                                                                             |
| ----- | ------------------------------------------------------------------------------------------------ |
| `200` | успішне читання, оновлення, видалення                                                            |
| `201` | успішне створення                                                                                |
| `400` | дані запиту не пройшли валідацію (`errorsValidation` перелічує поля)                             |
| `404` | запис або пов'язаний запис (`petId`, `veterinarianId`, `serviceId`, `serviceIds`) не знайдено    |
| `409` | порушення унікальності (`phone`, `email`, `chipNumber`, `name`) або видалення запису з прийомами |

Приклад `GET /v1/appointments/1` (скорочено, значення з сіда ілюстративні):

```json
{
  "message": "Appointment found.",
  "data": {
    "id": 1,
    "scheduledAt": "2026-11-22T10:00:00.000Z",
    "status": "COMPLETED",
    "cancelReason": null,
    "pet": {
      "id": 1,
      "name": "Барсик",
      "species": "Кіт",
      "breed": "Британська",
      "sex": "M",
      "owner": {
        "id": 1,
        "fullName": "Олена Коваленко",
        "phone": "+380501112233",
        "email": "olena.kovalenko@test.com"
      }
    },
    "veterinarian": {
      "id": 1,
      "fullName": "Іван Петренко",
      "specialization": "Терапевт"
    },
    "service": {
      "id": 2,
      "name": "Вакцинація",
      "category": "Профілактика",
      "basePrice": 650,
      "durationMinutes": 20
    }
  }
}
```

## Запуск

```bash
npm install
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d db_postgres
npm run migration:run   # таблиці (користувачі + ветклініка)
npm run seed:run        # тестові дані (користувачі + ветклініка)
npm run dev             # API на http://localhost:4000/v1
```

Скрипти `migration:run:dev` і `seed:run:dev` — еквівалентні. Детальніше про середовище — у розділі [«Інструкція з базового бойлерплейта»](#інструкція-з-базового-бойлерплейта).

## Тестування в Postman

1. Імпортуйте в Postman колекцію `postman/VetClinic.postman_collection.json` і середовище `postman/RESTful_API_Boilerplate.postman_environment.json`, оберіть це середовище.
2. Запустіть API (розділ «Запуск»).
3. Виконуйте папки колекції по черзі (або через Collection Runner): `1 Owners`, `2 Clinic services`, `3 Veterinarians`, `4 Pets`, `5 Appointments`, `6 Cleanup` (видалення створених записів).

Те саме з командного рядка:

```bash
npx newman run postman/VetClinic.postman_collection.json -e postman/RESTful_API_Boilerplate.postman_environment.json
```

## Скріншоти

Зроблені в [Bruno](https://www.usebruno.com/) з тією ж колекцією запитів, що й `postman/VetClinic.postman_collection.json`. Решта скріншотів (по одному на кожен запит колекції) — у [`docs/screenshots`](docs/screenshots).

![21-get-seeded-appointment-1](docs/screenshots/21-get-seeded-appointment-1.png)
`GET /v1/appointments/1` — прийом із вкладеними `pet` (разом з `pet.owner`), `veterinarian`, `service` (join, а не лише id).

![19-list-appointments](docs/screenshots/19-list-appointments.png)
`GET /v1/appointments` — список прийомів, кожен із join-даними.

![20-list-appointments-by-veterinarian](docs/screenshots/20-list-appointments-by-veterinarian.png)
`GET /v1/appointments?veterinarianId=…` — фільтр прийомів за лікарем.

![18-create-appointment](docs/screenshots/18-create-appointment.png)
`POST /v1/appointments` — `201`, створений прийом одразу з join-даними.

![04-get-owner-by-id](docs/screenshots/04-get-owner-by-id.png)
`GET /v1/owners/:id` — власник із масивом `pets` (1:N).

![16-get-pet-by-id](docs/screenshots/16-get-pet-by-id.png)
`GET /v1/pets/:id` — тварина з `owner` і `appointments` (N:1 + 1:N).

![12-get-veterinarian-by-id](docs/screenshots/12-get-veterinarian-by-id.png)
`GET /v1/veterinarians/:id` — лікар із масивом `services` (M:N).

![02-create-owner](docs/screenshots/02-create-owner.png)
`POST /v1/owners` — `201`, створення запису.

![05-update-owner](docs/screenshots/05-update-owner.png)
`PATCH /v1/owners/:id` — `200`, оновлення запису.

![30-delete-appointment](docs/screenshots/30-delete-appointment.png)
`DELETE /v1/appointments/:id` — `200`, видалення запису.

---

## Інструкція з базового бойлерплейта

Нижче — без змін README базового бойлерплейта (українська інструкція та оригінальний англомовний README).

### SE backend boilerplate (Express · TypeORM · PostgreSQL · TypeScript)

REST API з JWT-авторизацією й ролями: бекенд для лабораторних курсу «Конструювання програмного забезпечення». Це форк [mkosir/typeorm-express-typescript](https://github.com/mkosir/typeorm-express-typescript) з виправленнями для навчання й Windows (див. [«Чим відрізняється від оригіналу»](#11-чим-відрізняється-від-оригіналу)). Фронтенд до нього: [se-frontend-boilerplate](https://github.com/University-of-Intelligent-Technologies/se-frontend-boilerplate).

## 1. Що встановити

|         | Windows                                                                                                                                                                                                            | macOS / Linux                                                              |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Git     | [git-scm.com](https://git-scm.com/download/win), налаштування за замовчуванням                                                                                                                                     | macOS: `xcode-select --install` або `brew install git`; Linux: пакет `git` |
| Node.js | [nodejs.org](https://nodejs.org/), **22 або 24 LTS** (перевірено на 20, 22, 24); npm встановиться разом                                                                                                            | те саме, або `nvm install 22`                                              |
| Docker  | [Docker Desktop](https://www.docker.com/products/docker-desktop/) з **WSL 2** (Windows 10 22H2 / 11, у BIOS увімкнена віртуалізація). Після встановлення запустіть Docker Desktop і дочекайтеся **Engine running** | macOS: Docker Desktop; Linux: Docker Engine + плагін `docker compose`      |
| IDE     | WebStorm або VS Code                                                                                                                                                                                               | те саме                                                                    |

Перевірка (PowerShell або термінал): `git --version`, `node -v`, `docker version`, `docker compose version` — кожна команда виводить версію без помилок.

## 2. Клонування

```bash
git clone https://github.com/University-of-Intelligent-Technologies/se-backend-boilerplate.git
cd se-backend-boilerplate
```

## 3. Запуск крок за кроком

```bash
npm install                                                             # 1. залежності
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d db_postgres   # 2. база в Docker
npm run migration:run                                                   # 3. таблиці (лише перший раз)
npm run seed:run                                                        # 4. тестові користувачі (лише перший раз)
npm run dev                                                             # 5. API
```

У терміналі мають з'явитися `Server running on port 4000` і `Database connection success`. API: <http://localhost:4000/v1>. PostgreSQL слухає `localhost:8432` (користувач `walter`, пароль `white`, база `boilerplate`, усе в `.env`). Код перезапускається сам після збереження файлу.

**Перевірка.** Тестові користувачі: `admin@admin.com` (роль ADMINISTRATOR) і `standard@standard.com` (STANDARD), пароль у всіх `pass1`.

PowerShell (Windows):

```powershell
$r = Invoke-RestMethod -Method Post -Uri http://localhost:4000/v1/auth/login -ContentType 'application/json' -Body '{"email":"admin@admin.com","password":"pass1"}'
$r.data                                                                 # Bearer eyJ...
Invoke-RestMethod -Uri http://localhost:4000/v1/users -Headers @{ Authorization = $r.data }
```

curl (macOS / Linux):

```bash
curl -X POST http://localhost:4000/v1/auth/login -H 'Content-Type: application/json' -d '{"email":"admin@admin.com","password":"pass1"}'
curl http://localhost:4000/v1/users -H 'Authorization: Bearer <токен з попередньої відповіді>'
```

Зручніше — Postman: імпортуйте колекцію й оточення з теки [`postman`](./postman).

Маршрути: `POST /v1/auth/login`, `POST /v1/auth/register`, `POST /v1/auth/change-password`; `GET /v1/users` (лише адміністратор); `GET | PATCH | DELETE /v1/users/:id` (адміністратор або сам користувач).

Наступного разу достатньо кроків 2 і 5: дані бази зберігаються в томі Docker.

## 4. Запуск з дебагером

- **VS Code:** панель Run and Debug → конфігурація **«API: npm run dev (debug)»** → F5. Поставте брейкпоінт, наприклад у `src/controllers/auth/login.ts`, і надішліть запит на логін.
- **WebStorm:** відкрийте `package.json` → ▶ біля скрипту `dev` → **Debug 'dev'**.
- **Будь-яка IDE:** `npm run dev:debug` запускає API з інспектором на порту 9229; далі під'єднайтеся до нього (VS Code: «API: attach to npm run dev:debug»; WebStorm: Run → Attach to Node.js/Chrome, порт 9229, Reconnect automatically).

База має бути запущена (крок 2 вище).

## 5. З'єднання з фронтендом

- Адреса API: `http://localhost:4000/v1` (у фронтенді — змінна `VITE_API_URL`).
- CORS дозволено для будь-якого origin, тож фронтенд на `http://localhost:5173` працює без проксі.
- Логін повертає `{ "message": "...", "data": "Bearer <jwt>" }`. Значення `data` передавайте як є в заголовку `Authorization`.
- Токен живе 15 хвилин (`JWT_EXPIRATION` у `.env`). Кожна успішна відповідь на захищений маршрут містить оновлений токен у заголовку `token` — браузер його бачить (`Access-Control-Expose-Headers: token`).
- Коди помилок: `401` — немає токена або він недійсний/прострочений; `403` — бракує прав; `400` — помилка валідації (деталі в `errorsValidation`); **неправильні email чи пароль при логіні дають `404`**.

## 6. Усе в Docker

Якщо не потрібен дебагер на хості, усе можна запустити однією командою (замість кроків 2–5):

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

Контейнер дочекається бази, виконає міграції й сиди і запустить API на порту 4000 (код з теки проєкту, зміни підхоплюються). Зупинка — Ctrl+C. Тести в окремому контейнері:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml exec be_boilerplate_test npm test
```

Не запускайте одночасно цей режим і `npm run dev`: обидва займають порт 4000.

## 7. Без Docker: свій PostgreSQL

Якщо Docker не встановлюється, підійде локальний PostgreSQL 14+. Створіть користувача й базу (psql або pgAdmin → Query Tool), **кожну команду окремо**: разом вони дають помилку `CREATE DATABASE cannot run inside a transaction block`.

```sql
CREATE ROLE walter LOGIN PASSWORD 'white';
```

```sql
CREATE DATABASE boilerplate OWNER walter;
```

У `.env` змініть порт: `PG_PORT=5432` (`PG_HOST=localhost` лишається). Далі кроки 3–5 розділу «Запуск».

## 8. Корисні команди

| Команда                                                                  | Що робить                                                                  |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `npm run dev` / `npm run dev:debug`                                      | API з автоперезапуском / те саме з інспектором на 9229                     |
| `npm run lint` / `npm run lint-fix`                                      | ESLint і перевірка типів / автовиправлення                                 |
| `npm run build`, `npm start`                                             | збірка в `dist/` і запуск зібраного                                        |
| `npm test`                                                               | тести (потрібна база; зупиніть `npm run dev`, бо тести займають порт 4000) |
| `npm run migration:generate -- AddProducts`                              | згенерувати міграцію зі змін у сутностях                                   |
| `npm run migration:run` / `migration:revert`                             | застосувати / відкотити останню міграцію                                   |
| `npm run seed:run`                                                       | тестові дані                                                               |
| `docker compose -f docker-compose.yml -f docker-compose.dev.yml stop`    | зупинити контейнери (дані лишаються)                                       |
| `docker compose -f docker-compose.yml -f docker-compose.dev.yml down -v` | видалити контейнери **разом із даними бази**                               |

## 9. Типові проблеми

- **`npm : File ...\npm.ps1 cannot be loaded because running scripts is disabled`** (PowerShell) — один раз виконайте `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` або працюйте в `cmd`.
- **`port is already allocated` / `EADDRINUSE`** — порт 8432 чи 4000 зайнятий (інший контейнер, інша копія проєкту, `npm run dev` в іншому вікні). Подивіться `docker ps`, зупиніть зайве; або змініть порт: API — `PORT` у `.env`, база — `ports` у `docker-compose.dev.yml` і `PG_PORT` у `.env`.
- **`error during connect` / `Cannot connect to the Docker daemon`** — Docker Desktop не запущено. **`WSL 2 is not installed`** — виконайте `wsl --install` у PowerShell від адміністратора й перезавантажтеся.
- **`ECONNREFUSED 127.0.0.1:8432`** — контейнер бази не запущено або він ще стартує: `docker ps`, потім повторіть.
- **`password authentication failed for user "walter"`** — том бази лишився від запуску з іншими налаштуваннями. Перестворіть (дані зникнуть): `docker compose -f docker-compose.yml -f docker-compose.dev.yml down -v`, далі кроки 2–4.
- **Git не приймає коміт** (`subject may not be empty`, `type may not be empty`) — повідомлення мають бути у форматі Conventional Commits: `feat: add Product entity`, `fix: validate price`. Перед `git push` автоматично виконується `npm run build`, тож помилки компіляції не дадуть запушити.

## 10. Структура

`src/routes` — маршрути (`/v1/...`) → `src/middleware` (JWT, ролі, валідація) → `src/controllers` → `src/orm/entities` (сутності TypeORM); `src/orm/migrations` і `src/orm/seeds` — міграції й тестові дані; `.env` — налаштування.

## 11. Чим відрізняється від оригіналу

- Переноси рядків LF для всіх файлів (`.gitattributes`): скрипти в контейнерах не ламаються на Windows.
- База на порту 8432 (5432 часто зайнятий локальним PostgreSQL), дані в іменованому томі Docker, без фіксованих імен контейнерів.
- `npm run dev` на хості працює одразу: `.env` дивиться на `localhost:8432`, `cross-env` у скриптах, CLI TypeORM викликається так, що працює й на Windows.
- Сутність `User` узгоджена з міграцією: `migration:generate` на свіжій базі не знаходить змін.
- Без токена — 401 (а не 400), бракує прав — 403 (а не 401); оновлений токен у заголовку `token` видно браузеру.
- Відповіді з помилками без стеку й без тексту SQL; битий JSON у тілі запиту — 400 у тому самому форматі.
- `npm test` і `npm run lint` працюють на хості; Node 22 у Docker і CI; скрипт `dev:debug` і конфігурації VS Code.

---

## Оригінальний README (англійською)

[![CI][build-badge]][build-url]
[![TypeScript][typescript-badge]][typescript-url]
[![prettier][prettier-badge]][prettier-url]
![Heisenberg](misc/heisenberg.png)

Boilerplate with focus on best practices and painless developer experience:

- Minimal setup that can be extended 🔧
- Spin it up with single command 🌀
- TypeScript first
- RESTful APIs
- JWT authentication with role based authorization

## Requirements

- [Node v16+](https://nodejs.org/)
- [Docker](https://www.docker.com/)

## Running

_Easily set up a local development environment with single command!_

- clone the repo
- `npm run docker:dev` 🚀

Visit [localhost:4000](http://localhost:4000/) or if using Postman grab [config](/postman).

### _What happened_ 💥

Containers created:

- Postgres database container seeded with 💊 Breaking Bad characters in `Users` table (default credentials `user=walter`, `password=white` in [.env file](./.env))
- Node (v16 Alpine) container with running boilerplate RESTful API service
- and one Node container instance to run tests locally or in CI

## Features:

- [Express](https://github.com/expressjs/express) framework
- [TypeScript v4](https://github.com/microsoft/TypeScript) codebase
- [TypeORM](https://typeorm.io/) using Data Mapper pattern
- [Docker](https://www.docker.com/) environment:
  - Easily start local development using [Docker Compose](https://docs.docker.com/compose/) with single command `npm run docker:dev`
  - Connect to different staging or production environments `npm run docker:[stage|prod]`
  - Ready for **microservices** development and deployment.  
    Once API changes are made, just build and push new docker image with your favourite CI/CD tool  
    `docker build -t <username>/api-boilerplate:latest .`  
    `docker push <username>/api-boilerplate:latest`
  - Run unit, integration (or setup with your frontend E2E) tests as `docker exec -ti be_boilerplate_test sh` and `npm run test`
- Contract first REST API design:
  - never break API again with HTTP responses and requests payloads using [type definitions](./src/types/express/index.d.ts)
  - Consistent schema error [response](./src/utils/response/custom-error/types.ts). Your frontend will always know how to handle errors thrown in `try...catch` statements 💪
- JWT authentication and role based authorization using custom middleware
- Set local, stage or production [environmental variables](./config) with [type definitions](./src/types/ProcessEnv.d.ts)
- Logging with [morgan](https://github.com/expressjs/morgan)
- Unit and integration tests with [Mocha](https://mochajs.org/) and [Chai](https://www.chaijs.com/)
- Linting with [ESLint](https://eslint.org/)
- [Prettier](https://prettier.io/) code formatter
- Git hooks with [Husky](https://github.com/typicode/husky) and [lint-staged](https://github.com/okonet/lint-staged)
- Automated npm & Docker dependency updates with [Renovate](https://github.com/renovatebot/renovate) (set to patch version only)
- Commit messages must meet [conventional commits](https://www.conventionalcommits.org/en/v1.0.0/) format.  
  After staging changes just run `npm run commit` and get instant feedback on your commit message formatting and be prompted for required fields by [Commitizen](https://github.com/commitizen/cz-cli)

## Other awesome boilerplates:

Each boilerplate comes with it's own flavor of libraries and setup, check out others:

- [Express and TypeORM with TypeScript](https://github.com/typeorm/typescript-express-example)
- [Node.js, Express.js & TypeScript Boilerplate for Web Apps](https://github.com/jverhoelen/node-express-typescript-boilerplate)
- [Express boilerplate for building RESTful APIs](https://github.com/danielfsousa/express-rest-es2017-boilerplate)
- [A delightful way to building a RESTful API with NodeJs & TypeScript by @w3tecch](https://github.com/w3tecch/express-typescript-boilerplate)

[build-badge]: https://github.com/mkosir/express-typescript-typeorm-boilerplate/actions/workflows/main.yml/badge.svg
[build-url]: https://github.com/mkosir/express-typescript-typeorm-boilerplate/actions/workflows/main.yml
[typescript-badge]: https://badges.frapsoft.com/typescript/code/typescript.svg?v=101
[typescript-url]: https://github.com/microsoft/TypeScript
[prettier-badge]: https://img.shields.io/badge/code_style-prettier-ff69b4.svg
[prettier-url]: https://github.com/prettier/prettier

## Contributing

All contributions are welcome!
