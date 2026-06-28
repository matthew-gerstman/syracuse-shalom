// Header scroll effect
window.addEventListener('scroll', () => {
  document.querySelector('.header')?.classList.toggle('scrolled', window.scrollY > 20);
});

// Modal functionality
function openModal() {
  document.getElementById('lead-modal')?.classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  document.getElementById('lead-modal')?.classList.remove('active');
  document.body.style.overflow = '';
}

// Lead form submission
function submitLeadForm(e) {
  e.preventDefault();
  const form = e.target;
  const name = form.querySelector('[name="name"]')?.value;
  const email = form.querySelector('[name="email"]')?.value;
  const timing = form.querySelector('[name="timing"]')?.value;
  if (!name || !email) return;
  
  // Store lead (in real version, this would POST to your CRM)
  console.log('Lead captured:', { name, email, timing });
  
  // Show success state
  form.closest('.modal-form-wrap').innerHTML = `
    <div class="success-state">
      <div class="success-icon">📬</div>
      <div class="success-title">Your guide is on its way!</div>
      <p class="success-text">Check your inbox for <strong>${email}</strong>. You'll receive The Jewish Family's Guide to Syracuse within the next few minutes.</p>
    </div>
  `;
}

// Cost calculator
function updateCalculator() {
  const city = document.getElementById('calc-city')?.value;
  const income = parseFloat(document.getElementById('calc-income')?.value) || 150000;
  
  const colMultipliers = {
    nyc: 1.79, brooklyn: 1.64, boston: 1.48, dc: 1.39, la: 1.52, chicago: 1.09, sf: 1.86
  };
  const cityNames = {
    nyc: 'New York City', brooklyn: 'Brooklyn', boston: 'Boston', dc: 'Washington DC', 
    la: 'Los Angeles', chicago: 'Chicago', sf: 'San Francisco'
  };
  const syracuseIndex = 1.04;
  const multiplier = colMultipliers[city] || 1.79;
  
  const equivalentInCity = Math.round((income * multiplier / syracuseIndex));
  const monthlySavings = Math.round((income * (multiplier - syracuseIndex) / syracuseIndex) / 12);
  const annualSavings = monthlySavings * 12;
  
  const resultEl = document.getElementById('calc-result');
  if (resultEl) {
    resultEl.querySelector('.calc-result-number').textContent = '$' + equivalentInCity.toLocaleString();
    resultEl.querySelector('.calc-result-label').textContent = 
      `Your $${income.toLocaleString()} Syracuse salary buys what $${equivalentInCity.toLocaleString()} buys in ${cityNames[city] || 'New York City'}`;
    resultEl.querySelector('.calc-result-detail').textContent = 
      `Estimated monthly savings: $${monthlySavings.toLocaleString()} · Annual: $${annualSavings.toLocaleString()}`;
  }
}

// Active nav link
document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html') || (path === 'index.html' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
  
  // Close modal on overlay click
  document.getElementById('lead-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'lead-modal') closeModal();
  });
  
  // Escape key closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
  
  // Initialize calculator if present
  if (document.getElementById('calc-city')) {
    updateCalculator();
  }
});
