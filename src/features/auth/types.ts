export type DocumentType = 1 | 2 // Cpf = 1, Cnpj = 2

export type AuthProvider = 0 | 1 | 2 | 3 // Unknown | Google | EmailLink | Password

export type UserResponse = {
  id: string
  email: string
  emailVerified: boolean
  displayName: string | null
  name: string | null
  /** ISO date string YYYY-MM-DD or null. */
  birthDate: string | null
  photoUrl: string | null
  document: string | null
  documentType: DocumentType | null
  authProvider: AuthProvider
  roles: number[]
  createdAt: string
}

export type AuthSessionResponse = {
  user: UserResponse
}
