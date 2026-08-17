document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const form = e.target;
  const email = form.email.value.trim();
  const password = form.password.value.trim();
  console.log('Login attempt:', { email, password });

  try {
    const res = await fetch("https://dwellify-backend.onrender.com/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    console.log('Server response:', data);

    if (res.ok) {
      alert("Login successful!");

      // Store token, userId, role, and email
      localStorage.setItem("token", data.token);
      const userId = data.user?._id || data._id;
      localStorage.setItem("userId", userId);
      const role = data.user?.role || data.role;
      localStorage.setItem("role", role);
      const userEmail = data.user?.email || data.email;
      localStorage.setItem("email", userEmail);

      // Redirect based on role
      if (userEmail === "ochigbomarvelous@gmail.com") {
        window.location.href = "../admin/admin.html";
      } else if (role === "agent") {
        window.location.href = "../agent/agent-welcome.html";
      } else {
        window.location.href = "../student/student-welcome.html"; 
      }
    } else {
      alert(data.message || "Login failed.");
    }
  } catch (err) {
    console.error("Login error:", err);
    alert("Error connecting to server.");
  }
});