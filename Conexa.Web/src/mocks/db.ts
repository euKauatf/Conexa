import {
  Escolaridade,
  Situacao,
  StatusEnvio,
  StatusFormulario,
  TipoEtiqueta,
  TipoPergunta,
  Turno,
  Unidade,
  type Curso,
  type Disparo,
  type EnvioFormulario,
  type Resposta,
  type Etiqueta,
  type FormularioDoBanco,
  type PerguntaDoBanco,
  type Pessoa,
  type Turma,
} from '@/domain'
import { pessoaNaEtiqueta } from './regras'
import { diasAPartirDeHoje, gerarCodigo } from './utils'

export const cursos: Curso[] = [
  { idCurso: 1, nome: 'Direito', escolaridade: Escolaridade.Graduacao, unidade: Unidade.VoltaRedonda, turno: Turno.Noturno },
  { idCurso: 2, nome: 'Administração', escolaridade: Escolaridade.Graduacao, unidade: Unidade.VoltaRedonda, turno: Turno.Noturno },
  { idCurso: 3, nome: 'Enfermagem', escolaridade: Escolaridade.Graduacao, unidade: Unidade.BarraDoPirai, turno: Turno.Integral },
  { idCurso: 4, nome: 'Engenharia Civil', escolaridade: Escolaridade.Graduacao, unidade: Unidade.VoltaRedonda, turno: Turno.Matutino },
]

export const turmas: Turma[] = [
  { idTurma: 1, idCurso: 1, periodo: 10, periodoLetivo: '2025.2' },
  { idTurma: 2, idCurso: 1, periodo: 10, periodoLetivo: '2026.1' },
  { idTurma: 3, idCurso: 2, periodo: 8, periodoLetivo: '2025.2' },
  { idTurma: 4, idCurso: 3, periodo: 8, periodoLetivo: '2026.1' },
  { idTurma: 5, idCurso: 4, periodo: 10, periodoLetivo: '2025.2' },
  { idTurma: 6, idCurso: 1, periodo: 10, periodoLetivo: '2024.2' },
  { idTurma: 7, idCurso: 2, periodo: 8, periodoLetivo: '2025.1' },
  { idTurma: 8, idCurso: 3, periodo: 8, periodoLetivo: '2024.1' },
  { idTurma: 9, idCurso: 4, periodo: 10, periodoLetivo: '2026.1' },
]

const nomes = [
  'Ana Souza', 'Bruno Lima', 'Carla Mendes', 'Diego Rocha', 'Elisa Martins',
  'Felipe Araújo', 'Gabriela Costa', 'Henrique Alves', 'Isabela Ferreira', 'João Pereira',
  'Karen Ribeiro', 'Lucas Carvalho', 'Mariana Gomes', 'Nicolas Barbosa', 'Olívia Teixeira',
  'Pedro Cardoso', 'Quésia Moreira', 'Rafael Dias', 'Sabrina Nunes', 'Tiago Castro',
  'Úrsula Pinto', 'Vinícius Lopes', 'Wesley Freitas', 'Yasmin Correia', 'Zeca Monteiro',
]

const primeirosNomes = [
  'Amanda', 'Bernardo', 'Camila', 'Daniel', 'Eduarda', 'Fábio', 'Giovana', 'Hugo', 'Ingrid', 'Júlio',
  'Larissa', 'Marcelo', 'Natália', 'Otávio', 'Paula', 'Renato', 'Sílvia', 'Thiago', 'Vanessa', 'William',
]
const sobrenomes = ['Batista', 'Campos', 'Duarte', 'Fonseca', 'Guimarães', 'Machado', 'Nascimento', 'Ramos', 'Siqueira', 'Vieira']

for (let i = 0; nomes.length < 125; i++) {
  nomes.push(`${primeirosNomes[i % primeirosNomes.length]} ${sobrenomes[(i * 3 + Math.floor(i / primeirosNomes.length)) % sobrenomes.length]}`)
}

const situacoes = Object.values(Situacao)

