import { Loader2 } from "lucide-react"
import { useState, type ComponentProps, type FormEvent } from "react"

import { FoxtailIcon } from "@/components/brand/FoxtailIcon"
import { Button } from "@/components/ui/button"
import { resolveMailProvider } from "@/features/auth/email-providers/index"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useAuth } from "@/features/auth/useAuth"

type State =
  | { kind: "idle" }
  | { kind: "google-loading" }
  | { kind: "magic-link-loading" }
  | { kind: "magic-link-sent"; email: string }

export function LoginForm({ className, ...props }: ComponentProps<"div">) {
  const { signInWithGoogle, sendMagicLink, error, clearError } = useAuth()
  const [email, setEmail] = useState("")
  const [state, setState] = useState<State>({ kind: "idle" })

  const busy = state.kind === "google-loading" || state.kind === "magic-link-loading"

  async function handleGoogle() {
    clearError()
    setState({ kind: "google-loading" })
    try {
      await signInWithGoogle()
    } finally {
      setState((current) =>
        current.kind === "google-loading" ? { kind: "idle" } : current,
      )
    }
  }

  async function handleMagicLink(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!email) return
    clearError()
    setState({ kind: "magic-link-loading" })
    try {
      await sendMagicLink(email)
      setState({ kind: "magic-link-sent", email })
    } catch {
      setState({ kind: "idle" })
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <form onSubmit={handleMagicLink}>
        <FieldGroup>
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="flex size-12 items-center justify-center rounded-md">
              <FoxtailIcon className="size-10" />
            </div>
            <h1 className="text-xl font-bold">Entrar em Bozzis</h1>
          </div>

          {state.kind === "magic-link-sent" ? (
            <MagicLinkSent
              email={state.email}
              onReset={() => setState({ kind: "idle" })}
            />
          ) : (
            <>
              <Field>
                <FieldLabel htmlFor="email">E-mail</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="voce@exemplo.com"
                  required
                  disabled={busy}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
              <Field>
                <Button type="submit" disabled={busy || !email}>
                  {state.kind === "magic-link-loading" ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    "Login"
                  )}
                </Button>
              </Field>
            </>
          )}

          <FieldSeparator>ou</FieldSeparator>

          <Field>
            <Button
              variant="outline"
              type="button"
              onClick={() => void handleGoogle()}
              disabled={busy}
            >
              {state.kind === "google-loading" ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Autenticando...
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                    <path
                      d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                      fill="currentColor"
                    />
                  </svg>
                  Continuar com Google
                </>
              )}
            </Button>
          </Field>

          {error ? (
            <Field>
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            </Field>
          ) : null}
        </FieldGroup>
      </form>

      <FieldDescription className="px-6 text-center">
        Ao continuar, você concorda com nossos <a href="#">Termos de Serviço</a> e{" "}
        <a href="#">Política de Privacidade</a>.
      </FieldDescription>
    </div>
  )
}

function MagicLinkSent({ email, onReset }: { email: string; onReset: () => void }) {
  const provider = resolveMailProvider(email)

  return (
    <Field>
      <div className="flex flex-col gap-3 rounded-md border bg-muted/40 p-4 text-sm">
        <div>
          <p className="font-medium">Link enviado!</p>
          <p className="text-muted-foreground">
            Cheque <span className="font-medium text-foreground">{email}</span> e abra o
            link neste mesmo navegador.
          </p>
        </div>

        {provider ? (
          <Button asChild variant="outline" size="lg" className="w-full">
            <a href={provider.inboxUrl} target="_blank" rel="noreferrer noopener">
              <provider.Icon className="size-4" />
              Abrir {provider.name}
            </a>
          </Button>
        ) : null}

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="self-center text-xs text-muted-foreground"
        >
          Usar outro e-mail
        </Button>
      </div>
    </Field>
  )
}
