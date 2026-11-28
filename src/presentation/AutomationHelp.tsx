import { useState } from 'react'
import { Copy } from 'lucide-react'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/presentation/components/ui/card'

/** How to make the phone open the app with the "start" action when arriving at work. */
export function AutomationHelp({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard?.writeText(url)
    setCopied(true)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Démarrage automatique</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        <p className="text-muted-foreground">
          Une automatisation du téléphone ouvre cette adresse en arrivant au travail. L'app vérifie
          ta position et démarre la période.
        </p>
        <div className="flex items-center gap-2">
          <code className="flex-1 truncate rounded-md bg-muted px-2 py-1.5">{url}</code>
          <Button variant="outline" size="icon" aria-label="Copier l'adresse" onClick={copy}>
            <Copy />
          </Button>
        </div>
        {copied && (
          <p role="status" className="text-success">
            Adresse copiée.
          </p>
        )}

        <div>
          <h3 className="font-medium">iPhone · app Raccourcis</h3>
          <ol className="ml-5 list-decimal text-muted-foreground">
            <li>Automatisation → Nouvelle automatisation → « Arriver ».</li>
            <li>Choisis le lieu de travail, puis « Exécuter immédiatement ».</li>
            <li>Ajoute l'action « Ouvrir les URL » avec l'adresse ci-dessus.</li>
          </ol>
          <p className="mt-1 text-xs text-muted-foreground">
            Selon la version d'iOS, l'adresse peut s'ouvrir dans Safari plutôt que dans l'app
            installée.
          </p>
        </div>

        <div>
          <h3 className="font-medium">Android · MacroDroid (ou Tasker)</h3>
          <ol className="ml-5 list-decimal text-muted-foreground">
            <li>Déclencheur « Zone géographique » → entrée dans la zone du lieu de travail.</li>
            <li>Action « Ouvrir un site web / une URL » avec l'adresse ci-dessus.</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  )
}
