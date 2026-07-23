#!/bin/zsh
set -euo pipefail

SCRIPT_DIR="${0:A:h}"
PROJECT_ROOT="${SCRIPT_DIR:h}"
PROJECT_PATH="${PROJECT_ROOT}/SafariVazirmatnRTL/SafariVazirmatnRTL/SafariVazirmatnRTL.xcodeproj"
DERIVED_PATH="${PROJECT_ROOT}/build/DerivedData"
PRODUCT_PATH="${DERIVED_PATH}/Build/Products/Release/SafariVazirmatnRTL.app"
INSTALL_ROOT="${HOME}/Applications"
INSTALL_PATH="${INSTALL_ROOT}/SafariVazirmatnRTL.app"
EXTENSION_PATH="${INSTALL_PATH}/Contents/PlugIns/SafariVazirmatnRTL Extension.appex"
STAGING_ROOT="$(mktemp -d /private/tmp/safari-vazirmatn-rtl-install.XXXXXX)"
STAGED_APP="${STAGING_ROOT}/SafariVazirmatnRTL.app"
trap 'rm -rf "${STAGING_ROOT}"' EXIT

if [[ "$(uname -s)" != "Darwin" ]]; then
  print -u2 "This installer only supports macOS."
  exit 1
fi

if ! command -v xcodebuild >/dev/null 2>&1; then
  print -u2 "Xcode is required. Install Xcode and select it with xcode-select."
  exit 1
fi

print "Building SafariVazirmatnRTL for macOS…"
xcodebuild \
  -project "${PROJECT_PATH}" \
  -scheme SafariVazirmatnRTL \
  -configuration Release \
  -destination "platform=macOS" \
  -derivedDataPath "${DERIVED_PATH}" \
  CODE_SIGNING_ALLOWED=NO \
  build

if [[ ! -d "${PRODUCT_PATH}" ]]; then
  print -u2 "Build succeeded but the app product was not found: ${PRODUCT_PATH}"
  exit 1
fi

print "Preparing a clean staging copy outside file-provider folders…"
/usr/bin/ditto --noextattr --noacl "${PRODUCT_PATH}" "${STAGED_APP}"
/usr/bin/xattr -cr "${STAGED_APP}"

STAGED_EXTENSION_PATH="${STAGED_APP}/Contents/PlugIns/SafariVazirmatnRTL Extension.appex"
if [[ ! -d "${STAGED_EXTENSION_PATH}" ]]; then
  print -u2 "Built app does not contain its Safari extension: ${STAGED_EXTENSION_PATH}"
  exit 1
fi

print "Applying local ad-hoc signatures…"
/usr/bin/codesign --force --sign - --options runtime --timestamp=none "${STAGED_EXTENSION_PATH}"
/usr/bin/codesign --force --sign - --options runtime --timestamp=none "${STAGED_APP}"
/usr/bin/codesign --verify --deep --strict --verbose=2 "${STAGED_APP}"

mkdir -p "${INSTALL_ROOT}"

if [[ -e "${INSTALL_PATH}" ]]; then
  BACKUP_PATH="${INSTALL_ROOT}/SafariVazirmatnRTL.backup.$(date +%Y%m%d-%H%M%S).app"
  print "Preserving existing app as: ${BACKUP_PATH}"
  mv "${INSTALL_PATH}" "${BACKUP_PATH}"
fi

print "Installing to: ${INSTALL_PATH}"
/usr/bin/ditto --noextattr --noacl "${STAGED_APP}" "${INSTALL_PATH}"

print "Verifying the app signature…"
/usr/bin/codesign --verify --deep --strict --verbose=2 "${INSTALL_PATH}"

if [[ ! -d "${EXTENSION_PATH}" ]]; then
  print -u2 "Embedded Safari extension is missing: ${EXTENSION_PATH}"
  exit 1
fi

print "Registering the embedded extension…"
/usr/bin/pluginkit -a "${EXTENSION_PATH}"

PLUGIN_STATE="$(/usr/bin/pluginkit -m -v -i com.omidsalehi.SafariVazirmatnRTL.Extension 2>&1 || true)"

print ""
print "Installed successfully."
if [[ "${PLUGIN_STATE}" != *"${INSTALL_PATH}"* ]]; then
  print ""
  print "WARNING: Safari did not accept the local extension registration yet."
  print "Keep Safari open, enable “Allow unsigned extensions” in"
  print "Safari > Settings > Developer, and run this installer once more"
  print "without quitting Safari."
fi
print ""
print "1. Keep Safari running; do not quit it."
print "2. Confirm “Allow unsigned extensions” in Safari > Settings > Developer."
print "3. Open (or reopen) Settings > Extensions and enable Vazirmatn RTL."
print "4. Grant access to the websites where it should run."
print ""
print "Note: Safari resets “Allow unsigned extensions” whenever Safari quits."
print "After a future Safari restart, enable that option again."
print ""
print "Opening the containing app…"
/usr/bin/open "${INSTALL_PATH}"
