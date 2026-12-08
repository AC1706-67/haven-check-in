import { useEffect, useState } from 'react'
import { getMyRole } from '../services/staff'
import type { StaffRole } from '../services/staff'
import { getAllOrgs, setOrgActive } from '../services/naloxone'
import type { NaloxoneOrg } from '../services/naloxone'
import { en } from '../i18n/en'
import { es } from '../i18n/es'

type AdminSettingsScreenProps = {
  lang?: 'en' | 'es'
  onBack?: () => void
}

type LoadState = 'loading' | 'ready'

// S12. Admin only. Lists Naloxone partner organizations and lets an admin
// deactivate or reactivate them. Staff accounts are added in the Supabase
// dashboard (creating auth users needs a service key, which this app must
// never hold).
export default function AdminSettingsScreen({ lang = 'en', onBack }: AdminSettingsScreenProps) {
  const t = lang === 'en' ? en : es
  const [load, setLoad] = useState<LoadState>('loading')
  const [role, setRole] = useState<StaffRole | null>(null)
  const [orgs, setOrgs] = useState<NaloxoneOrg[]>([])
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function run() {
      const myRole = await getMyRole()
      const list = myRole === 'admin' ? await getAllOrgs() : []
      if (cancelled) return
      setRole(myRole)
      setOrgs(list)
      setLoad('ready')
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [])

  async function toggle(org: NaloxoneOrg) {
    setError(false)
    const ok = await setOrgActive(org.id, !org.is_active)
    if (!ok) {
      setError(true)
      return
    }
    setOrgs(prev => prev.map(o => (o.id === org.id ? { ...o, is_active: !o.is_active } : o)))
  }

  if (load === 'loading') {
    return <div className="screen"><p className="card-desc">{t.loading}</p></div>
  }

  return (
    <div className="screen admin-settings-screen">
      <h2>{t.adminTitle}</h2>
      {role !== 'admin' ? (
        <p className="card-desc">{t.adminOnly}</p>
      ) : (
        <>
          <h3>{t.adminOrgsTitle}</h3>
          {orgs.length === 0 && <p className="card-desc">{t.adminNoOrgs}</p>}
          <ul>
            {orgs.map(org => (
              <li key={org.id}>
                {org.org_name || org.card_number} - {org.is_active ? t.adminActive : t.adminInactive}{' '}
                <button className="btn btn-ghost" onClick={() => void toggle(org)}>
                  {org.is_active ? t.adminDeactivate : t.adminReactivate}
                </button>
              </li>
            ))}
          </ul>
          {error && <p role="alert">{t.adminSaveError}</p>}
        </>
      )}
      {onBack && (
        <button className="btn btn-ghost" onClick={onBack}>
          Back
        </button>
      )}
    </div>
  )
}