export const pessoas: Pessoa[] = nomes.map((nome, i) => {
  const usuario = nome
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(' ', '.')

  return {
    idPessoa: i + 1,
    idTurma: turmas[(i * 4) % turmas.length].idTurma,
    nome,
    matricula: `2020${String(i + 1).padStart(4, '0')}`,
    email: `${usuario}@exemplo.com`,
    telefone: `(24) 99999-${1000 + i}`,
    situacao: situacoes[i % situacoes.length],
  }
})
export const perguntas: PerguntaDoBanco[] = [
  {
    idPergunta: 1,
    texto: 'Você está **trabalhando** atualmente?',
    tipo: TipoPergunta.SimNao,
    obrigatoria: true,
    opcoes: [],
    ativa: true,
    dataCriacao: '2026-11-02T10:00:00Z',
  },
  {
    idPergunta: 2,
    texto: 'Sua área de atuação tem relação com o curso?',
    tipo: TipoPergunta.SimNao,
    obrigatoria: true,
    opcoes: [],
    ativa: true,
    dataCriacao: '2026-11-02T10:05:00Z',
  },
  {
    idPergunta: 3,
    texto: 'Qual é a sua faixa salarial atual?',
    tipo: TipoPergunta.EscolhaUnica,
    obrigatoria: false,
    opcoes: ['Até 2 salários mínimos', 'De 2 a 5 salários mínimos', 'Mais de 5 salários mínimos'],
    ativa: true,
    dataCriacao: '2026-11-02T10:10:00Z',
  },
  {
    idPergunta: 4,
    texto: 'Como você avalia a *formação* recebida na UGB?',
    tipo: TipoPergunta.Nota,
    obrigatoria: true,
    opcoes: [],
    escala: { minimo: 1, maximo: 5, rotuloMinimo: 'Muito ruim', rotuloMaximo: 'Excelente' },
    ativa: true,
    dataCriacao: '2026-11-05T14:00:00Z',
  },
  {
    idPergunta: 5,
    texto: 'Você fez ou faz pós-graduação?',
    tipo: TipoPergunta.SimNao,
    obrigatoria: false,
    opcoes: [],
    ativa: true,
    dataCriacao: '2026-11-05T14:10:00Z',
  },
  {
    idPergunta: 6,
    texto: 'Qual foi o **principal motivo** de ter deixado o curso?',
    tipo: TipoPergunta.EscolhaUnica,
    obrigatoria: true,
    opcoes: ['Dificuldade financeira', 'Mudança de cidade', 'Não me identifiquei com o curso', 'Outro motivo'],
    ativa: true,
    dataCriacao: '2026-11-09T09:00:00Z',
  },
  {
    idPergunta: 7,
    texto: 'Voltaria a estudar na UGB?',
    tipo: TipoPergunta.SimNao,
    obrigatoria: true,
    opcoes: [],
    ativa: true,
    dataCriacao: '2026-11-09T09:10:00Z',
  },
  {
    idPergunta: 8,
    texto: 'Quais competências o curso ajudou a desenvolver?',
    tipo: TipoPergunta.MultiplaEscolha,
    obrigatoria: false,
    opcoes: ['Comunicação', 'Trabalho em equipe', 'Liderança', 'Raciocínio técnico'],
    ativa: true,
    dataCriacao: '2026-11-12T16:00:00Z',
  },
  {
    idPergunta: 9,
    texto: 'Deixe um comentário ou sugestão',
    tipo: TipoPergunta.TextoLivre,
    obrigatoria: false,
    opcoes: [],
    ativa: true,
    dataCriacao: '2026-11-12T16:10:00Z',
  },
  {
    idPergunta: 10,
    texto: 'Você abriu o __próprio negócio__?',
    tipo: TipoPergunta.SimNao,
    obrigatoria: true,
    opcoes: [],
    ativa: true,
    dataCriacao: '2026-11-20T11:00:00Z',
  },
]

export const formularios: FormularioDoBanco[] = [
  { idFormulario: 1, titulo: 'Empregabilidade dos formados 2025', status: StatusFormulario.Publicado, quantidadePerguntas: 4, dataCriacao: '2026-11-03T10:00:00Z' },
  { idFormulario: 2, titulo: 'Motivos de evasão', status: StatusFormulario.Publicado, quantidadePerguntas: 3, dataCriacao: '2026-11-10T10:00:00Z' },
  { idFormulario: 3, titulo: 'Avaliação da formação', status: StatusFormulario.Rascunho, quantidadePerguntas: 3, dataCriacao: '2026-11-14T10:00:00Z' },
  { idFormulario: 4, titulo: 'Empreendedorismo entre egressos', status: StatusFormulario.Arquivado, quantidadePerguntas: 3, dataCriacao: '2026-10-20T10:00:00Z' },
  {
    idFormulario: 5,
    titulo: 'Pesquisa com egressos',
    descricao: 'Queremos saber como está a sua **vida profissional** depois da UGB. Leva cerca de 3 minutos e ajuda a melhorar os cursos.',
    status: StatusFormulario.Publicado,
    quantidadePerguntas: 5,
    dataCriacao: '2026-12-10T10:00:00Z',
  },
]

