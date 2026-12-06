// Shared placeholder used by screens that are not built yet.
// Each real screen replaces its placeholder when its spec task is worked.

type PlaceholderScreenProps = {
  id: string
  title: string
  spec: string
}

export default function PlaceholderScreen({ id, title, spec }: PlaceholderScreenProps) {
  return (
    <div className="screen placeholder-screen">
      <h2>
        {title} ({id})
      </h2>
      <p>Placeholder - not built yet.</p>
      <p>Spec: .kiro/specs/{spec}</p>
    </div>
  )
}
