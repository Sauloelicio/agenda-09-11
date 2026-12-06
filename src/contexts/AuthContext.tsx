import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  ownedTenantIds: string[];
  /** Super admin da plataforma: acessa e gerencia todos os tenants. */
  isMaster: boolean;
  /** E-mail confirmado pelo GoTrue (senha) ou verificado pelo provedor OAuth. */
  emailVerified: boolean;
  /** Provedor principal da conta: 'email' ou 'google'. */
  authProvider: string;
  avatarUrl: string | null;
}

interface RegisterParams {
  email: string;
  password: string;
  name: string;
}

interface LoginParams {
  email: string;
  password: string;
}

interface AuthResult {
  success: boolean;
  error?: string;
  /** Cadastro por senha criado, mas o usuário ainda precisa confirmar o e-mail. */
  requiresEmailConfirmation?: boolean;
}

/** Traduz os erros mais comuns do Supabase Auth para mensagens acionáveis. */
const friendlyAuthError = (message: string): string => {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos. Confira se o navegador não preencheu a senha sozinho e digite novamente.';
  }
  if (m.includes('email not confirmed')) {
    return 'Seu e-mail ainda não foi confirmado. Abra o link que enviamos (verifique também a caixa de spam).';
  }
  if (m.includes('user already registered') || m.includes('already been registered')) {
    return 'Este e-mail já está cadastrado. Use a opção "Entrar".';
  }
  if (m.includes('rate limit') || m.includes('too many requests') || m.includes('for security purposes')) {
    return 'Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente.';
  }
  if (m.includes('weak password') || m.includes('password should be at least')) {
    return 'Senha muito fraca. Use pelo menos 8 caracteres, combinando letras e números.';
  }
  if (m.includes('invalid format') || m.includes('unable to validate email')) {
    return 'E-mail inválido. Confira o endereço e tente novamente.';
  }
  if (m.includes('provider is not enabled') || m.includes('unsupported provider')) {
    return 'O login com Google ainda não está configurado neste ambiente. Avise o administrador.';
  }
  if (m.includes('email link is invalid or has expired') || m.includes('otp_expired')) {
    return 'O link de confirmação expirou. Peça um novo link e tente novamente.';
  }
  return message;
};

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  membershipsLoading: boolean;
  isAuthenticated: boolean;
  isPasswordRecovery: boolean;
  authError: string | null;
  register: (params: RegisterParams) => Promise<AuthResult>;
  login: (params: LoginParams) => Promise<AuthResult>;
  /** Inicia o fluxo OAuth 2.0 com Google (Authorization Code + PKCE). */
  loginWithGoogle: (redirectTo?: string) => Promise<AuthResult>;
  /** Reenvia o e-mail de confirmação para cadastros por senha. */
  resendConfirmation: (email: string) => Promise<AuthResult>;
  logout: () => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
  reloadOwnedTenants: () => Promise<void>;
  isOwnerOf: (tenantId: string) => boolean;
  /** Verdadeiro para o super admin da plataforma. */
  isMaster: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Só aceita caminhos internos, evitando open redirect via ?next=//evil.com. */
export const safeRedirectPath = (value: string | null | undefined, fallback = '/admin'): string => {
  if (!value) return fallback;
  if (!value.startsWith('/') || value.startsWith('//')) return fallback;
  return value;
};

interface ProfileSummary {
  full_name: string | null;
  avatar_url: string | null;
  provider: string;
  email_verified: boolean;
}

const metadataString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value : null;

