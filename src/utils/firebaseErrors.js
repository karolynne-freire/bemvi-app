export const getChavePerfilUsuario = (uid) => `@bemvi:perfil:${uid || 'convidado'}`;

export function obterChatIndividualId(uidA, uidB) {
  if (!uidA || !uidB) return '';
  return [uidA, uidB].sort().join('_');
}

export function mensagemErroAuth(code) {
  switch (code) {
    case 'auth/invalid-email':
      return 'O formato do e-mail informado é inválido.';
    case 'auth/user-not-found':
      return 'Usuário não cadastrado. Crie uma conta para acessar.';
    case 'auth/wrong-password':
      return 'Senha incorreta. Verifique e tente novamente.';
    case 'auth/invalid-credential':
      return 'Usuário não cadastrado ou e-mail/senha incorretos.';
    case 'auth/user-disabled':
      return 'Esta conta foi desativada. Entre em contato com o suporte.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.';
    case 'auth/email-already-in-use':
      return 'Este e-mail e credenciais já estão cadastrados. Faça login para acessar.';
    case 'auth/weak-password':
      return 'A senha é muito fraca. Utilize pelo menos 6 caracteres.';
    case 'auth/network-request-failed':
      return 'Sem conexão com a internet. Verifique sua rede e tente novamente.';
    case 'auth/operation-not-allowed':
      return 'O login por e-mail e senha não está habilitado no Firebase.';
    case 'auth/requires-recent-login':
      return 'Por segurança, faça login novamente para concluir alterações sensíveis na conta.';
    default:
      return 'Não foi possível concluir a operação. Tente novamente.';
  }
}