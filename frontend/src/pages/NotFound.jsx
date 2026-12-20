import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useLang } from '../learn/lang'

export default function NotFound() {
  const { L } = useLang()
  return (
    <section className="wrap grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p className="text-8xl font-bold text-sand">404</p>
        <h1 className="h-section mt-2">{L('This page has drifted out to sea', 'Cette page est partie au large')}</h1>
        <p className="lead mx-auto mt-3 max-w-md">{L('The link may be old or mistyped.', 'Le lien est peut-être ancien ou mal saisi.')}</p>
        <Link to="/" className="btn-primary mt-8">{L('Back to the home page', 'Retour à l’accueil')}<ArrowRight size={16} /></Link>
      </div>
    </section>
  )
}
