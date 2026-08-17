document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('resetForm');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;

    if (password !== confirmPassword) {
      alert('❌ Passwords do not match');
      return;
    }

    // Extract token from URL
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');


    try {
      const res = await fetch(`http://localhost:5000/api/v1/auth/reset-password/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (res.ok) {
        alert('✅ Password reset successful. You can now log in.');
        window.location.href = '../login/login.html';
      } else {
        alert(`❌ ${data.message || 'Something went wrong'}`);
      }
    } catch (err) {
      alert('❌ Server error. Please try again later.');
    }
  });
});
