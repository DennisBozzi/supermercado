import { Camera, Loader2, LogOut, Pencil, X } from "lucide-react"
import { useRef, useState, type ChangeEvent, type FormEvent } from "react"

import { DateField } from "@/components/shared/DateField"
import { PageContent } from "@/components/shared/PageContent"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { restoreSession } from "@/features/auth/api"
import { resolvePlanLabel } from "@/features/auth/plan-label"
import { useAuth } from "@/features/auth/useAuth"
import { getInitials } from "@/features/auth/utils"
import {
  formatDocument,
  digitsOnly,
  inferDocumentType,
} from "@/features/users/document-mask"
import { resolveName } from "@/features/users/name"
import { useMe } from "@/features/users/hooks/useMe"
import { useSetDocument } from "@/features/users/hooks/useSetDocument"
import { useUpdateProfile } from "@/features/users/hooks/useUpdateProfile"
import { useUploadAvatar } from "@/features/users/hooks/useUploadAvatar"
import { linkGoogleAccount, unlinkGoogleAccount } from "@/lib/firebase/auth"
import { isGoogleLinked } from "@/lib/firebase/providers"
import { resizeImage } from "@/lib/image/resize"
import type { UserResponse } from "@/features/auth/types"

export function ProfilePage() {
  const me = useMe()
  const user = me.data

  if (me.isPending) {
    return (
      <PageContent className="max-w-4xl">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </PageContent>
    )
  }
  if (me.isError || !user) {
    return (
      <PageContent className="max-w-4xl">
        <p className="text-sm text-destructive">Falha ao carregar perfil.</p>
      </PageContent>
    )
  }

  return (
    <PageContent className="max-w-4xl">
      <ProfileHeader user={user} />
      <PersonalInfoCard user={user} />
      <LinkedAccountsCard />
    </PageContent>
  )
}

function SignOutButton() {
  const { signOut } = useAuth()
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => void signOut()}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          aria-label="Sair"
        >
          <LogOut />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left">Sair</TooltipContent>
    </Tooltip>
  )
}

function ProfileHeader({ user }: { user: UserResponse }) {
  const upload = useUploadAvatar()
  const fileRef = useRef<HTMLInputElement | null>(null)
  const planLabel = resolvePlanLabel(user.roles)
  const fullName = resolveName(user)
  const initials = getInitials(fullName, user.email)
  const googleLinked = isGoogleLinked()

  async function onPick(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0]
    e.target.value = ""
    if (!picked) return
    // Downscale on the client to ~512px and re-encode as JPEG — keeps the
    // bucket small and the page fast (a phone photo is often 5+ MB raw).
    try {
      const resized = await resizeImage(picked, { maxSize: 512 })
      upload.mutate(resized)
    } catch {
      upload.mutate(picked)
    }
  }

  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar className="size-20 rounded-full">
              {user.photoUrl ? (
                <AvatarImage src={user.photoUrl} alt={fullName} />
              ) : null}
              <AvatarFallback className="rounded-full text-xl">
                {initials}
              </AvatarFallback>
            </Avatar>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={upload.isPending}
              className="absolute right-0 bottom-0 inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background transition-transform active:translate-y-px active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
              aria-label="Trocar foto"
            >
              {upload.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Camera className="size-3.5" />
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={onPick}
            />
          </div>

          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold leading-tight">{fullName}</h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {user.roles.includes(0) ? (
                <Badge
                  variant="outline"
                  className="border-emerald-500/50 text-emerald-500"
                >
                  Admin
                </Badge>
              ) : (
                <Badge variant="outline">{planLabel}</Badge>
              )}
              {googleLinked ? <Badge variant="outline">Google</Badge> : null}
              <Badge variant="outline">Email</Badge>
            </div>
          </div>
        </div>
        <SignOutButton />
      </CardContent>
    </Card>
  )
}

