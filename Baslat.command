#!/bin/bash
# Çift tıklayınca oyunu başlatır. İlk seferde gerekli paketi kurar.
cd "$(dirname "$0")"
if ! command -v npm >/dev/null 2>&1; then
  echo "Node.js bulunamadı. nodejs.org adresinden kurup tekrar deneyin."
  read -n 1 -s -r -p "Kapatmak için bir tuşa basın..."
  exit 1
fi
if [ ! -d node_modules ]; then
  echo "İlk kurulum yapılıyor, birkaç dakika sürebilir..."
  npm install || { echo "Kurulum başarısız oldu."; read -n 1 -s -r -p "Kapatmak için bir tuşa basın..."; exit 1; }
fi
npm start
