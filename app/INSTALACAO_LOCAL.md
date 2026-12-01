# Intranet IEMA — Guia de Instalação Local (Máquina Física)

Este guia explica como rodar a Intranet IEMA em um computador ou servidor da escola,
sem depender de internet para funcionar após a instalação.

---

## O que você vai precisar instalar antes

| Programa | Onde baixar | Versão mínima |
|----------|-------------|---------------|
| Node.js  | https://nodejs.org (versão LTS) | 18 ou superior |
| PocketBase | https://pocketbase.io/docs | 0.22 ou superior |

---

## Estrutura dos arquivos

Após extrair o arquivo compactado, você terá:

```
intranet-iema/
  app/                  ← código do portal
  pocketbase/           ← banco de dados local (coloque o executável aqui)
  iniciar-windows.bat   ← clique duas vezes para iniciar no Windows
  iniciar-linux.sh      ← execute no terminal para iniciar no Linux
```

---

## Instalação passo a passo

### 1. Instalar o Node.js

**Windows:**
1. Acesse https://nodejs.org e baixe a versão LTS.
2. Execute o instalador (marque "Add to PATH").
3. Reinicie o computador.

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

---

### 2. Baixar o PocketBase

1. Acesse https://pocketbase.io/docs e baixe para o seu sistema.
2. Extraia e coloque o arquivo executável dentro da pasta `pocketbase/`.

---

### 3. Instalar as dependências do portal

Abra o terminal dentro da pasta `app/` e execute:

```bash
npm install
```

> Isso precisa de internet uma única vez. Após isso, o portal funciona offline.

---

### 4. Configurar o banco de dados local

Copie o arquivo `.env.example` e renomeie para `.env.local`:

```
VITE_PB_URL=http://localhost:8090
```

---

### 5. Iniciar o portal

**Windows — clique duas vezes em:** `iniciar-windows.bat`

**Linux — execute no terminal:**
```bash
chmod +x iniciar-linux.sh
./iniciar-linux.sh
```

Aguarde alguns segundos e acesse no navegador:
**http://localhost:3000**

Para que outros computadores da escola acessem, use o IP da máquina servidora:
**http://192.168.x.x:3000**

---

### 6. Configurar o banco de dados (primeira vez)

1. Acesse http://localhost:8090/_/
2. Crie o usuário administrador do banco.
3. Crie as coleções conforme a tabela abaixo.

**Coleção: `lancamentos`** (tipo: Base)

| Campo | Tipo |
|-------|------|
| tipo | texto |
| turma | texto |
| disciplina | texto |
| professor | texto |
| periodo | número |
| aluno | texto |
| valor | número |
| faltas | número |
| assunto | texto |
| obs | texto |
| status | texto |

**Coleção: `usuarios`** (tipo: Auth)

| Campo | Tipo |
|-------|------|
| nome | texto |
| cargo | texto |
| turmas | texto |
| aprovado | booleano |

---

## Acesso inicial

| Campo | Valor |
|-------|-------|
| Usuário gestor | admin@iemapleno.cururupu |
| Senha | Cururupu@2026 |

> Troque a senha no primeiro acesso.

---

## Iniciar automaticamente ao ligar o computador

**Windows:** Coloque um atalho do `iniciar-windows.bat` na pasta de inicialização:
`C:\Users\SeuUsuario\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup`

**Linux (como serviço permanente):**
```bash
sudo nano /etc/systemd/system/intranet-iema.service
```

Conteúdo:
```ini
[Unit]
Description=Intranet IEMA
After=network.target

[Service]
WorkingDirectory=/opt/intranet-iema/app
ExecStart=/usr/bin/npm run preview
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable intranet-iema
sudo systemctl start intranet-iema
```

---

## Suporte

Em caso de dúvidas, entre em contato com o técnico de TI da unidade.