function PersonalInfoCard({ user }: { user: UserResponse }) {
  const [editing, setEditing] = useState(false)
  const profileMutation = useUpdateProfile()
  const documentMutation = useSetDocument()

  const [name, setName] = useState(resolveName(user))
  const [birthDate, setBirthDate] = useState(user.birthDate ?? "")
  const [docInput, setDocInput] = useState(
    user.document
      ? formatDocument(user.document, user.documentType ?? undefined)
      : "",
  )

  function reset() {
    setName(resolveName(user))
    setBirthDate(user.birthDate ?? "")
    setDocInput(
      user.document
        ? formatDocument(user.document, user.documentType ?? undefined)
        : "",
    )
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const profileChanged =
      (name.trim() || null) !== (user.name ?? null) ||
      (birthDate || null) !== (user.birthDate ?? null)

    const cleanDoc = digitsOnly(docInput)
    const docChanged = cleanDoc !== (user.document ?? "")

    const tasks: Promise<unknown>[] = []
    if (profileChanged) {
      tasks.push(
        profileMutation.mutateAsync({
          name: name.trim() || null,
          birthDate: birthDate || null,
        }),
      )
    }
    if (docChanged && cleanDoc.length > 0) {
      tasks.push(
        documentMutation.mutateAsync({
          document: cleanDoc,
          documentType: inferDocumentType(docInput),
        }),
      )
    }

    try {
      await Promise.all(tasks)
      setEditing(false)
    } catch {
      // Errors are surfaced via the mutation state below.
    }
  }

  const saving = profileMutation.isPending || documentMutation.isPending
  const error = profileMutation.error ?? documentMutation.error

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Informações pessoais</CardTitle>
        {editing ? (
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                reset()
                setEditing(false)
              }}
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button
              form="profile-form"
              type="submit"
              size="sm"
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Salvando
                </>
              ) : (
                "Salvar"
              )}
            </Button>
          </div>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            <Pencil className="size-3.5" />
            Editar
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {editing ? (
          <form id="profile-form" onSubmit={onSubmit}>
            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="name">Nome</FieldLabel>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={120}
                    autoComplete="name"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="email">E-mail</FieldLabel>
                  <Input id="email" value={user.email} disabled />
                </Field>
                <Field>
                  <FieldLabel htmlFor="birthDate">Data de nascimento</FieldLabel>
                  <DateField
                    id="birthDate"
                    value={birthDate || null}
                    onChange={(v) => setBirthDate(v ?? "")}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="document">CPF / CNPJ</FieldLabel>
                  <Input
                    id="document"
                    value={docInput}
                    onChange={(e) => setDocInput(formatDocument(e.target.value))}
                    placeholder="000.000.000-00"
                    inputMode="numeric"
                  />
                </Field>
              </div>
              {error ? (
                <FieldDescription className="text-destructive">
                  Falha ao salvar — verifique os campos e tente de novo.
                </FieldDescription>
              ) : null}
            </FieldGroup>
          </form>
        ) : (
          <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <ReadOnlyField label="Nome" value={resolveName(user)} />
            <ReadOnlyField label="E-mail" value={user.email} />
            <ReadOnlyField
              label="Data de nascimento"
              value={
                user.birthDate
                  ? new Date(user.birthDate).toLocaleDateString("pt-BR", {
                    timeZone: "UTC",
                  })
                  : null
              }
            />
            <ReadOnlyField
              label="Documento"
              value={
                user.document
                  ? formatDocument(user.document, user.documentType ?? undefined)
                  : null
              }
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function ReadOnlyField({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="font-medium">{value || "—"}</span>
    </div>
  )
}

function LinkedAccountsCard() {
  const [status, setStatus] = useState<"idle" | "linking" | "unlinking">("idle")
  const [error, setError] = useState<string | null>(null)
  const googleLinked = isGoogleLinked()
  const busy = status !== "idle"

  async function onLink() {
    setStatus("linking")
    setError(null)
    try {
      const idToken = await linkGoogleAccount()
      await restoreSession(idToken)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao vincular Google.")
    } finally {
      setStatus("idle")
    }
  }

  async function onUnlink() {
    setStatus("unlinking")
    setError(null)
    try {
      const idToken = await unlinkGoogleAccount()
      if (idToken) await restoreSession(idToken)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao desvincular Google.")
    } finally {
      setStatus("idle")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Contas vinculadas</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between rounded-md border bg-muted/30 px-4 py-3">
          <div className="flex items-center gap-3">
            <GoogleLogo className="size-6" />
            <span className="font-medium">Google</span>
          </div>
          {googleLinked ? (
            <div className="flex items-center gap-2">
              <Badge variant="outline">Conectado</Badge>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => void onUnlink()}
                    disabled={busy}
                    aria-label="Desvincular"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    {status === "unlinking" ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <X />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="left">Desvincular</TooltipContent>
              </Tooltip>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void onLink()}
              disabled={busy}
            >
              {status === "linking" ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Vinculando
                </>
              ) : (
                "Vincular"
              )}
            </Button>
          )}
        </div>
        {error ? (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        ) : null}
      </CardContent>
    </Card>
  )
}


function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
        fill="currentColor"
      />
    </svg>
  )
}
