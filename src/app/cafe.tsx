/*
 * Tela de acompanhamento de café do LifeStyle.
 *
 * Permite registrar o consumo diário, consultar o histórico
 * e excluir lançamentos com confirmação.
 *
 * Os registros são compartilhados pelo LifestyleContext
 * e armazenados automaticamente no dispositivo.
 */

import { useMemo, useState } from "react";

import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { useLifestyle } from "../context/LifestyleContext";
import { arredondamento, cores, espacamento } from "../styles/tema";

// Referência visual de consumo diário, não um limite médico.
const META_CAFE = 3;

/*
 * Verifica se um registro pertence ao dia atual.
 * A comparação utiliza a data local do dispositivo.
 */
function registroEhDeHoje(dataHora: string): boolean {
  const dataRegistro = new Date(dataHora);
  const hoje = new Date();

  return (
    dataRegistro.getDate() === hoje.getDate() &&
    dataRegistro.getMonth() === hoje.getMonth() &&
    dataRegistro.getFullYear() === hoje.getFullYear()
  );
}

/*
 * Formata a data e o horário para exibição no histórico.
 */
function formatarData(dataHora: string): string {
  const data = new Date(dataHora);

  return `${data.toLocaleDateString("pt-BR")} às ${data.toLocaleTimeString(
    "pt-BR",
    {
      hour: "2-digit",
      minute: "2-digit",
    }
  )}`;
}

