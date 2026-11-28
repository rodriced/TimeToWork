import { useEffect, useState } from 'react'
import { exampleService, type Example } from '../services/index.ts'

function ExampleView() {
  const [examples, setExamples] = useState<Example[]>([])

  useEffect(() => {
    exampleService.getAll().then(setExamples)
  }, [])

  if (examples.length === 0) {
    return <p>Aucun élément</p>
  }

  return (
    <ul>
      {examples.map((example) => (
        <li key={example.id}>{example.label}</li>
      ))}
    </ul>
  )
}

export default ExampleView
