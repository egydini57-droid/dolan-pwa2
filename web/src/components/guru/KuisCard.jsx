import { useState } from 'react';

const total = (quiz) => quiz.mix.low + quiz.mix.mid + quiz.mix.hots;
function TrashIcon() { return <svg className="icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>; }

export default function KuisCard({ quiz, selected, onSelect, onRename, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(quiz.title);
  const save = () => { const title = draft.trim(); if (title) onRename(quiz.id, title); else setDraft(quiz.title); setEditing(false); };
  return <article className={`quiz${selected ? ' is-on' : ''}`}>
    <div className="quiz__hd"><span className={`quiz__code quiz__code--${quiz.mapel.toLowerCase()}`}>{quiz.code}</span><div className="quiz__ttl">{editing ? <input className="input" value={draft} autoFocus aria-label="Nama kuis" onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && save()} /> : <b>{quiz.title}</b>}<span className="muted">{quiz.mapel} · Kelas {quiz.kelas}</span></div></div>
    <div className="quiz__meta"><span className="muted">{total(quiz)} soal</span><span className={`status status--${quiz.status.toLowerCase()}`}>{quiz.status}</span></div>
    <div className="mix" aria-label="Sebaran level Bloom">{total(quiz) === 0 ? <i className="mix__empty" /> : <><i className="mix__low" style={{ flex: quiz.mix.low }} /><i className="mix__mid" style={{ flex: quiz.mix.mid }} /><i className="mix__hots" style={{ flex: quiz.mix.hots }} /></>}</div>
    <div className="quiz__act"><button className="btn btn--sm btn--blue-soft quiz__see" type="button" onClick={() => onSelect(quiz.id)}>Lihat soal</button><button className="btn btn--sm btn--ghost" type="button" onClick={() => editing ? save() : (setDraft(quiz.title), setEditing(true))}>{editing ? 'Simpan' : 'Edit'}</button><button className="btn btn--sm btn--ghost btn--icon" type="button" aria-label={`Hapus ${quiz.title}`} onClick={() => onDelete(quiz.id)}><TrashIcon /></button></div>
  </article>;
}
