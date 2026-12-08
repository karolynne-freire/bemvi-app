export const OPCOES_DIFICULDADE = ['TEA', 'TDAH', 'TOD', 'OUTROS'];

export const OPCOES_ESPECIALIDADE = [
  'Neuropediatra',
  'Psicólogo(a)',
  'Fonoaudiólogo(a)',
  'Terapeuta Ocupacional',
  'Psicopedagogo(a)',
  'Fisioterapeuta',
  'Outros',
];

export const DESTAQUES_AVALIACAO = [
  'ACOLHEDORA',
  'PACIENTE',
  'HUMANIZADA',
  'ATENCIOSA',
];

export const RELATOS_PADRAO = ['ACOLHEDORA', 'PACIENTE', 'HUMANIZADA'];

export const FILTROS_PROFISSIONAIS = ['TEA', 'TDAH', 'TOD'];

export const COR_CORACAO_VERMELHO = '#DC2626';

export const MENSAGENS_RESPIRO = [
  'Respire fundo por 4 segundos, solte o ar devagar e solte os ombros. Você está fazendo o seu melhor hoje.',
  'Não precisa resolver tudo agora. Escolha apenas o próximo passo possível para esta hora.',
  'Cansar não significa falhar. Pedir pausa ou apoio também é cuidar de quem você ama.',
];

export const TOPICOS_GUIAS = [
  {
    id: 'direitos',
    titulo: 'Direitos e Benefícios',
    resumo:
      'Mantenha laudos médicos atualizados, relatórios terapêuticos e documentos escolares organizados para solicitações de saúde, educação e benefícios.',
  },
  {
    id: 'escola',
    titulo: 'Escola Inclusiva',
    resumo:
      'Solicite por escrito adaptações curriculares, mediador/apoio escolar quando indicado e registre combinados em reuniões pedagógicas.',
  },
  {
    id: 'crises',
    titulo: 'Sobrecarga Sensorial',
    resumo:
      'Reduza estímulos visuais e sonoros, ofereça um espaço calmo e use frases curtas e previsíveis até a criança recuperar o equilíbrio.',
  },
];

export const MODALIDADES_APOIO = {
  individual: {
    id: 'individual',
    titulo: 'CONVERSA INDIVIDUAL',
    descricao: 'Converse com uma mãe acolhedora.',
    cor: '#7A9FB2',
    icone: 'chatbubble-outline',
    parceira: 'Escolha uma mãe online',
    anonimaPorPadrao: false,
    mensagemInicial:
      'Oi! Estou por aqui. Como foi o seu dia hoje? Pode falar no seu tempo.',
  },
  grupo: {
    id: 'grupo',
    titulo: 'GRUPO DE APOIO',
    descricao: 'Participe de uma roda com outras mães.',
    cor: '#199E1F',
    icone: 'people-outline',
    parceira: 'Roda de Mães Atípicas',
    anonimaPorPadrao: false,
    mensagemInicial:
      'Bem-vinda à roda! Aqui ninguém julga e todas entendem os desafios do dia a dia.',
  },
  anonima: {
    id: 'anonima',
    titulo: 'CONVERSA ANÔNIMA',
    descricao: 'Converse sem mostrar o seu nome.',
    cor: '#C5A55A',
    icone: 'close-circle-outline',
    parceira: 'Espaço de escuta anônima',
    anonimaPorPadrao: true,
    mensagemInicial:
      'Sua identidade fica protegida nesta conversa. Sinta-se livre para desabafar.',
  },
};