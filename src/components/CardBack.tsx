interface Props {
  count: number
  label: string
  small?: boolean
}

export function CardBack({ count, label, small }: Props) {
  const isEmpty = count === 0
  return (
    <div className={`card card-back ${small ? 'small' : ''} ${isEmpty ? 'card-back-empty' : ''}`}>
      <div className="card-back-pattern" />
      <span className="card-back-label">{label}</span>
      <span className="card-back-count">{count}</span>
    </div>
  )
}
