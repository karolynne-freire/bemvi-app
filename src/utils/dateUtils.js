export function criarFilhoVazio() {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nome: '',
    dataNascimento: '', // formato DD/MM/AAAA
    erroDataNascimento: '',
    idade: '',
    dificuldades: [],
    outraDificuldade: '',
  };
}

export function formatarDataBR(valor) {
  const digitos = (valor || '').replace(/\D/g, '').slice(0, 8);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

export function validarDataNascimentoBR(dataStr) {
  const texto = (dataStr || '').trim();
  if (!texto) {
    return { valida: false, erro: '', idade: '' };
  }

  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (!match) {
    return {
      valida: false,
      erro: 'Digite uma data completa no formato DD/MM/AAAA.',
      idade: '',
    };
  }

  const dia = parseInt(match[1], 10);
  const mes = parseInt(match[2], 10);
  const ano = parseInt(match[3], 10);

  if (ano < 1900 || mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return {
      valida: false,
      erro: 'Data de nascimento inválida.',
      idade: '',
    };
  }

  const nascimento = new Date(ano, mes - 1, dia);
  nascimento.setHours(0, 0, 0, 0);

  const dataCalendarioValida =
    nascimento.getFullYear() === ano &&
    nascimento.getMonth() === mes - 1 &&
    nascimento.getDate() === dia;

  if (!dataCalendarioValida) {
    return {
      valida: false,
      erro: 'Data de nascimento inválida.',
      idade: '',
    };
  }

  const hojeInicio = new Date();
  hojeInicio.setHours(0, 0, 0, 0);

  if (nascimento > hojeInicio) {
    return {
      valida: false,
      erro: 'A data de nascimento não pode ser maior que a data atual.',
      idade: '',
    };
  }

  let anos = hojeInicio.getFullYear() - ano;
  const diferencaMeses = hojeInicio.getMonth() - (mes - 1);
  if (diferencaMeses < 0 || (diferencaMeses === 0 && hojeInicio.getDate() < dia)) {
    anos--;
  }

  if (anos === 0) {
    let meses = (hojeInicio.getFullYear() - ano) * 12 + (hojeInicio.getMonth() - (mes - 1));
    if (hojeInicio.getDate() < dia) meses--;
    return {
      valida: true,
      erro: '',
      idade: meses <= 0 ? 'Menos de 1 mês' : `${meses} ${meses === 1 ? 'mês' : 'meses'}`,
    };
  }

  return {
    valida: true,
    erro: '',
    idade: `${anos} ${anos === 1 ? 'ano' : 'anos'}`,
  };
}

export function calcularIdadeDeDataBR(dataStr) {
  return validarDataNascimentoBR(dataStr).idade;
}