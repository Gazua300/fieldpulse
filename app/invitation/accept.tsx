import { Button } from "@/src/components/ui/Button"
import { Input } from "@/src/components/ui/Input"
import { authService } from "@/src/features/auth/authService"
import { router, useLocalSearchParams } from "expo-router"
import { useState } from "react"
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
} from "react-native"


type AccountMode = 'existing' | 'new'


export default function AcceptInvitationScreen(){
    const params = useLocalSearchParams<{ token?:string | string[]}>()
    const token = typeof params.token === 'string' ? params.token : ''

    const [mode, setMode] = useState<AccountMode>("existing")
    const [email, setEmail] = useState<string>("")
    const [name, setName] = useState<string>("")
    const [password, setPassword] = useState<string>("")
    const [isLoading, setIsLoading] = useState<boolean>(false)



    async function handleAccept(){
        if(!token){
            Alert.alert("Convite inválido", "O link do convite não contém um token.")
            return
        }

        if(mode === 'existing' && (!email.trim() || !password)){
            Alert.alert("Informações ausentes", "Informe seu e-mail e sua senha.")
            return
        }

        if(mode === 'new' && (!name.trim() || !password)){
            Alert.alert("Informações ausentes", "Informe seu nome e sua senha.")
            return
        }

        setIsLoading(true)

        try{
            if(mode === 'existing'){
                await authService.login(email, password)
                await authService.acceptInvitation(token)
            }else{
                await authService.registerFromInvitation(token, name, password)
            }

            router.replace('/(tabs)')
        }catch(error){
            Alert.alert(
                'Não foi possível aceitar o convite',
                error instanceof Error ? error.message : 'Tente novamente.'
            )
        }finally{
            setIsLoading(false)
        }
    }


    return(
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps='handled'
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.title}>Participar de uma organização</Text>

                {mode === 'existing' ? (
                    <>
                        <Text style={styles.description}>
                            Entre com a conta que recebeu este convite por e-mail.
                        </Text>

                        <Input
                            label="E-mail"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            autoComplete="email"
                        />

                        <Input
                            label="Senha"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            autoComplete="new-password"
                        />
                    </>
                ): (
                    <>
                        <Text style={styles.description}>
                            Crie uma conta com o endereço de e-mail que recebeu este convite.
                        </Text> 

                        <Input
                            label="Nome"
                            value={name}
                            onChangeText={setName}
                            autoCapitalize="words"
                            autoComplete="name"
                        /> 

                        <Input
                            label="Senha"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            autoComplete="new-password"
                        />
                    </>
                )}

                <Button
                    title={mode === "existing" ? "Entrar e aceitar convite" : "Criar conta e aceitar convite"}
                    onPress={handleAccept}
                    isLoading={isLoading}
                />

                <Pressable
                    onPress={() => {
                        setMode(mode === "existing" ? "new" : "existing")
                        setPassword("")
                    }}
                >
                    <Text style={styles.switchText}>
                        {mode === "existing"
                            ? "Novo no FieldPulse? Crie uma conta"
                            : "Já tem uma conta? Entrar"}
                    </Text>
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
    paddingVertical: 32,
  },
  title: {
    color: "#0F172A",
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  description: {
    color: "#475569",
    fontSize: 15,
    marginBottom: 20,
    textAlign: "center",
  },
  switchText: {
    color: "#2563EB",
    fontWeight: "600",
    marginTop: 20,
    textAlign: "center",
  },
})