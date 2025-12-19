// =============================
// SESIÓN
// =============================
const token = localStorage.getItem('token');
const usuario = JSON.parse(localStorage.getItem('usuario'));

if (!token || !usuario) {
    window.location.href = 'index.html';
}

// DEBUG
console.log('USUARIO LOGUEADO:', usuario);
console.log('ROL:', usuario.rol);

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.clear();
    window.location.href = 'index.html';
});

// =============================
// MENÚ SEGÚN ROL
// =============================
document.querySelectorAll('[data-role]').forEach(item => {
    const rolesPermitidos = item.dataset.role.split(',').map(r => r.trim());
    if (!rolesPermitidos.includes(usuario.rol)) {
        item.style.display = 'none';
    }
});

// =============================
// CARGAR ÓRDENES
// =============================
async function cargarOrdenes() {
    try {
        const res = await fetch(`${API_URL}/ordenes`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });

        const ordenes = await res.json();

        let html = `
            <p style="margin-bottom:10px; font-style:italic; color:#555;">
        💡 Da clic sobre una orden para ver su detalle y descargar el ticket en PDF. </p>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Cliente</th>
                        <th>Total</th>
                        <th>Estado</th>
                        <th>Fecha</th>
                    </tr>
                </thead>
                <tbody>
        `;

        ordenes.forEach(o => {
            html += `
                <tr class="fila-orden" data-id="${o.id}">
                    <td>${o.id}</td>
                    <td>${o.cliente?.nombre ?? 'N/A'}</td>
                    <td>$${o.total}</td>
                    <td>${o.estado}</td>
                    <td>${new Date(o.created_at).toLocaleDateString()}</td>
                </tr>
            `;
        });

        html += '</tbody></table>';
        document.getElementById('contenido').innerHTML = html;

        document.querySelectorAll('.fila-orden').forEach(fila => {
            fila.addEventListener('click', () => {
                cargarDetalleOrden(fila.dataset.id);
            });
        });

    } catch (error) {
        console.error(error);
        document.getElementById('contenido').innerHTML =
            '<p>Error al cargar órdenes</p>';
    }
}

