import { requireRole } from './auth.js';

const cekPeranGuru=requireRole('guru');

export function authGuru(req,res,next){
  return cekPeranGuru(req,res,()=>{
    req.guru=req.user;
    next();
  });
}
