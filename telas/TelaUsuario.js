import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Switch,
    Alert,
    Modal,
    TextInput,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, SIZES } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { apiRequest, apiUrl } from '../services/api';

const DISPONIBILIDADES = [
    { valor: 'DISPONIVEL', rotulo: '🟢 Disponível', estilo: 'statusAtivoVerde' },
    { valor: 'EM_ATENDIMENTO', rotulo: '🟡 Em Atendimento', estilo: 'statusAtivoAmarelo' },
    { valor: 'PAUSA', rotulo: '⚪ Pausa', estilo: 'statusAtivoCinza' },
];

export default function TelaUsuario() {
    const { token, sair } = useAuth();
    const [dadosUsuario, setDadosUsuario] = useState(null);
    const [dashboard, setDashboard] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [modalSenhaVisivel, setModalSenhaVisivel] = useState(false);
    const [senhaAtual, setSenhaAtual] = useState('');
    const [novaSenha, setNovaSenha] = useState('');

    const carregarDados = useCallback(async (mostrarErro = true) => {
        setCarregando(true);
        setDadosUsuario(null);
        setDashboard(null);

        try {
            const [perfil, respostaDashboard] = await Promise.all([
                apiRequest('/api/auth/me', { token }),
                apiRequest('/api/dashboard', { token }),
            ]);
            setDadosUsuario(perfil);
            setDashboard(respostaDashboard.dados);
        } catch (error) {
            if (mostrarErro) {
                Alert.alert('Erro ao carregar o perfil', error.message);
            }
        } finally {
            setCarregando(false);
        }
    }, [token]);

    useFocusEffect(
        useCallback(() => {
            carregarDados();
        }, [carregarDados]),
    );

    const atualizarPreferencias = async (preferencias) => {
        setSalvando(true);

        try {
            const resposta = await apiRequest('/api/auth/me', {
                token,
                method: 'PATCH',
                body: preferencias,
            });
            setDadosUsuario(resposta.dados);
        } catch (error) {
            Alert.alert('Erro ao salvar preferência', error.message);
        } finally {
            setSalvando(false);
        }
    };

    const alterarSenha = async () => {
        setSalvando(true);

        try {
            await apiRequest('/api/auth/alterar-senha', {
                token,
                method: 'PATCH',
                body: { senhaAtual, novaSenha },
            });
            setSenhaAtual('');
            setNovaSenha('');
            setModalSenhaVisivel(false);
            Alert.alert('Senha alterada', 'Sua senha foi atualizada com sucesso.');
        } catch (error) {
            Alert.alert('Não foi possível alterar a senha', error.message);
        } finally {
            setSalvando(false);
        }
    };

    const enviarFoto = async (resultado) => {
        if (resultado.canceled) {
            return;
        }

        const foto = resultado.assets?.[0];

        if (!foto?.base64 || !foto.mimeType) {
            Alert.alert('Foto inválida', 'Não foi possível ler os dados da imagem.');
            return;
        }

        setSalvando(true);

        try {
            const resposta = await apiRequest('/api/auth/me/foto', {
                token,
                method: 'PUT',
                body: {
                    fotoBase64: foto.base64,
                    mimeType: foto.mimeType,
                },
            });
            setDadosUsuario(resposta.dados);
        } catch (error) {
            Alert.alert('Erro ao salvar foto', error.message);
        } finally {
            setSalvando(false);
        }
    };

    const escolherDaGaleria = async () => {
        const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissao.granted) {
            Alert.alert('Permissão necessária', 'Para alterar a foto usando uma já existente, permita o acesso a galeria.');
            return;
        }

        const resultado = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
            base64: true,
        });

        await enviarFoto(resultado);
    };

    const tirarFoto = async () => {
        const permissao = await ImagePicker.requestCameraPermissionsAsync();

        if (!permissao.granted) {
            Alert.alert('Permissão necessária', 'Para tirar uma nova foto e usá-la, conceda o acesso a câmera.');
            return;
        }

        const resultado = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
            base64: true,
        });

        await enviarFoto(resultado);
    };

    const abrirOpcoesFoto = () => {
        Alert.alert(
            'Foto de Perfil',
            'Como você deseja escolher sua foto?',
            [
                { text: 'Tirar Foto com a Câmera', onPress: tirarFoto },
                { text: 'Escolher da Galeria', onPress: escolherDaGaleria },
                { text: 'Cancelar', style: 'cancel' }
            ]
        );
    };

    const handleLogout = () => {
        Alert.alert(
            'Sair da Conta',
            'Deseja realmente encerrar sua sessão?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Sair',
                    style: 'destructive',
                    onPress: sair,
                }
            ]
        );
    };

    const iniciais = dadosUsuario?.nome
        ?.split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((parte) => parte[0])
        .join('')
        .toUpperCase() || '—';

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

            <View style={styles.headerCard}>
                <View style={styles.avatarContainer}>
                    <View style={styles.avatar}>
                        {dadosUsuario?.fotoPerfilUrl ? (
                            <Image
                                source={{
                                    uri: apiUrl(dadosUsuario.fotoPerfilUrl),
                                    headers: { Authorization: `Bearer ${token}` },
                                }}
                                style={styles.avatarImagem}
                            />
                        ) : carregando ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.avatarTexto}>{iniciais}</Text>
                        )}
                    </View>
                    <TouchableOpacity
                        style={styles.botaoEditarFoto}
                        onPress={abrirOpcoesFoto}
                        disabled={salvando}
                    >
                        <Text style={styles.iconeCamera}>📷</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.nome}>{dadosUsuario?.nome || '—'}</Text>
                <Text style={styles.cargo}>{dadosUsuario?.perfil || '—'}</Text>
                <Text style={styles.matricula}>
                    Matrícula: {dadosUsuario?.matricula || 'Não informada'}
                </Text>

                <View style={styles.statusContainer}>
                    {DISPONIBILIDADES.map((item) => {
                        const ativo = dadosUsuario?.disponibilidade === item.valor;

                        return (
                            <TouchableOpacity
                                key={item.valor}
                                style={[
                                    styles.statusBotao,
                                    ativo && styles[item.estilo],
                                ]}
                                onPress={() =>
                                    atualizarPreferencias({
                                        disponibilidade: item.valor,
                                    })
                                }
                                disabled={salvando || !dadosUsuario}
                            >
                                <Text
                                    style={[
                                        styles.statusTexto,
                                        ativo && styles.statusTextoAtivo,
                                    ]}
                                >
                                    {item.rotulo}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>

            <Text style={styles.secaoTitulo}>Desempenho no Mês</Text>
            <View style={styles.estatisticasContainer}>
                <View style={styles.cardEstatistica}>
                    <Text style={styles.numeroEstatistica}>
                        {carregando ? '—' : dashboard?.metricas?.concluidas ?? 0}
                    </Text>
                    <Text style={styles.labelEstatistica}>OS Concluídas</Text>
                </View>
                <View style={styles.cardEstatistica}>
                    <Text style={[styles.numeroEstatistica, { color: '#F59E0B' }]}>
                        ⭐ {dashboard?.metricas?.avaliacao ?? '—'}
                    </Text>
                    <Text style={styles.labelEstatistica}>Avaliação</Text>
                </View>
                <View style={styles.cardEstatistica}>
                    <Text style={[styles.numeroEstatistica, { color: COLORS.accent }]}>
                        {dashboard?.metricas?.tempoMedioMinutos == null
                            ? '—'
                            : `${dashboard.metricas.tempoMedioMinutos} min`}
                    </Text>
                    <Text style={styles.labelEstatistica}>Tempo Médio</Text>
                </View>
            </View>

            <Text style={styles.secaoTitulo}>Dados Corporativos & Contato</Text>
            <View style={styles.cardDados}>
                <View style={styles.itemDado}>
                    <Text style={styles.labelDado}>📧 E-mail</Text>
                    <Text style={styles.valorDado}>{dadosUsuario?.email || '—'}</Text>
                </View>
                <View style={styles.divisor} />
                <View style={styles.itemDado}>
                    <Text style={styles.labelDado}>📱 Celular</Text>
                    <Text style={styles.valorDado}>{dadosUsuario?.telefone || 'Não informado'}</Text>
                </View>
                <View style={styles.divisor} />
                <View style={styles.itemDado}>
                    <Text style={styles.labelDado}>🏢 Polo de Atuação</Text>
                    <Text style={styles.valorDado}>{dadosUsuario?.polo || 'Não informado'}</Text>
                </View>
                <View style={styles.divisor} />
                <View style={styles.itemDado}>
                    <Text style={styles.labelDado}>🚗 Veículo Vinculado</Text>
                    <Text style={styles.valorDado}>{dadosUsuario?.veiculo || 'Não informado'}</Text>
                </View>
            </View>

            <Text style={styles.secaoTitulo}>Configurações do Aplicativo</Text>
            <View style={styles.cardDados}>
                <View style={styles.itemDadoLinha}>
                    <Text style={styles.labelDado}>🔔 Notificações de Novas OS</Text>
                    <Switch
                        value={Boolean(dadosUsuario?.notificacoes)}
                        onValueChange={(notificacoes) =>
                            atualizarPreferencias({ notificacoes })
                        }
                        disabled={salvando || !dadosUsuario}
                        trackColor={{ false: '#CBD5E1', true: COLORS.accent }}
                        thumbColor="#FFFFFF"
                    />
                </View>
                <View style={styles.divisor} />
                <TouchableOpacity
                    style={styles.itemDadoLinha}
                    onPress={() => carregarDados()}
                    disabled={carregando}
                >
                    <Text style={styles.labelDado}>🔄 Sincronizar com o Servidor</Text>
                    <Text style={styles.seta}>›</Text>
                </TouchableOpacity>
                <View style={styles.divisor} />
                <TouchableOpacity
                    style={styles.itemDadoLinha}
                    onPress={() => setModalSenhaVisivel(true)}
                >
                    <Text style={styles.labelDado}>🔒 Alterar Senha</Text>
                    <Text style={styles.seta}>›</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.botaoLogout} onPress={handleLogout}>
                <Text style={styles.botaoLogoutTexto}>🚪 Sair da Conta</Text>
            </TouchableOpacity>

            <Text style={styles.versaoApp}>Tele Gestão Mobile • Versão 1.0.0</Text>

            <Modal
                visible={modalSenhaVisivel}
                transparent
                animationType="fade"
                onRequestClose={() => setModalSenhaVisivel(false)}
            >
                <View style={styles.fundoModalSenha}>
                    <View style={styles.modalSenha}>
                        <Text style={styles.secaoTitulo}>Alterar senha</Text>
                        <TextInput
                            style={styles.campoSenha}
                            placeholder="Senha atual"
                            secureTextEntry
                            value={senhaAtual}
                            onChangeText={setSenhaAtual}
                            editable={!salvando}
                        />
                        <TextInput
                            style={styles.campoSenha}
                            placeholder="Nova senha"
                            secureTextEntry
                            value={novaSenha}
                            onChangeText={setNovaSenha}
                            editable={!salvando}
                        />
                        <View style={styles.acoesSenha}>
                            <TouchableOpacity
                                onPress={() => setModalSenhaVisivel(false)}
                                disabled={salvando}
                            >
                                <Text style={styles.cancelarSenha}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={alterarSenha}
                                disabled={salvando || !senhaAtual || !novaSenha}
                            >
                                <Text style={styles.confirmarSenha}>
                                    {salvando ? 'Salvando...' : 'Salvar'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        paddingHorizontal: 20,
    },
    headerCard: {
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radius,
        alignItems: 'center',
        padding: 20,
        marginTop: 16,
        marginBottom: 20,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 12,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    avatarImagem: {
        width: '100%',
        height: '100%',
    },
    avatarTexto: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    botaoEditarFoto: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: COLORS.accent,
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    iconeCamera: {
        fontSize: 12,
    },
    nome: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
        marginBottom: 2,
    },
    cargo: {
        fontSize: 14,
        color: COLORS.accent,
        fontWeight: '600',
        marginBottom: 2,
    },
    matricula: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginBottom: 16,
    },
    statusContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        width: '100%',
        gap: 6,
    },
    statusBotao: {
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    statusAtivoVerde: {
        backgroundColor: '#DCFCE7',
        borderColor: '#10B981',
    },
    statusAtivoAmarelo: {
        backgroundColor: '#FEF3C7',
        borderColor: '#F59E0B',
    },
    statusAtivoCinza: {
        backgroundColor: '#E2E8F0',
        borderColor: '#94A3B8',
    },
    statusTexto: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    statusTextoAtivo: {
        color: COLORS.textPrimary,
    },
    secaoTitulo: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
        marginBottom: 10,
    },
    estatisticasContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
        gap: 8,
    },
    cardEstatistica: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radius,
        padding: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
        elevation: 1,
    },
    numeroEstatistica: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
        marginBottom: 4,
    },
    labelEstatistica: {
        fontSize: 11,
        color: COLORS.textSecondary,
        fontWeight: '600',
        textAlign: 'center',
    },
    cardDados: {
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radius,
        paddingVertical: 8,
        paddingHorizontal: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: COLORS.border,
        elevation: 1,
    },
    itemDado: {
        paddingVertical: 10,
    },
    itemDadoLinha: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    labelDado: {
        fontSize: 13,
        color: COLORS.textSecondary,
        fontWeight: '500',
    },
    valorDado: {
        fontSize: 14,
        color: COLORS.textPrimary,
        fontWeight: '600',
        marginTop: 2,
    },
    seta: {
        fontSize: 20,
        color: COLORS.textSecondary,
        fontWeight: 'bold',
    },
    divisor: {
        height: 1,
        backgroundColor: COLORS.border,
    },
    botaoLogout: {
        backgroundColor: '#FEE2E2',
        borderWidth: 1,
        borderColor: '#FCA5A5',
        paddingVertical: 14,
        borderRadius: SIZES.radius,
        alignItems: 'center',
        marginBottom: 12,
    },
    botaoLogoutTexto: {
        color: COLORS.error,
        fontWeight: 'bold',
        fontSize: 15,
    },
    versaoApp: {
        textAlign: 'center',
        fontSize: 12,
        color: COLORS.textSecondary,
        marginBottom: 30,
    },
    fundoModalSenha: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
    },
    modalSenha: {
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radius,
        padding: 20,
    },
    campoSenha: {
        height: 48,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: SIZES.radius,
        paddingHorizontal: 14,
        marginBottom: 12,
        color: COLORS.textPrimary,
    },
    acoesSenha: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 20,
        marginTop: 8,
    },
    cancelarSenha: {
        color: COLORS.textSecondary,
        fontWeight: '600',
    },
    confirmarSenha: {
        color: COLORS.accent,
        fontWeight: '700',
    },
});