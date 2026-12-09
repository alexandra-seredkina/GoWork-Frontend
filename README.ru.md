<div align="center">

[English](README.md) · **Русский**

<br />

<img src="docs/screenshots/hero-landing.png" alt="Главная страница мультиязычной платформы GoWork Frontend" width="100%" />

<h1>GoWork Frontend</h1>

<p>
  <strong>Мультиязычное mobile-first веб-приложение для международного найма на Next.js 16 и React 19.</strong><br />
  6 языков с поддержкой арабского RTL, авторизация через <code>HttpOnly</code>-куки без <code>localStorage</code>, fail-closed RBAC в middleware и строгий production CSP.
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&labelColor=14171B&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&labelColor=14171B&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5%20strict-3178C6?style=flat-square&labelColor=14171B&logo=typescript&logoColor=white" alt="TypeScript strict" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat-square&labelColor=14171B&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/next--intl-6%20Locales%20%2B%20RTL-8B5CF6?style=flat-square&labelColor=14171B" alt="next-intl (6 локалей + RTL)" />
  <img src="https://img.shields.io/badge/Tests-Vitest%20%2B%20Playwright-16A34A?style=flat-square&labelColor=14171B&logo=vitest&logoColor=white" alt="Vitest + Playwright" />
  <img src="https://img.shields.io/badge/npm%20audit-0%20vulns-16A34A?style=flat-square&labelColor=14171B" alt="0 уязвимостей npm audit" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-0EA5E9?style=flat-square&labelColor=14171B" alt="MIT License" /></a>
</p>

<p>
  <a href="#скриншоты">Скриншоты</a> ·
  <a href="#возможности-и-ux">Возможности</a> ·
  <a href="#безопасность-клиентской-части">Безопасность</a> ·
  <a href="#архитектура">Архитектура</a> ·
  <a href="#быстрый-старт">Быстрый старт</a> ·
  <a href="#качество-кода-и-тестирование">Тесты</a> ·
  <a href="https://github.com/alexandra-seredkina/GoWork-Backend">Backend-репозиторий ↗</a>
</p>

</div>

---

## О проекте

**GoWork Frontend** — мультиязычный веб-клиент международной платформы поиска работы и найма GoWork. Кандидаты просматривают SSR-каталог вакансий на 6 языках, создают и клонируют структурированные резюме и отслеживают отклики; работодатели публикуют вакансии, ищут открытые резюме и ведут воронку найма.

Платформа разделена на **два полностью независимых репозитория**:

