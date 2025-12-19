const form = document.getElementById('loginForm');
const errorText = document.getElementById('error');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    errorText.textContent = '';

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const data = await login(email, password);

        // Redirección temporal
        window.location.href = 'dashboard.html';

    } catch (error) {
        errorText.textContent = error.message;
    }
});
