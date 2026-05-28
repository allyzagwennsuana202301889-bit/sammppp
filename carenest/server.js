import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

let DB = {
  patients: [
    { id: 1, name: "Lorna Dela Cruz", age: 74, room: "A-101", condition: "Post-op Recovery", status: "stable", nurse: "Ana Reyes", vitals: { bp: "120/80", hr: 72, temp: 36.8, o2: 98 }, lastUpdate: "2 min ago", avatar: "LD" },
    { id: 2, name: "Ramon Santos",    age: 81, room: "B-204", condition: "Diabetes Mgmt",   status: "alert",  nurse: "Ben Cruz",  vitals: { bp: "145/92", hr: 88, temp: 37.2, o2: 95 }, lastUpdate: "8 min ago", avatar: "RS" },
    { id: 3, name: "Celia Manalac",  age: 68, room: "C-310", condition: "Cardiac Monitor",  status: "stable", nurse: "Ana Reyes", vitals: { bp: "118/76", hr: 65, temp: 36.6, o2: 99 }, lastUpdate: "5 min ago", avatar: "CM" },
    { id: 4, name: "Jose Bautista",  age: 77, room: "A-108", condition: "Stroke Rehab",     status: "critical", nurse: "Mia Lim", vitals: { bp: "160/100", hr: 95, temp: 37.8, o2: 92 }, lastUpdate: "1 min ago", avatar: "JB" },
    { id: 5, name: "Nena Villanueva",age: 83, room: "D-402", condition: "Dementia Care",    status: "stable", nurse: "Ben Cruz",  vitals: { bp: "125/82", hr: 70, temp: 36.7, o2: 97 }, lastUpdate: "15 min ago", avatar: "NV" },
  ],
  tasks: [
    { id: 1, patientId: 2, text: "Check blood sugar levels", due: "10:30 AM", done: false, priority: "high" },
    { id: 2, patientId: 4, text: "Administer prescribed medication", due: "11:00 AM", done: false, priority: "critical" },
    { id: 3, patientId: 1, text: "Post-op wound dressing change", due: "12:00 PM", done: false, priority: "medium" },
    { id: 4, patientId: 3, text: "ECG reading & chart update", due: "1:00 PM", done: true, priority: "medium" },
    { id: 5, patientId: 5, text: "Family call check-in session", due: "2:00 PM", done: false, priority: "low" },
  ],
  staff: [
    { id: 1, name: "Ana Reyes",  role: "Head Nurse",    shift: "Day",   patients: 2, avatar: "AR", status: "active" },
    { id: 2, name: "Ben Cruz",   role: "Nurse",         shift: "Day",   patients: 2, avatar: "BC", status: "active" },
    { id: 3, name: "Mia Lim",    role: "Nurse",         shift: "Day",   patients: 1, avatar: "ML", status: "busy"   },
    { id: 4, name: "Dr. Santos", role: "Physician",     shift: "Day",   patients: 4, avatar: "DS", status: "active" },
    { id: 5, name: "Carla Tan",  role: "Care Assistant",shift: "Night", patients: 0, avatar: "CT", status: "off"    },
  ],
  alerts: [
    { id: 1, patientId: 4, type: "critical", message: "Elevated BP detected — Jose Bautista (A-108)", time: "9:42 AM" },
    { id: 2, patientId: 2, type: "warning",  message: "Blood sugar above threshold — Ramon Santos (B-204)", time: "9:58 AM" },
    { id: 3, patientId: 4, type: "critical", message: "O2 saturation drop — Jose Bautista (A-108)", time: "10:01 AM" },
    { id: 4, patientId: 1, type: "info",     message: "Dressing change due — Lorna Dela Cruz (A-101)", time: "10:15 AM" },
  ],
};

app.get('/api/patients', (req, res) => {
  setTimeout(() => res.json([...DB.patients]), 300);
});

app.get('/api/patients/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const patient = DB.patients.find(p => p.id === id);
  setTimeout(() => {
    if (patient) res.json(patient);
    else res.status(404).json({ error: "Patient not found" });
  }, 200);
});

app.get('/api/tasks', (req, res) => {
  setTimeout(() => res.json([...DB.tasks]), 200);
});

app.put('/api/tasks/:id/toggle', (req, res) => {
  const id = parseInt(req.params.id);
  const task = DB.tasks.find(t => t.id === id);
  setTimeout(() => {
    if (task) { task.done = !task.done; res.json(task); }
    else res.status(404).json({ error: "Task not found" });
  }, 120);
});

app.get('/api/staff', (req, res) => {
  setTimeout(() => res.json([...DB.staff]), 200);
});

app.get('/api/alerts', (req, res) => {
  setTimeout(() => res.json([...DB.alerts]), 150);
});

app.post('/api/alerts', (req, res) => {
  const alert = { ...req.body, id: Date.now() };
  DB.alerts.unshift(alert);
  setTimeout(() => res.json(alert), 100);
});

app.post('/api/ask-ai', (req, res) => {
  const { patientId, question } = req.body;
  const patient = DB.patients.find(p => p.id === patientId);
  if (!patient) return res.json({ answer: "Patient not found." });

  const responses = {
    "blood pressure": `For ${patient.name}, BP is ${patient.vitals.bp}. This is ${patient.status === 'critical' ? 'concerning' : 'within acceptable range'}. Consider monitoring closely and consult the physician if trends worsen.`,
    "heart rate": `${patient.name}'s heart rate is ${patient.vitals.hr} bpm. ${patient.vitals.hr > 90 ? 'This is elevated — check for pain, anxiety, or infection.' : 'This is within normal limits for their age group.'}`,
    "temperature": `Current temp: ${patient.vitals.temp}°C. ${patient.vitals.temp > 37.5 ? 'Slightly elevated — monitor for infection signs.' : 'Normal range. No action needed.'}`,
    "oxygen": `O2 saturation at ${patient.vitals.o2}%. ${patient.vitals.o2 < 95 ? 'Below optimal — consider supplemental O2 and notify physician.' : 'Good oxygenation levels.'}`,
    "medication": `Review ${patient.name}'s medication chart. Current condition: ${patient.condition}. Ensure all prescribed meds are administered on schedule.`,
    "condition": `${patient.name} is being treated for ${patient.condition}. Status: ${patient.status}. Assigned nurse: ${patient.nurse}. Last updated ${patient.lastUpdate}.`,
    "default": `Based on ${patient.name}'s current vitals (BP ${patient.vitals.bp}, HR ${patient.vitals.hr}, Temp ${patient.vitals.temp}°C, O2 ${patient.vitals.o2}%), they appear ${patient.status}. Continue standard monitoring protocols.`,
  };

  const q = question.toLowerCase();
  let answer = responses.default;
  for (const [key, response] of Object.entries(responses)) {
    if (q.includes(key)) { answer = response; break; }
  }
  setTimeout(() => res.json({ answer }), 800);
});

app.get('/api/health', (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`CareNest Backend running at http://localhost:${PORT}`);
});