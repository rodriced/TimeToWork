import { useState } from 'react'
import { Copy } from 'lucide-react'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/presentation/components/ui/card'
import { Label } from '@/presentation/components/ui/label'
import { Switch } from '@/presentation/components/ui/switch'

type OnOpen = { enabled: boolean; onChange: (enabled: boolean) => void }

/**
 * How to start a period when arriving at work. Android opens the app with the "start" URL;
 * iOS cannot open an installed web app from a URL, so it relies on the check at app opening.
 */
export function AutomationHelp({ url, onOpen }: { url: string; onOpen?: OnOpen }) {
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
          En arrivant au travail, l'app vérifie ta position et démarre la période.
        </p>

        {onOpen && (
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="auto-start-on-open" className="flex flex-col items-start gap-1">
              <span>Vérifier la position à l'ouverture</span>
              <span className="font-normal text-muted-foreground">
                Une fois par jour travaillé, tant qu'aucune période n'est saisie.
              </span>
            </Label>
            <Switch
              id="auto-start-on-open"
              checked={onOpen.enabled}
              onCheckedChange={onOpen.onChange}
            />
          </div>
        )}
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
          <p className="text-muted-foreground">
            iOS ne sait pas ouvrir l'app installée depuis une adresse (elle s'ouvrirait dans Safari,
            qui ne partage pas les données de l'app). Active « Vérifier la position à l'ouverture »,
            puis :
          </p>
          <ol className="ml-5 list-decimal text-muted-foreground">
            <li>Automatisation → Nouvelle automatisation → « Arriver ».</li>
            <li>Choisis le lieu de travail, puis « Exécuter immédiatement ».</li>
            <li>Ajoute l'action « Afficher une notification » : « Ouvre TimeToWork ».</li>
            <li>À la notification, ouvre l'app depuis son icône : la période démarre.</li>
          </ol>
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
