
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";

import { useLifestyle } from "../context/LifestyleContext";
import {
  cores,
  espacamento,
  arredondamento,
} from "../styles/tema";

/*
 * Tela de perfil do LifeStyle.
 * Permite editar o nome e selecionar ou remover
 * a foto pessoal, mantendo o identificador original.
 */
export default function PerfilScreen() {
  // Dados e operações compartilhados pelo aplicativo.
  const { dados, carregando, atualizarPerfil } = useLifestyle();

  // Estados locais do formulário.
  const [nome, setNome] = useState("");
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  /*
   * Preenche o formulário quando os dados salvos
   * terminam de ser carregados.
   */
  useEffect(() => {
    if (!carregando) {
      setNome(dados.perfil.nome);
      setFotoUri(dados.perfil.fotoUri);
    }
  }, [carregando, dados.perfil.nome, dados.perfil.fotoUri]);

  /*
   * Abre a galeria do dispositivo para selecionar
   * uma foto quadrada de perfil.
   */
  async function selecionarFoto() {
    try {
      const permissao =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          "Permissão necessária",
          "Permita o acesso à galeria para escolher uma foto."
        );
        return;
      }

      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!resultado.canceled) {
        setFotoUri(resultado.assets[0].uri);
      }
    } catch (erro) {
      console.error("Erro ao selecionar foto:", erro);

      Alert.alert(
        "Não foi possível selecionar a foto",
        "Tente novamente."
      );
    }
  }

  /*
   * Remove a foto selecionada do formulário.
   * A alteração será persistida ao salvar o perfil.
   */
  function removerFoto() {
    setFotoUri(null);
  }

  /*
   * Valida os campos e atualiza o perfil no contexto.
   * O salvamento permanente é realizado pelo Provider.
   */
  function salvarPerfil() {
    const nomeFinal = nome.trim();

    if (!nomeFinal) {
      Alert.alert(
        "Nome obrigatório",
        "Informe um nome para continuar."
      );
      return;
    }

    try {
      setSalvando(true);
      atualizarPerfil(nomeFinal, fotoUri);

      Alert.alert(
        "Perfil atualizado",
        "Suas alterações foram salvas.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (erro) {
      console.error("Erro ao atualizar perfil:", erro);

      Alert.alert(
        "Erro",
        "Não foi possível atualizar o perfil."
      );
    } finally {
      setSalvando(false);
    }
  }

  // Aguarda a recuperação dos dados armazenados.
  if (carregando) {
    return (
      <SafeAreaView style={estilos.carregando}>
        <ActivityIndicator
          size="large"
          color={cores.verdeClaro}
        />
        <Text style={estilos.textoCarregando}>
          Carregando perfil...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={estilos.container}>
      <KeyboardAvoidingView
        style={estilos.flexivel}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={estilos.conteudo}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Cabeçalho da tela. */}
          <View style={estilos.cabecalho}>
            <Pressable
              style={estilos.botaoVoltar}
              onPress={() => router.back()}
            >
              <Text style={estilos.textoVoltar}>‹ Voltar</Text>
            </Pressable>

            <Text style={estilos.titulo}>Meu perfil</Text>

            <Text style={estilos.subtitulo}>
              Gerencie suas informações pessoais.
            </Text>
          </View>

          {/* Foto e identificação visual do perfil. */}
          <View style={estilos.cartaoFoto}>
            <Pressable
              style={estilos.areaFoto}
              onPress={selecionarFoto}
            >
              {fotoUri ? (
                <Image
                  source={{ uri: fotoUri }}
                  style={estilos.foto}
                />
              ) : (
                <View style={estilos.fotoVazia}>
                  <Text style={estilos.letraFoto}>
                    {nome.trim().charAt(0).toUpperCase() || "L"}
                  </Text>
                </View>
              )}
            </Pressable>

            <Pressable onPress={selecionarFoto}>
              <Text style={estilos.acaoFoto}>
                Escolher foto
              </Text>
            </Pressable>

            {fotoUri && (
              <Pressable onPress={removerFoto}>
                <Text style={estilos.removerFoto}>
                  Remover foto
                </Text>
              </Pressable>
            )}
          </View>

          {/* Campo de edição do nome. */}
          <View style={estilos.secao}>
            <Text style={estilos.rotulo}>Nome</Text>

            <TextInput
              style={estilos.campo}
              value={nome}
              onChangeText={setNome}
              placeholder="Digite seu nome"
              placeholderTextColor={cores.textoSecundario}
              maxLength={60}
              autoCapitalize="words"
              returnKeyType="done"
            />
          </View>

          {/* Identificador permanente do perfil. */}
          <View style={estilos.secao}>
            <Text style={estilos.rotulo}>
              Identificador do perfil
            </Text>

            <View style={estilos.identificador}>
              <Text style={estilos.textoIdentificador}>
                {dados.perfil.id}
              </Text>
            </View>

            <Text style={estilos.ajuda}>
              Esse identificador é único e não pode ser editado.
            </Text>
          </View>

          {/* Ação para salvar as alterações. */}
          <Pressable
            style={[
              estilos.botaoSalvar,
              salvando && estilos.botaoDesabilitado,
            ]}
            onPress={salvarPerfil}
            disabled={salvando}
          >
            {salvando ? (
              <ActivityIndicator color={cores.branco} />
            ) : (
              <Text style={estilos.textoBotaoSalvar}>
                Salvar alterações
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/*
 * Estilos da tela.
 * Utilizam a identidade visual centralizada do LifeStyle.
 */
const estilos = StyleSheet.create({
  flexivel: {
    flex: 1,
  },

  container: {
    flex: 1,
    backgroundColor: cores.fundo,
  },

  carregando: {
    flex: 1,
    backgroundColor: cores.fundo,
    alignItems: "center",
    justifyContent: "center",
  },

  textoCarregando: {
    color: cores.textoSecundario,
    marginTop: espacamento.medio,
  },

  conteudo: {
    padding: espacamento.grande,
    paddingBottom: espacamento.extraGrande,
  },

  cabecalho: {
    marginBottom: espacamento.grande,
  },

  botaoVoltar: {
    alignSelf: "flex-start",
    paddingVertical: espacamento.pequeno,
    marginBottom: espacamento.medio,
  },

  textoVoltar: {
    color: cores.verdeClaro,
    fontSize: 16,
    fontWeight: "600",
  },

  titulo: {
    color: cores.texto,
    fontSize: 28,
    fontWeight: "bold",
  },

  subtitulo: {
    color: cores.textoSecundario,
    fontSize: 14,
    marginTop: espacamento.pequeno,
  },

  cartaoFoto: {
    backgroundColor: cores.superficie,
    borderRadius: arredondamento.grande,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: "center",
    padding: espacamento.grande,
    marginBottom: espacamento.grande,
  },

  areaFoto: {
    marginBottom: espacamento.medio,
  },

  foto: {
    width: 116,
    height: 116,
    borderRadius: 58,
    borderWidth: 3,
    borderColor: cores.verde,
  },

  fotoVazia: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: cores.superficieClara,
    borderWidth: 3,
    borderColor: cores.verde,
    alignItems: "center",
    justifyContent: "center",
  },

  letraFoto: {
    color: cores.verdeClaro,
    fontSize: 46,
    fontWeight: "bold",
  },

  acaoFoto: {
    color: cores.verdeClaro,
    fontSize: 15,
    fontWeight: "600",
  },

  removerFoto: {
    color: cores.erro,
    fontSize: 13,
    marginTop: espacamento.medio,
  },

  secao: {
    marginBottom: espacamento.grande,
  },

  rotulo: {
    color: cores.texto,
    fontSize: 15,
    fontWeight: "600",
    marginBottom: espacamento.pequeno,
  },

  campo: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.medio,
    color: cores.texto,
    fontSize: 16,
    padding: espacamento.medio,
  },

  identificador: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.medio,
    padding: espacamento.medio,
  },

  textoIdentificador: {
    color: cores.verdeClaro,
    fontSize: 13,
  },

  ajuda: {
    color: cores.textoSecundario,
    fontSize: 12,
    marginTop: espacamento.pequeno,
  },

  botaoSalvar: {
    backgroundColor: cores.verde,
    borderRadius: arredondamento.medio,
    padding: espacamento.medio,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 52,
    marginTop: espacamento.pequeno,
  },

  botaoDesabilitado: {
    opacity: 0.6,
  },

  textoBotaoSalvar: {
    color: cores.branco,
    fontSize: 16,
    fontWeight: "bold",
  },
});
