#!/bin/bash
# Abre o USB Game Hub no Linux (Ubuntu/Debian). Coloque este arquivo ao lado do usb-game-hub.py.
cd "$(dirname "$(readlink -f "$0")")" || exit 1

if ! /usr/bin/python3 -c "import tkinter" 2>/dev/null; then
  echo "Falta a parte gráfica do Python. Instalando (vai pedir sua senha)..."
  sudo apt update && sudo apt install -y python3-tk || { echo "Não consegui instalar o python3-tk."; read -r -p "Enter para fechar"; exit 1; }
fi

/usr/bin/python3 usb-game-hub.py
status=$?
if [ $status -ne 0 ]; then
  echo
  echo "O app fechou com erro. Copie o texto acima e envie para quem está te ajudando."
  read -r -p "Enter para fechar"
fi
