// ============================================================
// PropDesk CRM — Production Server
// Serves API + Built Frontend + PWA from ONE process
// ============================================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 4000;
const META_VERIFY_TOKEN = process.env.META_VERIFY_TOKEN || 'propdesk_verify_2026';
const META_APP_SECRET = process.env.META_APP_SECRET || '';
const META_ACCESS_TOKEN = process.env.META_ACCESS_TOKEN || '';
const META_PIXEL_ID = process.env.META_PIXEL_ID || '';
const META_API_VERSION = 'v19.0';

// ─── IN-MEMORY DATABASE ───
const db = {
  users: [
    { id:1, name:"Rajesh Sharma",   email:"rajesh@propdesk.in", role:"superadmin", password:"admin123",  active:true },
    { id:2, name:"Priya Singhania", email:"priya@propdesk.in",  role:"admin",      password:"admin123",  active:true },
    { id:3, name:"Rahul Deshpande", email:"rahul@propdesk.in",  role:"supervisor", password:"super123",  active:true },
    { id:4, name:"Amit Kulkarni",   email:"amit@propdesk.in",   role:"agent",      password:"agent123",  active:true },
    { id:5, name:"Neha Tiwari",     email:"neha@propdesk.in",   role:"agent",      password:"agent123",  active:true },
    { id:6, name:"Sanjay Mane",     email:"sanjay@propdesk.in", role:"agent",      password:"agent123",  active:false },
  ],
  leads: [
    { id:1, name:"Arjun Mehta",     email:"arjun@email.com",    phone:"+91 98765 43210", source:"Website",     status:"Hot",  assignedTo:2, notes:"Looking for 3BHK in Baner",    budget:12500000, createdAt:"2026-03-10", lastContact:"2026-03-19", metaData:null },
    { id:2, name:"Sneha Kulkarni",  email:"sneha.k@email.com",  phone:"+91 87654 32109", source:"Referral",    status:"Warm", assignedTo:3, notes:"Budget 1.2Cr, gated community", budget:12000000, createdAt:"2026-03-05", lastContact:"2026-03-17", metaData:null },
    { id:3, name:"Vikram Joshi",    email:"vikram.j@email.com", phone:"+91 76543 21098", source:"MagicBricks", status:"Cold", assignedTo:2, notes:"Investor, 2BHK rental yield",   budget:7500000,  createdAt:"2026-02-28", lastContact:"2026-03-10", metaData:null },
    { id:4, name:"Ananya Deshmukh", email:"ananya.d@email.com", phone:"+91 65432 10987", source:"Walk-in",     status:"Hot",  assignedTo:4, notes:"Ready to book, home loan",      budget:32000000, createdAt:"2026-03-15", lastContact:"2026-03-20", metaData:null },
    { id:5, name:"Rohan Patil",     email:"rohan.p@email.com",  phone:"+91 54321 09876", source:"Meta Ad",     status:"New",  assignedTo:3, notes:"Campaign: Pune 3BHK | Ad: Baner",budget:5000000, createdAt:"2026-03-18", lastContact:"2026-03-18", metaData:{campaignName:"Pune 3BHK Launch",adName:"Baner Premium",leadgenId:"lg_98765"} },
  ],
  properties: [
    { id:1, name:"Skyline Residency 3BHK", location:"Baner, Pune",   type:"Apartment", price:12500000, area:1450, status:"Available",   bedrooms:3 },
    { id:2, name:"Green Valley Villa",     location:"Kothrud, Pune",  type:"Villa",     price:32000000, area:3200, status:"Available",   bedrooms:4 },
    { id:3, name:"Urban Nest 2BHK",        location:"Hinjewadi",      type:"Apartment", price:7500000,  area:980,  status:"Under Offer", bedrooms:2 },
    { id:4, name:"Palm Grove Row House",   location:"NIBM, Pune",     type:"Row House", price:18500000, area:2100, status:"Available",   bedrooms:3 },
  ],
  deals: [
    { id:1, leadId:1, leadName:"Arjun Mehta",     property:"Skyline Residency 3BHK", value:12500000, stage:"Negotiation", probability:70, assignedTo:2, lastActivity:"2026-03-19" },
    { id:2, leadId:4, leadName:"Ananya Deshmukh",  property:"Green Valley Villa",     value:32000000, stage:"Booking",     probability:90, assignedTo:4, lastActivity:"2026-03-20" },
  ],
  tasks: [
    { id:1, title:"Follow up Arjun on price",     leadName:"Arjun Mehta",     dueDate:"2026-03-22", priority:"High",   status:"Pending",   assignedTo:2, type:"Call" },
    { id:2, title:"Schedule site visit for Sneha", leadName:"Sneha Kulkarni",  dueDate:"2026-03-23", priority:"Medium", status:"Pending",   assignedTo:3, type:"Meeting" },
    { id:3, title:"Send booking form to Ananya",   leadName:"Ananya Deshmukh", dueDate:"2026-03-21", priority:"High",   status:"Completed", assignedTo:4, type:"Email" },
  ],
  activity: [],
  metaLeadsLog: [],
  conversionsSent: [],
  metaConfig: {
    pixelId: META_PIXEL_ID, accessToken: META_ACCESS_TOKEN ? '••••' + META_ACCESS_TOKEN.slice(-4) : '',
    verifyToken: META_VERIFY_TOKEN, webhookActive: false,
    autoAssign: 'round-robin', autoAssignAgents: [4, 5], roundRobinIndex: 0,
  },
};

