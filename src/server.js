const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, '../public')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Student Mark Processing
app.post('/api/student/result', (req, res) => {
  try {
    const body = req.body || {};

    // Support either an array `marks` or individual sub1..sub5
    let marks = Array.isArray(body.marks) ? body.marks : [
      body.sub1, body.sub2, body.sub3, body.sub4, body.sub5
    ];

    marks = marks.map(v => Number(v)).filter(v => !Number.isNaN(v));

    if (marks.length !== 5) {
      return res.status(400).json({
        error: 'Please provide 5 numeric marks (either as {marks: [..5..]} or as sub1..sub5).'
      });
    }

    // Basic validation
    const invalid = marks.some(m => m < 0 || m > 100);
    if (invalid) {
      return res.status(400).json({ error: 'Marks must be between 0 and 100.' });
    }

    const total = marks.reduce((a, b) => a + b, 0);
    const average = total / marks.length;
    const isPass = marks.every(m => m >= 35); // pass if each subject >= 35

    const rollNumber = String(body.rollNumber || '').trim();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();

    // Grade based on average; if failed any subject, grade is F
    const grade = (() => {
      if (!isPass) return 'F';
      if (average >= 90) return 'A+';
      if (average >= 80) return 'A';
      if (average >= 70) return 'B';
      if (average >= 60) return 'C';
      if (average >= 50) return 'D';
      if (average >= 35) return 'E';
      return 'F';
    })();

    // Simple reporting: highest and lowest subject
    const highestMark = Math.max(...marks);
    const lowestMark = Math.min(...marks);
    const highestIndex = marks.indexOf(highestMark);
    const lowestIndex = marks.indexOf(lowestMark);

    res.json({
      student: {
        rollNumber,
        name,
        email
      },
      marks,
      total,
      average: Number(average.toFixed(2)),
      status: isPass ? 'Pass' : 'Fail',
      pass: isPass,
      grade,
      report: {
        highest: { subject: highestIndex + 1, mark: highestMark },
        lowest: { subject: lowestIndex + 1, mark: lowestMark }
      }
    });
  } catch (err) {
    console.error('Student result error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Payroll Management
app.post('/api/payroll/calc', (req, res) => {
  try {
    const n = v => (v === undefined || v === null || v === '' ? 0 : Number(v));

    const basic = n(req.body.basic);
    const hra = n(req.body.hra);
    const da = n(req.body.da);
    const otherAllowance = n(req.body.otherAllowance);
    const pf = n(req.body.pf);
    const tax = n(req.body.tax);

    const fields = [basic, hra, da, otherAllowance, pf, tax];
    if (fields.some(v => Number.isNaN(v))) {
      return res.status(400).json({ error: 'All payroll fields must be numeric.' });
    }

    const gross = basic + hra + da + otherAllowance;
    const deductions = pf + tax;
    const net = gross - deductions;

    const employeeId = String(req.body.employeeId || '').trim();
    const empEmail = String(req.body.empEmail || '').trim();
    const empPhone = String(req.body.empPhone || '').trim();

    res.json({
      employee: {
        employeeId,
        email: empEmail,
        phone: empPhone
      },
      basic, hra, da, otherAllowance, pf, tax,
      gross: Number(gross.toFixed(2)),
      deductions: Number(deductions.toFixed(2)),
      net: Number(net.toFixed(2))
    });
  } catch (err) {
    console.error('Payroll calc error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