export default function TelaCafe() {
  // Acessa os registros e as funções compartilhadas do aplicativo.
  const {
    dados,
    carregando,
    erro,
    registrarCafe,
    excluirCafe,
  } = useLifestyle();

  // Armazena a quantidade digitada no campo personalizado.
  const [quantidade, setQuantidade] = useState("");

  /*
   * Soma os cafés registrados hoje.
   * O histórico completo permanece disponível abaixo.
   */
  const totalHoje = useMemo(() => {
    return dados.cafes
      .filter((registro) => registroEhDeHoje(registro.dataHora))
      .reduce((total, registro) => total + registro.quantidade, 0);
  }, [dados.cafes]);

  // Calcula o percentual em relação à referência diária.
  const percentual = Math.min(
    (totalHoje / META_CAFE) * 100,
    100
  );

  // Calcula quanto falta para alcançar a referência.
  const restante = Math.max(META_CAFE - totalHoje, 0);

  /*
   * Valida a quantidade e registra o consumo.
   * É utilizada pelos botões rápidos e pelo campo personalizado.
   */
  function adicionarRegistro(valor: number) {
    if (!Number.isInteger(valor) || valor <= 0) {
      Alert.alert(
        "Quantidade inválida",
        "Informe uma quantidade inteira maior que zero."
      );

      return;
    }

    if (valor > 10) {
      Alert.alert(
        "Quantidade muito alta",
        "Confira a quantidade informada antes de registrar."
      );

      return;
    }

    registrarCafe(valor);
    setQuantidade("");

    Alert.alert(
      "Registro adicionado",
      `${valor} ${valor === 1 ? "café foi registrado" : "cafés foram registrados"} com sucesso.`
    );
  }

  /*
   * Converte o valor digitado em número.
   */
  function adicionarQuantidadeDigitada() {
    const valor = Number(quantidade.trim().replace(",", "."));

    adicionarRegistro(valor);
  }

  /*
   * Solicita confirmação antes de excluir.
   * A versão web utiliza a confirmação do navegador.
   * Android e iOS utilizam o Alert do React Native.
   */
  function confirmarExclusao(id: string, valor: number) {
    const mensagem = `Deseja realmente excluir ${valor} ${
      valor === 1 ? "café" : "cafés"
    } deste registro?`;

    if (Platform.OS === "web") {
      const confirmou = window.confirm(
        `Excluir registro?\n\n${mensagem}`
      );

      if (confirmou) {
        excluirCafe(id);
      }

      return;
    }

    Alert.alert("Excluir registro?", mensagem, [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Excluir",
        style: "destructive",
        onPress: () => excluirCafe(id),
      },
    ]);
  }

  // Ordena o histórico do registro mais recente para o mais antigo.
  const historico = useMemo(() => {
    return [...dados.cafes].sort(
      (a, b) =>
        new Date(b.dataHora).getTime() -
        new Date(a.dataHora).getTime()
    );
  }, [dados.cafes]);

  // Exibe o carregamento enquanto os dados são recuperados.
  if (carregando) {
    return (
      <SafeAreaView style={estilos.tela}>
        <Text style={estilos.textoCarregamento}>
          Carregando seus registros...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={estilos.tela} edges={["top"]}>
      <ScrollView
        contentContainerStyle={estilos.conteudo}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho e navegação de retorno. */}
        <Pressable
          style={estilos.botaoVoltar}
          onPress={() => router.back()}
        >
          <Text style={estilos.textoVoltar}>‹ Voltar</Text>
        </Pressable>

        <View style={estilos.cabecalho}>
          <Text style={estilos.identificacao}>LIFESTYLE / HÁBITOS</Text>

          <Text style={estilos.titulo}>Café</Text>

          <Text style={estilos.subtitulo}>
            Acompanhe seu consumo ao longo do dia.
          </Text>
        </View>

        {/* Cartão principal com o resumo diário. */}
        <View style={estilos.cartaoResumo}>
          <Text style={estilos.rotuloResumo}>
            CONSUMO DE HOJE
          </Text>

          <View style={estilos.linhaTotal}>
            <Text style={estilos.numeroTotal}>{totalHoje}</Text>

            <Text style={estilos.unidadeTotal}>
              {totalHoje === 1 ? "café" : "cafés"}
            </Text>
          </View>

          <View style={estilos.trilhoProgresso}>
            <View
              style={[
                estilos.progresso,
                { width: `${percentual}%` },
              ]}
            />
          </View>

          <View style={estilos.linhaResumo}>
            <Text style={estilos.textoAuxiliar}>
              Referência: {META_CAFE} cafés por dia
            </Text>

            <Text style={estilos.textoDestaque}>
              {restante === 0
                ? "Referência alcançada"
                : `Faltam ${restante}`}
            </Text>
          </View>

          <Text style={estilos.observacao}>
            Essa referência é apenas um indicador configurável do aplicativo,
            não uma recomendação de consumo.
          </Text>
        </View>

        {/* Área de registro rápido. */}
        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>
            Registrar consumo
          </Text>

          <Text style={estilos.descricaoSecao}>
            Escolha uma quantidade para adicionar ao seu histórico.
          </Text>

          <View style={estilos.gradeBotoes}>
            {[1, 2, 3].map((valor) => (
              <Pressable
                key={valor}
                style={({ pressed }) => [
                  estilos.botaoRapido,
                  pressed && estilos.botaoPressionado,
                ]}
                onPress={() => adicionarRegistro(valor)}
              >
                <Text style={estilos.numeroBotao}>
                  +{valor}
                </Text>

                <Text style={estilos.textoBotao}>
                  {valor === 1 ? "café" : "cafés"}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Campo para registrar uma quantidade personalizada. */}
          <View style={estilos.cartaoPersonalizado}>
            <Text style={estilos.rotuloCampo}>
              QUANTIDADE PERSONALIZADA
            </Text>

            <View style={estilos.linhaPersonalizada}>
              <TextInput
                style={estilos.campoQuantidade}
                value={quantidade}
                onChangeText={(texto) =>
                  setQuantidade(texto.replace(/[^0-9]/g, ""))
                }
                placeholder="Ex.: 4"
                placeholderTextColor={cores.textoSecundario}
                keyboardType="number-pad"
                maxLength={2}
              />

              <Pressable
                style={estilos.botaoAdicionar}
                onPress={adicionarQuantidadeDigitada}
              >
                <Text style={estilos.textoAdicionar}>
                  Adicionar
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Histórico de todos os registros realizados. */}
        <View style={estilos.secao}>
          <View style={estilos.cabecalhoHistorico}>
            <View>
              <Text style={estilos.tituloSecao}>
                Histórico
              </Text>

              <Text style={estilos.descricaoSecao}>
                Seus registros de consumo.
              </Text>
            </View>

            <Text style={estilos.contadorHistorico}>
              {historico.length} registros
            </Text>
          </View>

          {historico.length === 0 ? (
            <View style={estilos.cartaoVazio}>
              <Text style={estilos.textoVazio}>
                Nenhum café registrado ainda.
              </Text>

              <Text style={estilos.textoVazioSecundario}>
                Seus lançamentos aparecerão aqui.
              </Text>
            </View>
          ) : (
            <View style={estilos.listaHistorico}>
              {historico.map((registro) => (
                <View
                  key={registro.id}
                  style={estilos.itemHistorico}
                >
                  <View style={estilos.informacoesRegistro}>
                    <Text style={estilos.quantidadeRegistro}>
                      {registro.quantidade}{" "}
                      {registro.quantidade === 1 ? "café" : "cafés"}
                    </Text>

                    <Text style={estilos.dataRegistro}>
                      {formatarData(registro.dataHora)}
                    </Text>
                  </View>

                  {/* Cada lançamento possui seu próprio botão de exclusão. */}
                  <Pressable
                    style={estilos.botaoExcluir}
                    onPress={() =>
                      confirmarExclusao(
                        registro.id,
                        registro.quantidade
                      )
                    }
                  >
                    <Text style={estilos.textoExcluir}>
                      Excluir
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Apresenta possíveis falhas de armazenamento. */}
        {erro !== null && (
          <View style={estilos.avisoErro}>
            <Text style={estilos.textoErro}>
              {erro}
            </Text>
          </View>
        )}

        <Text style={estilos.rodape}>
          LIFESTYLE — ÁGUA, CAFÉ E DISCIPLINA
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

/*
 * Estilos da tela.
 * As cores, os espaçamentos e os arredondamentos
 * são reaproveitados do tema central do aplicativo.
 */
const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundo,
  },

  conteudo: {
    padding: espacamento.grande,
    paddingBottom: 45,
  },

  textoCarregamento: {
    color: cores.texto,
    textAlign: "center",
    marginTop: 40,
    fontSize: 14,
  },

  botaoVoltar: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingRight: 16,
  },

  textoVoltar: {
    color: cores.verdeClaro,
    fontSize: 14,
    fontWeight: "700",
  },

  cabecalho: {
    marginTop: 18,
    marginBottom: 25,
  },

  identificacao: {
    color: cores.verdeClaro,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },

  titulo: {
    color: cores.texto,
    fontSize: 34,
    fontWeight: "800",
    marginTop: 8,
  },

  subtitulo: {
    color: cores.textoSecundario,
    fontSize: 13,
    marginTop: 7,
  },

  cartaoResumo: {
    backgroundColor: cores.superficie,
    borderRadius: arredondamento.grande,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: espacamento.grande,
  },

  rotuloResumo: {
    color: cores.textoSecundario,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  linhaTotal: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 12,
    marginBottom: 18,
  },

  numeroTotal: {
    color: cores.texto,
    fontSize: 48,
    fontWeight: "800",
  },

  unidadeTotal: {
    color: cores.verdeClaro,
    fontSize: 17,
    fontWeight: "700",
    marginLeft: 10,
  },

  trilhoProgresso: {
    height: 9,
    backgroundColor: cores.superficieClara,
    borderRadius: 10,
    overflow: "hidden",
  },

  progresso: {
    height: "100%",
    backgroundColor: cores.verde,
    borderRadius: 10,
  },

  linhaResumo: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    marginTop: 13,
    gap: 8,
  },

  textoAuxiliar: {
    color: cores.textoSecundario,
    fontSize: 11,
  },

  textoDestaque: {
    color: cores.verdeClaro,
    fontSize: 11,
    fontWeight: "800",
  },

  observacao: {
    color: cores.textoSecundario,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 15,
  },

  secao: {
    marginTop: 30,
  },

  tituloSecao: {
    color: cores.texto,
    fontSize: 19,
    fontWeight: "800",
  },

  descricaoSecao: {
    color: cores.textoSecundario,
    fontSize: 12,
    marginTop: 6,
  },

  gradeBotoes: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },

  botaoRapido: {
    flex: 1,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.medio,
    paddingVertical: 19,
    alignItems: "center",
  },

  botaoPressionado: {
    opacity: 0.7,
    backgroundColor: cores.superficieClara,
  },

  numeroBotao: {
    color: cores.verdeClaro,
    fontSize: 22,
    fontWeight: "800",
  },

  textoBotao: {
    color: cores.textoSecundario,
    fontSize: 11,
    marginTop: 5,
  },

  cartaoPersonalizado: {
    backgroundColor: cores.superficie,
    borderRadius: arredondamento.medio,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: espacamento.medio,
    marginTop: 14,
  },

  rotuloCampo: {
    color: cores.textoSecundario,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 12,
  },

  linhaPersonalizada: {
    flexDirection: "row",
    gap: 10,
  },

  campoQuantidade: {
    flex: 1,
    backgroundColor: cores.fundo,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.pequeno,
    color: cores.texto,
    fontSize: 16,
    paddingHorizontal: 14,
    minHeight: 48,
  },

  botaoAdicionar: {
    backgroundColor: cores.verde,
    borderRadius: arredondamento.pequeno,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
  },

  textoAdicionar: {
    color: cores.branco,
    fontSize: 12,
    fontWeight: "800",
  },

  cabecalhoHistorico: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },

  contadorHistorico: {
    color: cores.verdeClaro,
    fontSize: 10,
    fontWeight: "700",
  },

  cartaoVazio: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.medio,
    padding: espacamento.grande,
    marginTop: 17,
    alignItems: "center",
  },

  textoVazio: {
    color: cores.texto,
    fontSize: 13,
    fontWeight: "700",
  },

  textoVazioSecundario: {
    color: cores.textoSecundario,
    fontSize: 11,
    marginTop: 7,
  },

  listaHistorico: {
    marginTop: 17,
    gap: 10,
  },

  itemHistorico: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.medio,
    padding: espacamento.medio,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  informacoesRegistro: {
    flex: 1,
  },

  quantidadeRegistro: {
    color: cores.texto,
    fontSize: 14,
    fontWeight: "800",
  },

  dataRegistro: {
    color: cores.textoSecundario,
    fontSize: 10,
    marginTop: 5,
  },

  botaoExcluir: {
    backgroundColor: "#351D1D",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: arredondamento.pequeno,
  },

  textoExcluir: {
    color: cores.erro,
    fontSize: 11,
    fontWeight: "800",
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
  },

  rodape: {
    color: cores.textoSecundario,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.2,
    textAlign: "center",
    marginTop: 35,
  },
});