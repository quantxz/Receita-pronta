import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from 'firebase/auth';
import type { FirebaseService } from '@/Services/firebase/Firebase_service';

interface SessionData {
    user: User | null;
    ready: boolean;
    name: string;
    setName: (name: string) => void;
    firebaseService: FirebaseService;
}

interface SessionProviderProps {
    children: ReactNode;
    firebaseService: FirebaseService;
}

const Session = createContext<SessionData | null>(null);

export function SessionProvider({ children, firebaseService }: SessionProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [ready, setReady] = useState(false);
    const [name, setName] = useState('');

    useEffect(() => {
        let active = true;

        async function loadProfileName(account: User) {
            try {
                const stored = await firebaseService.getProfileName(account.uid);
                if (active && stored && firebaseService.currentUser?.uid === account.uid && !account.displayName) {
                    setName(stored);
                }
            } catch {
                // O nome derivado do e-mail continua disponível se o perfil não carregar.
            }
        }

        const unsubscribe = firebaseService.onAuthChange(account => {
            setUser(account);
            setReady(true);
            setName(account?.displayName || account?.email?.split('@')[0] || '');

            if (account && !account.displayName) {
                void loadProfileName(account);
            }
        });

        return () => {
            active = false;
            unsubscribe();
        };
    }, [firebaseService]);

    return (
        <Session.Provider value={{ user, ready, name, setName, firebaseService }}>
            {children}
        </Session.Provider>
    );
}

export function useSession() {
    const session = useContext(Session);
    if (!session) {
        throw new Error('useSession precisa ser usado dentro de SessionProvider.');
    }
    return session;
}
