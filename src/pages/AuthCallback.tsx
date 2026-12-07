import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { safeRedirectPath, useAuth } from '@/contexts/AuthContext';

/**
 * Lê erros devolvidos pelo OAuth/GoTrue, tanto em query string quanto no hash.
 * O supabase-js processa o `?code=` automaticamente (detectSessionInUrl + PKCE).
 */
const readAuthError = (): string | null => {
  const search = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const raw = search.get('error_description')
    ?? search.get('error')
    ?? hash.get('error_description')
    ?? hash.get('error');

  if (!raw) return null;

  const decoded = decodeURIComponent(raw.replace(/\+/g, ' '));
  if (/access_denied|user cancelled|user canceled|cancelado/i.test(decoded)) {
    return 'O acesso com o Google foi cancelado. Nenhuma conta foi conectada.';
  }
  if (/invalid request|code verifier|pkce/i.test(decoded)) {
    return 'A sessão de login expirou. Tente entrar com o Google novamente.';
  }
  return decoded;
};

export const AuthCallback: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();
  const [error, setError] = useState<string | null>(() => readAuthError());
  const [timedOut, setTimedOut] = useState(false);
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;

    if (isAuthenticated) {
      handled.current = true;
      const next = safeRedirectPath(
        sessionStorage.getItem('auth_next')
          ?? (sessionStorage.getItem('onboarding_draft_v1') ? '/onboarding?complete=1' : null),
      );
      sessionStorage.removeItem('auth_next');
      navigate(next, { replace: true });
      return;
    }

    if (!isLoading && !error) {
      // Dá um tempo para o supabase-js concluir a troca do code PKCE.
      const timer = window.setTimeout(() => setTimedOut(true), 2000);
      return () => window.clearTimeout(timer);
    }
  }, [error, isAuthenticated, isLoading, navigate]);

  const failure = error
    ?? (!isLoading && timedOut && !isAuthenticated
      ? 'Não foi possível concluir o login. O link pode ter expirado ou a sessão foi iniciada em outro navegador.'
      : null);

  if (failure) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/25 px-4 py-10">
        <Card className="w-full max-w-md border-border/70 shadow-sm">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 inline-flex h-12 w-12 items-center justify-center rounded-full border border-destructive/20 bg-destructive/10 text-destructive">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </div>
            <CardTitle>Não foi possível entrar</CardTitle>
            <CardDescription>{failure}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild className="h-11 w-full">
              <Link to="/login">Voltar para o login</Link>
            </Button>
            <Button variant="outline" asChild className="h-11 w-full">
              <Link to="/">Página inicial</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div role="status" className="flex min-h-screen flex-col items-center justify-center gap-3 bg-muted/25">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">Concluindo seu acesso…</p>
    </div>
  );
};

export default AuthCallback;
