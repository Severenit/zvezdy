(()=>{
 if(location.origin!=='https://severenit.github.io'||!/^\/zvezdy\/(index\.html)?$/.test(location.pathname))return
 function count(){
  if(document.visibilityState!=='visible')return
  document.removeEventListener('visibilitychange',count)
  const key='zvezdy-visited',day=new Date(Date.now()+10800000).toISOString().slice(0,10)
  let first=false
  try{
   if(localStorage.getItem(key)!==day){
    localStorage.setItem(key,day)
    first=true
   }
  }catch{}
  function rollback(){
   try{if(first&&localStorage.getItem(key)===day)localStorage.removeItem(key)}catch{}
  }
  fetch('https://stars-severenit-api.vercel.app/api/visits',{
   method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body:first?'1':'0'
  }).then(response=>{if(!response.ok)rollback()},rollback)
 }
 document.addEventListener('visibilitychange',count)
 count()
})()
