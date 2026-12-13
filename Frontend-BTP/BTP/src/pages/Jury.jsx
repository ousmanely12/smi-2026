import { useState, useEffect } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../api/api'
import { roleLabels } from '../roles'

export default function Jury() {
  const [codes, setCodes] = useState([])
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!codes.length) return
    const timer = setTimeout(() => {
      setCodes([])
      setMessage('Accès expirés.')
    }, Math.max(0,codes[0].exp*1000-Date.now()))
    return () => clearTimeout(timer)
  }, [codes])
  async function generate() {
    setBusy(true)
    setMessage('')
    try {
      const data = await api('/auth/jury/invitations', {method:'POST'})
      if (data) setCodes(data)
    } catch (error) {
      setMessage(error.message || 'Vérifiez les trois comptes de démonstration.')
    } finally { setBusy(false) }
  }
  return <main style={{minHeight:'100vh',padding:'6vh 4vw',background:'#0b2545',color:'white',textAlign:'center'}}>
    <strong style={{color:'#74edd1'}}>BATIPME-SN · SOUTENANCE</strong>
    <h1 style={{color:'white',margin:'4vh 0'}}>{codes.length ? 'Scannez pour explorer un profil' : 'Accès du jury'}</h1>
    {codes.length ? <>
      <div style={{display:'flex',justifyContent:'center',gap:'2vw',flexWrap:'wrap'}}>
        {codes.map(({role,code})=><section key={role} style={{background:'white',color:'#0b2545',borderRadius:20,padding:16}}>
          <h2 style={{fontSize:'clamp(16px,1.7vw,30px)'}}>{roleLabels[role]}</h2>
          <QRCodeSVG value={location.origin+'/api/jury.html#jury='+code} marginSize={4} size={420} style={{width:'min(25vw,48vh)',minWidth:210,height:'auto'}}/>
        </section>)}
      </div>
      <p>Accès jusqu’au 16 décembre 2026 à 20 h (Dakar) · Données fictives partagées</p>
    </> : <>
      <p>Toute personne disposant du code pourra utiliser le compte jusqu’au 16 décembre 2026 à 20 h, heure de Dakar. Les modifications seront enregistrées et visibles par les autres participants. Fermer cette page ne révoque pas les codes.</p>
      <button disabled={busy} onClick={generate} style={{padding:16,margin:24,borderRadius:12,cursor:'pointer'}}>{busy?'Préparation…':'Afficher les trois QR codes'}</button>
    </>}
    <p role="alert">{message}</p>
    <a href="/" style={{color:'white'}}>Retour à l’accueil</a>
  </main>
}