let nextId = 100;
const genId = () => ++nextId;

function logActivity(userId, action, target, icon = '📌') {
  const user = db.users.find(u => u.id === userId);
  db.activity.unshift({ id: genId(), userId, user: user?.name || 'System', action, target, icon, time: new Date().toISOString() });
  if (db.activity.length > 200) db.activity.length = 200;
}

function sha256Hash(value) {
  if (!value) return null;
  return crypto.createHash('sha256').update(value.toString().trim().toLowerCase()).digest('hex');
}

// ─── META WEBHOOK ───
app.get('/webhook/meta-leads', (req, res) => {
  const mode = req.query['hub.mode'], token = req.query['hub.verify_token'], challenge = req.query['hub.challenge'];
  if (mode === 'subscribe' && token === META_VERIFY_TOKEN) { db.metaConfig.webhookActive = true; return res.status(200).send(challenge); }
  return res.status(403).send('Forbidden');
});

app.post('/webhook/meta-leads', async (req, res) => {
  res.status(200).send('EVENT_RECEIVED');
  try {
    if (req.body.object === 'page' || req.body.object === 'ad_account') {
      for (const entry of req.body.entry || []) {
        for (const change of entry.changes || []) {
          if (change.field === 'leadgen') await processMetaLead(change.value, entry.id);
        }
      }
    }
  } catch (err) { console.error('[WEBHOOK] Error:', err); }
});

async function processMetaLead(leadData, pageId) {
  let fields = {};
  if (leadData.field_data) for (const f of leadData.field_data) fields[f.name.toLowerCase()] = f.values?.[0] || '';

  if (META_ACCESS_TOKEN && leadData.leadgen_id) {
    try {
      const r = await fetch(`https://graph.facebook.com/${META_API_VERSION}/${leadData.leadgen_id}?access_token=${META_ACCESS_TOKEN}&fields=field_data,ad_name,campaign_name,adset_name`);
      if (r.ok) { const d = await r.json(); if (d.field_data) for (const f of d.field_data) fields[f.name.toLowerCase()] = f.values?.[0] || ''; leadData.campaign_name = d.campaign_name; leadData.ad_name = d.ad_name; }
    } catch (e) {}
  }

  const cfg = db.metaConfig;
  let assignedTo = cfg.autoAssignAgents.length ? cfg.autoAssignAgents[cfg.roundRobinIndex++ % cfg.autoAssignAgents.length] : null;

  const lead = { id: genId(), name: fields.full_name || fields.name || `Meta Lead #${genId()}`, email: fields.email || '', phone: fields.phone_number || fields.phone || '', source: 'Meta Ad', status: 'New', assignedTo, notes: `Campaign: ${leadData.campaign_name || 'N/A'} | Ad: ${leadData.ad_name || 'N/A'}`, budget: Number(fields.budget) || 0, createdAt: new Date().toISOString().split('T')[0], lastContact: new Date().toISOString().split('T')[0], metaData: { leadgenId: leadData.leadgen_id, formId: leadData.form_id, campaignName: leadData.campaign_name, adName: leadData.ad_name, platform: leadData.platform || 'facebook' } };
  db.leads.push(lead);
  db.metaLeadsLog.unshift({ id: genId(), leadId: lead.id, name: lead.name, campaignName: leadData.campaign_name || 'N/A', receivedAt: new Date().toISOString(), status: 'Processed' });
  logActivity(0, 'Meta Ad lead received', lead.name, '📱');
  if (META_ACCESS_TOKEN && META_PIXEL_ID) await sendConversionEvent('Lead', lead);
  return lead;
}

