import { useState } from 'react'

import { useAuth } from '../../auth/auth.context'
import HomeCards from './HomeCards'
import HomeSearch from './HomeSearch'
import SocialLinks from './SocialLinks'

export default function HomeScreen() {
  const { user } = useAuth()
  const [searchText, setSearchText] = useState('')
  const firstName = user?.fullName.trim().split(/\s+/)[0]

  return (
    <main className="home">
      <header className="home-hero">
        <img src="/line-banners/arquitectonico.webp" alt="" className="home-hero__photo" decoding="async" />
        <div className="home-hero__copy">
          <p>{firstName ? `Hola, ${firstName}` : 'La pintura de los que saben'}</p>
          <h1>¿Qué vas a pintar hoy?</h1>
        </div>
      </header>
      <HomeSearch text={searchText} onChange={setSearchText} />
      <HomeCards />
      <SocialLinks />
    </main>
  )
}
