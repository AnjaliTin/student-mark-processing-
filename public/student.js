const form = document.getElementById('studentForm');
const resultEl = document.getElementById('studentResult');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const resp = await fetch('/api/student/result', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rollNumber: data.rollNumber,
        name: data.name,
        email: data.email,
        sub1: data.sub1,
        sub2: data.sub2,
        sub3: data.sub3,
        sub4: data.sub4,
        sub5: data.sub5
      })
    });

    const json = await resp.json();
    if (!resp.ok) throw new Error(json.error || 'Request failed');

    resultEl.style.display = 'block';
    const s = json.student || {};    
    resultEl.innerHTML = `
      <div>
        <h3 style="margin-top:0;">Marksheet</h3>
        <div class="grid-2" style="margin-bottom:8px;">
          <div><strong>Roll No:</strong> ${s.rollNumber || '-'}</div>
          <div><strong>Name:</strong> ${s.name || '-'}</div>
          <div><strong>Email:</strong> ${s.email || '-'}</div>
          <div><strong>Status:</strong> <span class="${json.pass ? 'success' : 'error'}">${json.status}</span></div>
          <div><strong>Grade:</strong> ${json.grade || '-'}</div>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%; border-collapse: collapse;">
            <thead>
              <tr>
                <th style="text-align:left; border-bottom:1px solid #334155; padding:6px;">Subject</th>
                <th style="text-align:right; border-bottom:1px solid #334155; padding:6px;">Mark</th>
              </tr>
            </thead>
            <tbody>
              ${json.marks.map((m, i) => `
                <tr>
                  <td style="padding:6px; border-bottom:1px solid #1f2937;">Subject ${i+1}</td>
                  <td style="padding:6px; text-align:right; border-bottom:1px solid #1f2937;">${m}</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr>
                <td style="padding:6px; font-weight:bold;">Total</td>
                <td style="padding:6px; text-align:right; font-weight:bold;">${json.total}</td>
              </tr>
              <tr>
                <td style="padding:6px; font-weight:bold;">Average</td>
                <td style="padding:6px; text-align:right; font-weight:bold;">${json.average}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div style="margin-top:8px;" class="grid-2">
          <div><strong>Highest:</strong> Subject ${json.report?.highest?.subject || '-'} (${json.report?.highest?.mark ?? '-'})</div>
          <div><strong>Lowest:</strong> Subject ${json.report?.lowest?.subject || '-'} (${json.report?.lowest?.mark ?? '-'})</div>
        </div>
      </div>
    `;
  } catch (err) {
    resultEl.style.display = 'block';
    resultEl.innerHTML = `<span class="error">${err.message}</span>`;
  }
});
