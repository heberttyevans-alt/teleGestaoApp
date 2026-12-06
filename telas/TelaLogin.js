import { useRef, useState } from 'react'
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
} from 'react-native'
import { COLORS, SIZES } from '../constants/theme'
import { useAuth } from '../context/AuthContext'

export default function TelaLogin() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const scrollRef = useRef(null)
  const senhaRef = useRef(null)
  const { entrar } = useAuth()

  async function handleLogin() {
    const emailNormalizado = email.trim()

    if (!emailNormalizado || !senha) {
      Alert.alert('Dados obrigatórios', 'Digite seu e-mail e sua senha.')
      return
    }

    setCarregando(true)

    try {
      await entrar(emailNormalizado, senha)
    } catch (error) {
      Alert.alert(
        'Não foi possível entrar',
        error.message || 'Verifique suas credenciais e tente novamente.',
      )
    } finally {
      setCarregando(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.screen}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Image
            source={require('../assets/telegestao-logo-transparente.png')}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="Logo TeleGestão"
          />

          <Text style={styles.brand}>TeleGestão</Text>
          <Text style={styles.title}>Acesse sua conta</Text>
          <Text style={styles.subtitle}>
            Entre para acompanhar seus serviços.
          </Text>

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>E-mail</Text>
              <TextInput
                style={styles.input}
                placeholder="seuemail@telegestao.com.br"
                placeholderTextColor={COLORS.textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                value={email}
                onChangeText={setEmail}
                onSubmitEditing={() => senhaRef.current?.focus()}
                editable={!carregando}
                selectionColor={COLORS.accent}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Senha</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  ref={senhaRef}
                  style={styles.passwordInput}
                  placeholder="Digite sua senha"
                  placeholderTextColor={COLORS.textSecondary}
                  secureTextEntry={!mostrarSenha}
                  autoComplete="current-password"
                  textContentType="password"
                  returnKeyType="go"
                  value={senha}
                  onChangeText={setSenha}
                  onSubmitEditing={handleLogin}
                  editable={!carregando}
                  selectionColor={COLORS.accent}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                  onPress={() => setMostrarSenha((visivel) => !visivel)}
                  disabled={carregando}
                  hitSlop={8}
                >
                  <Text style={styles.togglePassword}>
                    {mostrarSenha ? 'Ocultar' : 'Mostrar'}
                  </Text>
                </Pressable>
              </View>
            </View>

            <Pressable
              onPress={handleLogin}
              disabled={carregando}
              style={({ pressed }) => [
                styles.submit,
                pressed && !carregando && styles.submitPressed,
                carregando && styles.submitDisabled,
              ]}
            >
              {carregando ? (
                <ActivityIndicator color={COLORS.surface} />
              ) : (
                <Text style={styles.submitText}>Entrar</Text>
              )}
            </Pressable>
          </View>
        </View>

        <Text style={styles.footer}>
          Controle de clientes, técnicos e ordens de serviço.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SIZES.padding,
    paddingVertical: 16,
    backgroundColor: COLORS.background,
  },
  card: {
    width: '100%',
    maxWidth: 430,
    alignItems: 'center',
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 3,
  },
  logo: {
    width: 116,
    height: 116,
    marginBottom: 4,
  },
  brand: {
    marginBottom: 18,
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  title: {
    alignSelf: 'flex-start',
    color: COLORS.textPrimary,
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    alignSelf: 'flex-start',
    marginTop: 6,
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  form: {
    width: '100%',
    marginTop: 20,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    marginBottom: 7,
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.surface,
    color: COLORS.textPrimary,
    fontSize: 15,
  },
  passwordContainer: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.surface,
  },
  passwordInput: {
    flex: 1,
    height: 48,
    paddingHorizontal: 14,
    color: COLORS.textPrimary,
    fontSize: 15,
  },
  togglePassword: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  submit: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    paddingHorizontal: 18,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.primary,
  },
  submitPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  submitDisabled: {
    opacity: 0.7,
  },
  submitText: {
    color: COLORS.surface,
    fontSize: 15,
    fontWeight: '700',
  },
  footer: {
    maxWidth: 360,
    marginTop: 20,
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
})
