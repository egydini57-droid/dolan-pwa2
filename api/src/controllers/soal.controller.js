import * as Soal from '../models/soal.model.js';

function normalize(body) {
  const typeMap = { pilihan_ganda: 'pg', benar_salah: 'bs', pg: 'pg', bs: 'bs', isian: 'isian' };
  return {
    kuisId:Number(body.kuisId), teks:String(body.teks||'').trim(), tipe:typeMap[body.tipe] || body.tipe || 'pg',
    bloom:body.bloom||'C2', kesulitan:body.kesulitan||'sedang', durasiDetik:Number(body.durasiDetik)||30,
    pembahasan:String(body.pembahasan||''), opsi:Array.isArray(body.opsi)?body.opsi:[],
  };
}
function valid(data, includeKuis=true) {
  if((includeKuis&&!data.kuisId)||!data.teks)return 'Kuis dan teks soal wajib diisi';
  if(data.opsi.some((o)=>!o.huruf||!String(o.teks||'').trim()))return 'Setiap opsi harus memiliki huruf dan teks';
  if(!/^C[1-6]$/.test(data.bloom))return 'Level Bloom harus C1 sampai C6';
  if(!['pg','bs','isian'].includes(data.tipe))return 'Tipe soal tidak valid';
  return null;
}

export async function buatSoal(req,res) {
  const {kuisId,teks,opsi}=req.body;
  if(!teks||!kuisId){
    return res.status(400).json({data:null,pesan:'Teks soal dan kuis wajib diisi'});
  }
  if(!Array.isArray(opsi)||opsi.filter((item)=>item.kunci).length!==1){
    return res.status(400).json({data:null,pesan:'Harus ada tepat satu kunci jawaban'});
  }
  const data=normalize(req.body);
  const pesan=valid(data);
  if(pesan)return res.status(400).json({data:null,pesan});
  if(!await Soal.kuisMilikGuru(data.kuisId,req.guru.id))return res.status(404).json({data:null,pesan:'Kuis tidak ditemukan'});
  const soal=await Soal.simpan({...data,guruId:req.guru.id});
  res.status(201).json({data:soal,pesan:'Soal tersimpan'});
}

export async function ubahSoal(req,res) {
  const data=normalize({...req.body,kuisId:1});const pesan=valid(data,false);
  if(pesan)return res.status(400).json({data:null,pesan});
  if(!await Soal.soalMilikGuru(req.params.id,req.guru.id))return res.status(404).json({data:null,pesan:'Soal tidak ditemukan'});
  await Soal.ubahSoal(req.params.id,data);
  res.json({data:{id:Number(req.params.id),teks:data.teks,tipe:data.tipe === 'pg' ? 'pilihan_ganda' : data.tipe === 'bs' ? 'benar_salah' : data.tipe,bloom:data.bloom,opsi:data.opsi},pesan:'Soal diperbarui'});
}

export async function hapusSoal(req,res) {
  if(!await Soal.hapusSoal(req.params.id,req.guru.id))return res.status(404).json({data:null,pesan:'Soal tidak ditemukan'});
  res.json({data:{id:Number(req.params.id)},pesan:'Soal dihapus'});
}
