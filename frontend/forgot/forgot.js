document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('forgotForm');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = form.email.value;

    try {
      const res = await fetch('https://dwellify-backend.onrender.com/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        alert(' Reset link sent. Check your email or console.');
      } else {
        alert(` ${data.message || 'Something went wrong'}`);
      }
    } catch (err) {
      alert(' Server error. Please try again later.');
    }
  });
});