const toAuthUser = (
  user: SupabaseUser,
  ownedTenantIds: string[] = [],
  isMaster = false,
  profile?: ProfileSummary | null,
): AuthUser => {
  const provider = profile?.provider
    ?? metadataString(user.app_metadata?.provider)
    ?? 'email';
  const oauthVerified = provider !== 'email';
  return {
    id: user.id,
    email: user.email ?? '',
    name: String(
      profile?.full_name
        ?? user.user_metadata.full_name
        ?? user.user_metadata.name
        ?? user.email
        ?? 'Cliente',
    ),
    createdAt: user.created_at,
    ownedTenantIds,
    isMaster,
    emailVerified: profile?.email_verified ?? (!!user.email_confirmed_at || oauthVerified),
    authProvider: provider,
    avatarUrl: profile?.avatar_url
      ?? metadataString(user.user_metadata.avatar_url)
      ?? metadataString(user.user_metadata.picture),
  };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [membershipsLoading, setMembershipsLoading] = useState(false);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const activeSessionUserId = useRef<string | null>(null);

  const loadOwnedTenants = useCallback(async (supabaseUser: SupabaseUser) => {
    setMembershipsLoading(true);
    const [membershipResult, masterResult, profileResult] = await Promise.all([
      supabase
        .from('tenant_members')
        .select('tenant_id')
        .eq('user_id', supabaseUser.id)
        .eq('role', 'owner'),
      // A tabela master_admins pode não existir em um projeto que ainda não
      // recebeu a migration do super admin; nesse caso seguimos como usuário
      // normal em vez de derrubar o login.
      supabase
        .from('master_admins')
        .select('user_id')
        .eq('user_id', supabaseUser.id)
        .maybeSingle(),
      // profiles é opcional em projetos que ainda não aplicaram a migration;
      // a ausência não deve impedir o login.
      supabase
        .from('profiles')
        .select('full_name, avatar_url, provider, email_verified')
        .eq('id', supabaseUser.id)
        .maybeSingle(),
    ]);

    if (membershipResult.error) {
      console.error('Unable to load account workspaces:', membershipResult.error.message);
      setAuthError('Não foi possível carregar suas agendas. Atualize a página para tentar novamente.');
      setMembershipsLoading(false);
      return;
    }

    const isMaster = !masterResult.error && !!masterResult.data;
    let tenantIds = (membershipResult.data ?? []).map((membership) => membership.tenant_id);

    // Master enxerga todas as contas: carregamos todos os tenants para que o
    // dashboard, o seletor de agendas e as métricas funcionem sem restrição.
    if (isMaster) {
      const { data: allTenants, error: tenantsError } = await supabase.from('tenants').select('id');
      if (tenantsError) {
        console.error('Unable to load all tenants for master:', tenantsError.message);
      } else {
        tenantIds = (allTenants ?? []).map((tenant) => tenant.id);
      }
    }

    const profile = !profileResult.error ? profileResult.data : null;

    setUser((current) => current?.id === supabaseUser.id
      ? toAuthUser(supabaseUser, tenantIds, isMaster, profile)
      : current);
    setAuthError(null);
    setMembershipsLoading(false);
  }, []);

  const applySession = useCallback((session: Session | null) => {
    if (!session?.user) {
      activeSessionUserId.current = null;
      setUser(null);
      setIsPasswordRecovery(false);
      setAuthError(null);
      setMembershipsLoading(false);
      setIsLoading(false);
      return;
    }

    if (activeSessionUserId.current === session.user.id) {
      setUser((current) => current?.id === session.user.id
        ? {
            ...toAuthUser(session.user, current.ownedTenantIds, current.isMaster),
            // Dados enriquecidos por profiles não devem ser perdidos em um
            // refresh de token que só reemite os metadados do GoTrue.
            name: current.name,
            emailVerified: current.emailVerified,
            authProvider: current.authProvider,
            avatarUrl: current.avatarUrl,
          }
        : current);
      setIsLoading(false);
      return;
    }

    activeSessionUserId.current = session.user.id;
    setUser(toAuthUser(session.user));
    setAuthError(null);
    setIsLoading(false);
    setMembershipsLoading(true);
    queueMicrotask(() => { void loadOwnedTenants(session.user); });
  }, [loadOwnedTenants]);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsPasswordRecovery(event === 'PASSWORD_RECOVERY');
      applySession(session);
    });

    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (error) {
          console.error('Unable to restore Supabase session:', error.message);
          setAuthError('Não foi possível restaurar sua sessão. Tente entrar novamente.');
          setIsLoading(false);
          return;
        }
        applySession(data.session);
      })
      .catch((error: unknown) => {
        console.error('Unable to restore Supabase session:', error);
        setAuthError('Não foi possível restaurar sua sessão. Tente entrar novamente.');
        setIsLoading(false);
      });

    return () => subscription.unsubscribe();
  }, [applySession]);

  const register = useCallback(async ({ email, password, name }: RegisterParams): Promise<AuthResult> => {
    if (!email.trim() || !password || !name.trim()) {
      return { success: false, error: 'Preencha todos os campos.' };
    }
    if (password.length < 8) {
      return { success: false, error: 'A senha precisa ter pelo menos 8 caracteres.' };
    }

    // Cadastro por senha exige confirmação real de e-mail (evita
    // pré-account takeover por e-mail de terceiros). O link do GoTrue volta
    // para /auth/callback, que resolve a sessão e segue para o destino.
    const normalizedEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: { full_name: name.trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) return { success: false, error: friendlyAuthError(error.message) };

    // Com confirmações ligadas o signUp não devolve sessão.
    if (!data.session) return { success: true, requiresEmailConfirmation: true };

    return { success: true };
  }, []);

  const login = useCallback(async ({ email, password }: LoginParams): Promise<AuthResult> => {
    if (!email.trim() || !password) {
      return { success: false, error: 'Informe e-mail e senha.' };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    return error ? { success: false, error: friendlyAuthError(error.message) } : { success: true };
  }, []);

  const loginWithGoogle = useCallback(async (redirectTo = '/admin'): Promise<AuthResult> => {
    // Guarda o destino pós-login; o callback só aceita caminhos internos.
    sessionStorage.setItem('auth_next', safeRedirectPath(redirectTo));

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { prompt: 'select_account' },
      },
    });

    return error ? { success: false, error: friendlyAuthError(error.message) } : { success: true };
  }, []);

  const resendConfirmation = useCallback(async (email: string): Promise<AuthResult> => {
    if (!email.trim()) return { success: false, error: 'Informe seu e-mail.' };

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });

    return error ? { success: false, error: friendlyAuthError(error.message) } : { success: true };
  }, []);

  const logout = useCallback(async (): Promise<AuthResult> => {
    const { error } = await supabase.auth.signOut();
    return error ? { success: false, error: error.message } : { success: true };
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    if (!email.trim()) return { success: false, error: 'Informe seu e-mail.' };

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/login?mode=recovery`,
    });
    return error ? { success: false, error: friendlyAuthError(error.message) } : { success: true };
  }, []);

  const updatePassword = useCallback(async (password: string): Promise<AuthResult> => {
    if (password.length < 8) {
      return { success: false, error: 'A senha precisa ter pelo menos 8 caracteres.' };
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (!error) setIsPasswordRecovery(false);
    return error ? { success: false, error: friendlyAuthError(error.message) } : { success: true };
  }, []);

  const reloadOwnedTenants = useCallback(async () => {
    const { data: { user: activeUser }, error } = await supabase.auth.getUser();
    if (error) {
      setAuthError('Não foi possível atualizar suas agendas.');
      console.error('Unable to read current Supabase user:', error.message);
      return;
    }
    if (activeUser) await loadOwnedTenants(activeUser);
  }, [loadOwnedTenants]);

  const isOwnerOf = useCallback(
    (tenantId: string) => user?.isMaster || (user?.ownedTenantIds.includes(tenantId) ?? false),
    [user]
  );

  const value = useMemo<AuthContextType>(() => ({
    user,
    isLoading,
    membershipsLoading,
    isAuthenticated: !!user,
    isPasswordRecovery,
    authError,
    register,
    login,
    loginWithGoogle,
    resendConfirmation,
    logout,
    requestPasswordReset,
    updatePassword,
    reloadOwnedTenants,
    isOwnerOf,
    isMaster: user?.isMaster ?? false,
  }), [
    user, isLoading, membershipsLoading, isPasswordRecovery, authError, register, login,
    loginWithGoogle, resendConfirmation, logout, requestPasswordReset, updatePassword,
    reloadOwnedTenants, isOwnerOf,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
