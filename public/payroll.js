const pForm = document.getElementById('payrollForm');
const pResult = document.getElementById('payrollResult');

pForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(pForm).entries());
  try {
    const resp = await fetch('/api/payroll/calc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        employeeId: data.employeeId,
        empEmail: data.empEmail,
        empPhone: data.empPhone,
        basic: data.basic,
        hra: data.hra,
        da: data.da,
        otherAllowance: data.otherAllowance,
        pf: data.pf,
        tax: data.tax
      })
    });
    const json = await resp.json();
    if (!resp.ok) throw new Error(json.error || 'Request failed');

    pResult.style.display = 'block';
    const emp = json.employee || {};
    pResult.innerHTML = `
      <div>
        <h3 style="margin-top:0;">Payroll Summary</h3>
        <div class="grid-2" style="margin-bottom:8px;">
          <div><strong>Employee ID:</strong> ${emp.employeeId || '-'}</div>
          <div><strong>Email:</strong> ${emp.email || '-'}</div>
          <div><strong>Phone:</strong> ${emp.phone || '-'}</div>
        </div>
        <div><strong>Gross:</strong> ${json.gross}</div>
        <div><strong>Deductions:</strong> ${json.deductions}</div>
        <div><strong>Net Salary:</strong> <span class="${json.net >= 0 ? 'success' : 'error'}">${json.net}</span></div>
      </div>
    `;
  } catch (err) {
    pResult.style.display = 'block';
    pResult.innerHTML = `<span class="error">${err.message}</span>`;
  }
});
