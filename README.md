# 🐾 PetID Mobile

Aplicativo móvel para gerenciamento de identidade digital de pets, desenvolvido com React Native e Expo.

## 📋 Funcionalidades

- ✅ Cadastro e login de usuários
- ✅ Cadastro de pets (cães, gatos, pássaros e outros)
- ✅ Geração de QR Code único para cada pet
- ✅ Carteirinha digital do pet
- ✅ Compartilhamento de informações
- ✅ Edição e exclusão de pets

## 🛠️ Tecnologias

- **React Native** - Framework mobile
- **Expo SDK 52** - Plataforma de desenvolvimento
- **TypeScript** - Tipagem estática
- **Supabase** - Backend (autenticação e banco de dados)
- **React Navigation** - Navegação entre telas

## 📁 Estrutura do Projeto

```
mobile/
├── App.tsx                    # Componente raiz
├── app.json                   # Configurações do Expo
├── package.json               # Dependências
├── tsconfig.json              # Configurações TypeScript
├── eas.json                   # Configurações de build EAS
├── assets/                    # Ícones e imagens
│   ├── icon.png               # Ícone do app (1024x1024)
│   ├── adaptive-icon.png      # Ícone Android adaptativo
│   ├── splash.png             # Tela de splash
│   └── favicon.png            # Favicon web
└── src/
    ├── contexts/
    │   └── AuthContext.tsx    # Contexto de autenticação
    ├── lib/
    │   └── supabase.ts        # Cliente Supabase
    ├── navigation/
    │   └── index.tsx          # Configuração de rotas
    ├── screens/
    │   ├── Auth/
    │   │   ├── LoginScreen.tsx
    │   │   └── RegisterScreen.tsx
    │   ├── Dashboard/
    │   │   ├── DashboardScreen.tsx
    │   │   ├── NewPetScreen.tsx
    │   │   ├── PetCardScreen.tsx
    │   │   └── EditPetScreen.tsx
    │   └── Profile/
    │       └── ProfileScreen.tsx
    └── types/
        └── database.types.ts   # Tipos TypeScript
```

## 🚀 Início Rápido

### Pré-requisitos

- **Node.js 18+** - [Baixar](https://nodejs.org/)
- **Celular com Expo Go** - [Android](https://play.google.com/store/apps/details?id=host.exp.exponent) | [iOS](https://apps.apple.com/app/expo-go/id982107779)
- **Conta no Supabase** - [Criar conta](https://supabase.com/)

### 1. Clonar e Instalar

```bash
cd mobile
npm install
```

### 2. Configurar Supabase

1. Crie um projeto no [Supabase](https://app.supabase.com/)
2. Copie o arquivo `.env.example` para `.env`:
   ```bash
   copy .env.example .env
   ```
3. Edite `.env` com suas credenciais:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anon_aqui
   ```

### 3. Criar Tabela no Supabase

Execute este SQL no **SQL Editor** do Supabase:

```sql
-- Criar tabela de pets
CREATE TABLE IF NOT EXISTS pets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name VARCHAR(255) NOT NULL,
  species VARCHAR(50) NOT NULL CHECK (species IN ('dog', 'cat', 'bird', 'other')),
  breed VARCHAR(255),
  birth_date DATE,
  photo_url TEXT,
  qr_code VARCHAR(255) NOT NULL UNIQUE,
  owner_name VARCHAR(255) NOT NULL,
  owner_phone VARCHAR(50) NOT NULL,
  owner_email VARCHAR(255),
  address TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE pets ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança
CREATE POLICY "Usuários podem ver seus próprios pets"
  ON pets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar pets"
  ON pets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem editar seus próprios pets"
  ON pets FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar seus próprios pets"
  ON pets FOR DELETE
  USING (auth.uid() = user_id);
```

### 4. Executar o App

```bash
npm start
```

Escaneie o **QR Code** com o app **Expo Go** no seu celular.

---

## 📱 Como Testar no Celular

### Opção 1: Expo Go (Recomendado)

1. Instale o **Expo Go** no seu celular:
   - [Android - Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - [iOS - App Store](https://apps.apple.com/app/expo-go/id982107779)

2. Execute no terminal:
   ```bash
   npm start
   ```

3. Escaneie o QR Code que aparece:
   - **Android**: Use o app Expo Go para escanear
   - **iOS**: Use a câmera do iPhone

### Opção 2: Navegador Web

```bash
npm run web
```

O app abrirá no navegador em `http://localhost:8081`

---

## 🏗️ Publicar nas Lojas (Android e iOS)

### Passo 1: Criar conta no Expo

```bash
npx expo login
```

Se não tiver conta, crie em: https://expo.dev/signup

### Passo 2: Configurar o projeto

Edite o arquivo `app.json`:

```json
{
  "expo": {
    "name": "PetID",
    "slug": "petid-mobile",
    "ios": {
      "bundleIdentifier": "com.suaempresa.petid"
    },
    "android": {
      "package": "com.suaempresa.petid"
    },
    "extra": {
      "eas": {
        "projectId": "seu-project-id"
      }
    }
  }
}
```

### Passo 3: Instalar EAS CLI

```bash
npm install -g eas-cli
eas login
```

### Passo 4: Configurar build

```bash
eas build:configure
```

### Passo 5: Build para Android

```bash
# APK para teste
eas build --platform android --profile preview

# AAB para Play Store
eas build --platform android --profile production
```

### Passo 6: Build para iOS

```bash
# Simulador
eas build --platform ios --profile development

# App Store
eas build --platform ios --profile production
```

### Passo 7: Publicar nas lojas

#### Google Play Store

1. Acesse [Google Play Console](https://play.google.com/console)
2. Crie um novo app
3. Faça upload do arquivo `.aab`
4. Preencha informações e envie para revisão

Ou use o EAS Submit:
```bash
eas submit --platform android
```

#### Apple App Store

1. Acesse [App Store Connect](https://appstoreconnect.apple.com)
2. Crie um novo app
3. Use o Transporter ou EAS Submit:
```bash
eas submit --platform ios
```

---

## 🔧 Comandos Úteis

| Comando | Descrição |
|---------|-----------|
| `npm start` | Inicia o servidor de desenvolvimento com tunnel |
| `npm run start:local` | Inicia o servidor local |
| `npm run android` | Abre no emulador Android |
| `npm run ios` | Abre no simulador iOS |
| `npm run web` | Abre no navegador |
| `npm run build:android` | Build para Android |
| `npm run build:ios` | Build para iOS |

---

## ❓ Solução de Problemas

### "Unable to resolve asset"
Execute para regenerar assets:
```bash
node generate-assets.js
```

### "Connection refused" no Expo Go
Use o modo tunnel:
```bash
npm start
```

### Build falhou
Verifique se configurou corretamente:
- `app.json` com bundleIdentifier/package corretos
- Conta Expo logada (`npx expo whoami`)
- EAS configurado (`eas build:configure`)

---

## 📄 Licença

MIT © 2024 PetID Team
