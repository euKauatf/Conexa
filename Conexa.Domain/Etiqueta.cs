using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Conexa.Domain.Enum;


namespace Conexa.Domain
{
    public class Etiqueta
    {
        public int IdEtiqueta { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string Descricao { get; set; }= string.Empty;
        public DateTime DataCriacao { get; set; } = DateTime.UtcNow;

        public CorEtiquetaEnum Cor { get; set; }
        public TipoEtiquetaEnum Tipo { get; set; }

        public ICollection<EtiquetaCurso> Cursos { get; set; } = new List<EtiquetaCurso>();
        public ICollection<EtiquetaPeriodoLetivo> PeriodosLetivos { get; set; } = new List<EtiquetaPeriodoLetivo>();
        public ICollection<EtiquetaPeriodoLetivo> Situacoes { get; set; } = new List<EtiquetaPeriodoLetivo>();
        public ICollection<EtiquetaPergunta> Perguntas { get; set; } = new List<EtiquetaPergunta>();
        public ICollection<EtiquetaFormulario> Formularios { get; set; } = new List<EtiquetaFormulario>();
        public ICollection<DisparoEtiqueta> Disparos { get; set; } = new List<DisparoEtiqueta>();
    }
}
