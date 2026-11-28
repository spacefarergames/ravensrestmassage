export function mountDatePicker(container,input,today){
 const first=new Date(today+'T12:00:00Z');
 const last=new Date(first);last.setUTCDate(last.getUTCDate()+365);
 let month=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth(),1,12));
 const iso=d=>d.toISOString().slice(0,10);
 const monthFormat=new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
 const dayFormat=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 function render(){
  container.innerHTML='';container.className='date-picker';
  const header=document.createElement('div');header.className='calendar-heading';
  const previous=document.createElement('button');previous.type='button';previous.textContent='‹';previous.setAttribute('aria-label','Previous month');previous.disabled=month.getUTCFullYear()===first.getUTCFullYear()&&month.getUTCMonth()===first.getUTCMonth();
  const title=document.createElement('span');title.textContent=monthFormat.format(month);title.setAttribute('aria-live','polite');
  const next=document.createElement('button');next.type='button';next.textContent='›';next.setAttribute('aria-label','Next month');next.disabled=month.getUTCFullYear()===last.getUTCFullYear()&&month.getUTCMonth()===last.getUTCMonth();
  previous.addEventListener('click',()=>{month.setUTCMonth(month.getUTCMonth()-1);render();container.querySelector('[aria-label="Previous month"]').focus()});
  next.addEventListener('click',()=>{month.setUTCMonth(month.getUTCMonth()+1);render();container.querySelector('[aria-label="Next month"]').focus()});
  header.append(previous,title,next);container.append(header);
  const grid=document.createElement('div');grid.className='calendar-grid';grid.setAttribute('role','group');grid.setAttribute('aria-label',monthFormat.format(month)+' — Monday, Wednesday and Friday appointments');
  for(const name of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']){const label=document.createElement('span');label.className='calendar-weekday';label.textContent=name;grid.append(label)}
  const blanks=(month.getUTCDay()+6)%7;for(let i=0;i<blanks;i++)grid.append(document.createElement('span'));
  const count=new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+1,0)).getUTCDate();
  for(let day=1;day<=count;day++){
   const date=new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth(),day,12));const value=iso(date);
   const button=document.createElement('button');button.type='button';button.textContent=day;
   button.disabled=![1,3,5].includes(date.getUTCDay())||value<today||date>last;
   button.setAttribute('aria-label',dayFormat.format(date)+(button.disabled?' — unavailable':''));button.setAttribute('aria-pressed',String(input.value===value));
   button.addEventListener('click',()=>{input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));render();container.querySelector('[aria-pressed="true"]')?.focus()});grid.append(button);
  }
  container.append(grid);
 }
 render();
}
