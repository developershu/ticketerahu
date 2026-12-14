# Checklist de pruebas – migración a React (rama `react`)

Antes de empezar:
- `npm run dev` andando y Laragon prendido. Entrar a http://ticketerahu.test
- En local `MAIL_MAILER=log`: los correos **no se envían**, se escriben al final de `storage/logs/laravel.log`. Cada vez que dice "📧" revisar ahí.
- Tener a mano: un usuario **Administrador** (rol 2), un usuario **Staff** (rol 1) de la misma ticketera, y un email institucional cargado en "Correos inst." (tabla `cliente`).
- Probar también con la ventana angosta (o el celular) las pantallas marcadas con 📱.

---

## 1. Pantallas públicas (sin sesión)

### Elegir ticketera (`/select_ticketera`) 📱
- [ ] Se ven todas las ticketeras con ícono, título y descripción.
- [ ] Al hacer clic en una se abre el formulario de nuevo ticket de esa ticketera.

### Crear ticket 📱
- [ ] El editor de texto viene con el texto inicial de la ticketera (si tiene).
- [ ] El email se escribe como `nombre.apellido` y el dominio aparece fijo al lado.
- [ ] Con un email de formato inválido (ej. `juan`) muestra el error y no envía.
- [ ] Con un email que no está en "Correos inst." muestra el error del servidor.
- [ ] El buscador de departamento encuentra sin acentos (ej. "clinica" → "Clínica…").
- [ ] Solo en la ticketera de TICS (id 4) pide "Tipo de problema".
- [ ] Adjuntar archivos arrastrando y con el botón; se pueden quitar antes de enviar.
- [ ] Adjuntar un video de casi 50 MB → se sube y se puede abrir desde el ticket.
- [ ] Un archivo de más de 50 MB o de un tipo no permitido (ej. `.php`, `.exe`) → aviso en el momento y no se agrega.
- [ ] Al enviar, abre la pantalla del ticket creado con el mensaje de éxito.
- [ ] 📧 Llegan el correo al cliente y **un solo** correo a los agentes (en copia oculta).

### Mis tickets (`/mis_tickets`) 📱
- [ ] Buscar por email muestra los tickets de ese email.
- [ ] Filtros: texto (número o asunto), fecha, problema, departamento y estado; "Limpiar filtros".
- [ ] Email sin tickets → mensaje "No se encontraron tickets" con botón para crear uno.

### Pantalla del ticket como cliente (sin sesión) 📱
- [ ] Se ven datos, cuerpo, adjuntos (con ícono según el tipo) y respuestas.
- [ ] Responder con texto y adjuntos → aparece la respuesta y el estado pasa a "Respondido por cliente".
- [ ] Responder vacío → "La respuesta no puede estar vacía."
- [ ] Ticket cerrado → aparece "Reabrir ticket"; pide motivo (máx. 50 caracteres).
- [ ] 📧 Al reabrir llega el aviso a los agentes de la ticketera (**antes nunca llegaba**).

### Acceso desde otro dispositivo
- [ ] Abrir el ticket desde otra PC sin sesión → se ve normalmente (ya no se controla la IP).
- [ ] Respuesta de un usuario del staff con sesión → "Respondido por el staff", aunque el ticket se haya creado desde su misma PC.
- [ ] Respuesta de un usuario del staff a un ticket pedido con su propio email → "Respondido por cliente".

### Correos en cola 📧
- [ ] Con `php artisan queue:work` corriendo en otra terminal, los correos salen (en local, aparecen en el log).
- [ ] Con el worker apagado, el ticket se crea igual; al prenderlo salen los correos pendientes.
- [ ] Los links de los correos abren el sistema con la dirección correcta (dependen de `APP_URL`).

### Manual de usuario 📱
- [ ] Sin sesión: solo se ven las guías para usuarios.
- [ ] Buscador por título o descripción.
- [ ] Abrir una guía: se ven texto, imágenes y videos; "Volver al manual".
- [ ] Una guía para el staff abierta sin sesión (escribiendo su número en la URL) manda al login.

---

## 2. Acceso (login, registro, contraseñas) 📱

- [ ] Login con un email que está en **una** ticketera → entra al Inicio.
- [ ] Login con un email que está en **varias** ticketeras → aparece la ventana para elegir; entra a la elegida.
- [ ] Contraseña incorrecta → mensaje de error.
- [ ] Cuenta sin validar → mensaje de "no validado".
- [ ] Registro: crea la cuenta sin validar y vuelve al login con el aviso.
- [ ] Registro con contraseñas distintas o de menos de 8 caracteres → errores en español.
- [ ] "¿Olvidaste tu contraseña?" → siempre muestra el mismo mensaje (exista o no el email).
- [ ] 📧 Llega el correo con el link; el link vence a los 60 minutos.
- [ ] Desde el link se cambia la contraseña y se puede entrar con la nueva.
- [ ] Pedir el link dos veces seguidas → avisa que hay que esperar.
- [ ] Cerrar sesión desde el menú del usuario (y desde el menú del celular).

