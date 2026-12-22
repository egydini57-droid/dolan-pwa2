export default function OpsiInput({ options, correctIndex, onChange, onCorrect, labels, type = 'pilihan_ganda', legend = 'Tandai satu jawaban benar' }) {
  const fixed = type === 'benar_salah';
  const single = type === 'isian';
  return <fieldset className="answer-editor__choices"><legend>{legend}</legend>{labels.map((label, index) => <label className={`answer-choice${correctIndex === index ? ' is-correct' : ''}`} key={label}>
    <input type="radio" name="correct-answer" checked={correctIndex === index} onChange={() => onCorrect(index)} aria-label={`Tandai ${label} sebagai jawaban benar`} />
    {fixed ? <span className="answer-choice__fixed">{label}</span> : <><b>{single ? '✓' : label}</b><input className="input" value={options[index] || ''} onChange={(event) => onChange(index, event.target.value)} placeholder={single ? 'Ketik jawaban yang benar' : `Ketik pilihan ${label}`} /></>}
    <span className="answer-choice__status">{correctIndex === index ? 'Jawaban benar' : single ? '' : 'Jawaban salah'}</span>
  </label>)}</fieldset>;
}
