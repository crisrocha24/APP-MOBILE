
import { useMemo, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";

import { useLifestyle } from "../context/LifestyleContext";
import {
  cores,
  espacamento,
  arredondamento,
} from "../styles/tema";

// Formata o tempo total de estudo em horas e minutos.
function formatarDuracao(totalMinutos: number) {
  const horas = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;

  if (horas === 0) return `${minutos} min`;
  if (minutos === 0) return `${horas} h`;

  return `${horas} h ${minutos} min`;
}

// Cartão reutilizável para apresentar uma estatística.
function CartaoEstatistica({
  titulo,
  valor,
  descricao,
}: {
  titulo: string;
  valor: string;
  descricao: string;
}) {
  return (
    <View style={estilos.cartaoEstatistica}>
      <Text style={estilos.estatisticaTitulo}>{titulo}</Text>
      <Text style={estilos.estatisticaValor}>{valor}</Text>
      <Text style={estilos.estatisticaDescricao}>
        {descricao}
      </Text>
    </View>
  );
}

export default function Perfil() {
  const {
    dados,
    carregando,
    erro,
    atualizarPerfil,
  } = useLifestyle();

  // Mantém os campos editáveis separados dos dados já salvos.
  const [nomeEditado, setNomeEditado] = useState("");
  const [editandoNome, setEditandoNome] = useState(false);
  const [processandoFoto, setProcessandoFoto] = useState(false);

  const perfil = dados.perfil;

  // Calcula os indicadores usando os registros armazenados.
  const estatisticas = useMemo(() => {
    const totalAgua = dados.agua.reduce(
      (total, registro) =>
        total + registro.quantidadeMl,
      0
    );

    const totalCafe = dados.cafes.reduce(
      (total, registro) =>
        total + registro.quantidade,
      0
    );

    const totalEstudo = dados.estudos.reduce(
      (total, registro) =>
        total + registro.duracaoMinutos,
      0
    );

    const metasConcluidas = dados.metas.filter(
      (meta) => meta.concluida
    ).length;

    return {
      totalAgua,
      totalCafe,
      totalEstudo,
      totalMetas: dados.metas.length,
      metasConcluidas,
    };
  }, [dados]);

  const litrosConsumidos = (
    estatisticas.totalAgua / 1000
  ).toLocaleString("pt-BR", {
    maximumFractionDigits: 2,
  });

  // Abre a galeria e permite escolher uma foto.
  async function selecionarFoto() {
    try {
      const resultado =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

      if (resultado.canceled || !resultado.assets[0]) {
        return;
      }

      setProcessandoFoto(true);

      const imagemSelecionada = resultado.assets[0];

      // Redimensiona a imagem para reduzir o espaço ocupado.
      const manipulador =
        ImageManipulator.ImageManipulator.manipulate(
          imagemSelecionada.uri
        );

      manipulador.resize({ width: 600 });

      const imagemProcessada =
        await manipulador.renderAsync();

      // Gera uma versão JPEG comprimida e em Base64.
      const imagemSalva = await imagemProcessada.saveAsync({
        compress: 0.7,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      });

      if (!imagemSalva.base64) {
        throw new Error(
          "Não foi possível converter a imagem."
        );
      }

      // A imagem fica independente do arquivo temporário da galeria.
      const fotoBase64 =
        `data:image/jpeg;base64,${imagemSalva.base64}`;

      atualizarPerfil(perfil.nome, fotoBase64);

      Alert.alert(
        "Foto atualizada",
        "Sua foto de perfil foi salva com sucesso."
      );
    } catch (erroFoto) {
      console.error("Erro ao selecionar foto:", erroFoto);

      Alert.alert(
        "Não foi possível atualizar a foto",
        "Tente escolher outra imagem."
      );
    } finally {
      setProcessandoFoto(false);
    }
  }

  // Solicita confirmação antes de remover a foto.
  function confirmarRemocaoFoto() {
    Alert.alert(
      "Remover foto",
      "Deseja realmente remover sua foto de perfil?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Remover",
          style: "destructive",
          onPress: () => {
            atualizarPerfil(perfil.nome, null);
          },
        },
      ]
    );
  }

  // Inicia a edição do nome.
  function iniciarEdicaoNome() {
    setNomeEditado(perfil.nome);
    setEditandoNome(true);
  }

  // Salva o nome sem modificar o identificador do usuário.
  function salvarNome() {
    const nomeFinal = nomeEditado.trim();

    if (!nomeFinal) {
      Alert.alert(
        "Nome obrigatório",
        "Digite um nome para o seu perfil."
      );
      return;
    }

    atualizarPerfil(nomeFinal, perfil.fotoUri);
    setEditandoNome(false);

    Alert.alert(
      "Perfil atualizado",
      "Seu nome foi salvo com sucesso."
    );
  }

  // Copia o identificador para facilitar seu uso.
  async function copiarIdentificador() {
    try {
      const Clipboard = await import("expo-clipboard");
      await Clipboard.setStringAsync(perfil.id);

      Alert.alert(
        "ID copiado",
        "O identificador do seu perfil foi copiado."
      );
    } catch {
      Alert.alert(
        "Identificador do perfil",
        perfil.id
      );
    }
  }

  return (
    <SafeAreaView style={estilos.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={estilos.conteudo}
      >
        {/* Cabeçalho e botão de retorno. */}
        <View style={estilos.cabecalho}>
          <Pressable
            style={estilos.botaoVoltar}
            onPress={() => router.replace("/")}
          >
            <Text style={estilos.textoVoltar}>
              ‹ Voltar
            </Text>
          </Pressable>

          <Text style={estilos.titulo}>Meu perfil</Text>

          <Text style={estilos.subtitulo}>
            Acompanhe sua jornada e suas conquistas.
          </Text>
        </View>

        {/* Cartão de identidade do usuário. */}
        <View style={estilos.cartaoPerfil}>
          <View style={estilos.areaAvatar}>
            {perfil.fotoUri ? (
              <Image
                source={{ uri: perfil.fotoUri }}
                style={estilos.avatarImagem}
              />
            ) : (
              <View style={estilos.avatar}>
                <Text style={estilos.avatarTexto}>
                  {perfil.nome.charAt(0).toUpperCase() || "U"}
                </Text>
              </View>
            )}

            <Pressable
              style={estilos.botaoFoto}
              onPress={selecionarFoto}
              disabled={processandoFoto}
            >
              <Text style={estilos.textoBotaoFoto}>
                {processandoFoto
                  ? "Processando..."
                  : "Alterar foto"}
              </Text>
            </Pressable>

            {perfil.fotoUri ? (
              <Pressable
                onPress={confirmarRemocaoFoto}
                style={estilos.botaoRemoverFoto}
              >
                <Text style={estilos.textoRemoverFoto}>
                  Remover foto
                </Text>
              </Pressable>
            ) : null}
          </View>

          <View style={estilos.informacoesPerfil}>
            {editandoNome ? (
              <>
                <TextInput
                  style={estilos.campoNome}
                  value={nomeEditado}
                  onChangeText={setNomeEditado}
                  placeholder="Digite seu nome"
                  placeholderTextColor={cores.textoSecundario}
                  maxLength={60}
                  autoFocus
                />

                <View style={estilos.acoesNome}>
                  <Pressable onPress={salvarNome}>
                    <Text style={estilos.textoSalvar}>
                      Salvar
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setEditandoNome(false)}
                  >
                    <Text style={estilos.textoCancelar}>
                      Cancelar
                    </Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <>
                <Text style={estilos.nomePerfil}>
                  {perfil.nome}
                </Text>

                <Pressable onPress={iniciarEdicaoNome}>
                  <Text style={estilos.textoEditarNome}>
                    Editar nome
                  </Text>
                </Pressable>
              </>
            )}

            <Text style={estilos.descricaoPerfil}>
              Seu espaço de evolução pessoal
            </Text>
          </View>

          <View style={estilos.indicadorAtivo}>
            <View style={estilos.pontoAtivo} />
            <Text style={estilos.textoAtivo}>Ativo</Text>
          </View>
        </View>

        {/* Identificador exclusivo do perfil. */}
        <View style={estilos.cartaoIdentificador}>
          <View style={estilos.identificadorCabecalho}>
            <Text style={estilos.tituloIdentificador}>
              Identificação do perfil
            </Text>

            <Text style={estilos.seloIdentificador}>
              ID exclusivo
            </Text>
          </View>

          <Text style={estilos.textoIdentificador}>
            {perfil.id}
          </Text>

          <Pressable
            style={estilos.botaoCopiar}
            onPress={copiarIdentificador}
          >
            <Text style={estilos.textoBotaoCopiar}>
              Copiar identificador
            </Text>
          </Pressable>

          <Text style={estilos.ajudaIdentificador}>
            Esse código identifica seu perfil e não muda
            quando você altera seu nome ou sua foto.
          </Text>
        </View>

        {/* Indicadores gerais. */}
        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>
            Minha atividade
          </Text>

          <Text style={estilos.descricaoSecao}>
            Um resumo de tudo que você já registrou.
          </Text>

          {carregando ? (
            <Text style={estilos.mensagem}>
              Carregando suas informações...
            </Text>
          ) : (
            <View style={estilos.gradeEstatisticas}>
              <CartaoEstatistica
                titulo="Água"
                valor={`${litrosConsumidos} L`}
                descricao={`${dados.agua.length} registros`}
              />

              <CartaoEstatistica
                titulo="Café"
                valor={`${estatisticas.totalCafe}`}
                descricao="Porções registradas"
              />

              <CartaoEstatistica
                titulo="Estudos"
                valor={formatarDuracao(
                  estatisticas.totalEstudo
                )}
                descricao={`${dados.estudos.length} sessões`}
              />

              <CartaoEstatistica
                titulo="Metas"
                valor={`${estatisticas.metasConcluidas}/${estatisticas.totalMetas}`}
                descricao="Metas concluídas"
              />
            </View>
          )}
        </View>

        {/* Informações sobre o funcionamento do aplicativo. */}
        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>
            Sobre o LifeStyle
          </Text>

          <View style={estilos.cartaoInformacoes}>
            <View style={estilos.linhaInformacao}>
              <Text style={estilos.rotuloInformacao}>
                Aplicativo
              </Text>
              <Text style={estilos.valorInformacao}>
                LifeStyle
              </Text>
            </View>

            <View style={estilos.divisor} />

            <View style={estilos.linhaInformacao}>
              <Text style={estilos.rotuloInformacao}>
                Objetivo
              </Text>
              <Text style={estilos.valorInformacao}>
                Organização pessoal
              </Text>
            </View>

            <View style={estilos.divisor} />

            <View style={estilos.linhaInformacao}>
              <Text style={estilos.rotuloInformacao}>
                Armazenamento
              </Text>
              <Text style={estilos.valorInformacao}>
                Local no dispositivo
              </Text>
            </View>

            <View style={estilos.divisor} />

            <View style={estilos.linhaInformacao}>
              <Text style={estilos.rotuloInformacao}>
                Tempo de estudo
              </Text>
              <Text style={estilos.valorInformacao}>
                {formatarDuracao(estatisticas.totalEstudo)}
              </Text>
            </View>
          </View>
        </View>

        {/* Mensagem final da tela. */}
        <View style={estilos.cartaoMensagem}>
          <Text style={estilos.mensagemTitulo}>
            Sua jornada, seu ritmo.
          </Text>

          <Text style={estilos.mensagemDescricao}>
            Pequenas atitudes, acompanhadas todos os dias,
            podem fazer parte de grandes mudanças.
          </Text>
        </View>

        {erro ? (
          <Text style={estilos.mensagemErro}>
            {erro}
          </Text>
        ) : null}

        <Text style={estilos.rodape}>
          LifeStyle · Organização e evolução pessoal
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: cores.fundo,
  },

  conteudo: {
    padding: espacamento.grande,
    paddingBottom: 40,
  },

  cabecalho: {
    marginBottom: espacamento.grande,
  },

  botaoVoltar: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    marginBottom: espacamento.medio,
  },

  textoVoltar: {
    color: cores.verdeClaro,
    fontSize: 15,
    fontWeight: "600",
  },

  titulo: {
    color: cores.texto,
    fontSize: 30,
    fontWeight: "bold",
  },

  subtitulo: {
    color: cores.textoSecundario,
    fontSize: 15,
    marginTop: 8,
  },

  cartaoPerfil: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.grande,
    padding: espacamento.medio,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: espacamento.medio,
    flexWrap: "wrap",
    gap: 12,
  },

  areaAvatar: {
    alignItems: "center",
    width: 100,
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: cores.superficieClara,
    borderWidth: 1,
    borderColor: cores.verde,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarImagem: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    borderColor: cores.verde,
  },

  avatarTexto: {
    color: cores.verdeClaro,
    fontSize: 30,
    fontWeight: "bold",
  },

  botaoFoto: {
    backgroundColor: cores.superficieClara,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: arredondamento.pequeno,
    marginTop: 9,
  },

  textoBotaoFoto: {
    color: cores.verdeClaro,
    fontSize: 11,
    fontWeight: "600",
  },

  botaoRemoverFoto: {
    marginTop: 8,
    padding: 3,
  },

  textoRemoverFoto: {
    color: cores.erro,
    fontSize: 10,
  },

  informacoesPerfil: {
    flex: 1,
    minWidth: 130,
  },

  nomePerfil: {
    color: cores.texto,
    fontSize: 19,
    fontWeight: "bold",
  },

  campoNome: {
    color: cores.texto,
    backgroundColor: cores.superficieClara,
    borderWidth: 1,
    borderColor: cores.verde,
    borderRadius: arredondamento.pequeno,
    paddingHorizontal: 9,
    paddingVertical: 8,
    fontSize: 14,
  },

  acoesNome: {
    flexDirection: "row",
    gap: 14,
    marginTop: 9,
  },

  textoSalvar: {
    color: cores.verdeClaro,
    fontSize: 12,
    fontWeight: "bold",
  },

  textoCancelar: {
    color: cores.textoSecundario,
    fontSize: 12,
  },

  textoEditarNome: {
    color: cores.verdeClaro,
    fontSize: 12,
    marginTop: 5,
    fontWeight: "600",
  },

  descricaoPerfil: {
    color: cores.textoSecundario,
    fontSize: 11,
    marginTop: 7,
  },

  indicadorAtivo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  pontoAtivo: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: cores.verdeClaro,
  },

  textoAtivo: {
    color: cores.verdeClaro,
    fontSize: 11,
  },

  cartaoIdentificador: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.medio,
    padding: espacamento.medio,
    marginBottom: espacamento.grande,
  },

  identificadorCabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },

  tituloIdentificador: {
    color: cores.texto,
    fontSize: 14,
    fontWeight: "bold",
  },

  seloIdentificador: {
    color: cores.verdeClaro,
    fontSize: 10,
    backgroundColor: cores.superficieClara,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
  },

  textoIdentificador: {
    color: cores.verdeClaro,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 15,
    letterSpacing: 0.5,
  },

  botaoCopiar: {
    alignSelf: "flex-start",
    paddingVertical: 9,
    paddingHorizontal: 12,
    backgroundColor: cores.superficieClara,
    borderRadius: arredondamento.pequeno,
    marginTop: 12,
  },

  textoBotaoCopiar: {
    color: cores.texto,
    fontSize: 12,
    fontWeight: "600",
  },

  ajudaIdentificador: {
    color: cores.textoSecundario,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 11,
  },

  secao: {
    marginBottom: espacamento.grande,
  },

  tituloSecao: {
    color: cores.texto,
    fontSize: 20,
    fontWeight: "bold",
  },

  descricaoSecao: {
    color: cores.textoSecundario,
    fontSize: 13,
    marginTop: 6,
    marginBottom: espacamento.medio,
  },

  gradeEstatisticas: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  cartaoEstatistica: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: cores.superficie,
    borderRadius: arredondamento.medio,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: espacamento.medio,
    minHeight: 112,
    justifyContent: "center",
  },

  estatisticaTitulo: {
    color: cores.textoSecundario,
    fontSize: 13,
  },

  estatisticaValor: {
    color: cores.verdeClaro,
    fontSize: 23,
    fontWeight: "bold",
    marginTop: 8,
  },

  estatisticaDescricao: {
    color: cores.textoSecundario,
    fontSize: 11,
    marginTop: 5,
  },

  cartaoInformacoes: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.medio,
    paddingHorizontal: espacamento.medio,
    marginTop: espacamento.medio,
  },

  linhaInformacao: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 17,
    gap: 10,
  },

  rotuloInformacao: {
    color: cores.textoSecundario,
    fontSize: 13,
    flex: 1,
  },

  valorInformacao: {
    color: cores.texto,
    fontSize: 13,
    fontWeight: "600",
    textAlign: "right",
    flex: 1,
  },

  divisor: {
    height: 1,
    backgroundColor: cores.borda,
  },

  cartaoMensagem: {
    backgroundColor: cores.superficieClara,
    borderRadius: arredondamento.medio,
    padding: espacamento.grande,
    borderLeftWidth: 3,
    borderLeftColor: cores.verde,
  },

  mensagemTitulo: {
    color: cores.verdeClaro,
    fontSize: 18,
    fontWeight: "bold",
  },

  mensagemDescricao: {
    color: cores.textoSecundario,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 9,
  },

  mensagem: {
    color: cores.textoSecundario,
    paddingVertical: 20,
  },

  mensagemErro: {
    color: cores.erro,
    fontSize: 13,
    marginTop: 15,
  },

  rodape: {
    color: cores.textoSecundario,
    fontSize: 11,
    textAlign: "center",
    marginTop: espacamento.grande,
  },
});
