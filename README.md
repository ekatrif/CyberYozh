# Тестовое задание — приложение для просмотра публикаций и комментариев

Тестовое приложение на Next.js (App Router), TypeScript и MUI (библиотека выбрана разработчиком). Публикации и комментарии загружаются из [JSONPlaceholder](https://jsonplaceholder.typicode.com/).

Исходное задание: [TASK.md](TASK.md).

## Требования

- Node.js 20.10.0 и npm (для локального запуска), либо Docker.
- Доступ к `jsonplaceholder.typicode.com` из сервера Next.js и браузера.

## Локальный запуск

```bash
npm ci
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000). Для проверки production-сборки выполните:

```bash
npm run build
```

Для production-запуска используйте Docker-команды ниже. Проверки проекта: `npm run typecheck` и `npm run lint`.

## Docker

```bash
docker build -t test-posts .
docker run --rm -p 3000:3000 test-posts
```

После запуска откройте [http://localhost:3000](http://localhost:3000). Если порт 3000 занят, укажите другой порт хоста, например `-p 3001:3000`, и откройте `http://localhost:3001`. Образу нужен доступ к JSONPlaceholder для серверной загрузки данных.

## Деплой на Vercel

Сайт опубликован на [test-posts-psi.vercel.app](https://test-posts-psi.vercel.app) в проекте `test-posts` на тарифе Vercel Hobby. Проект подключён к GitHub-репозиторию `ekatrif/CyberYozh`; production-ветка — `main`.

После коммита и `git push` в `main` Vercel автоматически собирает новую production-версию. Успешная сборка обновляет публичный адрес выше; при ошибке сборки прежняя версия остаётся доступной. Коммиты в другие ветки получают отдельные preview-адреса. Локальные изменения без `push` на сайте не появятся.

Для сборки выбраны пресет Next.js, корень репозитория `.` и команда установки `npm ci`. В Vercel установлена Node.js `22.x`: версия `20.x`, используемая для локального запуска и Docker, не была доступна в настройках проекта. Vercel собирает приложение из Git, а `Dockerfile` используется для отдельного контейнерного запуска. Дополнительные переменные окружения и секреты для демо не нужны: приложение обращается к публичному JSONPlaceholder. Статус новых сборок можно смотреть в [Deployments проекта](https://vercel.com/ekatrif/test-posts/deployments) после входа в аккаунт Vercel.

Тариф [Hobby](https://vercel.com/docs/plans/hobby) рассчитан на личное некоммерческое использование и имеет лимиты ресурсов. Доступность демо зависит от Vercel и JSONPlaceholder.

## Страницы

- `/` — первые 12 публикаций; **Показать ещё / Show More** добавляет по 12 следующих.
- `/post-1` — полный текст публикации с ID 1 и переход к комментариям.
- `/post-1-comments` — комментарии публикации с ID 1 и форма отправки.

В двух последних адресах замените `1` на нужный положительный ID. Неверный адрес и несуществующая публикация возвращают страницу 404.

Форма отправляет `POST /posts/{id}/comments` прямо из браузера. JSONPlaceholder имитирует запись: новый комментарий сразу появляется в списке, но после обновления страницы исчезает.

В шапке можно выбрать светлую, тёмную или системную тему и переключить интерфейс между русским и английским. Язык сохраняется в cookie, тема — в локальном хранилище браузера. URL страниц при переключении языка остаются прежними; текст публикаций и комментариев приходит из API без перевода.

## Демо и скриншоты

Публичное демо: [test-posts-psi.vercel.app](https://test-posts-psi.vercel.app). Откройте ленту, нажмите **Показать ещё**, перейдите в публикацию и к её комментариям, затем отправьте форму.

Эти предварительные кадры сняты с синтетическими данными тестового API, без личной информации. Нажмите на кадр, чтобы открыть его в полном размере.

**Главная страница — 1440 × 900**

[![Лента публикаций на широком экране](docs/screenshots/home-desktop.jpg)](docs/screenshots/home-desktop.jpg)

**Главная страница на телефоне — 390 × 844**

[![Лента публикаций на телефоне](docs/screenshots/home-mobile.jpg)](docs/screenshots/home-mobile.jpg)

[Выбор языка на телефоне](docs/screenshots/language-menu-mobile.jpg)

**Публикация — 1440 × 600**

[![Полный текст публикации и ссылка на комментарии](docs/screenshots/post-desktop.jpg)](docs/screenshots/post-desktop.jpg)

**Комментарии — 1440 × 1350**

[![Форма отправки и список комментариев](docs/screenshots/comments-desktop.jpg)](docs/screenshots/comments-desktop.jpg)

**Тёмная тема — главная страница**

[![Лента публикаций в тёмной теме](docs/screenshots/home-dark-desktop.jpg)](docs/screenshots/home-dark-desktop.jpg)

Другие кадры тёмной темы: [телефон](docs/screenshots/home-dark-mobile.jpg), [публикация](docs/screenshots/post-dark-desktop.jpg), [комментарии](docs/screenshots/comments-dark-desktop.jpg).

**Английский интерфейс — главная страница**

[![Английский интерфейс ленты публикаций](docs/screenshots/home-en-desktop.jpg)](docs/screenshots/home-en-desktop.jpg)

Другие кадры английского интерфейса: [телефон](docs/screenshots/home-en-mobile.jpg), [комментарии](docs/screenshots/comments-en-desktop.jpg).

Чтобы переснять кадры после установки зависимостей, установите Chromium и выполните команду ниже. Playwright сам запустит приложение и тестовый API на портах 4320 и 4319:

```bash
npx playwright install chromium
npm run screenshots
```