async function sendConversionEvent(eventName, lead, extra = {}) {
  if (!META_ACCESS_TOKEN || !META_PIXEL_ID) return null;
  const eventTime = Math.floor(Date.now() / 1000);
  const payload = { data: [{ event_name: eventName, event_time: eventTime, event_id: `propdesk_${eventName.toLowerCase()}_${lead.id}_${eventTime}`, action_source: 'website', user_data: { em: lead.email ? [sha256Hash(lead.email)] : undefined, ph: lead.phone ? [sha256Hash(lead.phone.replace(/\D/g, ''))] : undefined, fn: lead.name ? [sha256Hash(lead.name.split(' ')[0])] : undefined, country: [sha256Hash('in')] }, custom_data: { currency: 'INR', value: lead.budget || 0, lead_id: lead.id, ...extra } }] };
  try {
    const r = await fetch(`https://graph.facebook.com/${META_API_VERSION}/${META_PIXEL_ID}/events?access_token=${META_ACCESS_TOKEN}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const result = await r.json();
    db.conversionsSent.unshift({ id: genId(), leadId: lead.id, leadName: lead.name, eventName, sentAt: new Date().toISOString(), status: result.events_received ? 'Success' : 'Failed', response: result });
    logActivity(0, `CAPI: ${eventName} sent`, lead.name, '📡');
    return result;
  } catch (e) { return null; }
}

// ─── AUTH ───
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email && u.password === password && u.active);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const { password: _, ...safe } = user;
  logActivity(user.id, 'Signed in', '', '🔑');
  res.json({ user: safe, token: `tk_${user.id}` });
});

function auth(req, res, next) {
  const t = req.headers.authorization?.replace('Bearer ', '');
  if (!t) return res.status(401).json({ error: 'No token' });
  const u = db.users.find(u => u.id === parseInt(t.replace('tk_', '')));
  if (!u) return res.status(401).json({ error: 'Invalid' });
  req.user = u; next();
}
function reqRole(...r) { return (req, res, next) => { if (!r.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' }); next(); }; }

// ─── USERS ───
app.get('/api/users', auth, (req, res) => res.json(db.users.map(({ password, ...u }) => u)));
app.post('/api/users', auth, reqRole('superadmin', 'admin'), (req, res) => { const u = { id: genId(), ...req.body, password: req.body.password || 'agent123', active: true }; db.users.push(u); logActivity(req.user.id, 'Added member', u.name, '👤'); const { password, ...s } = u; res.status(201).json(s); });
app.put('/api/users/:id', auth, reqRole('superadmin', 'admin'), (req, res) => { const u = db.users.find(x => x.id === +req.params.id); if (!u) return res.status(404).json({ error: 'Not found' }); Object.assign(u, req.body); const { password, ...s } = u; res.json(s); });
app.delete('/api/users/:id', auth, reqRole('superadmin'), (req, res) => { const i = db.users.findIndex(u => u.id === +req.params.id); if (i === -1) return res.status(404).json({ error: 'Not found' }); db.users.splice(i, 1); res.json({ success: true }); });

// ─── LEADS ───
app.get('/api/leads', auth, (req, res) => { let l = db.leads; if (req.user.role === 'agent') l = l.filter(x => x.assignedTo === req.user.id); res.json(l.map(x => ({ ...x, assignedToName: db.users.find(u => u.id === x.assignedTo)?.name || 'Unassigned' }))); });
app.post('/api/leads', auth, (req, res) => { const l = { id: genId(), ...req.body, createdAt: new Date().toISOString().split('T')[0], metaData: null }; db.leads.push(l); logActivity(req.user.id, 'Added lead', l.name, '➕'); res.status(201).json(l); });
app.put('/api/leads/:id', auth, (req, res) => { const l = db.leads.find(x => x.id === +req.params.id); if (!l) return res.status(404).json({ error: 'Not found' }); Object.assign(l, req.body); res.json(l); });
app.delete('/api/leads/:id', auth, reqRole('superadmin', 'admin', 'supervisor'), (req, res) => { const i = db.leads.findIndex(x => x.id === +req.params.id); if (i === -1) return res.status(404).json({ error: 'Not found' }); db.leads.splice(i, 1); res.json({ success: true }); });
app.post('/api/leads/bulk-assign', auth, reqRole('superadmin', 'admin'), (req, res) => { const { leadIds, assignToUserId } = req.body; let c = 0; for (const id of leadIds) { const l = db.leads.find(x => x.id === id); if (l) { l.assignedTo = assignToUserId; c++; } } res.json({ success: true, count: c }); });

// ─── PROPERTIES / DEALS / TASKS ───
app.get('/api/properties', auth, (req, res) => res.json(db.properties));
app.post('/api/properties', auth, reqRole('superadmin', 'admin', 'supervisor'), (req, res) => { const p = { id: genId(), ...req.body }; db.properties.push(p); res.status(201).json(p); });
app.put('/api/properties/:id', auth, (req, res) => { const p = db.properties.find(x => x.id === +req.params.id); if (!p) return res.status(404).json({ error: 'Not found' }); Object.assign(p, req.body); res.json(p); });

app.get('/api/deals', auth, (req, res) => { let d = db.deals; if (req.user.role === 'agent') d = d.filter(x => x.assignedTo === req.user.id); res.json(d); });
app.post('/api/deals', auth, (req, res) => { const d = { id: genId(), ...req.body, lastActivity: new Date().toISOString().split('T')[0] }; db.deals.push(d); res.status(201).json(d); });
app.put('/api/deals/:id', auth, (req, res) => { const d = db.deals.find(x => x.id === +req.params.id); if (!d) return res.status(404).json({ error: 'Not found' }); const old = d.stage; Object.assign(d, req.body, { lastActivity: new Date().toISOString().split('T')[0] }); if (req.body.stage && req.body.stage !== old) { const l = db.leads.find(x => x.id === d.leadId || x.name === d.leadName); if (l) { if (req.body.stage === 'Site Visit') sendConversionEvent('Schedule', l); if (req.body.stage === 'Booking') sendConversionEvent('InitiateCheckout', l, { value: d.value }); if (req.body.stage === 'Closed Won') sendConversionEvent('Purchase', l, { value: d.value }); } } res.json(d); });

app.get('/api/tasks', auth, (req, res) => { let t = db.tasks; if (req.user.role === 'agent') t = t.filter(x => x.assignedTo === req.user.id); res.json(t); });
app.post('/api/tasks', auth, (req, res) => { const t = { id: genId(), ...req.body }; db.tasks.push(t); res.status(201).json(t); });
app.put('/api/tasks/:id', auth, (req, res) => { const t = db.tasks.find(x => x.id === +req.params.id); if (!t) return res.status(404).json({ error: 'Not found' }); Object.assign(t, req.body); res.json(t); });

// ─── META ENDPOINTS ───
app.get('/api/meta/config', auth, reqRole('superadmin', 'admin'), (req, res) => res.json({ ...db.metaConfig, webhookUrl: `${req.protocol}://${req.get('host')}/webhook/meta-leads` }));
app.get('/api/meta/leads-log', auth, reqRole('superadmin', 'admin'), (req, res) => res.json(db.metaLeadsLog.slice(0, 100)));
app.get('/api/meta/conversions', auth, reqRole('superadmin', 'admin'), (req, res) => res.json(db.conversionsSent.slice(0, 100)));
app.post('/api/meta/test-webhook', auth, reqRole('superadmin', 'admin'), async (req, res) => {
  const lead = await processMetaLead({ leadgen_id: `test_${Date.now()}`, form_id: 'test', ad_id: 'test', created_time: Date.now()/1000, campaign_name: 'Test Campaign', ad_name: 'Test Ad', field_data: [{ name: 'full_name', values: [req.body.name || 'Test Lead'] }, { name: 'email', values: [req.body.email || `test${Date.now()}@example.com`] }, { name: 'phone_number', values: [req.body.phone || '+91 99999 88888'] }] }, 'test_page');
  res.json({ success: true, lead });
});
app.post('/api/meta/send-event', auth, reqRole('superadmin', 'admin', 'supervisor'), async (req, res) => {
  const l = db.leads.find(x => x.id === req.body.leadId);
  if (!l) return res.status(404).json({ error: 'Lead not found' });
  const result = await sendConversionEvent(req.body.eventName, l);
  res.json({ success: !!result, result });
});

// ─── ACTIVITY & STATS ───
app.get('/api/activity', auth, reqRole('superadmin', 'admin', 'supervisor'), (req, res) => res.json(db.activity.slice(0, 50)));
app.get('/api/stats', auth, (req, res) => {
  const a = req.user.role === 'agent';
  const leads = a ? db.leads.filter(l => l.assignedTo === req.user.id) : db.leads;
  const deals = a ? db.deals.filter(d => d.assignedTo === req.user.id) : db.deals;
  const tasks = a ? db.tasks.filter(t => t.assignedTo === req.user.id) : db.tasks;
  res.json({ totalLeads: leads.length, hotLeads: leads.filter(l => l.status === 'Hot').length, pipelineValue: deals.reduce((s, d) => s + d.value, 0), pendingTasks: tasks.filter(t => t.status === 'Pending').length, activeProperties: db.properties.filter(p => p.status === 'Available').length, metaLeads: leads.filter(l => l.source === 'Meta Ad').length });
});

app.get('/health', (req, res) => res.json({ status: 'ok', leads: db.leads.length, uptime: process.uptime() }));

// ─── SERVE FRONTEND (built React app) ───
const distPath = path.join(__dirname, 'frontend', 'dist');
app.use(express.static(distPath));
app.get('*', (req, res) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/webhook')) return res.status(404).json({ error: 'Not found' });
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n⬡ PropDesk CRM Live — http://localhost:${PORT}\n  Share this URL with your team!\n`);
});
