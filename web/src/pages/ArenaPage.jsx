import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import useArena from '../hooks/useArena.js';
import { SOCKET_EVENTS as E } from '../services/socket.js';
import RoomCode from '../components/arena/RoomCode.jsx';
import OptionTile from '../components/arena/OptionTile.jsx';
import SawahBoard from '../components/arena/SawahBoard.jsx';
import TeamBadge from '../components/arena/TeamBadge.jsx';
import Leaderboard from '../components/arena/Leaderboard.jsx';
import Timer from '../components/arena/Timer.jsx';

export default function ArenaPage() {
  const { kodeRoom } = useParams();
  const [code, setCode] = useState(() => kodeRoom || new URLSearchParams(window.location.search).get('kodeRoom') || '');
  const { connected, error, session, question, count, leaderboard, plots, turn, connect, emit } = useArena();

  useEffect(() => {
    if (kodeRoom) connect(kodeRoom.replace(/\D/g, '').slice(0, 6));
  }, [connect, kodeRoom]);

  const join = () => {
    connect(code);
  };

  if (!session) return (
    <main className="arena-page">
      <div className="arena-brand"><span className="brand__mark">D</span><span>DOLAN PWA <small>SMARTBOARD</small></span></div>
      <section className="arena-join">
        <span className="arena-eyebrow">SIAP BERMAIN?</span><h1>Masuk ke arena kelas</h1>
        <p>Masukkan kode sesi dari guru untuk menampilkan permainan di smartboard.</p>
        <label>KODE ROOM<input inputMode="numeric" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))} placeholder="000000" /></label>
        {error && <p className="arena-error" role="alert">{error}</p>}
        <button className="arena-button" onClick={join}>Hubungkan smartboard</button>
        <span className="arena-note">Pastikan perangkat guru masuk ke akun Dolan PWA.</span>
      </section>
      <footer>RUANG BELAJAR INTERAKTIF</footer>
    </main>
  );

  return (
    <main className="arena-page arena-page--live">
      <header className="arena-top">
        <div className="arena-brand"><span className="brand__mark">D</span><span>DOLAN PWA <small>SMARTBOARD</small></span></div>
        <RoomCode code={code} />
        <span className={`arena-connection${connected ? ' is-on' : ''}`}>{connected ? 'TERHUBUNG' : 'TERPUTUS'}</span>
      </header>
      {session.template === 'rebut_sawah' && (
        <section className="sawah-live" aria-label="Papan Rebut Sawah">
          <div><h2>Papan Rebut Sawah</h2><p>Giliran tim <TeamBadge team={turn} /></p></div>
          <SawahBoard plots={plots} />
        </section>
      )}
      {question ? (
        <section className="arena-question">
          <div className="arena-question__meta"><span>SOAL {question.nomor} / {question.total}</span><span>{question.bloom} · <Timer seconds={question.durasiDetik} /></span></div>
          <h1>{question.teks}</h1>
          <div className="arena-options">{question.opsi?.map((option) => <OptionTile key={option.id} option={option} />)}</div>
          <div className="arena-answer-count">{count.sudah} <span>dari</span> {count.total} <span>siswa sudah menjawab</span></div>
          <div className="arena-actions"><button onClick={() => emit(E.ANSWER_REVEAL, { soalId: question.id })}>Buka jawaban</button><button onClick={() => emit(E.QUESTION_NEXT)}>Soal berikutnya →</button></div>
        </section>
      ) : (
        <section className="arena-wait"><span className="arena-pulse">●</span><h1>{session.nama || 'Arena kelas'}</h1><p>Smartboard terhubung. Mulai sesi dari perangkat guru.</p><div className="arena-roster"><span>{count.total}</span><small>SISWA BERGABUNG</small></div><button className="arena-button" onClick={() => emit(E.GAME_START, { sesiId: session.sesiId })}>Mulai permainan</button></section>
      )}
      <Leaderboard players={leaderboard} />
      {error && <p className="arena-error" role="alert">{error}</p>}
      <footer>TERHUBUNG KE DOLAN PWA API</footer>
    </main>
  );
}