| Репозиторий | Стек | Зона ответственности |
| :--- | :--- | :--- |
| **[GoWork-Frontend](https://github.com/alexandra-seredkina/GoWork-Frontend)** *(текущий)* | Next.js 16, React 19, Tailwind CSS 4, `next-intl`, TanStack Query | Мультиязычный UI (6 локалей + RTL), SSR-каталог, edge middleware RBAC, адаптивная вёрстка, E2E и юнит-тесты |
| **[GoWork-Backend](https://github.com/alexandra-seredkina/GoWork-Backend)** | NestJS 11, Prisma 7, PostgreSQL 16, Passport, Swagger | REST API, аутентификация и OAuth 2.0, RBAC/IDOR-контроль, проверка загрузок, очередь переводов, мультивалютность |

---

## Скриншоты

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/vacancies-catalog.png" alt="Публичный каталог вакансий с поиском и фильтрами" width="100%" /><br />
      <sub><b>Каталог вакансий</b> — SSR-витрина с живым поиском, фильтрами и пагинацией</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/vacancy-detail.png" alt="Страница вакансии с требованиями и формой отклика" width="100%" /><br />
      <sub><b>Карточка вакансии</b> — структурированные условия, навыки и отклик в один клик</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/employer-applications.png" alt="Воронка откликов работодателя с управлением статусами" width="100%" /><br />
      <sub><b>Воронка откликов работодателя</b> — просмотр кандидатов, резюме и смена статусов</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/resume-view.png" alt="Просмотр резюме кандидата с опытом работы и навыками" width="100%" /><br />
      <sub><b>Просмотр резюме</b> — локализованный опыт, образование, уровни навыков и статус видимости</sub>
    </td>
  </tr>
</table>

<div align="center">
  <img src="docs/screenshots/mobile-vacancies.png" alt="Мобильная версия каталога вакансий на ширине 375px" width="320" /><br />
  <sub><b>Адаптивная вёрстка (375px)</b> — доступное мобильное меню и проверенное отсутствие горизонтального переполнения</sub>
</div>

---

## Возможности и UX

- **Локализация на 6 языков + арабский RTL**: Полная поддержка `next-intl` для английского (`en`), русского (`ru`), азербайджанского (`az`), украинского (`uk`), арабского (`ar`, `dir="rtl"`) и турецкого (`tr`) — **495 ключей на локаль** со 100% паритетом, проверяемым в Vitest.
- **Mobile-first адаптивность**: Доступное выдвижное меню навигации и подтверждённое отсутствие горизонтального скролла (`scrollWidth === 375`) при разрешении `375×812` на всех публичных и закрытых маршрутах.
- **Поиск и фильтрация вакансий**: Публичный SSR-каталог с поиском, выбором локации, типом занятости, графиком, опытом, диапазоном зарплат, SEO-метаданными и генерацией `sitemap.xml`.
- **Конструктор и клонирование резюме**: Редактор опыта работы, образования, языков и непрерывного поиска навыков (`SkillsSelector`), клонирование резюме в один клик и управление приватностью.
- **Воронка найма для работодателя**: Создание, редактирование и смена статусов вакансий, поиск резюме кандидатов (`/candidates`) и обработка откликов (`SENT`, `VIEWED`, `INVITED`, `ACCEPTED`, `REJECTED`).
- **Доступный UX**: Единая система уведомлений (`ToastProvider`), модальные окна подтверждения (`ConfirmModal`, `DeleteVacancyModal`), OAuth-callback в `<Suspense>` и санитизированные error boundaries (`profile/error.tsx`).

---

## Безопасность клиентской части

Все клиентские границы доверия — сессионные куки, внешние ссылки, пути к медиафайлам, SSR-параметры и HTTP-заголовки — защищены и покрыты юнит-тестами Vitest и E2E-тестами Playwright.

| Механизм защиты | Статус | Реализация |
| :--- | :---: | :--- |
| **Сессии без `localStorage`** | ✅ | JWT никогда не сохраняется в `localStorage`, `sessionStorage` или доступной JS `document.cookie`. Все запросы идут с `credentials: 'include'` по `HttpOnly`-куке; `/auth/callback` гидратируется строго через `GET /auth/me` без чтения токенов из URL. |
| **Строгая валидация URL и медиа** | ✅ | `src/lib/url-safety.ts` разрешает только схемы `http:` и `https:` (`safeExternalUrl`, `isValidHttpUrl`), блокируя `javascript:`, `data:` и `vbscript:` XSS-векторы. `resolveMediaUrl()` и `toRelativeMediaPath()` отклоняют `..` и `\` (защита от path traversal). Внешние ссылки имеют `rel="noopener noreferrer"`. |
| **Fail-closed Edge RBAC (`middleware.ts`)** | ✅ | Проверяет `HttpOnly` JWT через `jose` (`jwtVerify`). При отсутствии `JWT_SECRET` срабатывает fail-closed (никаких fallback-секретов), отклоняются поддельные/просроченные токены, а маршруты `/profile*`, `/applications`, `/resumes/*`, `/candidates`, `/my-vacancies`, `/vacancies/create`, `/vacancies/*/edit` и `/vacancies/*/applications` закрыты ролевыми проверками при открытых `/vacancies` и `/vacancies/[id]`. |
| **Безопасный SSR и кодирование параметров** | ✅ | `src/lib/server-api.ts` валидирует UUID через `isValidUuid()`, экранирует динамические параметры через `encodeURIComponent`, а `profile/error.tsx` не раскрывает сырые `error.message` пользователю. |
| **Жёсткий Production CSP и HTTP-заголовки** | ✅ | `next.config.ts` отключает `X-Powered-By` (`poweredByHeader: false`) и выставляет `Content-Security-Policy` (`script-src 'self' 'unsafe-inline'` в production; `'unsafe-eval'` разрешён только в dev; `frame-ancestors 'none'`; `object-src 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` и `Permissions-Policy`. |
| **Чистый аудит зависимостей** | ✅ | `npm audit --omit=dev` показывает **0 уязвимостей** на Next.js `16.5.1` и `next-intl` `4.17.1`. |
| **Развитие CSP (Nonce)** | ⚠️ | В production `script-src` пока использует `'unsafe-inline'` для скриптов гидратации App Router; переход на per-request криптографические nonce в middleware — рекомендованный следующий шаг для strict-dynamic окружений. |

---

## Архитектура

```mermaid
flowchart TB
    Browser["Браузер (6 локалей · LTR и арабский RTL)"] --> MW["Edge Middleware (middleware.ts)<br/>Маршрутизация next-intl + Fail-Closed RBAC (jose)"]
    MW --> AppRouter["Next.js 16 App Router (app/[locale]/*)<br/>SSR-страницы + интерактивные компоненты"]
    AppRouter --> Providers["Провайдеры<br/>AuthProvider · TanStack Query · ToastProvider"]
    AppRouter --> ServerAPI["SSR-клиент (src/lib/server-api.ts)<br/>UUID-валидация + URL-экранирование"]
    Providers --> ClientAPI["API-клиент (src/lib/*-api.ts)<br/>credentials: 'include' + url-safety.ts"]
    ServerAPI --> Backend["GoWork-Backend REST API"]
    ClientAPI --> Backend
```

### Структура репозитория

```text
frontend/
├── .github/workflows/ci.yml   # GitHub Actions: tsc, ESLint, Vitest, production-сборка Next.js
├── app/
│   ├── [locale]/              # Локализованные страницы App Router (vacancies, resumes, profile, applications, auth)
│   ├── robots.ts              # Динамический robots.txt
│   └── sitemap.ts             # Мультиязычный генератор sitemap.xml
├── components/
│   ├── profile/               # Профили кандидата, работодателя и администратора, LocationPickerModal
│   ├── resume/                # ResumeForm, ResumeView, блоки опыта/образования, SkillsSelector
│   ├── vacancy/               # VacancyCatalog, VacancyView, VacancyForm, ApplicationForm, ApplicationsList
│   └── Header.tsx / Hero.tsx  # Адаптивное мобильное меню и секции лендинга
├── e2e/
│   └── auth-and-flows.spec.ts # Playwright E2E: заголовки, 375px overflow, полный цикл найма и регрессии безопасности
├── i18n/                      # Поддерживаемые локали (en, ru, az, uk, ar, tr) и маршрутизация next-intl
├── messages/                  # 6 словарей JSON (по 495 ключей, 100% паритет)
├── src/
│   ├── hooks/                 # useAuth, useDeleteVacancy, useToastStatus
│   ├── lib/                   # Типизированные API-клиенты, server-api.ts, url-safety.ts
│   ├── providers/             # AuthProvider, QueryProvider, ToastProvider
│   └── __tests__/             # 6 наборов Vitest (24 юнит-, компонент-, i18n- и security-теста)
├── middleware.ts              # Fail-closed проверка JWT (jose) + RBAC + next-intl middleware
└── next.config.ts             # Production CSP, заголовки безопасности и allowlist медиа-источников
```

### Технологический стек

| Слой | Технологии |
| :--- | :--- |
| **Фреймворк и UI** | Next.js 16.5 (App Router), React 19, TypeScript 5 (`strict: true`), Tailwind CSS 4, `lucide-react` |
| **Состояние и данные** | TanStack Query v5 (`@tanstack/react-query`), типизированный Fetch-клиент (`credentials: 'include'`) |
| **Интернационализация** | `next-intl` 4.17 (6 локалей: `en`, `ru`, `az`, `uk`, `ar` RTL, `tr`) |
| **Проверка сессии** | `jose` (`jwtVerify` в Edge Middleware) |
| **Тестирование и качество** | Vitest 5, Testing Library, Playwright 1.65, ESLint 9 (`eslint-config-next`) |

---

## Быстрый старт

### Требования

- **Node.js 22+** (в CI используется Node 24) и **npm**
- Запущенный экземпляр **[GoWork-Backend](https://github.com/alexandra-seredkina/GoWork-Backend)** (по умолчанию `http://localhost:3001`)

### 1. Клонирование и настройка окружения

```bash
git clone https://github.com/alexandra-seredkina/GoWork-Frontend.git
cd GoWork-Frontend
cp .env.example .env
```

Укажите в `.env` тот же `JWT_SECRET` (минимум 32 символа), что и на бэкенде, чтобы `middleware.ts` мог локально проверять `HttpOnly`-куки сессии. Все переменные описаны в [`.env.example`](.env.example) (`JWT_SECRET`, `JWT_EXPIRES_IN`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`).

### 2. Установка зависимостей и запуск

```bash
npm ci
npm run dev
```

Откройте **`http://localhost:3000/ru`** (или `/en`, `/az`, `/uk`, `/ar`, `/tr`).

### 3. Production-сборка и запуск

```bash
npm run build
npm run start
```

---

## Качество кода и тестирование

CI-пайплайн в [`.github/workflows/ci.yml`](.github/workflows/ci.yml) на каждый push и pull request запускает проверку типов, линтер, тесты и production-сборку.

```bash
npm run typecheck    # Строгая проверка типов TypeScript — 0 ошибок
npm run lint         # ESLint 9 + eslint-config-next — 0 ошибок, 0 предупреждений
npm test             # Vitest — 6 наборов, 24 теста (включая паритет 6 локалей / 495 ключей и URL-безопасность)
npm run build        # Production-сборка Next.js 16.5 — 0 ошибок
npm run test:e2e     # E2E-тесты Playwright (требуются запущенные backend и frontend)
```

### Подтверждённые метрики

| Проверка | Результат |
| :--- | :--- |
| TypeScript (`tsc --noEmit`) | **0 ошибок** |
| ESLint | **0 ошибок, 0 предупреждений** |
| Юнит- и компонент-тесты Vitest (`npm test`) | **6/6 наборов, 24/24 пройдено** (`url-safety`, `api`, `experience-utils`, `i18n-parity` по 6 локалям / 495 ключам, `VacancyCard`, `ApplicationsList`) |
| E2E-тесты Playwright (`npm run test:e2e`) | **2/2 пройдено** (CSP/заголовки безопасности, мобильное меню 375px без overflow, сквозной сценарий работодатель + кандидат, блокировка `javascript:` XSS, RBAC-редирект, отсутствие JWT в `localStorage`) |
| Production-сборка (`npm run build`) | **PASS (0 ошибок, 83/83 статических страниц)** |
| Production-зависимости (`npm audit --omit=dev`) | **0 уязвимостей** |

---

## Безопасность и лицензия

- **Сообщение об уязвимостях**: Пожалуйста, **не** создавайте публичные issues для отчётов о безопасности — используйте [GitHub Private Vulnerability Reporting](https://github.com/alexandra-seredkina/GoWork-Frontend/security/advisories/new).
- **Лицензия**: Распространяется под лицензией [MIT](LICENSE) © 2026 Александра Середкина.
