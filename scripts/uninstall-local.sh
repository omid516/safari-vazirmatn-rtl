#!/bin/zsh
set -euo pipefail

INSTALL_PATH="${HOME}/Applications/SafariVazirmatnRTL.app"
EXTENSION_PATH="${INSTALL_PATH}/Contents/PlugIns/SafariVazirmatnRTL Extension.appex"

if [[ -d "${EXTENSION_PATH}" ]]; then
  /usr/bin/pluginkit -r "${EXTENSION_PATH}" || true
fi

if [[ -d "${INSTALL_PATH}" ]]; then
  TRASH_PATH="${HOME}/.Trash/SafariVazirmatnRTL.$(date +%Y%m%d-%H%M%S).app"
  mv "${INSTALL_PATH}" "${TRASH_PATH}"
  print "Moved the app to Trash: ${TRASH_PATH}"
else
  print "SafariVazirmatnRTL is not installed in ~/Applications."
fi

print "Quit and reopen Safari to refresh the Extensions list."
