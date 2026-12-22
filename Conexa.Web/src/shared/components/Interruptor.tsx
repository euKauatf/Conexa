interface InterruptorProps {
  rotulo: string
  marcado: boolean
  onChange: (marcado: boolean) => void
}

export function Interruptor({ rotulo, marcado, onChange }: InterruptorProps) {
  return (
    <label className="flex shrink-0 cursor-pointer items-center gap-2.5">
      <span className="text-sm font-medium text-aero-800">{rotulo}</span>
      <input type="checkbox" role="switch" checked={marcado} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative h-6 w-11 shrink-0 rounded-full bg-borda-forte transition-colors peer-checked:bg-aero-700 peer-focus-visible:ring-2 peer-focus-visible:ring-aero-300 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-campo after:shadow after:transition-transform peer-checked:after:translate-x-5"
      />
    </label>
  )
}
