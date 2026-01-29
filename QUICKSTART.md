# 🚀 Guia Rápido - PetID Mobile

## ⚡ Setup em 5 Minutos

### 1️⃣ Instalar Dependências

```bash
cd mobile
npm install
```

### 2️⃣ Configurar Supabase

**Copie o arquivo de configuração:**
```bash
copy .env.example .env
```

**Edite o arquivo `.env` com suas credenciais do Supabase:**
```env
EXPO_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anon_aqui
```

> 💡 **Onde encontrar as credenciais?**
> 1. Acesse [app.supabase.com](https://app.supabase.com)
> 2. Selecione seu projeto
> 3. Vá em **Settings → API**
> 4. Copie a **URL** e a **anon/public key**

### 3️⃣ Criar Tabela no Banco

No Supabase, vá em **SQL Editor** e execute:

```sql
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

ALTER TABLE pets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver seus próprios pets" ON pets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Usuários podem criar pets" ON pets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuários podem editar seus próprios pets" ON pets FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Usuários podem deletar seus próprios pets" ON pets FOR DELETE USING (auth.uid() = user_id);
```

### 4️⃣ Iniciar o App

```bash
npm start
```

---

## 📱 Testar no Celular (Passo a Passo)

### O que você precisa:
- ✅ Celular Android ou iPhone
- ✅ App **Expo Go** instalado
- ✅ Celular e computador na mesma rede WiFi (ou usar tunnel)

### Passo a Passo:

1. **Baixe o Expo Go:**
   - Android: [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - iPhone: [App Store](https://apps.apple.com/app/expo-go/id982107779)

2. **Execute o projeto:**
   ```bash
   npm start
   ```

3. **Escaneie o QR Code:**
   - **Android:** Abra o Expo Go → Scan QR Code
   - **iPhone:** Use a câmera normal, ela reconhece automaticamente

4. **Aguarde carregar** - O app vai abrir no seu celular! 🎉

---

## 🏪 Publicar nas Lojas (Google Play e App Store)

### Pré-requisitos:

| Plataforma | O que precisa |
|------------|---------------|
| **Android** | Conta no [Google Play Console](https://play.google.com/console) ($25 única vez) |
| **iOS** | Conta no [Apple Developer](https://developer.apple.com) ($99/ano) + Mac |

### Passo 1: Login no Expo

```bash
npx expo login
```

### Passo 2: Configurar EAS Build

```bash
npm install -g eas-cli
eas login
eas build:configure
```

### Passo 3: Build para Android (Google Play)

```bash
# Gerar APK para teste
eas build --platform android --profile preview

# Gerar AAB para a loja
eas build --platform android --profile production
```

Depois do build:
1. Baixe o arquivo `.aab` do [expo.dev](https://expo.dev)
2. Acesse o [Google Play Console](https://play.google.com/console)
3. Crie um novo app
4. Faça upload do `.aab`
5. Preencha informações e envie para revisão

### Passo 4: Build para iOS (App Store)

```bash
# Build para App Store
eas build --platform ios --profile production
```

Depois do build:
1. Acesse [App Store Connect](https://appstoreconnect.apple.com)
2. Crie um novo app
3. Use o comando: `eas submit --platform ios`
4. Preencha informações e envie para revisão

---

## 📊 Resumo dos Comandos

```bash
# Desenvolvimento
npm install          # Instalar dependências
npm start            # Iniciar app (modo tunnel)

# Build
eas build --platform android --profile production   # Build Android
eas build --platform ios --profile production       # Build iOS

# Publicar
eas submit --platform android   # Enviar para Google Play
eas submit --platform ios       # Enviar para App Store
```

---

## ✅ Checklist Final

- [ ] Node.js instalado
- [ ] Expo Go no celular
- [ ] Supabase configurado (.env)
- [ ] Tabela criada no banco
- [ ] `npm install` executado
- [ ] `npm start` funcionando
- [ ] App abrindo no celular

**Pronto! Seu app está funcionando! 🎉**

---

## ❓ Problemas Comuns

| Problema | Solução |
|----------|---------|
| QR Code não funciona | Use `npm start` (já inclui --tunnel) |
| "Connection refused" | Verifique se está na mesma rede WiFi |
| Erro no Supabase | Verifique as credenciais no `.env` |
| Build falhou | Execute `eas build:configure` primeiro |

Veja [README.md](README.md) para mais detalhes.
