# Script para Build de Produção - e-Pet
# Execute este script para fazer o build para a Google Play Store

Write-Host "=====================================" -ForegroundColor Green
Write-Host "   e-Pet - Build de Produção" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""

# Verifica se está na pasta correta
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Erro: Execute este script na pasta raiz do projeto!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Verificando ambiente..." -ForegroundColor Yellow
Write-Host ""

# Verifica se o npm está instalado
try {
    $npmVersion = npm --version
    Write-Host "✅ NPM instalado: v$npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ NPM não encontrado. Instale o Node.js primeiro!" -ForegroundColor Red
    exit 1
}

# Verifica se o EAS CLI está instalado
Write-Host "📦 Verificando EAS CLI..." -ForegroundColor Yellow
try {
    $easVersion = npx eas --version
    Write-Host "✅ EAS CLI disponível" -ForegroundColor Green
} catch {
    Write-Host "⚠️  EAS CLI não encontrado. Será instalado automaticamente." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "   Passo 1: Verificar Código" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "🔍 Verificando erros de TypeScript..." -ForegroundColor Yellow
npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ Existem erros de TypeScript! Corrija-os antes de continuar." -ForegroundColor Red
    exit 1
}

Write-Host "✅ Código sem erros de TypeScript!" -ForegroundColor Green
Write-Host ""

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "   Passo 2: Login no EAS" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "🔐 Fazendo login no EAS..." -ForegroundColor Yellow
Write-Host "   (Se não tiver conta, será solicitado a criar)" -ForegroundColor Gray
npx eas login

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ Falha no login. Tente novamente." -ForegroundColor Red
    exit 1
}

Write-Host "✅ Login realizado com sucesso!" -ForegroundColor Green
Write-Host ""

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "   Passo 3: Selecionar Tipo de Build" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Escolha o tipo de build:" -ForegroundColor Yellow
Write-Host "  1. Preview (APK - para testes)" -ForegroundColor White
Write-Host "  2. Production (AAB - para Google Play Store) [RECOMENDADO]" -ForegroundColor White
Write-Host ""

$buildType = Read-Host "Digite 1 ou 2"

$profile = "production"
$platform = "android"

if ($buildType -eq "1") {
    $profile = "preview"
    Write-Host "📱 Build Preview (APK) selecionado" -ForegroundColor Cyan
} elseif ($buildType -eq "2") {
    $profile = "production"
    Write-Host "🚀 Build Production (AAB) selecionado" -ForegroundColor Cyan
} else {
    Write-Host "❌ Opção inválida!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "   Passo 4: Iniciar Build" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "⏳ Iniciando build... (isso pode levar 15-30 minutos)" -ForegroundColor Yellow
Write-Host "   Você pode fechar esta janela, o build continuará na nuvem." -ForegroundColor Gray
Write-Host ""

npx eas build --platform $platform --profile $profile

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "=====================================" -ForegroundColor Green
    Write-Host "   ✅ Build Concluído com Sucesso!" -ForegroundColor Green
    Write-Host "=====================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "📥 Para baixar o arquivo de build:" -ForegroundColor Yellow
    Write-Host "   1. Acesse: https://expo.dev/" -ForegroundColor White
    Write-Host "   2. Faça login com sua conta" -ForegroundColor White
    Write-Host "   3. Vá em 'Builds' e baixe o arquivo" -ForegroundColor White
    Write-Host ""
    if ($profile -eq "production") {
        Write-Host "📦 Arquivo gerado: .aab (Android App Bundle)" -ForegroundColor Cyan
        Write-Host "🚀 Próximo passo: Upload no Google Play Console" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "👉 Siga o guia: GOOGLE_PLAY_GUIDE.md" -ForegroundColor Yellow
    } else {
        Write-Host "📦 Arquivo gerado: .apk (Android Package)" -ForegroundColor Cyan
        Write-Host "🧪 Use este APK para testes em dispositivos" -ForegroundColor Cyan
    }
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "❌ Build falhou! Verifique os erros acima." -ForegroundColor Red
    Write-Host ""
    Write-Host "Dicas:" -ForegroundColor Yellow
    Write-Host "  - Verifique sua conexão com a internet" -ForegroundColor White
    Write-Host "  - Certifique-se de que fez login no EAS" -ForegroundColor White
    Write-Host "  - Veja os logs detalhados em: https://expo.dev/" -ForegroundColor White
    Write-Host ""
    exit 1
}

Write-Host "=====================================" -ForegroundColor Green
Write-Host "   Comandos Úteis" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Ver lista de builds:" -ForegroundColor Yellow
Write-Host "   npx eas build:list" -ForegroundColor White
Write-Host ""
Write-Host "🔍 Ver detalhes de um build:" -ForegroundColor Yellow
Write-Host "   npx eas build:view [BUILD_ID]" -ForegroundColor White
Write-Host ""
Write-Host "📤 Enviar para Google Play (após criar na console):" -ForegroundColor Yellow
Write-Host "   npx eas submit --platform android" -ForegroundColor White
Write-Host ""
Write-Host "✅ Script concluído!" -ForegroundColor Green