export const formularioPerguntas: { idFormulario: number; idPergunta: number }[] = [
  { idFormulario: 1, idPergunta: 1 },
  { idFormulario: 1, idPergunta: 2 },
  { idFormulario: 1, idPergunta: 3 },
  { idFormulario: 1, idPergunta: 9 },
  { idFormulario: 2, idPergunta: 6 },
  { idFormulario: 2, idPergunta: 7 },
  { idFormulario: 2, idPergunta: 9 },
  { idFormulario: 3, idPergunta: 4 },
  { idFormulario: 3, idPergunta: 8 },
  { idFormulario: 3, idPergunta: 9 },
  { idFormulario: 4, idPergunta: 10 },
  { idFormulario: 4, idPergunta: 4 },
  { idFormulario: 4, idPergunta: 1 },
  { idFormulario: 5, idPergunta: 1 },
  { idFormulario: 5, idPergunta: 3 },
  { idFormulario: 5, idPergunta: 4 },
  { idFormulario: 5, idPergunta: 8 },
  { idFormulario: 5, idPergunta: 9 },
]

export const etiquetas: Etiqueta[] = [
  {
    idEtiqueta: 1,
    titulo: 'Empregabilidade',
    tipo: TipoEtiqueta.Generica,
    cor: 6,
    idsCursos: [],
    idsFormularios: [1],
    idsPerguntas: [1, 2, 3],
    periodosLetivos: [],
    situacoes: [Situacao.Formado],
    dataCriacao: '2026-11-03T10:00:00Z',
  },
  {
    idEtiqueta: 2,
    titulo: 'Evasão',
    tipo: TipoEtiqueta.Generica,
    cor: 1,
    idsCursos: [],
    idsFormularios: [2],
    idsPerguntas: [6, 7],
    periodosLetivos: [],
    situacoes: [Situacao.Trancado, Situacao.NaoRenovado, Situacao.Desistente],
    dataCriacao: '2026-11-10T14:30:00Z',
  },
  {
    idEtiqueta: 3,
    titulo: 'Formados em Direito 2025',
    tipo: TipoEtiqueta.Especifica,
    cor: 7,
    idsCursos: [1],
    descricao: 'Primeira turma de Direito formada depois da mudança de grade.',
    idsFormularios: [1, 3],
    idsPerguntas: [2, 4],
    periodosLetivos: ['2025.2'],
    situacoes: [Situacao.Formado],
    dataCriacao: '2026-11-18T09:15:00Z',
  },
  {
    idEtiqueta: 4,
    titulo: 'Saúde',
    tipo: TipoEtiqueta.Generica,
    cor: 4,
    idsCursos: [3],
    idsFormularios: [],
    idsPerguntas: [4, 8],
    periodosLetivos: [],
    situacoes: [Situacao.Formado, Situacao.Transferido],
    dataCriacao: '2026-11-21T16:40:00Z',
  },
  {
    idEtiqueta: 5,
    titulo: 'Empreendedores',
    tipo: TipoEtiqueta.Especifica,
    cor: 3,
    idsCursos: [2, 4],
    descricao: 'Egressos de Administração e Engenharia que abriram negócio.',
    idsFormularios: [4],
    idsPerguntas: [10],
    periodosLetivos: [],
    situacoes: [Situacao.Formado],
    dataCriacao: '2026-11-25T11:00:00Z',
  },
  {
    idEtiqueta: 6,
    titulo: 'Retorno à UGB',
    tipo: TipoEtiqueta.Generica,
    cor: 8,
    idsCursos: [],
    idsFormularios: [],
    idsPerguntas: [],
    periodosLetivos: ['2026.1'],
    situacoes: [Situacao.Trancado, Situacao.NaoRenovado],
    dataCriacao: '2026-12-02T08:30:00Z',
  },
]

export const disparos: Disparo[] = [
  { idDisparo: 1, idFormulario: 1, nome: 'Formados 2025 · 1ª rodada', dataDisparo: '2026-11-05T12:00:00Z', dataLimite: '2026-11-20T23:59:00Z' },
  { idDisparo: 2, idFormulario: 1, nome: 'Formados 2025 · lembrete', dataDisparo: '2026-11-22T12:00:00Z', dataLimite: '2026-12-05T23:59:00Z' },
  { idDisparo: 3, idFormulario: 2, nome: 'Evadidos 2024 e 2025', dataDisparo: '2026-11-12T12:00:00Z', dataLimite: '2026-11-30T23:59:00Z' },
  { idDisparo: 4, idFormulario: 5, nome: 'Formados · pesquisa geral', dataDisparo: diasAPartirDeHoje(-3), dataLimite: diasAPartirDeHoje(30) },
]

export const disparoEtiquetas: { idDisparo: number; idEtiqueta: number }[] = [
  { idDisparo: 1, idEtiqueta: 1 },
  { idDisparo: 2, idEtiqueta: 1 },
  { idDisparo: 2, idEtiqueta: 3 },
  { idDisparo: 3, idEtiqueta: 2 },
  { idDisparo: 4, idEtiqueta: 1 },
]

