'use strict';

/**
 * Strings produced by the main process (native dialog titles, scan reasons,
 * replay verdicts) cannot use the renderer dictionary. Keep the selected
 * interface language here, so `tr(ru, en)` returns the right one.
 */
let language = 'ru';

function setLanguage(next) {
  language = next === 'en' ? 'en' : 'ru';
}

function tr(ru, en) {
  return language === 'en' ? en : ru;
}

function getLanguage() {
  return language;
}

module.exports = { setLanguage, tr, getLanguage };
