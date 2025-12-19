// Login
async function login(email, password) {
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Error al iniciar sesión');
        }

        // Guardar token
        setToken(data.token);

        // Guardar usuario
        localStorage.setItem('usuario', JSON.stringify(data.usuario));

        return data;

    } catch (error) {
        throw error;
    }
}

// Cerrar sesión
function logout() {
    clearToken();
    localStorage.removeItem('usuario');
    window.location.href = 'index.html';
}