function sorteio(a: number, b: number, sal = 0): number {
  let x = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(sal, 83492791)
  x = Math.imul(x ^ (x >>> 13), 1274126177)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

export const envios: EnvioFormulario[] = disparos.flatMap((disparo) => {
  const idsEtiquetas = disparoEtiquetas.filter((d) => d.idDisparo === disparo.idDisparo).map((d) => d.idEtiqueta)
  const doDisparo = etiquetas.filter((e) => idsEtiquetas.includes(e.idEtiqueta))
  const publico = pessoas.filter((p) =>
    doDisparo.some((e) => pessoaNaEtiqueta(p, turmas.find((t) => t.idTurma === p.idTurma), e)),
  )

  return publico.map((pessoa) => {
    const sorte = sorteio(pessoa.idPessoa, disparo.idDisparo, 97)
    const status = sorte < 0.45 ? StatusEnvio.Respondido : sorte < 0.85 ? StatusEnvio.Enviado : StatusEnvio.Falhou
    const dia = new Date(disparo.dataDisparo)
    dia.setDate(dia.getDate() + 1 + (pessoa.idPessoa % 6))
    if (dia > new Date()) dia.setTime(Date.now())

    const idEnvioFormulario = disparo.idDisparo * 1000 + pessoa.idPessoa
    return {
      idEnvioFormulario,
      idDisparo: disparo.idDisparo,
      idFormulario: disparo.idFormulario,
      idPessoa: pessoa.idPessoa,
      codigo: gerarCodigo(idEnvioFormulario),
      status,
      dataEnvio: status === StatusEnvio.Falhou ? undefined : disparo.dataDisparo,
      dataExpiracao: disparo.dataLimite,
      dataResposta: status === StatusEnvio.Respondido ? dia.toISOString() : undefined,
    }
  })
})

const comentarios = [
  'Gostaria de mais aulas práticas e visitas técnicas.',
  'Os professores foram muito atenciosos durante todo o curso.',
  'Seria bom ter mais parcerias com empresas da região para estágio.',
  'A biblioteca poderia ficar aberta até mais tarde.',
  'O curso me preparou bem para o mercado de trabalho.',
  'Senti falta de disciplinas sobre tecnologia e inovação.',
  'Ótima experiência, recomendo a UGB para quem quer estudar na região.',
  'Poderia haver mais apoio na busca pelo primeiro emprego.',
  'Os laboratórios precisam de equipamentos mais novos.',
  'Gostaria de cursos de extensão para ex-alunos.',
  'A coordenação sempre esteve disponível para ajudar.',
  'Mais eventos com ex-alunos seriam uma boa ideia.',
]

export const respostas: Resposta[] = envios
  .filter((envio) => envio.status === StatusEnvio.Respondido)
  .flatMap((envio) =>
    formularioPerguntas
      .filter((f) => f.idFormulario === envio.idFormulario)
      .flatMap(({ idPergunta }): Omit<Resposta, 'idResposta'>[] => {
        const pergunta = perguntas.find((p) => p.idPergunta === idPergunta)
        const id = envio.idEnvioFormulario
        if (!pergunta || (!pergunta.obrigatoria && sorteio(id, idPergunta) < 0.2)) return []

        const base = { idEnvioFormulario: id, idPergunta }
        const r = sorteio(id, idPergunta + 100)
        switch (pergunta.tipo) {
          case TipoPergunta.EscolhaUnica:
            return [{ ...base, idOpcao: Math.min(pergunta.opcoes.length - 1, Math.floor(r ** 1.4 * pergunta.opcoes.length)) }]
          case TipoPergunta.MultiplaEscolha: {
            const marcadas = pergunta.opcoes.map((_, i) => i).filter((i) => sorteio(id, idPergunta * 10 + i) < 0.3 + i * 0.1)
            return (marcadas.length ? marcadas : [0]).map((idOpcao) => ({ ...base, idOpcao }))
          }
          case TipoPergunta.Nota: {
            const escala = pergunta.escala ?? { minimo: 1, maximo: 5 }
            const faixa = escala.maximo - escala.minimo + 1
            return [{ ...base, valorNumero: escala.minimo + Math.min(faixa - 1, Math.floor((1 - r ** 2.2) * faixa)) }]
          }
          case TipoPergunta.SimNao:
            return [{ ...base, valorBooleano: r < 0.64 }]
          default:
            return r < 0.65 ? [{ ...base, valorTexto: comentarios[Math.floor(sorteio(id, 7) * comentarios.length)] }] : []
        }
      }),
  )
  .map((resposta, i) => ({ ...resposta, idResposta: i + 1 }))
