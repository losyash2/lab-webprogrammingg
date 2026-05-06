document.getElementById("contactForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const data = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        subject: document.getElementById("subject").value,
        message: document.getElementById("message").value
    };

    const result = document.getElementById("result");
    result.textContent = "Надсилання...";
    result.className = "result";

    try {
        const response = await fetch("/api/contact", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const answer = await response.json();

        result.textContent = answer.message;

        if (answer.success) {
            result.className = "result success";
            document.getElementById("contactForm").reset();
        } else {
            result.className = "result error";
        }
    } catch (error) {
        result.textContent = "Помилка відправки форми";
        result.className = "result error";
    }
});