# 🎨 Paleta de Cores ePet

## Cores Extraídas da Logo

![Logo ePet](../logoepet/epetMARCA.png)

### Cores Principais

| Cor | Hexadecimal | RGB | Uso |
|-----|-------------|-----|-----|
| 🟢 **Primary** | `#22B14C` | RGB(34, 177, 76) | Botões principais, headers, destaque |
| 🟢 **Secondary** | `#B5E61D` | RGB(181, 230, 29) | Destaques secundários, links, badges |
| 🟢 **Tertiary** | `#D0EF6E` | RGB(208, 239, 110) | Backgrounds suaves, cards |

### Variações

| Cor | Hexadecimal | Uso |
|-----|-------------|-----|
| **Primary Light** | `#2BC95C` | Hover states, botões secundários |
| **Primary Dark** | `#1A8A3A` | Sombras, estados ativos |
| **Secondary Light** | `#C4EB49` | Gradientes, overlays |
| **Secondary Dark** | `#A3D10E` | Bordas, divisores |

### Cores de Estado

| Estado | Hexadecimal | Uso |
|--------|-------------|-----|
| ✅ **Success** | `#22B14C` | Sucesso, confirmações |
| ⚠️ **Warning** | `#FFB800` | Avisos, alertas |
| ❌ **Error** | `#E74C3C` | Erros, exclusões |
| ℹ️ **Info** | `#3498DB` | Informações, dicas |

### Cores Neutras

| Tom | Hexadecimal | Uso |
|-----|-------------|-----|
| **Gray 100** | `#F5F5F5` | Backgrounds muito claros |
| **Gray 200** | `#EEEEEE` | Inputs desabilitados |
| **Gray 300** | `#E0E0E0` | Bordas suaves |
| **Gray 400** | `#BDBDBD` | Ícones desabilitados |
| **Gray 500** | `#9E9E9E` | Placeholders |
| **Gray 600** | `#757575` | Texto secundário |
| **Gray 700** | `#616161` | Texto terciário |
| **Gray 800** | `#424242` | Texto enfatizado |
| **Gray 900** | `#212121` | Texto principal |

### Backgrounds

| Tipo | Hexadecimal | Uso |
|------|-------------|-----|
| **Background** | `#FFFFFF` | Fundo principal |
| **Background Light** | `#F8F9FA` | Cards, modais |
| **Background Dark** | `#F0F0F0` | Seções alternadas |

### Texto

| Tipo | Cor | Uso |
|------|-----|-----|
| **Text Primary** | `colors.gray900` | Títulos, texto principal |
| **Text Secondary** | `colors.gray600` | Subtítulos, descrições |
| **Text Light** | `colors.gray500` | Placeholders, hints |
| **Text White** | `#FFFFFF` | Texto em fundos escuros |

### Bordas

| Tipo | Cor | Uso |
|------|-----|-----|
| **Border** | `colors.gray300` | Bordas padrão |
| **Border Light** | `colors.gray200` | Bordas suaves |
| **Border Dark** | `colors.gray400` | Bordas enfatizadas |

## Implementação

### Como usar

```typescript
import { colors } from '../../constants/colors';

// Em styles
const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
  },
  text: {
    color: colors.textPrimary,
  },
  input: {
    borderColor: colors.border,
    backgroundColor: colors.backgroundLight,
  },
});
```

### Arquivos Atualizados

Todos os 13 arquivos de tela foram atualizados com a nova paleta:

#### Auth
- ✅ LoginScreen.tsx
- ✅ RegisterScreen.tsx
- ✅ AddAddressScreen.tsx

#### Dashboard
- ✅ DashboardScreen.tsx
- ✅ NewPetScreen.tsx
- ✅ EditPetScreen.tsx
- ✅ PetCardScreen.tsx

#### Profile
- ✅ ProfileScreen.tsx
- ✅ EditProfileScreen.tsx
- ✅ ManageAddressesScreen.tsx
- ✅ NotificationsScreen.tsx
- ✅ PrivacyScreen.tsx
- ✅ HelpScreen.tsx

## Resultado Visual

A paleta de cores da logo foi extraída automaticamente usando Python (Pillow) e aplicada em todo o app, substituindo:

| Antes | Depois |
|-------|--------|
| `#6366F1` (Roxo) | `colors.primary` (#22B14C - Verde) |
| `#8B5CF6` (Roxo claro) | `colors.primary` (#22B14C - Verde) |
| `#7C3AED` (Roxo escuro) | `colors.primaryDark` (#1A8A3A - Verde escuro) |
| Cores hardcoded | Constantes reutilizáveis |

## Benefícios

✅ **Consistência**: Todas as telas usam a mesma paleta
✅ **Manutenibilidade**: Fácil alterar cores globalmente
✅ **Branding**: Cores alinhadas com a identidade visual da logo
✅ **Acessibilidade**: Contraste adequado entre texto e fundo
