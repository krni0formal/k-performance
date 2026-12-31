// Pruebas del algoritmo con varios perfiles. Uso: node pruebas/motor.js
const vm=require('vm'),fs=require('fs');const c=vm.createContext({console,Intl});
vm.runInContext(['datos','motor','demo'].map(f=>fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8')).join('\n')+`
const f=x=>x==null?'—':x.toFixed(1);
function ver(t,op,mod){const D=generarDemo(op);mod&&mod(D);const a=Date.now();const R=calcularTodo(D);
console.log('\\n## '+t+' · IGF '+f(R.igf)+' '+(R.rango?.etiqueta||'')+' con '+R.con+' músculos · '+(Date.now()-a)+'ms · Δ30 '+f(R.d30));
for(const m of ['pectoral','dorsal','cuadriceps','gluteo','hombros','gemelos','abdomen']){const x=R.M[m],i=x.ind;console.log(m.padEnd(11),f(x.p).padStart(5),(x.rango?.etiqueta||'Sin datos').padEnd(20),'F',f(i.F),'(N',f(i.N),'T',f(i.T)+') V',f(i.V),'Fr',f(i.Fr),'C',f(i.C),'ser',f(i.series),x.provisional?'prov':'',x.maestria?'M'+x.maestria.nivel:'')}
const rc=recomendaciones(D,R);console.log(rc.length,'recs:',rc.slice(0,4).map(x=>x.titulo).join(' | '));return R}
ver('Avanzado 77 kg',{});
ver('Recién registrado, avanzado',{semanas:0});
ver('Principiante',{nivel:.4,mejora:4,semanas:12,perfil:{experiencia:'Principiante'}});
ver('Mujer intermedia',{nivel:.65,mejora:2,perfil:{sexo:'Mujer',peso:60,experiencia:'Intermedio'}});
ver('Irregular (falta 50%)',{falta:.5,mejora:.2});
ver('Estancado',{mejora:0});
const El={nivel:1.36,mejora:2,falta:0,semanas:40,perfil:{experiencia:'Élite',frecObjetivo:1}};
const rE=ver('Élite sin fallar',El,D=>{for(const r in D.rutinas);D.perfil.seriesObj=Object.fromEntries(Object.keys(MUSCULOS).map(m=>[m,[1,m==='gluteo'?18:14]]))});
ver('3 semanas parado',{},D=>{const h=numDia(isoLocal());D.sesiones=D.sesiones.filter(s=>numDia(s.fecha)<h-21)});
ver('3 semanas con pausa registrada',{},D=>{const h=numDia(isoLocal());D.sesiones=D.sesiones.filter(s=>numDia(s.fecha)<h-21);D.pausas=[{ini:isoDia(h-21),fin:isoDia(h),motivo:'Enfermedad'}]});
// comprobaciones
const ok=(n,b)=>console.log(b?'OK  ':'FALLO',n);console.log('');
ok('límites de rango',[[0,'I · Nivel 1/5'],[19.9,'I · Nivel 5/5'],[20,'II · Nivel 1/5'],[40,'III · Nivel 1/5'],[64.9,'III · Nivel 5/5'],[65,'IV · Nivel 1/5'],[84.9,'IV · Nivel 5/5'],[85,'V · Nivel 1/4'],[97,'V · Nivel 4/4'],[99.9,'V · Nivel 4/4'],[100,'VI']].every(([p,t])=>rangoDe(p).etiqueta==='Rango '+t));
ok('pesos suman 1',Math.abs(Object.values(PESOS_IMF).reduce((a,b)=>a+b)-1)<1e-9);
ok('reproducible',calcularTodo(generarDemo()).igf===calcularTodo(generarDemo()).igf);
{const D=generarDemo(),a=calcularTodo(D).M.pectoral.p;const s=D.sesiones.filter(x=>x.rutina==='empujes').pop();s.ejercicios.forEach(e=>e.series.forEach(k=>k.kg*=.5));const b=calcularTodo(D).M.pectoral.p;ok('una mala sesión no hunde ('+f(a)+'→'+f(b)+')',a-b<1.5)}
{const D=generarDemo(),a=calcularTodo(D).M.pectoral.p;const s=D.sesiones.filter(x=>x.rutina==='empujes').pop();s.ejercicios.forEach(e=>e.series.forEach(k=>k.kg*=1.5));const b=calcularTodo(D).M.pectoral.p;ok('una marca suelta no dispara ('+f(a)+'→'+f(b)+')',b-a<1.5)}
{const D=generarDemo(),R=calcularTodo(D),s=R.igfH.slice(0,-10).filter(x=>diaSemana(x[0])===7);const last=s[s.length-1][0];const at=(m,d)=>{let v=null;R.M[m].h.forEach(q=>{if(q[0]<=d)v=q[1]});return v};D.historico=s.map(x=>({fecha:isoDia(x[0]),v:'1.0',imf:Object.fromEntries(Object.keys(MUSCULOS).map(m=>[m,at(m,x[0])]).filter(x=>x[1]!=null))}));ok('historial congelado da lo mismo',Math.abs(calcularTodo(D).igf-R.igf)<.01)}
ok('sin peso máximo',unaRM(EJERCICIOS.press_banca,260,1,0,100)===260);
ok('orden de fuerza A<B',nivelFuerza(EJERCICIOS.press_banca,unaRM(EJERCICIOS.press_banca,40,10,0,77),77,PERFIL_INICIAL)<nivelFuerza(EJERCICIOS.press_banca,unaRM(EJERCICIOS.press_banca,100,10,0,77),77,PERFIL_INICIAL));
`,c);
