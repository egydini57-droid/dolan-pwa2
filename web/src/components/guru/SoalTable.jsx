import BloomBadge from './BloomBadge.jsx';

export default function SoalTable({ questions, onEdit, onDelete }) {
  return <div className="bt__wrap"><table className="bt"><thead><tr><th>No</th><th>Soal</th><th>Bloom</th><th>Tipe</th><th>Durasi</th><th><span className="sr-only">Aksi</span></th></tr></thead><tbody>
    {questions.map((question, index) => <tr key={question.id}><td>{index + 1}</td><td className="bt__q"><div>{question.text}</div>{question.opsi?.length > 0 && <small>{question.opsi.map((option) => `${option.huruf}. ${option.teks}${option.kunci ? ' ✓' : ''}`).join(' · ')}</small>}</td><td><BloomBadge level={question.level} /></td><td>{question.tipe}</td><td className="bt__nowrap">{question.seconds} dtk</td><td className="bt__act"><button className="link" type="button" onClick={() => onEdit(question)}>Edit</button><button className="link link--red" type="button" onClick={() => onDelete(question.id)}>Hapus</button></td></tr>)}
  </tbody></table></div>;
}
