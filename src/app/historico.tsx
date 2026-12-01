
import { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { useLifestyle } from "../context/LifestyleContext";
import {
  cores,
  espacamento,
  arredondamento,
} from "../styles/tema";

/*
 * Categorias disponíveis no histórico.
 */
type TipoRegistro = "agua" | "cafe" | "estudos" | "metas";

type FiltroHistorico = "todos" | TipoRegistro;

/*
 * Estrutura padronizada para apresentar os registros.
 * Assim conseguimos reunir informações de tipos diferentes
 * em uma única lista.
 */
type ItemHistorico = {
  id: string;
  tipo: TipoRegistro;
  titulo: string;
  descricao: string;
  dataHora: string;
  complemento?: string;
  status?: string;
};

/*
 * Filtros apresentados na tela.
 */
const filtros: {
  valor: FiltroHistorico;
  titulo: string;
}[] = [
  { valor: "todos", titulo: "Todos" },
  { valor: "agua", titulo: "Água" },
  { valor: "cafe", titulo: "Café" },
  { valor: "estudos", titulo: "Estudos" },
  { valor: "metas", titulo: "Metas" },
];

/*
 * Identifica o nome da categoria para apresentação.
 */
function nomeTipo(tipo: TipoRegistro): string {
  const nomes: Record<TipoRegistro, string> = {
    agua: "ÁGUA",
    cafe: "CAFÉ",
    estudos: "ESTUDOS",
    metas: "META",
  };

  return nomes[tipo];
}

/*
 * Formata a data para o padrão brasileiro.
 */
function formatarData(data: string): string {
  const dataConvertida = new Date(data);

  if (Number.isNaN(dataConvertida.getTime())) {
    return "Data não disponível";
  }

  return dataConvertida.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

/*
 * Apresenta o horário em formato de 24 horas.
 */
function formatarHora(data: string): string {
  const dataConvertida = new Date(data);

  if (Number.isNaN(dataConvertida.getTime())) {
    return "--:--";
  }

  return dataConvertida.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/*
 * Converte minutos em horas e minutos.
 */
function formatarDuracao(minutos: number): string {
  const horas = Math.floor(minutos / 60);
  const minutosRestantes = minutos % 60;

  if (horas === 0) {
    return `${minutosRestantes} min`;
  }

  if (minutosRestantes === 0) {
    return `${horas}h`;
  }

  return `${horas}h ${minutosRestantes}min`;
}

/*
 * Tela de histórico de atividades do LifeStyle.
 */
export default function Historico() {
  const {
    dados,
    carregando,
    erro,
    excluirAgua,
    excluirCafe,
    excluirEstudo,
    excluirMeta,
  } = useLifestyle();

  const [filtro, setFiltro] = useState<FiltroHistorico>("todos");

  /*
   * Transforma os quatro tipos de dados em uma lista única.
   * Os registros são ordenados do mais recente para o mais antigo.
   */
  const registros = useMemo<ItemHistorico[]>(() => {
    const registrosAgua: ItemHistorico[] = dados.agua.map(
      (registro) => ({
        id: registro.id,
        tipo: "agua",
        titulo: "Consumo de água",
        descricao: `${registro.quantidadeMl.toLocaleString("pt-BR")} ml registrados`,
        dataHora: registro.dataHora,
        complemento: "Hidratação",
      })
    );

    const registrosCafe: ItemHistorico[] = dados.cafes.map(
      (registro) => ({
        id: registro.id,
        tipo: "cafe",
        titulo: "Consumo de café",
        descricao: `${registro.quantidade} ${
          registro.quantidade === 1 ? "xícara" : "xícaras"
        } registradas`,
        dataHora: registro.dataHora,
        complemento: "Consumo",
      })
    );

    const registrosEstudo: ItemHistorico[] = dados.estudos.map(
      (registro) => ({
        id: registro.id,
        tipo: "estudos",
        titulo: registro.materia,
        descricao: formatarDuracao(registro.duracaoMinutos),
        dataHora: registro.dataHora,
        complemento: registro.observacao,
      })
    );

    const registrosMetas: ItemHistorico[] = dados.metas.map(
      (meta) => ({
        id: meta.id,
        tipo: "metas",
        titulo: meta.titulo,
        descricao: `${meta.progresso} / ${meta.objetivo} ${meta.unidade}`,
        dataHora: meta.criadaEm,
        complemento: meta.descricao,
        status: meta.concluida ? "Concluída" : "Em andamento",
      })
    );

    return [
      ...registrosAgua,
      ...registrosCafe,
      ...registrosEstudo,
      ...registrosMetas,
    ].sort((a, b) => {
      return (
        new Date(b.dataHora).getTime() -
        new Date(a.dataHora).getTime()
      );
    });
  }, [dados.agua, dados.cafes, dados.estudos, dados.metas]);

  /*
   * Calcula a quantidade de registros por categoria.
   */
  const resumo = useMemo(() => ({
    total: registros.length,
    agua: dados.agua.length,
    cafe: dados.cafes.length,
    estudos: dados.estudos.length,
    metas: dados.metas.length,
  }), [registros.length, dados.agua.length, dados.cafes.length,
    dados.estudos.length, dados.metas.length]);

  /*
   * Apresenta somente os registros da categoria selecionada.
   */
  const registrosFiltrados = useMemo(() => {
    if (filtro === "todos") {
      return registros;
    }

    return registros.filter((registro) => registro.tipo === filtro);
  }, [registros, filtro]);

  /*
   * Solicita confirmação antes de excluir qualquer registro.
   * Cada categoria utiliza sua própria função do contexto.
   */
  function confirmarExclusao(registro: ItemHistorico) {
    Alert.alert(
      "Excluir registro",
      `Deseja realmente excluir "${registro.titulo}"? Essa ação não poderá ser desfeita.`,
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => {
            switch (registro.tipo) {
              case "agua":
                excluirAgua(registro.id);
                break;

              case "cafe":
                excluirCafe(registro.id);
                break;

              case "estudos":
                excluirEstudo(registro.id);
                break;

              case "metas":
                excluirMeta(registro.id);
                break;
            }
          },
        },
      ]
    );
  }

  /*
   * Evita apresentar informações antes de recuperar os dados.
   */
  if (carregando) {
    return (
      <SafeAreaView style={estilos.carregamento}>
        <Text style={estilos.textoCarregamento}>
          Preparando seu histórico...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={estilos.tela} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={estilos.conteudo}
      >
        {/* Cabeçalho e retorno à tela principal. */}
        <View style={estilos.cabecalho}>
          <View style={estilos.linhaCabecalho}>
            <Pressable
              style={estilos.botaoVoltar}
              onPress={() => router.replace("/")}
            >
              <Text style={estilos.textoVoltar}>‹</Text>
            </Pressable>

            <View style={estilos.identificacao}>
              <Text style={estilos.nomeAplicativo}>
                LifeStyle
              </Text>

              <Text style={estilos.subtituloAplicativo}>
                ACOMPANHE SUA EVOLUÇÃO
              </Text>
            </View>
          </View>

          <Text style={estilos.tituloPrincipal}>
            Meu histórico
          </Text>

          <Text style={estilos.textoAuxiliar}>
            Suas atividades reunidas em um só lugar.
          </Text>
        </View>

        {/* Resumo geral dos registros cadastrados. */}
        <View style={estilos.cartaoTotal}>
          <Text style={estilos.rotuloTotal}>
            TOTAL DE REGISTROS
          </Text>

          <Text style={estilos.valorTotal}>
            {resumo.total}
          </Text>

          <Text style={estilos.legendaTotal}>
            Atividades e metas cadastradas no aplicativo.
          </Text>
        </View>

        {/* Quantidade de registros em cada categoria. */}
        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>
            Resumo das atividades
          </Text>

          <View style={estilos.gradeResumo}>
            <View style={estilos.cartaoResumo}>
              <Text style={estilos.rotuloResumo}>ÁGUA</Text>
              <Text style={estilos.valorResumo}>{resumo.agua}</Text>
              <Text style={estilos.legendaResumo}>Registros</Text>
            </View>

            <View style={estilos.cartaoResumo}>
              <Text style={estilos.rotuloResumo}>CAFÉ</Text>
              <Text style={estilos.valorResumo}>{resumo.cafe}</Text>
              <Text style={estilos.legendaResumo}>Registros</Text>
            </View>

            <View style={estilos.cartaoResumo}>
              <Text style={estilos.rotuloResumo}>ESTUDOS</Text>
              <Text style={estilos.valorResumo}>{resumo.estudos}</Text>
              <Text style={estilos.legendaResumo}>Sessões</Text>
            </View>

            <View style={estilos.cartaoResumo}>
              <Text style={estilos.rotuloResumo}>METAS</Text>
              <Text style={estilos.valorResumo}>{resumo.metas}</Text>
              <Text style={estilos.legendaResumo}>Cadastradas</Text>
            </View>
          </View>
        </View>

        {/* Filtros para consultar cada categoria. */}
        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>
            Filtrar atividades
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={estilos.listaFiltros}
          >
            {filtros.map((item) => {
              const selecionado = filtro === item.valor;

              return (
                <Pressable
                  key={item.valor}
                  style={[
                    estilos.botaoFiltro,
                    selecionado && estilos.filtroSelecionado,
                  ]}
                  onPress={() => setFiltro(item.valor)}
                >
                  <Text
                    style={[
                      estilos.textoFiltro,
                      selecionado && estilos.textoFiltroSelecionado,
                    ]}
                  >
                    {item.titulo}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Lista cronológica dos registros. */}
        <View style={estilos.secao}>
          <View style={estilos.linhaLista}>
            <View>
              <Text style={estilos.tituloSecao}>
                Atividades registradas
              </Text>

              <Text style={estilos.textoSecao}>
                {registrosFiltrados.length} registro(s) encontrado(s)
              </Text>
            </View>
          </View>

          {registrosFiltrados.length === 0 ? (
            <View style={estilos.estadoVazio}>
              <Text style={estilos.tituloVazio}>
                Nenhum registro encontrado
              </Text>

              <Text style={estilos.textoVazio}>
                {filtro === "todos"
                  ? "Suas atividades aparecerão aqui assim que você começar a registrá-las."
                  : "Não existem registros nesta categoria. Experimente outro filtro."}
              </Text>
            </View>
          ) : (
            <View style={estilos.listaRegistros}>
              {registrosFiltrados.map((registro) => (
                <View
                  key={`${registro.tipo}-${registro.id}`}
                  style={estilos.cartaoRegistro}
                >
                  {/* Categoria, data e horário. */}
                  <View style={estilos.linhaRegistro}>
                    <View style={estilos.identificacaoRegistro}>
                      <Text style={estilos.categoriaRegistro}>
                        {nomeTipo(registro.tipo)}
                      </Text>

                      <Text style={estilos.dataRegistro}>
                        {formatarData(registro.dataHora)}
                      </Text>
                    </View>

                    <Text style={estilos.horarioRegistro}>
                      {formatarHora(registro.dataHora)}
                    </Text>
                  </View>

                  {/* Informações principais da atividade. */}
                  <Text style={estilos.tituloRegistro}>
                    {registro.titulo}
                  </Text>

                  <Text style={estilos.descricaoRegistro}>
                    {registro.descricao}
                  </Text>

                  {registro.complemento ? (
                    <Text style={estilos.complementoRegistro}>
                      {registro.complemento}
                    </Text>
                  ) : null}

                  {registro.status ? (
                    <View style={estilos.seloStatus}>
                      <Text style={estilos.textoStatus}>
                        {registro.status}
                      </Text>
                    </View>
                  ) : null}

                  {/* Exclusão individual com confirmação. */}
                  <View style={estilos.linhaAcoes}>
                    <Pressable
                      style={estilos.botaoExcluir}
                      onPress={() => confirmarExclusao(registro)}
                    >
                      <Text style={estilos.textoExcluir}>
                        Excluir registro
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Exibe eventuais problemas no armazenamento. */}
        {erro !== null && (
          <View style={estilos.avisoErro}>
            <Text style={estilos.textoErro}>{erro}</Text>
          </View>
        )}

        <Text style={estilos.rodape}>
          Cada registro representa um passo da sua evolução.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

/*
 * Estilos da tela de histórico.
 * As cores e medidas seguem o tema central do LifeStyle.
 */
const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundo,
  },

  carregamento: {
    flex: 1,
    backgroundColor: cores.fundo,
    justifyContent: "center",
    alignItems: "center",
  },

  textoCarregamento: {
    color: cores.texto,
    fontSize: 16,
  },

  conteudo: {
    paddingHorizontal: espacamento.grande,
    paddingTop: espacamento.medio,
    paddingBottom: 40,
  },

  cabecalho: {
    marginBottom: espacamento.grande,
  },

  linhaCabecalho: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
  },

  botaoVoltar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  textoVoltar: {
    color: cores.verdeClaro,
    fontSize: 30,
    lineHeight: 34,
  },

  identificacao: {
    flex: 1,
  },

  nomeAplicativo: {
    color: cores.texto,
    fontSize: 20,
    fontWeight: "800",
  },

  subtituloAplicativo: {
    color: cores.verdeClaro,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginTop: 3,
  },

  tituloPrincipal: {
    color: cores.texto,
    fontSize: 29,
    fontWeight: "800",
  },

  textoAuxiliar: {
    color: cores.textoSecundario,
    fontSize: 13,
    marginTop: 7,
  },

  cartaoTotal: {
    backgroundColor: cores.superficieClara,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.grande,
    padding: espacamento.grande,
  },

  rotuloTotal: {
    color: cores.textoSecundario,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  valorTotal: {
    color: cores.verdeClaro,
    fontSize: 42,
    fontWeight: "800",
    marginTop: 8,
  },

  legendaTotal: {
    color: cores.textoSecundario,
    fontSize: 11,
    marginTop: 5,
  },

  secao: {
    marginTop: 30,
  },

  tituloSecao: {
    color: cores.texto,
    fontSize: 19,
    fontWeight: "700",
  },

  textoSecao: {
    color: cores.textoSecundario,
    fontSize: 11,
    marginTop: 5,
  },

  gradeResumo: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
    marginTop: 15,
  },

  cartaoResumo: {
    width: "48.3%",
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.medio,
    padding: 15,
  },

  rotuloResumo: {
    color: cores.verdeClaro,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },

  valorResumo: {
    color: cores.texto,
    fontSize: 28,
    fontWeight: "800",
    marginTop: 10,
  },

  legendaResumo: {
    color: cores.textoSecundario,
    fontSize: 10,
    marginTop: 3,
  },

  listaFiltros: {
    gap: 8,
    paddingVertical: 14,
  },

  botaoFiltro: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 20,
    paddingHorizontal: 17,
    paddingVertical: 10,
  },

  filtroSelecionado: {
    backgroundColor: cores.verde,
    borderColor: cores.verde,
  },

  textoFiltro: {
    color: cores.textoSecundario,
    fontSize: 11,
    fontWeight: "600",
  },

  textoFiltroSelecionado: {
    color: cores.branco,
  },

  linhaLista: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  listaRegistros: {
    gap: 13,
    marginTop: 15,
  },

  cartaoRegistro: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.grande,
    padding: espacamento.medio,
  },

  linhaRegistro: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },

  identificacaoRegistro: {
    flex: 1,
  },

  categoriaRegistro: {
    color: cores.verdeClaro,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
  },

  dataRegistro: {
    color: cores.textoSecundario,
    fontSize: 10,
    marginTop: 6,
  },

  horarioRegistro: {
    color: cores.verdeClaro,
    fontSize: 11,
    fontWeight: "700",
  },

  tituloRegistro: {
    color: cores.texto,
    fontSize: 16,
    fontWeight: "700",
    marginTop: 17,
  },

  descricaoRegistro: {
    color: cores.verdeClaro,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 6,
  },

  complementoRegistro: {
    color: cores.textoSecundario,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 9,
  },

  seloStatus: {
    alignSelf: "flex-start",
    backgroundColor: cores.superficieClara,
    borderRadius: 15,
    paddingHorizontal: 11,
    paddingVertical: 7,
    marginTop: 12,
  },

  textoStatus: {
    color: cores.verdeClaro,
    fontSize: 10,
    fontWeight: "700",
  },

  linhaAcoes: {
    flexDirection: "row",
    justifyContent: "flex-end",
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    marginTop: 15,
    paddingTop: 12,
  },

  botaoExcluir: {
    backgroundColor: "#351D1D",
    borderRadius: arredondamento.pequeno,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },

  textoExcluir: {
    color: cores.erro,
    fontSize: 11,
    fontWeight: "700",
  },

  estadoVazio: {
    backgroundColor: cores.superficie,
    borderRadius: arredondamento.grande,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 25,
    alignItems: "center",
    marginTop: 15,
  },

  tituloVazio: {
    color: cores.texto,
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },

  textoVazio: {
    color: cores.textoSecundario,
    fontSize: 11,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 8,
  },

  avisoErro: {
    backgroundColor: "#351D1D",
    borderRadius: arredondamento.pequeno,
    padding: espacamento.medio,
    marginTop: 20,
  },

  textoErro: {
    color: cores.erro,
    fontSize: 12,
    lineHeight: 18,
  },

  rodape: {
    color: cores.textoSecundario,
    fontSize: 10,
    textAlign: "center",
    marginTop: 30,
  },
});
