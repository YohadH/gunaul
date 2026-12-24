{
// WhatsApp number for orders: international format without +, e.g. 9725XXXXXXXX
const WA_NUMBER='972545532316';
const msg='היי, אני רוצה לשריין GUN נעול במחיר ההשקה (250 ₪). אשמח לפרטים.';
const url='https://wa.me/'+WA_NUMBER+'?text='+encodeURIComponent(msg);
document.querySelectorAll('.js-wa').forEach(a=>a.href=url);
const fab=document.getElementById('fab'),simEl=document.getElementById('sim'),pre=document.getElementById('preorder');
if(fab&&'IntersectionObserver' in window){const vis=new Set();const fio=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target));fab.classList.toggle('hide',vis.size>0)});[simEl,pre].forEach(x=>x&&fio.observe(x));}
}

{const m=document.getElementById('pmImg');if(m)document.querySelectorAll('.pt').forEach(b=>b.addEventListener('click',()=>{m.src=b.dataset.src;m.alt=b.dataset.alt;document.querySelectorAll('.pt').forEach(x=>x.classList.toggle('on',x===b))}));}
