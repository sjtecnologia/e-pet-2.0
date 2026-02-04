# Guia de Publicação na Google Play Store - e-Pet

## Pré-requisitos Concluídos ✅

1. ✅ Erros de TypeScript corrigidos
2. ✅ Tipos de navegação configurados
3. ✅ Assets (ícone, splash, adaptive-icon) presentes
4. ✅ app.json configurado com descrição e permissões
5. ✅ Política de Privacidade criada (PRIVACY_POLICY.md)
6. ✅ EAS Build configurado

## Próximos Passos para Publicação

### 1. Configurar Conta do Google Play Console

1. Acesse [Google Play Console](https://play.google.com/console)
2. Crie uma conta de desenvolvedor (taxa única de $25 USD)
3. Preencha as informações da conta

### 2. Criar o App no Google Play Console

1. Clique em "Criar app"
2. Preencha:
   - **Nome**: e-Pet
   - **Idioma padrão**: Português (Brasil)
   - **Tipo**: Aplicativo
   - **Gratuito/Pago**: Gratuito

### 3. Preparar Assets de Marketing

Você precisará criar/fornecer:

- **Ícone do app**: 512x512 px (PNG de 32 bits, max 1MB)
- **Feature Graphic**: 1024x500 px
- **Screenshots do telefone**: Mínimo 2, recomendado 8 (16:9 ou 9:16)
- **Screenshots do tablet** (opcional mas recomendado)
- **Vídeo promocional** (opcional)

### 4. Configurar a Listagem da Store

Preencha no Google Play Console:

```
Título: e-Pet - Carteira Digital para Pets

Descrição Curta (80 caracteres):
Identificação digital com QR Code para seu pet. Rápido, seguro e eficaz!

Descrição Completa:
O e-Pet é a solução completa para identificação digital do seu animal de estimação!

🐕 PRINCIPAIS RECURSOS:
• Carteira Digital com QR Code único para cada pet
• Informações completas: nome, raça, idade, dados médicos
• Foto do seu pet sempre acessível
• Contato direto com o tutor em caso de perda
• Sistema seguro e criptografado

✅ BENEFÍCIOS:
• Encontre seu pet perdido rapidamente
• Compartilhe a carteira digital facilmente
• Acesso offline às informações
• Interface simples e intuitiva
• Totalmente gratuito

🔒 SEGURANÇA:
• Seus dados protegidos pela LGPD
• Criptografia de ponta a ponta
• Controle total sobre suas informações

Perfeito para tutores que querem mais segurança e tranquilidade!

Categoria: Estilo de Vida
Tags: pet, animais, identificação, QR Code, cachorro, gato
```

### 5. Configurar Política de Privacidade

1. Hospede o arquivo PRIVACY_POLICY.md em um site público (GitHub Pages, seu site, etc.)
2. Adicione o URL no Google Play Console
3. Exemplo de URL: `https://seu-dominio.com/privacy-policy`

### 6. Configurar Classificação de Conteúdo

Complete o questionário no Play Console sobre:
- Violência
- Conteúdo sexual
- Linguagem
- Etc.

Para o e-Pet, provavelmente será classificado como "Livre para todos"

### 7. Build de Produção com EAS

Execute os comandos:

```powershell
# Login no EAS (se ainda não fez)
npx eas login

# Configurar credenciais do Android
npx eas credentials

# Criar build de produção (AAB para Google Play)
npx eas build --platform android --profile production
```

Aguarde o build ser concluído (15-30 minutos). Você receberá um arquivo `.aab` (Android App Bundle).

### 8. Upload do AAB no Google Play Console

1. No Play Console, vá em "Versões" > "Produção"
2. Clique em "Criar nova versão"
3. Faça upload do arquivo `.aab`
4. Preencha as notas da versão:

```
Versão 1.0.0 - Lançamento Inicial

✨ Recursos principais:
• Sistema completo de cadastro de pets
• Geração de QR Code único
• Carteira digital com informações completas
• Compartilhamento fácil via redes sociais
• Busca de pets por QR Code
• Interface moderna e intuitiva
```

### 9. Testes Internos (Recomendado)

Antes da produção, crie uma trilha de testes:
1. Vá em "Testes" > "Testes internos"
2. Adicione testadores (emails)
3. Faça upload do mesmo `.aab`
4. Teste por alguns dias
5. Corrija bugs se houver

### 10. Revisão e Publicação

1. Complete todas as seções obrigatórias do Play Console
2. Revise tudo
3. Clique em "Enviar para revisão"
4. Aguarde aprovação (geralmente 1-3 dias)

### 11. Comandos Úteis

```powershell
# Verificar status do build
npx eas build:list

# Ver configurações do EAS
cat eas.json

# Testar build localmente antes de enviar
npx eas build --platform android --profile preview --local

# Enviar update over-the-air (após publicar)
npx eas update --branch production
```

### 12. Checklist Final Antes de Publicar

- [ ] App testado em múltiplos dispositivos Android
- [ ] Todas as funcionalidades funcionando
- [ ] Sem crashes ou bugs críticos
- [ ] Performance adequada (carregamento rápido)
- [ ] Política de Privacidade acessível publicamente
- [ ] Screenshots de qualidade
- [ ] Descrição completa e atrativa
- [ ] Classificação de conteúdo preenchida
- [ ] Informações de contato corretas
- [ ] Build AAB gerado com sucesso

## Custos

- **Google Play Developer**: $25 USD (taxa única)
- **EAS Build**: Grátis para 30 builds/mês no plano free

## Tempo Estimado

- Configuração inicial: 2-3 horas
- Build: 15-30 minutos
- Revisão do Google: 1-3 dias
- **Total**: ~3-5 dias para estar na loja

## Dicas Importantes

1. **Teste muito antes de publicar**: Use a trilha de testes internos
2. **Screenshots profissionais**: Primeira impressão é fundamental
3. **Responda avaliações**: Engage com seus usuários
4. **Atualize regularmente**: Google favorece apps ativos
5. **Monitore crashes**: Use o Firebase Crashlytics
6. **ASO (App Store Optimization)**: Escolha palavras-chave relevantes

## Suporte e Recursos

- [Documentação EAS Build](https://docs.expo.dev/build/introduction/)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer)
- [Políticas do Google Play](https://play.google.com/about/developer-content-policy/)

## Próximos Passos Imediatos

Execute agora para fazer o build:

```powershell
cd "c:\Users\São Judas\Downloads\epet\mobile"

# Login no EAS (se necessário)
npx eas login

# Criar build de produção
npx eas build --platform android --profile production
```

Após o build, baixe o arquivo `.aab` e faça upload no Google Play Console!