// =============================
// DETALLE DE ORDEN (CON CAMBIO DE ESTADO)
// =============================
async function cargarDetalleOrden(idOrden) {
    try {
        const res = await fetch(`${API_URL}/ordenes/${idOrden}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });

        const orden = await res.json();

        const estadosPermitidos = ['pendiente', 'pagada', 'entregada', 'cancelada'];


        let html = `
            <h3>Orden #${orden.id}</h3>
            <p><strong>Cliente:</strong> ${orden.cliente?.nombre ?? 'N/A'}</p>

            <label><strong>Estado:</strong></label>
            <select id="estadoOrden">
                ${estadosPermitidos.map(e => `
                    <option value="${e}" ${orden.estado === e ? 'selected' : ''}>
                        ${e.charAt(0).toUpperCase() + e.slice(1)}
                    </option>
                `).join('')}
            </select>

            <button
                style="margin-left:10px"
                onclick="actualizarEstadoOrden(${orden.id})"
            >
                Guardar estado
            </button>

            <hr>

            <table>
                <thead>
                    <tr>
                        <th>Cantidad</th>
                        <th>Precio</th>
                        <th>Subtotal</th>
                    </tr>
                </thead>
                <tbody>
        `;

        if (Array.isArray(orden.detalles)) {
            orden.detalles.forEach(d => {
                html += `
                    <tr>
                        <td>${d.cantidad}</td>
                        <td>$${d.precio_unitario}</td>
                        <td>$${d.subtotal}</td>
                    </tr>
                `;
            });
        }

        html += `
                </tbody>
            </table>

            <h4>Total: $${orden.total}</h4>

            <button
                onclick="descargarTicket(${orden.id})"
                style="margin-top:10px; padding:8px 12px; cursor:pointer;"
            >
                📄 Descargar ticket (PDF)
            </button>
        `;

        document.getElementById('contenido').innerHTML = html;

    } catch (error) {
        console.error(error);
        document.getElementById('contenido').innerHTML =
            '<p>Error al cargar la orden</p>';
    }
}
// =============================
// ACTUALIZAR ESTADO DE ORDEN
// =============================
async function actualizarEstadoOrden(idOrden) {
    const estado = document.getElementById('estadoOrden').value;

    try {
        const res = await fetch(`${API_URL}/ordenes/${idOrden}/estado`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ estado })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Error al actualizar estado');
            return;
        }

        alert('Estado actualizado correctamente');
        cargarOrdenes();

    } catch (error) {
        console.error(error);
        alert('Error al actualizar estado');
    }
}


// =============================
// FORMULARIO NUEVA ORDEN
// =============================
async function renderFormularioNuevaOrden() {
    try {
        const clientesRes = await fetch(`${API_URL}/clientes`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const piezasRes = await fetch(`${API_URL}/piezas`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const clientesResp = await clientesRes.json();
        const piezasResp = await piezasRes.json();

        // 👇 CORRECCIÓN CLAVE
        const clientes = Array.isArray(clientesResp.data)
            ? clientesResp.data
            : [];

        const piezas = Array.isArray(piezasResp)
            ? piezasResp
            : piezasResp.data ?? [];

        let html = `
            <h3>Nueva Orden</h3>

            <form id="formNuevaOrden">
                <label>Cliente</label>
                <select id="cliente_id" required>
                    <option value="">Seleccione cliente</option>
                    ${clientes.map(c =>
                        `<option value="${c.id}">${c.nombre}</option>`
                    ).join('')}
                </select>

                <h4>Detalle</h4>

                <div id="detalles">
                    ${renderDetalleRow(piezas)}
                </div>

                <h4>Total: <span id="totalOrden">$0</span></h4>

                <button type="button" id="agregarDetalle">+ Agregar pieza</button>
                <br><br>
                <button type="submit">Crear orden</button>
            </form>
        `;

        document.getElementById('contenido').innerHTML = html;

        document.getElementById('agregarDetalle').onclick = () => {
            document
                .getElementById('detalles')
                .insertAdjacentHTML('beforeend', renderDetalleRow(piezas));
        };

        document.getElementById('formNuevaOrden').onsubmit = crearOrden;

    } catch (error) {
        console.error(error);
        document.getElementById('contenido').innerHTML =
            '<p>Error al cargar formulario</p>';
    }
        document.getElementById('contenido').addEventListener('change', e => {
        if (
            e.target.classList.contains('pieza_id') ||
            e.target.classList.contains('cantidad')
        ) {
            recalcularTotales();
        }
    });

    document.getElementById('contenido').addEventListener('input', e => {
        if (e.target.classList.contains('cantidad')) {
            if (e.target.value < 1) e.target.value = 1;
            recalcularTotales();
        }
    });

}

function renderDetalleRow(piezas) {
    return `
        <div class="detalle-item">
            <select class="pieza_id" required>
                <option value="">Seleccione pieza</option>
                ${piezas.map(p => `
                    <option
                        value="${p.id}"
                        data-precio="${p.precio}"
                        ${p.stock <= 0 ? 'disabled' : ''}
                    >
                        ${p.nombre}
                        ${p.stock <= 0 ? '(Sin stock)' : `(Stock: ${p.stock})`}
                    </option>
                `).join('')}
            </select>

            <input
                type="number"
                class="cantidad"
                min="1"
                step="1"
                value="1"
                required
                placeholder="Cantidad"
            >

            <span class="subtotal">$0</span>
        </div>
    `;
}


function recalcularTotales() {
    let total = 0;

    document.querySelectorAll('.detalle-item').forEach(item => {
        const select = item.querySelector('.pieza_id');
        const cantidadInput = item.querySelector('.cantidad');
        const subtotalSpan = item.querySelector('.subtotal');

        const precio = Number(
            select.selectedOptions[0]?.dataset.precio || 0
        );
        const cantidad = Math.max(1, Number(cantidadInput.value) || 1);

        cantidadInput.value = cantidad;

        const subtotal = precio * cantidad;
        subtotalSpan.textContent = `$${subtotal.toFixed(2)}`;

        total += subtotal;
    });

    const totalSpan = document.getElementById('totalOrden');
    if (totalSpan) {
        totalSpan.textContent = `$${total.toFixed(2)}`;
    }
}

// =============================
// CREAR ORDEN
// =============================
async function crearOrden(e) {
    e.preventDefault();

    const cliente_id = document.getElementById('cliente_id').value;

    const detalles = [...document.querySelectorAll('.detalle-item')]
        .map(d => ({
            pieza_id: Number(d.querySelector('.pieza_id').value),
            cantidad: Number(d.querySelector('.cantidad').value)
        }))
        .filter(d => d.pieza_id && d.cantidad > 0);

    if (!cliente_id || detalles.length === 0) {
        alert('Datos incompletos');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/ordenes`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ cliente_id, detalles })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Error al crear orden');
            return;
        }

        alert('Orden creada correctamente');
        cargarOrdenes();

    } catch (error) {
        console.error(error);
        alert('Error al crear orden');
    }
}
// =============================
// CARGAR PIEZAS (ADMIN)
// =============================
async function cargarPiezas() {
    try {
        const res = await fetch(`${API_URL}/piezas`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });

        const piezas = await res.json();

        let html = `
            <h3>Gestión de Piezas</h3>

            <button id="btnNuevaPieza">+ Nueva pieza</button>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Precio</th>
                        <th>Stock</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
        `;

        piezas.forEach(p => {
            html += `
                <tr>
                    <td>${p.id}</td>
                    <td>${p.nombre}</td>
                    <td>$${p.precio}</td>
                    <td>${p.stock}</td>
                    <td>
                        <button onclick="editarPieza(${p.id})">Editar</button>
                    </td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>
        `;

        document.getElementById('contenido').innerHTML = html;
        document.getElementById('btnNuevaPieza').onclick = renderFormularioNuevaPieza;

    } catch (error) {
        console.error(error);
        document.getElementById('contenido').innerHTML =
            '<p>Error al cargar piezas</p>';
    }
}
// =============================
// FORMULARIO NUEVA PIEZA
// =============================
function renderFormularioNuevaPieza() {
    const html = `
        <h3>Nueva Pieza</h3>

        <form id="formNuevaPieza">
            <label>Nombre</label>
            <input type="text" id="pieza_nombre" required>

            <label>Precio</label>
            <input type="number" id="pieza_precio" min="0" step="0.01" required>

            <label>Stock</label>
            <input type="number" id="pieza_stock" min="0" step="1" required>

            <br><br>
            <button type="submit">Guardar pieza</button>
            <button type="button" id="cancelarPieza">Cancelar</button>
        </form>
    `;

    document.getElementById('contenido').innerHTML = html;

    document.getElementById('formNuevaPieza').onsubmit = crearPieza;
    document.getElementById('cancelarPieza').onclick = cargarPiezas;
}
// =============================
// FORMULARIO EDITAR PIEZA
// =============================
async function editarPieza(id) {
    try {
        const res = await fetch(`${API_URL}/piezas/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });

        const pieza = await res.json();

        const html = `
            <h3>Editar Pieza</h3>

            <form id="formEditarPieza">
                <label>Nombre</label>
                <input type="text" id="pieza_nombre" value="${pieza.nombre}" required>

                <label>Precio</label>
                <input type="number" id="pieza_precio" min="0" step="0.01"
                    value="${pieza.precio}" required>

                <label>Stock</label>
                <input type="number" id="pieza_stock" min="0" step="1"
                    value="${pieza.stock}" required>

                <br><br>
                <button type="submit">Guardar cambios</button>
                <button type="button" id="cancelarEdicion">Cancelar</button>
            </form>
        `;

        document.getElementById('contenido').innerHTML = html;

        document.getElementById('formEditarPieza').onsubmit =
            (e) => actualizarPieza(e, id);

        document.getElementById('cancelarEdicion').onclick = cargarPiezas;

    } catch (error) {
        console.error(error);
        alert('Error al cargar la pieza');
    }
}
// =============================
// ACTUALIZAR PIEZA (PUT)
// =============================
async function actualizarPieza(e, id) {
    e.preventDefault();

    const nombre = document.getElementById('pieza_nombre').value.trim();
    const precio = Number(document.getElementById('pieza_precio').value);
    const stock = Number(document.getElementById('pieza_stock').value);

    if (!nombre || precio < 0 || stock < 0) {
        alert('Datos inválidos');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/piezas/${id}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nombre, precio, stock })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Error al actualizar pieza');
            return;
        }

        alert('Pieza actualizada correctamente');
        cargarPiezas();

    } catch (error) {
        console.error(error);
        alert('Error al actualizar pieza');
    }
}

// =============================
// CREAR PIEZA (POST)
// =============================
async function crearPieza(e) {
    e.preventDefault();

    const nombre = document.getElementById('pieza_nombre').value.trim();
    const precio = Number(document.getElementById('pieza_precio').value);
    const stock = Number(document.getElementById('pieza_stock').value);

    if (!nombre || precio < 0 || stock < 0) {
        alert('Datos inválidos');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/piezas`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nombre, precio, stock })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Error al crear pieza');
            return;
        }

        alert('Pieza creada correctamente');
        cargarPiezas();

    } catch (error) {
        console.error(error);
        alert('Error al crear pieza');
    }
}
// =============================
// CARGAR CLIENTES
// =============================
async function cargarClientes() {
    try {
        const res = await fetch(`${API_URL}/clientes`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });

        const resp = await res.json();
        const clientes = Array.isArray(resp.data) ? resp.data : resp;

        let html = `
            <h3>Clientes</h3>

            <button id="btnNuevoCliente">+ Nuevo cliente</button>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Teléfono</th>
                        <th>Correo</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
        `;

        clientes.forEach(c => {
            html += `
                <tr>
                    <td>${c.id}</td>
                    <td>${c.nombre}</td>
                    <td>${c.telefono ?? ''}</td>
                    <td>${c.correo ?? ''}</td>
                    <td>
                        <button onclick="editarCliente(${c.id})">Editar</button>
                    </td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>
        `;

        document.getElementById('contenido').innerHTML = html;
        document.getElementById('btnNuevoCliente').onclick = renderFormularioNuevoCliente;

    } catch (error) {
        console.error(error);
        document.getElementById('contenido').innerHTML =
            '<p>Error al cargar clientes</p>';
    }
}
function renderFormularioNuevoCliente() {
    const html = `
        <h3>Nuevo Cliente</h3>

        <form id="formNuevoCliente">
            <label>Nombre</label>
            <input type="text" id="cliente_nombre" required 
            pattern="[A-Za-zÁÉÍÓÚáéíóúÑñ ]+"
            title="Solo letras y espacios">

            <label>Teléfono</label>
            <input type="text" id="cliente_telefono"
            pattern="[0-9]+" title="Solo números">

            <label>Correo</label>
            <input type="email" id="cliente_correo">


            <br><br>
            <button type="submit">Guardar</button>
            <button type="button" id="cancelarCliente">Cancelar</button>
        </form>
    `;

    document.getElementById('contenido').innerHTML = html;

    document.getElementById('formNuevoCliente').onsubmit = crearCliente;
    document.getElementById('cancelarCliente').onclick = cargarClientes;
}
async function crearCliente(e) {
    e.preventDefault();

    const data = {
        nombre: document.getElementById('cliente_nombre').value.trim(),
        telefono: document.getElementById('cliente_telefono').value.trim(),
        correo: document.getElementById('cliente_correo').value.trim(),

    };

    if (!data.nombre) {
        alert('El nombre es obligatorio');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/clientes`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(data)
        });

                // Validaciones frontend
        if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/.test(data.nombre)) {
            alert('El nombre solo puede contener letras');
            return;
        }

        if (data.telefono && !/^[0-9]+$/.test(data.telefono)) {
            alert('El teléfono solo puede contener números');
            return;
        }


        const resp = await res.json();

        if (!res.ok) {
            console.error('ERROR 422:', resp);
            alert(
                resp.message ||
                JSON.stringify(resp.errors || resp, null, 2)
            );
            return;
        }


        alert('Cliente creado correctamente');
        cargarClientes();

    } catch (error) {
        console.error(error);
        alert('Error al crear cliente');
    }
}
async function editarCliente(id) {
    try {
        const res = await fetch(`${API_URL}/clientes/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });

        const c = await res.json();

        const html = `
            <h3>Editar Cliente</h3>

            <form id="formEditarCliente">
                <label>Nombre</label>
                <input type="text" id="cliente_nombre" value="${c.nombre}" required>

                <label>Teléfono</label>
                <input type="text" id="cliente_telefono" value="${c.telefono ?? ''}">

                <label>Correo</label>
                <input type="email" id="cliente_correo" value="${c.correo ?? ''}">
                
                <br><br>
                <button type="submit">Guardar cambios</button>
                <button type="button" id="cancelarEdicionCliente">Cancelar</button>
            </form>
        `;

        document.getElementById('contenido').innerHTML = html;

        document.getElementById('formEditarCliente').onsubmit =
            (e) => actualizarCliente(e, id);

        document.getElementById('cancelarEdicionCliente').onclick = cargarClientes;

    } catch (error) {
        console.error(error);
        alert('Error al cargar cliente');
    }
}
async function actualizarCliente(e, id) {
    e.preventDefault();

    const data = {
        nombre: document.getElementById('cliente_nombre').value.trim(),
        telefono: document.getElementById('cliente_telefono').value.trim(),
        correo: document.getElementById('cliente_correo').value.trim(),
    };

    if (!data.nombre) {
        alert('Nombre obligatorio');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/clientes/${id}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const resp = await res.json();

        if (!res.ok) {
            alert(resp.message || 'Error al actualizar cliente');
            return;
        }

        alert('Cliente actualizado correctamente');
        cargarClientes();

    } catch (error) {
        console.error(error);
        alert('Error al actualizar cliente');
    }
}
// =============================
// CARGAR USUARIOS (ADMIN)
// =============================
async function cargarUsuarios() {
    if (usuario.rol !== 'admin') {
        document.getElementById('contenido').innerHTML =
            '<p>No tienes permisos para ver esta sección.</p>';
        return;
    }

    try {
        const res = await fetch(`${API_URL}/usuarios`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });

        const usuarios = await res.json();

        let html = `
            <h3>Usuarios</h3>

            <button id="btnNuevoUsuario">+ Nuevo usuario</button>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Email</th>
                        <th>Rol</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
        `;

        usuarios.forEach(u => {
            html += `
                <tr>
                    <td>${u.id}</td>
                    <td>${u.nombre}</td>
                    <td>${u.email}</td>
                    <td>${u.rol}</td>
                    <td>
                        <button onclick="renderFormularioEditarUsuario(${u.id})">Editar</button>
                        <button onclick="renderResetPassword(${u.id})">Reset Password</button>
                        <button onclick="toggleUsuario(${u.id}, ${u.activo})">${u.activo ? 'Desactivar' : 'Activar'}</button>

                    </td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>
        `;

        document.getElementById('contenido').innerHTML = html;

        document.getElementById('btnNuevoUsuario').onclick =
            renderFormularioNuevoUsuario;

    } catch (error) {
        console.error(error);
        document.getElementById('contenido').innerHTML =
            '<p>Error al cargar usuarios</p>';
    }
}
// =============================
// FORMULARIO NUEVO USUARIO (ADMIN)
// =============================
function renderFormularioNuevoUsuario() {
    const html = `
        <h3>Nuevo Usuario</h3>

        <form id="formNuevoUsuario">
            <label>Nombre</label>
            <input type="text" id="usuario_nombre" required
            pattern="[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+"
            title="Solo se permiten letras">

            <label>Email</label>
            <input type="email" id="usuario_email" required>

            <label>Contraseña inicial</label>
            <input type="password" id="usuario_password" required>

            <label>Rol</label>
            <select id="usuario_rol" required>
                <option value="ventas">Ventas</option>
                <option value="admin">Admin</option>
            </select>

            <br><br>
            <button type="submit">Crear usuario</button>
            <button type="button" id="cancelarUsuario">Cancelar</button>
        </form>
    `;

    document.getElementById('contenido').innerHTML = html;

    document.getElementById('formNuevoUsuario').onsubmit = crearUsuario;


    document.getElementById('cancelarUsuario').onclick = cargarUsuarios;
}
// =============================
// CREAR USUARIO (ADMIN)
// =============================
async function crearUsuario(e) {
    e.preventDefault();

    const data = {
        nombre: document.getElementById('usuario_nombre').value.trim(),
        email: document.getElementById('usuario_email').value.trim(),
        password: document.getElementById('usuario_password').value,
        rol: document.getElementById('usuario_rol').value,
    };

    if (!data.nombre || !data.email || !data.password) {
        alert('Todos los campos son obligatorios');
        return;
    }
    if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/.test(data.nombre)) {
        alert('El nombre solo puede contener letras');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/usuarios`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const resp = await res.json();

        if (!res.ok) {
            alert(resp.message || 'Error al crear usuario');
            return;
        }

        alert('Usuario creado correctamente');
        cargarUsuarios();

    } catch (error) {
        console.error(error);
        alert('Error al crear usuario');
    }
}
// =============================
// FORMULARIO EDITAR USUARIO
// =============================
async function renderFormularioEditarUsuario(id) {
    try {
        const res = await fetch(`${API_URL}/usuarios/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });

        const u = await res.json();

        const html = `
            <h3>Editar Usuario</h3>

            <form id="formEditarUsuario">
                <label>Nombre</label>
                <input
                    type="text"
                    id="usuario_nombre"
                    value="${u.nombre}"
                    required
                    pattern="[A-Za-zÁÉÍÓÚáéíóúÑñ\\s]+"
                    title="Solo letras"
                >

                <label>Email</label>
                <input
                    type="email"
                    id="usuario_email"
                    value="${u.email}"
                    required
                >

                <label>Rol</label>
                <select id="usuario_rol" required>
                    <option value="admin" ${u.rol === 'admin' ? 'selected' : ''}>Admin</option>
                    <option value="ventas" ${u.rol === 'ventas' ? 'selected' : ''}>Ventas</option>
                    <option value="cliente" ${u.rol === 'cliente' ? 'selected' : ''}>Cliente</option>
                </select>

                <br><br>

                <button type="submit">Guardar cambios</button>
                <button type="button" id="cancelarUsuario">Cancelar</button>
            </form>
        `;

        document.getElementById('contenido').innerHTML = html;

        document.getElementById('formEditarUsuario').onsubmit =
            (e) => actualizarUsuario(e, id);

        document.getElementById('cancelarUsuario').onclick = cargarUsuarios;

    } catch (error) {
        console.error(error);
        alert('Error al cargar usuario');
    }
}
// =============================
// ACTUALIZAR USUARIO (PUT)
// =============================
async function actualizarUsuario(e, id) {
    e.preventDefault(); 

    const nombre = document.getElementById('usuario_nombre').value.trim();
    const email  = document.getElementById('usuario_email').value.trim();
    const rol    = document.getElementById('usuario_rol').value;

    if (!nombre || !email || !rol) {
        alert('Datos incompletos');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/usuarios/${id}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ nombre, email, rol })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Error al actualizar usuario');
            return;
        }

        alert('Usuario actualizado correctamente');
        cargarUsuarios();

    } catch (error) {
        console.error(error);
        alert('Error al actualizar usuario');
    }
}
function renderResetPassword(id) {
    const html = `
        <h3>Restablecer contraseña</h3>

        <form id="formResetPassword">
            <label>Nueva contraseña</label>
            <input type="password" id="nueva_password" required minlength="6">

            <br><br>
            <button type="submit">Guardar</button>
            <button type="button" id="cancelarReset">Cancelar</button>
        </form>
    `;

    document.getElementById('contenido').innerHTML = html;

    document.getElementById('formResetPassword').onsubmit =
        (e) => resetPassword(e, id);

    document.getElementById('cancelarReset').onclick = cargarUsuarios;
}
async function resetPassword(e, id) {
    e.preventDefault();

    const password = document.getElementById('nueva_password').value.trim();

    if (password.length < 6) {
        alert('La contraseña debe tener al menos 6 caracteres');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/usuarios/${id}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ password })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.error || data.message || 'Error al restablecer contraseña');
            return;
        }

        alert('Contraseña restablecida correctamente');
        cargarUsuarios();

    } catch (error) {
        console.error(error);
        alert('Error al restablecer contraseña');
    }
}

