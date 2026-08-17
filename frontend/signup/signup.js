console.log("Signup script loaded");

document.getElementById("signupForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const form = e.target;
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const password = form.password.value.trim();
  const confirmPassword = form.confirmPassword.value.trim();
  const role = form.role.value; // Remove ?.value || "student" since <select> is required

  console.log('Signup attempt:', { name, email, password, confirmPassword, role }); // Debug

  if (password !== confirmPassword) {
    alert("Passwords do not match.");
    return;
  }

  try {
    const res = await fetch("https://dwellify-backend.onrender.com/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });

    const data = await res.json();
    console.log('Server response:', data); // Debug

    if (res.ok) {
      alert("Signup successful!");
      window.location.href = "../login/login.html"; 
    } else {
      alert(data.message || "Signup failed.");
    }
  } catch (err) {
    console.error("Signup error:", err);
    alert("Error connecting to server.");
  }
});