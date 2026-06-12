// node concurrencia.js TOKEN bruno@email.com
const token=process.argv[2]; const receptor=process.argv[3]||'bruno@mail.com';
Promise.allSettled(Array.from({length:10},(_,i)=>fetch('http://localhost:8080/api/account/transfer',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({receptor,monto:100})}).then(r=>r.json().then(j=>({status:r.status,body:j}))))).then(r=>console.log(r));
