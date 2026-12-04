import type { ApiErrorCode } from './jsonplaceholder';

export type Locale = 'ru' | 'en';

export function parseLocale(value: unknown): Locale | null {
  return value === 'ru' || value === 'en' ? value : null;
}

export function parsePreferredLocale(header: string | null): Locale | null {
  if (!header) return null;

  let preferred: Locale | null = null;
  let highestQuality = 0;

  for (const entry of header.split(',')) {
    const [language, ...parameters] = entry.trim().split(';');
    const locale = parseLocale(language.trim().toLowerCase().split('-')[0]);
    if (!locale) continue;

    const qualityParameter = parameters.map((parameter) => parameter.trim().toLowerCase())
      .find((parameter) => parameter.startsWith('q='));
    const quality = qualityParameter === undefined ? 1 : Number(qualityParameter.slice(2));
    if (!Number.isFinite(quality) || quality <= 0 || quality > 1) continue;

    if (quality > highestQuality) {
      preferred = locale;
      highestQuality = quality;
    }
  }

  return preferred;
}

const ru = {
  metadataTitle: 'Публикации',
  metadataDescription: 'Публикации и обсуждения',
  brandHome: 'Публикации — главная',
  brandTitle: 'Лента публикаций',
  theme: 'Тема',
  themeSystem: 'Системная',
  themeLight: 'Светлая',
  themeDark: 'Тёмная',
  language: 'Язык',
  homeEyebrow: 'Тестовое задание (Next.js)',
  homeTitle: 'Лента публикаций',
  homeDescription: 'Выберите запись, чтобы прочитать её целиком и присоединиться к обсуждению.',
  loadingPosts: 'Загрузка публикаций…',
  postsError: 'Не удалось загрузить публикации.',
  postsEmpty: 'Публикаций пока нет.',
  morePostsError: 'Не удалось загрузить следующие публикации.',
  apiNetworkReason: 'Проверьте подключение к сети и повторите попытку.',
  apiHttpReason: 'Сервис вернул ошибку. Повторите попытку.',
  apiInvalidResponseReason: 'Сервис вернул некорректные данные. Повторите попытку.',
  apiTimeoutReason: 'Время ожидания истекло. Повторите попытку.',
  loading: 'Загрузка…',
  retry: 'Повторить',
  showMore: 'Показать ещё',
  allPostsShown: 'Все публикации показаны.',
  loadingMorePosts: 'Загружаются следующие публикации',
  postNumber: 'Публикация № {id}',
  post: 'Публикация',
  postFallbackTitle: 'Публикация {id}',
  postError: 'Не удалось загрузить публикацию.',
  comments: 'Комментарии',
  loadingComments: 'Загрузка комментариев…',
  commentsError: 'Не удалось загрузить комментарии.',
  viewComments: 'Смотреть комментарии',
  backToPost: 'К публикации',
  backToPosts: 'К списку публикаций',
  retryLoading: 'Повторить загрузку',
  commentFormTitle: 'Оставить комментарий',
  commentFormDescription: 'Поделитесь мнением о публикации.',
  name: 'Имя',
  email: 'Электронная почта',
  comment: 'Комментарий',
  submitting: 'Отправка…',
  submitComment: 'Отправить комментарий',
  commentSubmitting: 'Комментарий отправляется',
  commentValidationError: 'Проверьте поля формы.',
  nameRequired: 'Укажите имя.',
  emailRequired: 'Укажите электронную почту.',
  emailInvalid: 'Введите корректный адрес электронной почты.',
  commentRequired: 'Напишите комментарий.',
  commentSuccess: 'Комментарий добавлен.',
  commentSubmitError: 'Не удалось отправить комментарий.',
  commentsEmpty: 'Пока нет комментариев.',
  notFoundEyebrow: 'Ошибка 404',
  notFoundTitle: 'Страница не найдена',
  notFoundDescription: 'Проверьте адрес публикации и попробуйте ещё раз.',
  unexpectedErrorEyebrow: 'Ошибка',
  unexpectedErrorTitle: 'Что-то пошло не так',
  unexpectedErrorDescription: 'Не удалось открыть страницу. Попробуйте ещё раз.',
};

const en: Record<keyof typeof ru, string> = {
  metadataTitle: 'Posts',
  metadataDescription: 'Posts and discussions',
  brandHome: 'Posts — home',
  brandTitle: 'Post feed',
  theme: 'Theme',
  themeSystem: 'System',
  themeLight: 'Light',
  themeDark: 'Dark',
  language: 'Language',
  homeEyebrow: 'Next.js test assignment',
  homeTitle: 'Post feed',
  homeDescription: 'Choose a post to read it in full and join the discussion.',
  loadingPosts: 'Loading posts…',
  postsError: 'Could not load posts.',
  postsEmpty: 'There are no posts yet.',
  morePostsError: 'Could not load more posts.',
  apiNetworkReason: 'Check your connection and try again.',
  apiHttpReason: 'The service returned an error. Please try again.',
  apiInvalidResponseReason: 'The service returned invalid data. Please try again.',
  apiTimeoutReason: 'The request timed out. Please try again.',
  loading: 'Loading…',
  retry: 'Retry',
  showMore: 'Show More',
  allPostsShown: 'All posts are shown.',
  loadingMorePosts: 'Loading more posts',
  postNumber: 'Post #{id}',
  post: 'Post',
  postFallbackTitle: 'Post {id}',
  postError: 'Could not load the post.',
  comments: 'Comments',
  loadingComments: 'Loading comments…',
  commentsError: 'Could not load comments.',
  viewComments: 'View comments',
  backToPost: 'Back to post',
  backToPosts: 'Back to posts',
  retryLoading: 'Retry loading',
  commentFormTitle: 'Leave a comment',
  commentFormDescription: 'Share your thoughts about this post.',
  name: 'Name',
  email: 'Email',
  comment: 'Comment',
  submitting: 'Sending…',
  submitComment: 'Send comment',
  commentSubmitting: 'Sending comment',
  commentValidationError: 'Check the form fields.',
  nameRequired: 'Enter your name.',
  emailRequired: 'Enter your email address.',
  emailInvalid: 'Enter a valid email address.',
  commentRequired: 'Write a comment.',
  commentSuccess: 'Comment added.',
  commentSubmitError: 'Could not send your comment.',
  commentsEmpty: 'There are no comments yet.',
  notFoundEyebrow: 'Error 404',
  notFoundTitle: 'Page not found',
  notFoundDescription: 'Check the post address and try again.',
  unexpectedErrorEyebrow: 'Error',
  unexpectedErrorTitle: 'Something went wrong',
  unexpectedErrorDescription: 'The page could not be opened. Please try again.',
};

export function getMessages(locale: Locale): typeof en {
  return locale === 'en' ? en : ru;
}

export function formatApiErrorMessage(base: string, code: ApiErrorCode, locale: Locale): string {
  const messages = getMessages(locale);
  const reason = {
    network: messages.apiNetworkReason,
    http: messages.apiHttpReason,
    'invalid-response': messages.apiInvalidResponseReason,
    timeout: messages.apiTimeoutReason,
  }[code];
  return `${base} ${reason}`;
}

export function formatMessage(template: string, id: number): string {
  return template.replace('{id}', String(id));
}
