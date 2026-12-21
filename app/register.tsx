import { Button } from "@/src/components/ui/Button"
import { Input } from "@/src/components/ui/Input"
import { authService } from "@/src/features/auth/authService"
import { useRouter } from "expo-router"
import { useState } from "react"
import { Eye, EyeOff } from "lucide-react-native"
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native"



export default function RegisterScreen(){
    const router = useRouter()
    const [name, setName] = useState<string>("")
    const [email, setEmail] = useState<string>("")
    const [password, setPassword] = useState<string>("")
    const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false)
    const [organizationName, setOrganizationName] = useState<string>("")
    const [isLoading, setIsLoading] = useState<boolean>(false)



    const handleRegister = async()=>{
        if(password.length < 8){
            Alert.alert(
                'Senha inválida',
                'A senha deve ter pelo menos 8 caracteres.'
            )
            return
        }
        setIsLoading(true)

        try{
            await authService.register(
                name,
                email,
                password,
                organizationName
            )

        router.replace('/(tabs)')
        }catch(e){
            Alert.alert(
                'Não foi possível criar a conta',
                e instanceof Error ? e.message : 'Tente novamente.'
            )
            console.error(e)
        }finally{
            setIsLoading(false)
        }
    }


    return(
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : 'height'}
            keyboardVerticalOffset={0}
        >
            <ScrollView 
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps='handled'
                keyboardDismissMode="on-drag"
                automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
                showsVerticalScrollIndicator={false}
                >
                <Text style={styles.title}>Criar conta</Text>

                <Input
                    label="Nome"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                />

                <Input
                    label="E-mail"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoComplete="email"
                />

                <View style={styles.passwordContainer}>
                    <Input
                        label="Senha"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!isPasswordVisible}
                        autoComplete="new-password"
                        style={styles.passwordInput}
                    />
                    <Pressable
                        style={styles.passwordVisibilityButton}
                        onPress={() => setIsPasswordVisible((visible) => !visible)}
                        accessibilityRole="button"
                        accessibilityLabel={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
                        hitSlop={8}
                    >
                        {isPasswordVisible
                            ? <EyeOff size={20} color="#64748B" />
                            : <Eye size={20} color="#64748B" />
                        }
                    </Pressable>
                </View>

                <Input
                    label="Organização"
                    value={organizationName}
                    onChangeText={setOrganizationName}
                />

                <Button
                    title="Criar conta"
                    onPress={handleRegister}
                    isLoading={isLoading}
                />
                <Pressable onPress={() => router.replace("/login")}>
                    <Text style={styles.loginText}>Já tem uma conta? Entrar</Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    )
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 80,
    gap: 12,
  },
  title: {
    color: "#0F172A",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 20,
    textAlign: 'center'
  },
  loginText: {
    marginTop: 16,
    textAlign: "center",
    color: "#2563EB",
    fontWeight: "600",
  },
  passwordContainer: {
    position: "relative",
  },
  passwordInput: {
    paddingRight: 48,
  },
  passwordVisibilityButton: {
    position: "absolute",
    right: 8,
    top: 23,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
})