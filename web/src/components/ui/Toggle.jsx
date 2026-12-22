export default function Toggle({ checked = false, onChange, label }) {
  return <button type="button" role="switch" aria-label={label} aria-checked={checked} className={`toggle${checked ? ' is-on' : ''}`} onClick={() => onChange?.(!checked)}><span /></button>;
}