---

## 3. Staff (rol 1 o 2)

### Inicio (tablero) 📱
- [ ] Las tarjetas de estados muestran los mismos números que antes (Pendientes = solo los sin sub área).
- [ ] La lista de sub áreas muestra los tickets abiertos de cada una.
- [ ] Clic en una tarjeta → listado filtrado con el título correspondiente y botón "Ver todos".
- [ ] Dejar la página abierta más de 1 minuto: los números se actualizan solos sin recargar.

### Listado de tickets 📱
- [ ] Ordenado del más nuevo al más viejo.
- [ ] Filtros funcionando (mismos que "Mis tickets").
- [ ] En el celular se ve como tarjetas.

### Pantalla del ticket como staff
- [ ] Responder → estado "Respondido por el staff" y 📧 correo al cliente.
- [ ] Asignar / cambiar sub área → el ticket queda Pendiente en esa sub área.
- [ ] Reasignar a otra ticketera → queda Pendiente sin sub área en la otra ticketera.
- [ ] Detener → estado Detenido y aviso rojo; Reanudar → vuelve a Pendiente.
- [ ] "Cerrar ticket" sin texto → pide confirmación, cierra y 📧 avisa al cliente.
- [ ] Con texto escrito el botón dice "Enviar y cerrar": guarda la respuesta y cierra.
- [ ] Ticket cerrado: muestra "cerrado por X el fecha".
- [ ] Con el ticket abierto en dos navegadores, responder en uno → el otro lo muestra solo en unos 5 segundos.
- [ ] Un staff de **otra** ticketera ve el ticket pero **sin** los botones de gestión.

### Mi perfil
- [ ] El nombre no se puede editar; el usuario (email) sí. Guardar → "Perfil actualizado." (**antes daba error**).
- [ ] Usar un usuario que ya tiene otra cuenta de la misma ticketera → error.
- [ ] Cambiar contraseña: contraseña actual incorrecta → error; nueva distinta de la confirmación → error; correcta → "Contraseña actualizada."

---

## 4. Administración (solo rol 2)

- [ ] Un Staff (rol 1) que entra a `/admin/usuarios` (o a otras pantallas de admin) → pantalla "Acceso denegado".
- [ ] El menú de un Staff no muestra Departamentos, Sub áreas, Correos inst. ni Staff.

### Staff (usuarios)
- [ ] Arriba "Pendientes de validación", abajo "Validados"; buscador.
- [ ] Validar una cuenta pendiente → pasa a validados y ya puede entrar.
- [ ] Invalidar → pide confirmación; ese usuario ya no puede entrar (y si estaba adentro, lo saca).
- [ ] Cambiar rol con el selector (se guarda solo).
- [ ] Activar / desactivar correos (la etiqueta cambia).
- [ ] Cambiar contraseña de un usuario (mín. 8) → puede entrar con la nueva.
- [ ] En la tarjeta propia ("(vos)") no se puede cambiar el rol ni invalidarse.

### Sub áreas
- [ ] Crear con nombre e ícono (se ve cómo queda el ícono al escribirlo).
- [ ] Editar nombre e ícono.
- [ ] Nombre repetido dentro de la misma ticketera → error.

### Departamentos
- [ ] Crear, editar, buscar; nombre repetido → error.
- [ ] El departamento nuevo aparece en el formulario de crear ticket.

### Correos institucionales
- [ ] Agregar con nombre, apellido y `nombre.apellido`.
- [ ] Email repetido o con formato inválido → error.
- [ ] Con el correo nuevo se puede crear un ticket.

---

## 5. Diseño y general

- [ ] Barra azul institucional con línea dorada; la sección activa se ve resaltada.
- [ ] Tipografía Montserrat en todo el sistema.
- [ ] Botones de confirmación (enviar, guardar) totalmente redondeados; el resto con esquinas de 12px.
- [ ] Menú del celular: abre, navega y cierra sesión.
- [ ] Los mensajes de éxito / error aparecen arriba y se pueden cerrar.
- [ ] El título de la pestaña del navegador cambia según la pantalla ("… - Ticketera HU").
- [ ] Correos (📧) con el mismo formato de siempre (no se migraron).

---

## Antes de desplegar

- [ ] `npm run build` sin errores.
- [ ] En el servidor: `php artisan optimize:clear` después de actualizar (cambiaron rutas y vistas).
- [ ] Recordar que en producción (`main`) siguen activas las rutas públicas de subida de archivos y de cambio de contraseña: aplicar el parche o desplegar esta rama.
