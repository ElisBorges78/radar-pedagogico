#!/bin/bash
echo "========================================"
echo "   INTRANET IEMA - Iniciando serviços"
echo "========================================"
echo ""

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Iniciar banco de dados local em segundo plano
echo "[1/2] Iniciando banco de dados local..."
"$SCRIPT_DIR/../pocketbase/pocketbase" serve --http="0.0.0.0:8090" &
PB_PID=$!
echo "Banco de dados iniciado (PID: $PB_PID)"
sleep 2

# Ir para a pasta do portal
cd "$SCRIPT_DIR"

# Verificar dependências
if [ ! -d "node_modules" ]; then
    echo "Instalando dependências pela primeira vez (necessita internet)..."
    npm install
fi

# Iniciar portal
echo "[2/2] Iniciando portal da intranet..."
echo ""
echo "Acesse no navegador: http://localhost:3000"
echo "Ou na rede local: http://$(hostname -I | awk '{print $1}'):3000"
echo ""
npm run preview

# Ao encerrar, mata o banco de dados também
kill $PB_PID 2>/dev/null
