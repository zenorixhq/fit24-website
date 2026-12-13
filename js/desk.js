const modules = [
  ['overview','Dashboard','M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
  ['check-in','Fast check-in','m13 2-9 12h7l-1 8 10-12h-7z'],
  ['members','Member CRM','M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0'],
  ['coaching','Coaching & activity','M3 12h4l3-7 4 14 3-7h4'],
  ['leads','Lead pipeline','M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9z M16 12a4 4 0 1 1-4-4 4 4 0 0 1 4 4z'],
  ['facilities','Facility passbook','M4 4h16v16H4z M8 8h8 M8 12h8 M8 16h4'],
  ['pause','Membership pause','M8 5v14 M16 5v14'],
  ['wallet','Café POS & wallet','M3 6h18v14H3z M3 6l14-3 M21 11h-6v4h6'],
  ['trainers','Trainers & coaches','M3 12h18 M5 7v10 M8 5v14 M16 5v14 M19 7v10'],
  ['schedule','Class timetable','M4 6h16v15H4z M8 3v6 M16 3v6 M4 11h16'],
  ['journal','Blog & journal','M4 3h12v18H4z M16 7h4v14h-4 M7 8h6 M7 12h6 M7 16h4'],
  ['plans','Membership plans','M3 5h18v14H3z M3 10h18 M7 15h4']
];

const initial = {
  members: [
    {code:'F24-1001',name:'Rahul Nambiar',phone:'+91 98471 23456',tier:'Elite',coach:'Rahul Menon',pt:8,valid:'18 Oct 2027',sauna:9,ice:8,guest:2,wallet:1650,status:'Active',onFloor:true},
    {code:'F24-1002',name:'Kavya Suresh',phone:'+91 98475 44332',tier:'Prime',coach:'Sneha K.',pt:6,valid:'18 Apr 2027',sauna:4,ice:4,guest:2,wallet:750,status:'Active',onFloor:true},
    {code:'F24-1003',name:'Fahad Rahman',phone:'+91 97460 11998',tier:'Pro',coach:'',pt:0,valid:'02 Jan 2027',sauna:0,ice:0,guest:1,wallet:400,status:'Active',onFloor:false},
    {code:'F24-1004',name:'Nila S.',phone:'+91 94471 00234',tier:'Prime',coach:'',pt:0,valid:'08 Mar 2027',sauna:6,ice:5,guest:2,wallet:200,status:'Paused',onFloor:false},
    {code:'F24-1005',name:'Vishnu Prasad',phone:'+91 94462 77881',tier:'Pro',coach:'',pt:0,valid:'11 Feb 2027',sauna:0,ice:0,guest:0,wallet:0,status:'Active',onFloor:false},
    {code:'F24-1006',name:'Dr. Priya Nair',phone:'+91 98950 88211',tier:'Elite',coach:'Vikram Das',pt:3,valid:'19 Sep 2027',sauna:10,ice:10,guest:3,wallet:1100,status:'Active',onFloor:false}
  ],
  leads: [
    {id:101,name:'Arjun Menon',contact:'+91 98470 12345',tier:'Elite',channel:'Phone',stage:'New',notes:'Asked about sauna, ice bath access, and 12-month Elite rates.'},
    {id:102,name:'Meera Nair',contact:'+91 98460 54321',tier:'Prime',channel:'Walk-in',stage:'Tour scheduled',notes:'Booked a club tour for 5:30 PM today.'},
    {id:103,name:'Rohan Krishnan',contact:'+91 97450 99887',tier:'Pro',channel:'WhatsApp',stage:'Contacted',notes:'Interested in evening strength & conditioning.'},
    {id:104,name:'Ananya Das',contact:'+91 94460 33221',tier:'Prime',channel:'Website',stage:'New',notes:'Requested ladies-only hours and Prime plan details.'},
    {id:105,name:'Karthik Varma',contact:'+91 98951 66778',tier:'Elite',channel:'Phone',stage:'Converted',notes:'Completed tour and signed up for 12-month Elite.'}
  ],
  checkIns:[
    {code:'F24-1001',time:'06:30 AM',method:'QR code'},
    {code:'F24-1002',time:'07:45 AM',method:'Desk search'},
    {code:'F24-1003',time:'09:30 AM',method:'Desk search'}
  ],
  activity:[1,2,0,1],
  sessions:[
    {name:'Strength & conditioning',time:'09:00 AM',coach:'Rahul Menon',done:true},
    {name:'Boxing fundamentals',time:'11:00 AM',coach:'Vikram Das',done:false},
    {name:'Group conditioning',time:'05:30 PM',coach:'Anjali Nair',done:false}
  ]
};

const key = 'fit24-desk-preview-v2';
let state = structuredClone(initial);
try {
  const saved = localStorage.getItem(key);
  if (saved) {
    state = JSON.parse(saved);
    if (!Array.isArray(state.leads) || !state.leads.length) {
      state.leads = structuredClone(initial.leads);
    } else {
      state.leads = state.leads.map(l => ({
        id: l.id || Date.now(),
        name: l.name || 'Prospect',
        contact: l.contact || [l.phone, l.email].filter(Boolean).join(' · ') || '—',
        tier: l.tier || (String(l.plan || '').includes('Elite') ? 'Elite' : String(l.plan || '').includes('Prime') ? 'Prime' : 'Pro'),
        channel: l.channel || (l.source ? 'Website' : 'Phone'),
        stage: l.stage || (l.status === 'Trial Booked' ? 'Tour scheduled' : 'New'),
        notes: l.notes || ''
      }));
    }
  }
} catch {}

const root = document.querySelector('#workspace');
const dialog = document.querySelector('#dialog');
const tiers = ['Pro','Prime','Elite'];
const stages = ['New','Contacted','Tour scheduled','Converted'];
const channels = ['Walk-in','Phone','WhatsApp','Website'];
const facilities = ['Sauna','Ice bath','Guest pass','Café wallet'];
const quotaKeys = ['sauna','ice','guest'];
let noticeTimer;

// Audio Chime Synthesizer via Web Audio API
function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  } catch (e) {}
}

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const money = value => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
const badge = value => `<span class="badge ${value.toLowerCase().replaceAll(' ','-')}">${escape(value)}</span>`;
const icon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${modules.find(x=>x[0]===key)[2]}"/></svg>`;
const button = (label,action,id='',secondary=false) => `<button class="button${secondary?' secondary-button':''}" data-action="${action}" data-id="${id}">${label}</button>`;
const options = (values,selected='') => values.map(value=>`<option${value===selected?' selected':''}>${escape(value)}</option>`).join('');
const select = (name,label,values,selected='') => `<select name="${name}" aria-label="${label}">${options(values,selected)}</select>`;
const heading = (label,title,description,action='') => `<div class="title-row"><div><p class="eyebrow">${label}</p><h1>${title}</h1><p>${description}</p></div>${action}</div>`;
const metrics = cells => `<div class="metrics">${cells.map(([label,value,sub,accent])=>`<article class="metric${accent?' metric-accent':''}"><span>${label}</span><strong>${value}</strong><small>${sub}</small></article>`).join('')}</div>`;
const panel = (title,content,extra='') => `<section class="panel"><div class="panel-title"><h2>${title}</h2>${extra}</div>${content}</section>`;
const table = (columns,rows) => rows.length ? `<div class="table-scroll"><table><thead><tr>${columns.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="muted" style="padding: 16px 0;">No matching records found.</p>';
const findMember = code => state.members.find(item=>item.code===code);
const current = () => { const page=location.hash.slice(1); return modules.some(x=>x[0]===page)?page:'overview'; };

function nav() {
  const navEl = document.querySelector('#navigation');
  if (!navEl) return;
  navEl.innerHTML = modules.map(([key,label],index) => {
    const group = {0:'Front desk',5:'Operations',8:'Club management'}[index];
    return `${group?`<p class="nav-label">${group}</p>`:''}<a class="nav-link" href="#${key}"${current()===key?' aria-current="page"':''}>${icon(key)}${label}${key==='leads'?`<span class="nav-count">${state.leads.filter(x=>x.stage==='New').length}</span>`:''}</a>`;
  }).join('');
}

function dashboard() {
  const shortcuts = [
    ['check-in','Fast check-in','Find a member'],
    ['members','Register member','Create a profile','new-member'],
    ['leads','Lead pipeline','Follow up on inquiries'],
    ['facilities','Deduct quota','Sauna, ice bath & guests'],
    ['wallet','Café POS bill','Charge a demo wallet']
  ];
  const actions = shortcuts.map(([page,label,sub,action])=>action?`<button class="shortcut" data-action="${action}">${icon(page)}${label}<small>${sub}</small></button>`:`<a class="shortcut" href="#${page}">${icon(page)}${label}<small>${sub}</small></a>`).join('');
  const stream = state.checkIns.slice(0,6).map(entry=>{
    const member = findMember(entry.code) || {name: entry.code, tier: 'Member', onFloor: false};
    return `<div class="line"><span class="code">${entry.code.slice(-4)}</span><div><strong>${escape(member.name)}</strong><small>${member.tier} · ${entry.method}</small></div>${badge(member.onFloor?'On floor':'Checked out')}<time>${entry.time}</time></div>`;
  }).join('');

  return heading('Front desk operations','Dashboard overview','Memberships, check-ins and facility usage at a glance.','<a class="button" href="#check-in">Fast check-in</a>') +
    metrics([
      ['Total members',state.members.length,tiers.map(tier=>`${tier} ${state.members.filter(m=>m.tier===tier).length}`).join(' · ')],
      ['Active plans',state.members.filter(m=>m.status==='Active').length,'Currently valid access'],
      ['Paused members',state.members.filter(m=>m.status==='Paused').length,'Memberships on hold'],
      ['Floor occupancy',state.members.filter(m=>m.onFloor).length,'Members currently checked in',true]
    ]) +
    panel('Reception shortcuts',`<div class="shortcuts">${actions}</div>`) +
    `<div class="desk-grid">
      ${panel('Today’s check-in stream',stream,'<a class="muted" href="#check-in">Check-in desk</a>')}
      ${panel('Facilities activity',facilities.map((label,index)=>`<div class="line"><div>${label}</div><strong>${state.activity[index]}</strong></div>`).join(''))}
    </div>`;
}

function directory() {
  return heading('Member CRM','Member directory','Search memberships, coaching assignments, quotas and wallet balances.',button('Add new member','new-member')) +
    panel('Members',`<div class="filters" id="filters"><input aria-label="Search members" type="search" placeholder="Search name, phone or code">${select('tier','Plan tier',['All tiers',...tiers])}${select('type','Coaching filter',['All athletes','PT clients','Floor only'])}${select('status','Member status',['All statuses','Active','Paused'])}</div><div id="results"></div>`,'<span id="count" class="muted"></span>');
}

function pipeline() {
  const count = stage => state.leads.filter(item=>item.stage===stage).length;
  const actionsHtml = `<div style="display: flex; gap: 8px;">
    ${button('Simulate incoming call','test-call','',true)}
    ${button('Add walk-in lead','new-lead')}
  </div>`;
  return heading('Prospect CRM','Lead pipeline','Track inquiries, tours and membership conversions.',actionsHtml) +
    metrics([
      ['Total inquiries',state.leads.length,'All recorded leads'],
      ['New / uncontacted',count('New'),'Awaiting a reply',true],
      ['Tours scheduled',count('Tour scheduled'),'Club visits booked'],
      ['Converted members',count('Converted'),`${Math.round(count('Converted')/Math.max(state.leads.length,1)*100)}% conversion rate`]
    ]) +
    panel('Prospects',`<div class="filters" id="filters"><input aria-label="Search leads" type="search" placeholder="Search leads">${select('stage','Lead status',['All statuses',...stages])}${select('channel','Acquisition channel',['All channels',...channels])}</div><div id="results"></div>`,'<span id="count" class="muted"></span>');
}

function searchPage(page) {
  const titles = {
    'check-in':['Fast check-in','Find an active member by name or member code.'],
    'facilities':['Facility passbook','Record sauna, ice bath and guest pass usage.'],
    'pause':['Membership pause','Pause or resume a demo membership.'],
    'wallet':['Café POS & wallet','Record a demo wallet charge.']
  };
  return heading('Desk operations',...titles[page]) + panel('Find a member','<div class="filters" id="filters"><input type="search" aria-label="Find a member" placeholder="Search name, phone or code"></div><div id="results"></div>');
}

function coaching(page) {
  const columns = ['Session','Time','Coach','Status',''];
  return heading('Club management',page==='schedule'?'Class timetable':'Coaching & activity','Review today’s sample sessions.') +
    panel('Today’s sessions',table(columns,state.sessions.map((item,index)=>[`<strong>${item.name}</strong>`,item.time,item.coach,badge(item.done?'Completed':'Scheduled'),item.done?'':button('Open session','session',index,true)])));
}

function render() {
  nav();
  const page = current();
  if (!root) return;
  if(page==='overview') root.innerHTML=dashboard();
  else if(page==='members') root.innerHTML=directory();
  else if(page==='leads') root.innerHTML=pipeline();
  else if(['check-in','facilities','pause','wallet'].includes(page)) root.innerHTML=searchPage(page);
  else if(page==='schedule'||page==='coaching') root.innerHTML=coaching(page);
  else if(page==='trainers') root.innerHTML=heading('Club management','Trainers & coaches','Review coaching assignments.')+panel('Coach roster',table(['Coach','Assigned members'],[...new Set(state.members.map(m=>m.coach).filter(Boolean))].map(coach=>[escape(coach),state.members.filter(m=>m.coach===coach).map(m=>escape(m.name)).join(', ')])));
  else if(page==='plans') root.innerHTML=heading('Club management','Membership plans','Annual plans available at FIT24.')+panel('Plan comparison',table(['Tier','Access','Annual price'],[['Pro','Gym floor and free weights',money(19999)],['Prime','Gym floor and recovery access',money(29999)],['Elite','Expanded recovery and priority booking',money(42999)]]));
  else root.innerHTML=heading('Club management','Blog & journal','Browse the club’s published stories.')+panel('Field Journal','<a class="button secondary-button" href="index.html#blog">Open public journal</a>');
  if(root.querySelector('#results')) results();
}

function results() {
  const page = current();
  const filters = root.querySelector('#filters');
  if (!filters) return;
  const inputEl = filters.querySelector('input');
  const query = inputEl ? inputEl.value.trim().toLowerCase() : '';
  const match = (item,fields) => fields.some(field=>String(item[field]??'').toLowerCase().includes(query));
  const filter = (name,value) => !filters.querySelector(`[name="${name}"]`) || filters.querySelector(`[name="${name}"]`).value.startsWith('All ') || filters.querySelector(`[name="${name}"]`).value===value;

  let rows, columns, total;
  if(page==='leads'){
    total = state.leads.length;
    columns = ['Prospect','Contact','Target plan','Channel','Stage','Notes','Actions'];
    rows = state.leads.filter(x=>match(x,['name','contact','notes'])&&filter('stage',x.stage)&&filter('channel',x.channel)).map(item=>{
      const rawDigits = (item.contact||'').replace(/\D/g,'');
      const cleanPhone = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
      const waText = encodeURIComponent(
        `Hi ${item.name}, thanks for enquiring with FIT24! What can we help you with?\n\n` +
        `Options:\n` +
        `1. Gym Floor\n` +
        `2. Boxing\n` +
        `3. Recovery (Sauna & Ice Bath)`
      );
      const actionButtons = cleanPhone ? `<div style="display:flex;gap:6px;flex-wrap:wrap;">` +
        `<a class="button secondary-button" style="min-height:32px;padding:4px 10px;font-size:12px!important;" href="tel:+${cleanPhone}">Call</a>` +
        `<a class="button secondary-button" style="min-height:32px;padding:4px 10px;font-size:12px!important;" href="https://wa.me/${cleanPhone}?text=${waText}" target="_blank" rel="noopener">WhatsApp</a>` +
        `</div>` : '<span class="muted">—</span>';
      return [
        `<strong>${escape(item.name)}</strong>`,
        escape(item.contact)||'—',
        item.tier,
        item.channel,
        `<select data-lead="${item.id}" aria-label="Stage for ${escape(item.name)}">${options(stages,item.stage)}</select>`,
        `${escape(item.notes)||'—'}<br>${button('Edit note','note',item.id,true)}`,
        actionButtons
      ];
    });
  } else {
    total = state.members.length;
    const members = state.members.filter(x=>match(x,['name','phone','code'])&&filter('tier',x.tier)&&filter('status',x.status)&&filter('type',x.pt?'PT clients':'Floor only'));
    if(page==='members'){
      columns = ['Code','Athlete','Plan','Coach / PT','Valid until','Quotas','Wallet','Status',''];
      rows = members.map(x=>[
        `<span class="code">${x.code}</span>`,
        `<strong>${escape(x.name)}</strong><small>${escape(x.phone)}</small>`,
        badge(x.tier),
        `${escape(x.coach)||'—'}<small>${x.pt} PT left</small>`,
        escape(x.valid),
        `S ${x.sauna} · I ${x.ice} · G ${x.guest}`,
        money(x.wallet),
        badge(x.status),
        button('View 360°','member',x.code,true)
      ]);
    } else {
      columns = ['Code','Member','Plan','Status',''];
      rows = members.map(x=>[
        x.code,
        `<strong>${escape(x.name)}</strong>`,
        x.tier,
        badge(page==='check-in'&&x.onFloor?'On floor':x.status),
        page==='check-in'&&x.status==='Paused'?'—':button({'check-in':x.onFloor?'Check out':'Check in','facilities':'Deduct quota','pause':x.status==='Paused'?'Resume':'Pause','wallet':'Create bill'}[page],page,x.code,true)
      ]);
    }
  }
  const resultsContainer = root.querySelector('#results');
  if (resultsContainer) resultsContainer.innerHTML = table(columns,rows);
  const count = root.querySelector('#count');
  if (count) count.textContent = `${rows.length} of ${total}`;
}

function notify(message) {
  const notice = document.querySelector('#notice');
  if (!notice) return;
  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(()=>{notice.hidden=true;}, 4000);
}

function commit(message) {
  let stored = true;
  try { localStorage.setItem(key, JSON.stringify(state)); } catch { stored = false; }
  const filters = root.querySelector('#filters');
  const values = filters ? [...filters.querySelectorAll('input, select')].map(element=>element.value) : [];
  render();
  if(values.length && root.querySelector('#filters')) {
    root.querySelectorAll('#filters input, #filters select').forEach((element,index)=>{element.value=values[index];});
    results();
  }
  notify(stored ? message : `${message} Saved for this session only.`);
}

function open(title,content) {
  if (!dialog) return;
  document.querySelector('#dialog-title').textContent = title;
  document.querySelector('#dialog-content').innerHTML = content;
  dialog.showModal();
}

function edit(title,fields,submit,save) {
  open(title,`<form class="edit-form">${fields}<button class="button" type="submit">${submit}</button></form>`);
  const form = dialog.querySelector('.edit-form');
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const input = form.querySelector('input[name="name"]');
    if(input && !input.value.trim()){ input.value=''; input.reportValidity(); return; }
    const message = save(Object.fromEntries(new FormData(form)));
    dialog.close();
    commit(message);
  });
}

const field = (name,label,input) => `<label>${label}${input||`<input name="${name}">`}</label>`;
const planField = () => field('tier','Plan tier',select('tier','Plan tier',tiers));
const nameField = () => field('name','Name','<input name="name" required maxlength="80">');

const actions = {
  'new-member'() {
    edit('Register member',nameField()+field('phone','Phone','<input name="phone" type="tel" maxlength="20">')+planField()+field('valid','Valid until','<input name="valid" type="date" required>'),'Register member',value=>{
      const code = `F24-${1001+state.members.length}`;
      const quota = {Pro:0,Prime:6,Elite:12}[value.tier];
      state.members.unshift({code,name:value.name.trim(),phone:value.phone.trim(),tier:value.tier,coach:'',pt:0,valid:value.valid,sauna:quota,ice:quota,guest:tiers.indexOf(value.tier)+1,wallet:0,status:'Active',onFloor:false});
      return 'Member registered.';
    });
  },
  'new-lead'() {
    edit('Add walk-in lead',nameField()+field('contact','Phone or email')+planField()+field('notes','Notes','<textarea name="notes" rows="3"></textarea>'),'Add lead',value=>{
      state.leads.unshift({...value,name:value.name.trim(),id:Date.now(),channel:'Walk-in',stage:'New'});
      return 'Lead added.';
    });
  },
  'test-call'() {
    playChime();
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const existingIndex = state.leads.findIndex(l => l.name === 'Siddharth Rao');
    if (existingIndex >= 0) {
      const caller = state.leads[existingIndex];
      caller.stage = 'New';
      caller.notes = `[Call routed to 6282800396 at ${timeStr}] Follow-up requested on Elite plan.\n` + (caller.notes||'');
      state.leads.splice(existingIndex, 1);
      state.leads.unshift(caller);
    } else {
      state.leads.unshift({
        id: Date.now(),
        name: 'Siddharth Rao',
        contact: '+91 98472 55109',
        tier: 'Elite',
        channel: 'Phone',
        stage: 'New',
        notes: `[Call routed to 6282800396 at ${timeStr}] Asked about Elite membership & recovery suite.`
      });
    }
    commit('Incoming call logged and routed to 6282800396.');
  },
  note(id) {
    const lead = state.leads.find(x=>x.id===Number(id));
    edit('Edit lead note',field('notes','Notes',`<textarea name="notes" rows="4">${escape(lead.notes)}</textarea>`),'Save note',value=>{lead.notes=value.notes;return 'Lead note saved.';});
  },
  member(code) {
    const x = findMember(code);
    open(x.name,`
      <p><strong>Code:</strong> ${x.code} · <strong>Tier:</strong> ${x.tier} · <strong>Status:</strong> ${x.status}</p>
      <p><strong>Phone:</strong> ${escape(x.phone)||'None on record'}</p>
      <p><strong>Coaching:</strong> ${escape(x.coach)||'Unassigned'} · ${x.pt} PT sessions left</p>
      <p><strong>Valid until:</strong> ${escape(x.valid)}</p>
      <p><strong>Quotas:</strong> Sauna: ${x.sauna} · Ice bath: ${x.ice} · Guest passes: ${x.guest}</p>
      <p><strong>Café wallet:</strong> ${money(x.wallet)}</p>
    `);
  },
  'check-in'(code) {
    const x = findMember(code);
    if(x.status!=='Active') return;
    x.onFloor = !x.onFloor;
    playChime();
    if(x.onFloor) {
      state.checkIns.unshift({code,time:new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'}).format(new Date()).toUpperCase(),method:'Desk search'});
    }
    commit(x.onFloor ? `Checked in: ${x.name}` : `Checked out: ${x.name}`);
  },
  facilities(code) {
    const x = findMember(code);
    const available = quotaKeys.filter(key=>x[key]>0);
    if(x.status!=='Active'||!available.length){ notify('No usable quota for this member.'); return; }
    edit('Deduct facility quota',field('facility','Facility',select('facility','Facility',available.map(key=>facilities[quotaKeys.indexOf(key)]))),'Deduct one visit',value=>{
      const index = facilities.indexOf(value.facility);
      x[quotaKeys[index]]--;
      state.activity[index]++;
      return `Deducted 1 ${value.facility} session for ${x.name}.`;
    });
  },
  pause(code) {
    const x = findMember(code);
    const pausing = x.status==='Active';
    edit(pausing?'Pause membership':'Resume membership',`<p>${escape(x.name)} · ${x.tier} Tier</p>`,pausing?'Confirm pause':'Confirm resume',()=>{
      x.status = pausing ? 'Paused' : 'Active';
      if(pausing) x.onFloor = false;
      return pausing ? `Membership paused for ${x.name}.` : `Membership resumed for ${x.name}.`;
    });
  },
  wallet(code) {
    const x = findMember(code);
    if(x.wallet<1){ notify('This member has no wallet balance.'); return; }
    edit('Create café bill',`<p>${escape(x.name)} · ${money(x.wallet)} available</p>`+field('amount','Amount (₹)',`<input type="number" name="amount" min="1" max="${x.wallet}" required>`),'Record charge',value=>{
      x.wallet -= Number(value.amount);
      state.activity[3]++;
      return `Charged ${money(value.amount)} to ${x.name}’s café wallet.`;
    });
  },
  session(id) {
    const x = state.sessions[Number(id)];
    edit(x.name,`<p>${x.time} · Coach: ${x.coach}</p>`,'Mark complete',()=>{
      x.done = true;
      return `Session marked completed: ${x.name}.`;
    });
  }
};

if (root) {
  root.addEventListener('input',event=>{ if(event.target.matches('#filters input')) results(); });
  root.addEventListener('change',event=>{
    if(event.target.matches('#filters select')) results();
    if(event.target.matches('[data-lead]')){
      const lead = state.leads.find(x=>x.id===Number(event.target.dataset.lead));
      lead.stage = event.target.value;
      commit(`Pipeline stage updated to ${lead.stage}.`);
      root.querySelector(`[data-lead="${lead.id}"]`)?.focus();
    }
  });
  root.addEventListener('click',event=>{
    const control = event.target.closest('button[data-action]');
    if(control && actions[control.dataset.action]) {
      actions[control.dataset.action](control.dataset.id);
    }
  });
}

window.addEventListener('hashchange',()=>{
  render();
  window.scrollTo(0,0);
  if (root) root.focus({preventScroll:true});
});

render();
