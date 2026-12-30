import type { AccountType } from '../../auth/auth.types'

export const accountTypeLabels: Record<AccountType, string> = {
  public: 'Cliente normal',
  internal: 'Interno',
  distributor: 'Distribuidor',
}
