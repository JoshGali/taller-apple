// URL base de la API
const API_URL = '/api';

// Obtener token guardado
function getToken() {
    return localStorage.getItem('token');
}

// Guardar token
function setToken(token) {
    localStorage.setItem('token', token);
}

// Eliminar token (logout)
function clearToken() {
    localStorage.removeItem('token');
}
