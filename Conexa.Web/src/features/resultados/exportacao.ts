import { rotuloTipoPergunta, TipoPergunta } from '@/domain'
import { gerarCsv } from '@/shared/utils/csv'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { explicacaoDaProtecao, media, percentual, rotuloDaContagem } from './formatos'
import type { ResultadoFormulario, TabelaAnonima } from './types'

export function csvDoResumo(resultado: ResultadoFormulario, recorte: string): string {
  const { participacao } = resultado
  const linhas: (string | number)[][] = [
    ['Formulário', resultado.titulo],
    ['Recorte', recorte],
    ['Enviados', participacao.enviados],
    ['Chegaram', participacao.entregues],
    ['Respostas', participacao.respondidos],
    ['Pessoas que responderam', participacao.pessoas],
    ['Taxa de resposta', percentual(participacao.respondidos, participacao.entregues)],
    [],
    ['Pergunta', 'Tipo', 'Resposta', 'Quantidade', 'Percentual'],
  ]

  for (const pergunta of resultado.perguntas) {
    const texto = textoSemFormatacao(pergunta.texto)
    const tipo = rotuloTipoPergunta[pergunta.tipo]
    if (pergunta.respondidas === 0) {
      linhas.push([texto, tipo, 'Nenhuma resposta', 0, ''])
      continue
    }
    if (pergunta.protecao !== 'nenhuma') {
      linhas.push([texto, tipo, `Oculto: ${explicacaoDaProtecao[pergunta.protecao]}`, '', ''])
      continue
    }
    if (pergunta.tipo === TipoPergunta.TextoLivre) {
      for (const comentario of pergunta.textos) linhas.push([texto, tipo, comentario, '', ''])
      continue
    }
    pergunta.contagens.forEach((contagem, indice) =>
      linhas.push([texto, tipo, rotuloDaContagem(pergunta, contagem.rotulo, indice), contagem.quantidade, percentual(contagem.quantidade, pergunta.respondidas)]),
    )
    if (pergunta.media !== undefined) linhas.push([texto, tipo, 'Média', media(pergunta.media), ''])
  }

  return gerarCsv(linhas)
}

export function csvDasRespostas(tabela: TabelaAnonima): string {
  return gerarCsv([tabela.colunas, ...tabela.linhas])
}
