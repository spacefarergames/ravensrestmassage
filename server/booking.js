export const services={'deep-30':{name:'Deep tissue',duration:30,price:35},'deep-60':{name:'Deep tissue',duration:60,price:50},'aroma-30':{name:'Aromatherapy',duration:30,price:30},'stone-30':{name:'Hot stones',duration:30,price:40},'stone-60':{name:'Hot stones full body',duration:60,price:70},'package-60':{name:'Aromatherapy + hot stones',duration:60,price:70}};
const areas=['Discuss with my therapist','Shoulders, neck and back','Full body'];
export function londonDate(date,time){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:(00|30)$/.test(time))throw Error('Choose a valid date and half-hour time.');
 const desired=Date.parse(`${date}T${time}:00Z`);if(!Number.isFinite(desired))throw Error('Choose a valid date and time.');
 for(const offset of [0,60]){const candidate=new Date(desired-offset*60000);const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(candidate);const p=Object.fromEntries(parts.map(v=>[v.type,v.value]));if(`${p.year}-${p.month}-${p.day}`===date&&`${p.hour}:${p.minute}`===time)return candidate;}
 throw Error('This time is unavailable because the UK clocks change. Please choose another time.');
}
export function validate(input,now=new Date()){
 if(!input||typeof input!=='object')throw Error('Please complete your booking details.');
 const data={};for(const key of ['name','email','phone','treatment','date','time','area','message','website'])data[key]=typeof input[key]==='string'?input[key].trim():'';
 if(!data.name||data.name.length>100||/[\r\n]/.test(data.name))throw Error('Enter your name (up to 100 characters).');
 if(data.email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(data.email)||/[\r\n]/.test(data.email))throw Error('Enter a valid email address.');
 if(!/^[+()\d\s.-]{7,30}$/.test(data.phone))throw Error('Enter a valid phone number.');
 if(!services[data.treatment])throw Error('Choose a treatment from the list.');
 if(!areas.includes(data.area))throw Error('Choose a preferred treatment area.');
 if(data.message.length>1000)throw Error('Keep your message within 1,000 characters.');
 if(input.consent!=='on')throw Error('Please read and accept the privacy notice.');
 const start=londonDate(data.date,data.time);if(![1,3,5].includes(new Date(data.date+'T12:00:00Z').getUTCDay()))throw Error('Appointments are available on Monday, Wednesday and Friday only.');if(start<=now)throw Error('Choose a future date and time.');
 if(start.getTime()>now.getTime()+366*86400000)throw Error('Choose a date within the next year.');
 return {...data,start,service:services[data.treatment]};
}
const stamp=date=>date.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
const esc=text=>String(text).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
function fold(line){let result='',chunk='';for(const char of line){if(new TextEncoder().encode(chunk+char).length>73){result+=chunk+'\r\n ';chunk=''}chunk+=char}return result+chunk;}
export function calendar(data,id=crypto.randomUUID()){
 const end=new Date(data.start.getTime()+data.service.duration*60000);
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ravens Rest Massage//Booking Request//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',`UID:${id}@ravensrestmassage.com`,`DTSTAMP:${stamp(new Date())}`,`DTSTART:${stamp(data.start)}`,`DTEND:${stamp(end)}`,`SUMMARY:${esc(`REQUEST ONLY — ${data.service.name} — Raven’s Rest`)}`,'STATUS:TENTATIVE','TRANSP:TRANSPARENT',`LOCATION:${esc('22 Briarfields, Kirby-le-Soken, CO13 0HE, United Kingdom')}`,`DESCRIPTION:${esc('Appointment request only. Await personal confirmation from Raven’s Rest Massage. No appointment is reserved by this calendar event.')}`,'END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n');
}
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
export async function api(request,env){
 const path=new URL(request.url).pathname;
 if(path==='/api/config'&&request.method==='GET')return json({emailReady:!!(env.RESEND_API_KEY&&env.BOOKING_FROM),turnstileSiteKey:env.TURNSTILE_SITE_KEY||null});
 if(!['/api/book','/api/calendar'].includes(path))return json({error:'Not found'},404);
 if(request.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST'}});
 const origin=request.headers.get('Origin');if(origin&&origin!==new URL(request.url).origin)return json({error:'Request origin not allowed.'},403);
 if(Number(request.headers.get('Content-Length'))>12000)return json({error:'Request is too large.'},413);
 let input,data;try{const raw=await request.text();if(raw.length>12000)return json({error:'Request is too large.'},413);input=JSON.parse(raw);data=validate(input)}catch(error){return json({error:error instanceof SyntaxError?'Invalid request.':error.message},400)}
 if(data.website)return json({error:'Unable to process this request.'},400);
 if(path==='/api/calendar')return new Response(calendar(data),{headers:{'Content-Type':'text/calendar;charset=utf-8','Content-Disposition':'attachment; filename="ravens-rest-request.ics"','Cache-Control':'no-store'}});
 if(!env.RESEND_API_KEY||!env.BOOKING_FROM)return json({error:'Online email delivery is not yet available.'},503);
 if(env.TURNSTILE_SECRET_KEY){try{const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:input.challengeToken||'',remoteip:request.headers.get('CF-Connecting-IP')||''})});if(!(await check.json()).success)return json({error:'Please complete the security check and try again.'},400)}catch{return json({error:'The security check is temporarily unavailable.'},503)}}
 if(!/^[a-f0-9-]{36}$/.test(input.requestId||''))return json({error:'Please refresh the form and try again.'},400);
 const details=`Appointment request — NOT CONFIRMED\n\nName: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\nTreatment: ${data.service.name}\nDuration: ${data.service.duration} minutes\nPrice: £${data.service.price}\nFocus: ${data.area}\nPreferred date: ${data.date}\nPreferred time: ${data.time} Europe/London\nMessage: ${data.message||'None'}\n\nThe attached calendar event is tentative. Please contact the customer to confirm availability. No availability has been reserved.`;
 const ics=calendar(data,input.requestId);const content=btoa(String.fromCharCode(...new TextEncoder().encode(ics)));
 try{const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':`booking/${input.requestId}`},body:JSON.stringify({from:env.BOOKING_FROM,to:['info@ravensrestmassage.com'],reply_to:data.email,subject:`Appointment request: ${data.service.name} — ${data.date} ${data.time}`,text:details,attachments:[{filename:'appointment-request.ics',content}]})});if(!response.ok)return json({error:'Email delivery is temporarily unavailable.'},502);return json({sent:true})}catch{return json({error:'Email delivery is temporarily unavailable.'},502)}
}