async function toggleUsuario(id, activoActual) {
    const accion = activoActual ? 'desactivar' : 'activar';

    if (!confirm(`¿Deseas ${accion} este usuario?`)) return;

    try {
        const res = await fetch(`${API_URL}/usuarios/${id}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                activo: !activoActual
            })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Error al actualizar usuario');
            return;
        }

        alert(`Usuario ${accion}do correctamente`);
        cargarUsuarios();

    } catch (error) {
        console.error(error);
        alert('Error al actualizar estado del usuario');
    }
}
async function eliminarUsuario(id) {
    if (!confirm('⚠️ ¿Estás seguro de eliminar este usuario?\nEsta acción no se puede deshacer.')) {
        return;
    }

    try {
        const res = await fetch(`${API_URL}/usuarios/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Error al eliminar usuario');
            return;
        }

        alert('Usuario eliminado correctamente');
        cargarUsuarios();

    } catch (error) {
        console.error(error);
        alert('Error al eliminar usuario');
    }
}

function descargarTicket(idOrden) {
    const url = `${API_URL}/ordenes/${idOrden}/ticket`;

    fetch(url, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(res => {
        if (!res.ok) {
            throw new Error('No se pudo generar el PDF');
        }
        return res.blob();
    })
    .then(blob => {
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.download = `ticket_orden_${idOrden}.pdf`;
        link.click();
    })
    .catch(err => {
        console.error(err);
        alert('Error al descargar el ticket');
    });
}
function renderInicioCliente() {
    document.getElementById('contenido').innerHTML = `
        <h3>Bienvenido, ${usuario.nombre}</h3>

        <p>
            Este portal te permite consultar la información de tus órdenes
            registradas en el taller.
        </p>

        <hr>

        <h4>¿Qué puedes hacer aquí?</h4>
        <ul>
            <li>Consultar el estado de tus órdenes</li>
            <li>Ver el detalle de cada orden</li>
            <li>Descargar tu ticket en PDF</li>
        </ul>

        <p style="margin-top:10px; font-style:italic; color:#555;">
            ℹ️ Para crear nuevas órdenes o realizar cambios,
            acude directamente al área de ventas.
        </p>

        <hr>

        <div style="margin-top:15px; font-size:13px;">
            <strong>Taller Apple</strong><br>
            Horario: L–V 9:00 a 18:00<br>
            Teléfono: 55 1234 5678
        </div>
    `;
}
function renderInicio() {
    document.getElementById('contenido').innerHTML = `
        <h3>Bienvenido, ${usuario.nombre}</h3>

        <p>
            Desde el menu lateral puedes gestionar las operaciones del sistema
            según tu rol.
        </p>

        <hr>

        <h4>Accesos rápidos</h4>
        <ul>
            ${usuario.rol === 'admin' ? `
                <li>Gestión de usuarios</li>
                <li>Gestión de piezas</li>
            ` : ''}
            <li>Órdenes</li>
            <li>Nueva Orden</li>
            <li>Clientes</li>
        </ul>

        <p style="margin-top:10px; color:#555; font-size:13px;">
            Selecciona una opción del menú lateral para comenzar.
        </p>
    `;
}

// =============================
// NAVEGACIÓN
// =============================
document.querySelectorAll('.sidebar a').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const section = link.dataset.section;

        document.getElementById('tituloSeccion').textContent =
            section.charAt(0).toUpperCase() + section.slice(1);

        if (section === 'ordenes') return cargarOrdenes();
        if (section === 'nueva-orden') return renderFormularioNuevaOrden();
        if (section === 'piezas') return cargarPiezas();
        if (section === 'clientes') return cargarClientes();
        if (section === 'usuarios') return cargarUsuarios();
        if (section === 'inicio') {
            if (usuario.rol === 'cliente') {
                return renderInicioCliente();
            }
            return renderInicio(); // admin / ventas
        }



        document.getElementById('contenido').innerHTML =
            `<p>Sección <strong>${section}</strong> en construcción.</p>`;
    });
});
