function openModal() {
  document.getElementById("benefitModal").style.display = "flex";
}

function closeModal() {
  document.getElementById("benefitModal").style.display = "none";
}

//newsletter
document.getElementById("newsletterForm").addEventListener("submit", function (e) {
  e.preventDefault(); // prevent default form submission

  const form = e.target;
  const data = new FormData(form);

  fetch(form.action, {
    method: form.method,
    body: data,
    headers: {
      Accept: "application/json"
    }
  }).then(response => {
    if (response.ok) {
      document.getElementById("successMsg").style.display = "block";
      form.reset();
    }
  });
});
