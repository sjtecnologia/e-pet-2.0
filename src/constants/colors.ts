/**
 * Paleta de cores centralizada do app e-Pet.
 * Todos os componentes e telas devem usar estas variáveis em vez de hardcodar
 * valores hexadecimais, garantindo consistência visual e facilidade de manutenção.
 * As cores foram extraídas da identidade visual da logo ePet.
 */
export const colors = {
  // ── Cores principais da marca ────────────────────────────────────────────
  primary: '#22B14C',        // Verde âncora — botões e ações principais
  secondary: '#47CB72',      // Verde vivo — acentos, ícones ativos
  tertiary: '#EDF9F2',       // Verde quase branco — fundo de cards e seções

  // ── Variações tonais das cores principais ────────────────────────────────
  primaryLight: '#2EBF57',   // Verde claro — hover, gradiente de botão
  primaryDark: '#198039',    // Verde escuro — pressed state, profundidade
  secondaryLight: '#B2EEC5', // Verde pastel — chips, badges, tags leves
  secondaryDark: '#0E5526',  // Verde floresta — seções com fundo escuro

  // ── Cores de estado (feedback visual ao usuário) ─────────────────────────
  success: '#22B14C',        // Ação bem-sucedida / confirmação
  warning: '#FFB800',        // Atenção / vacina vencendo em breve
  error: '#E74C3C',          // Erro / vacina vencida
  info: '#3498DB',           // Informação / dose única

  // ── Escala de cinzas para textos, bordas e fundos ────────────────────────
  white: '#FFFFFF',
  black: '#000000',
  gray100: '#F5F5F5',        // Fundo muito claro
  gray200: '#EEEEEE',
  gray300: '#E0E0E0',        // Bordas sutis
  gray400: '#BDBDBD',        // Ícones desabilitados / setas
  gray500: '#9E9E9E',        // Placeholder de textos
  gray600: '#757575',        // Texto secundário
  gray700: '#616161',
  gray800: '#424242',
  gray900: '#212121',        // Texto escuro principal

  // ── Cores de fundo das telas ─────────────────────────────────────────────
  background: '#FFFFFF',
  backgroundLight: '#F8F9FA', // Fundo padrão das telas internas
  backgroundDark: '#F0F0F0',  // Fundo de cards e seções

  // ── Cores de texto ───────────────────────────────────────────────────────
  textPrimary: '#212121',    // Título e corpo principal
  textSecondary: '#757575',  // Subtítulos e descrições
  textLight: '#9E9E9E',      // Texto desabilitado / hint
  textWhite: '#FFFFFF',      // Texto sobre fundo colorido

  // ── Bordas de inputs e cards ─────────────────────────────────────────────
  border: '#E0E0E0',
  borderLight: '#F0F0F0',
  borderDark: '#BDBDBD',
};
