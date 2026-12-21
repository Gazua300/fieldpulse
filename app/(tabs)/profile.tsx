import { Button } from "@/src/components/ui/Button"
import { Input } from "@/src/components/ui/Input"
import { authService, InvitationRole, UserProfile } from "@/src/features/auth/authService"
import { router } from "expo-router"
import { useEffect, useState } from "react"
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native"

const roleLabels: Record<string, string> = {
    OWNER: "Proprietário",
    ADMIN: "Administrador",
    INSPECTOR: "Inspetor",
    VIEWER: "Visualizador",
}



export default function ProfileScreen(){
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [invitationEmail, setInvitationEmail] = useState<string>("")
    const [isInviting, setIsInviting] = useState<boolean>(false)

    
    
    useEffect(()=>{
        async function loadProfile(){
            try{
                const result = await authService.getMe()
                setProfile(result)
            }catch{
                Alert.alert(
                    'Sessão expirada',
                    'Entre novamente na sua conta.'
                )
                await authService.logout()
                router.replace('/login')
            }finally{
                setIsLoading(false)
            }
        }

        loadProfile()
    },[])



    async function handleInvite(role:InvitationRole){
        if(!invitationEmail.trim()){
            Alert.alert("E-mail obrigatório", "Informe o endereço de e-mail do membro.")
            return
        }

        setIsInviting(true)

        try{
            const invitation = await authService.createInvitation(
                invitationEmail,
                role
            )

            Alert.alert(
                'Convite enviado',
                `O convite foi enviado para ${invitation.email}.`
            )
            setInvitationEmail('')
        }catch(error){
            Alert.alert(
                'Não foi possível enviar o convite',
                error instanceof Error ? error.message : 'Tente novamente.'
            )
        }finally{
            setIsInviting(false)
        }
    }


    async function handleLogout(){
        Alert.alert(
            'Sair',
            'Tem certeza de que deseja encerrar esta sessão?',
            [
                { text: 'Cancelar', style: 'cancel'},
                {
                    text: 'Sair',
                    style: 'destructive',
                    onPress: async () =>{
                        await authService.logout()
                        router.replace('/login')
                    }
                }
            ]
        )
    }

    if(isLoading){
        return(
            <View style={styles.center}>
                <ActivityIndicator size='large'/>
            </View>
        )
    }


    return(
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            automaticallyAdjustKeyboardInsets
            showsVerticalScrollIndicator={false}
        >
            <View style={styles.header}>
                <Text style={styles.title}>Perfil</Text>
            </View>

            <View style={styles.card}>
                <View style={styles.field}>
                <Text style={styles.label}>Nome</Text>
                <Text style={styles.value}>{profile?.name}</Text>
                </View>

                <View style={styles.field}>
                <Text style={styles.label}>E-mail</Text>
                <Text style={styles.value}>{profile?.email}</Text>
                </View>

                <View style={styles.field}>
                <Text style={styles.label}>Organização</Text>
                <Text style={styles.value}>{profile?.organizationName}</Text>
                </View>

                <View style={styles.field}>
                <Text style={styles.label}>Função</Text>
                <Text style={styles.value}>
                    {profile?.role ? roleLabels[profile.role] ?? profile.role : profile?.role}
                </Text>
                </View>
            </View>

            {profile?.role === 'OWNER' && (
                <View style={styles.card}>
                    <Text style={styles.title}>Convidar membro</Text>

                    <Input
                        label='E-mail'
                        value={invitationEmail}
                        onChangeText={setInvitationEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        autoComplete="email"
                    />

                    <Button
                        title="Convidar como administrador"
                        onPress={() => handleInvite('ADMIN')}
                        isLoading={isInviting}
                    />

                    <Button
                        title="Convidar como inspetor"
                        onPress={() => handleInvite('INSPECTOR')}
                        isLoading={isInviting}
                        style={{ marginTop: 8}}
                    />

                    <Button
                        title="Convidar como visualizador"
                        variant="outline"
                        onPress={() => handleInvite('VIEWER')}
                        disabled={isInviting}
                        style={{ marginTop: 8}}
                    />
                </View>
            )}

            <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogout}
                activeOpacity={0.8}
            >
                <Text style={styles.logoutText}>Sair</Text>
            </TouchableOpacity>
        </ScrollView>
    )
}




const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    paddingBottom: 24,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0F172A",
  },
  card: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    color: "#0F172A",
    fontWeight: "500",
  },
  logoutButton: {
    marginHorizontal: 16,
    height: 48,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#DC2626",
  },
  logoutText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
})