# OLX iPhone Monitor

Coletor horário de anúncios de iPhone da OLX via GeckoAPI, com persistência em PostgreSQL/Supabase.

## Configuração

1. Instale Node.js 20 ou superior.
2. Instale as dependências:

```powershell
npm install
```

3. Crie o arquivo local de configuração:

```powershell
Copy-Item .env.example .env
```

4. Preencha `.env`:

```text
GECKO_API_TOKEN=seu_token
DATABASE_URL=postgresql://olx_app:SENHA@db.PROJECT_REF.supabase.co:5432/postgres?sslmode=require
```

O arquivo `.env` é ignorado pelo Git e nunca deve ser enviado ao GitHub. Se a senha possuir caracteres especiais, faça URL encoding antes de inseri-la na connection string.

## Testar somente o banco

O teste abaixo não consome créditos da GeckoAPI:

```powershell
npm run test-db
```

## Executar uma coleta

```powershell
npm run run-once
```

## Agendamento no Windows

```powershell
powershell.exe -ExecutionPolicy Bypass -File .\scripts\install-hourly-task.ps1
```

Os logs ficam em `logs/collector.log`. Logs, arquivos temporários, `.env` e resultados locais não são versionados.

## Banco de dados

Execute `sql/001_schema.sql` no SQL Editor do Supabase. Depois crie o usuário `olx_app` diretamente no SQL Editor, definindo a senha manualmente, e execute `sql/002_app-grants.sql` para conceder somente as permissões necessárias.

Não execute o antigo script de grants de um PostgreSQL local: o projeto usa o schema `iphone_poc` e o usuário restrito `olx_app`.

## Segurança

- Nunca coloque tokens ou senhas no código.
- Nunca faça commit do arquivo `.env`.
- Não use a senha administrativa do banco na aplicação em produção.
- Não registre tokens ou connection strings nos logs.
